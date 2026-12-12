-- =====================================================================
-- Rescue4040 · database schema for Supabase
-- Run the whole file once in Supabase → SQL Editor → New query → Run.
-- It is safe to run again: it creates what is missing and updates
-- functions and policies.
--
-- Who can do what
--   Public (anyone, no sign-in)
--     • report an emergency            → submit_report()
--     • send location/video status from a caller link → caller_update()
--     • see limited status of one emergency by its ID → public_track()
--     They can never read the dispatch board, members or other reports.
--   Staff (signed in AND approved by an admin, per centre)
--     • read and write the dispatch board for their centre
--     • create caller links, read caller updates and public reports
--   Admin
--     • approve staff, set roles, add centres (countries/cities)
-- =====================================================================

-- ---------- centres: one per country or city that runs a dispatch centre ----------
create table if not exists public.centres (
  id          text primary key,                 -- e.g. 'ng-lagos', 'gh-accra', 'ke-nairobi'
  name        text not null,
  country     text not null,
  short_code  text not null default '4040',
  currency    text not null default 'NGN',
  timezone    text not null default 'Africa/Lagos',
  active      boolean not null default true,
  created_at  timestamptz not null default now()
);
insert into public.centres (id, name, country, short_code, currency, timezone)
values ('ng-lagos', 'Lagos Dispatch Centre', 'Nigeria', '4040', 'NGN', 'Africa/Lagos')
on conflict (id) do nothing;

-- Country launch kit: each centre has a launch status and its settings
-- (city, map, agencies, hospitals, languages, local prices, checklist).
alter table public.centres add column if not exists status text not null default 'setting-up';
alter table public.centres add column if not exists config jsonb not null default '{}'::jsonb;
alter table public.centres drop constraint if exists centres_status_check;
alter table public.centres add constraint centres_status_check check (status in ('setting-up','ready','live'));
-- Lagos is the launch centre
update public.centres set status = 'live' where id = 'ng-lagos' and config = '{}'::jsonb;

-- ---------- staff: approved team members ----------
create table if not exists public.staff (
  user_id     uuid primary key references auth.users (id) on delete cascade,
  email       text,
  full_name   text,
  role        text not null check (role in ('admin','dispatcher','responder','hospital','relief')),
  centre      text not null references public.centres (id),
  active      boolean not null default true,
  created_at  timestamptz not null default now()
);

-- ---------- staff_requests: someone signed up and is waiting for approval ----------
create table if not exists public.staff_requests (
  user_id     uuid primary key references auth.users (id) on delete cascade,
  email       text,
  full_name   text,
  wanted_role text,
  centre      text references public.centres (id),
  note        text,
  created_at  timestamptz not null default now()
);

-- ---------- the dispatch board ----------
-- Every action on the board (new emergency, dispatch, note…) is one event.
-- A snapshot of the whole board is saved regularly so new devices load fast.
create table if not exists public.ops_events (
  id          bigint generated always as identity primary key,
  centre      text not null references public.centres (id),
  action      jsonb not null,
  client_id   text,
  created_by  uuid default auth.uid(),
  created_at  timestamptz not null default now()
);
create index if not exists ops_events_centre_id on public.ops_events (centre, id);

create table if not exists public.ops_snapshots (
  centre         text primary key references public.centres (id),
  state          jsonb not null,
  last_event_id  bigint not null default 0,
  updated_by     uuid default auth.uid(),
  updated_at     timestamptz not null default now()
);

-- ---------- caller links (the text the dispatcher sends) ----------
create table if not exists public.caller_links (
  token        text primary key,               -- long random secret in the link
  centre       text not null references public.centres (id),
  incident_id  text not null,
  created_by   uuid default auth.uid(),
  created_at   timestamptz not null default now(),
  expires_at   timestamptz not null default now() + interval '6 hours'
);

create table if not exists public.caller_updates (
  id           bigint generated always as identity primary key,
  token        text not null references public.caller_links (token) on delete cascade,
  centre       text not null,
  incident_id  text not null,
  kind         text not null check (kind in ('location','video')),
  payload      jsonb not null,
  created_at   timestamptz not null default now()
);
create index if not exists caller_updates_token on public.caller_updates (token);

-- ---------- public reports ("Get help" form, partner apps later) ----------
create table if not exists public.public_reports (
  id            text primary key,              -- the R-XXXXXX id the caller sees
  centre        text not null references public.centres (id),
  source        text not null default 'web',
  phone         text,
  name          text,
  description   text not null,
  address       text,
  lat           double precision,
  lng           double precision,
  created_at    timestamptz not null default now(),
  picked_up_at  timestamptz,
  picked_up_by  uuid
);
create index if not exists public_reports_centre_time on public.public_reports (centre, created_at);
-- Silent SOS: an alert where the caller must not be called or texted back
alter table public.public_reports add column if not exists silent boolean not null default false;

-- =====================================================================
-- Helper: is the signed-in user approved staff for this centre?
-- =====================================================================
create or replace function public.is_staff(p_centre text default null)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.staff s
    where s.user_id = auth.uid() and s.active
      and (p_centre is null or s.centre = p_centre or s.role = 'admin')
  );
$$;

create or replace function public.is_admin()
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.staff s where s.user_id = auth.uid() and s.active and s.role = 'admin');
$$;

-- The very first person to call this becomes admin of the first centre.
-- After that it does nothing, so it is safe to leave in place.
create or replace function public.claim_first_admin(p_name text default null)
returns boolean language plpgsql security definer set search_path = public as $$
declare v_email text;
begin
  if auth.uid() is null then return false; end if;
  if exists (select 1 from public.staff) then return false; end if;
  select email into v_email from auth.users where id = auth.uid();
  insert into public.staff (user_id, email, full_name, role, centre)
  values (auth.uid(), v_email, p_name, 'admin', (select id from public.centres order by created_at limit 1));
  delete from public.staff_requests where user_id = auth.uid();
  return true;
end $$;

-- Admin approves a request (or changes a role).
create or replace function public.approve_staff(p_user uuid, p_role text, p_centre text)
returns boolean language plpgsql security definer set search_path = public as $$
declare r public.staff_requests;
begin
  if not public.is_admin() then raise exception 'Only an admin can approve staff'; end if;
  if p_role not in ('admin','dispatcher','responder','hospital','relief') then raise exception 'Unknown role'; end if;
  select * into r from public.staff_requests where user_id = p_user;
  insert into public.staff (user_id, email, full_name, role, centre)
  values (p_user, coalesce(r.email, (select email from auth.users where id = p_user)), r.full_name, p_role, p_centre)
  on conflict (user_id) do update set role = excluded.role, centre = excluded.centre, active = true;
  delete from public.staff_requests where user_id = p_user;
  return true;
end $$;

-- =====================================================================
-- Public functions (no sign-in needed). Each checks its input carefully.
-- =====================================================================

-- A caller's phone sends its exact location or video status through the link.
create or replace function public.caller_update(p_token text, p_kind text, p_payload jsonb)
returns boolean language plpgsql security definer set search_path = public as $$
declare l public.caller_links; n int;
begin
  select * into l from public.caller_links where token = p_token;
  if l.token is null or l.expires_at < now() then return false; end if;
  if p_kind not in ('location','video') then return false; end if;
  if length(p_payload::text) > 2000 then return false; end if;
  select count(*) into n from public.caller_updates where token = p_token;
  if n >= 200 then return false; end if;
  insert into public.caller_updates (token, centre, incident_id, kind, payload)
  values (p_token, l.centre, l.incident_id, p_kind, p_payload);
  return true;
end $$;

-- Someone reports an emergency from the website.
create or replace function public.submit_report(p jsonb)
returns text language plpgsql security definer set search_path = public as $$
declare v_id text; v_centre text; v_phone text; n int;
begin
  v_id := coalesce(nullif(p->>'id',''), 'R-' || upper(substr(md5(random()::text), 1, 6)));
  if v_id !~ '^R-[A-Z0-9]{4,12}$' then raise exception 'Bad id'; end if;
  v_centre := coalesce(nullif(p->>'centre',''), (select id from public.centres where active order by created_at limit 1));
  if not exists (select 1 from public.centres where id = v_centre and active) then raise exception 'Unknown centre'; end if;
  if not exists (select 1 from public.centres where id = v_centre and status = 'live') then
    raise exception 'Rescue4040 is not live in this country yet. Call your national emergency number.';
  end if;
  v_phone := left(coalesce(p->>'phone',''), 32);
  if length(coalesce(p->>'description','')) < 3 then raise exception 'Describe the emergency'; end if;
  -- simple abuse guard: at most 5 reports from one number in 10 minutes
  select count(*) into n from public.public_reports
   where phone = v_phone and v_phone <> '' and created_at > now() - interval '10 minutes';
  if n >= 5 then raise exception 'Too many reports from this number. Call 4040.'; end if;
  insert into public.public_reports (id, centre, source, phone, name, description, address, lat, lng, silent)
  values (v_id, v_centre,
          case when p->>'source' in ('ussd','sms') then p->>'source' else 'web' end,
          v_phone, left(p->>'name', 120), left(p->>'description', 2000),
          left(p->>'address', 300), (p->>'lat')::double precision, (p->>'lng')::double precision,
          coalesce((p->>'silent')::boolean, false))
  on conflict (id) do nothing;
  return v_id;
end $$;

-- Limited, safe status of one emergency for the person who reported it:
-- no names, numbers, addresses or notes.
create or replace function public.public_track(p_id text)
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare s record; inc jsonb; units jsonb;
begin
  if p_id !~ '^R-[A-Z0-9]{4,12}$' then return null; end if;
  for s in select state, updated_at from public.ops_snapshots loop
    select i into inc from jsonb_array_elements(s.state->'incidents') i where i->>'id' = p_id limit 1;
    if inc is not null then
      select coalesce(jsonb_agg(jsonb_build_object('kind', u->>'kind', 'status', u->>'status')), '[]'::jsonb)
        into units
        from jsonb_array_elements(s.state->'units') u
       where u->>'incidentId' = p_id;
      return jsonb_build_object(
        'id', inc->>'id', 'status', inc->>'status', 'type', inc->>'type', 'priority', inc->'priority',
        'createdAt', inc->'createdAt', 'timings', coalesce(inc->'timings', '{}'::jsonb),
        'units', units, 'asOf', s.updated_at);
    end if;
  end loop;
  if exists (select 1 from public.public_reports where id = p_id) then
    return jsonb_build_object('id', p_id, 'status', 'received', 'units', '[]'::jsonb, 'timings', '{}'::jsonb);
  end if;
  return null;
end $$;

-- =====================================================================
-- Row level security
-- =====================================================================
alter table public.centres        enable row level security;
alter table public.staff          enable row level security;
alter table public.staff_requests enable row level security;
alter table public.ops_events     enable row level security;
alter table public.ops_snapshots  enable row level security;
alter table public.caller_links   enable row level security;
alter table public.caller_updates enable row level security;
alter table public.public_reports enable row level security;

do $$ declare r record; begin
  for r in select policyname, tablename from pg_policies where schemaname = 'public'
    and tablename in ('centres','staff','staff_requests','ops_events','ops_snapshots','caller_links','caller_updates','public_reports')
  loop execute format('drop policy if exists %I on public.%I', r.policyname, r.tablename); end loop;
end $$;

-- centres: anyone may see the list of active centres (name, country, short code)
create policy centres_read on public.centres for select using (active);
create policy centres_admin on public.centres for all using (public.is_admin()) with check (public.is_admin());

-- staff: you can see yourself; admins see and manage everyone
create policy staff_self on public.staff for select using (user_id = auth.uid() or public.is_admin());
create policy staff_admin on public.staff for all using (public.is_admin()) with check (public.is_admin());

-- staff_requests: you can file and see your own; admins see all
create policy req_own_insert on public.staff_requests for insert with check (user_id = auth.uid());
create policy req_own_read on public.staff_requests for select using (user_id = auth.uid() or public.is_admin());
create policy req_admin_delete on public.staff_requests for delete using (public.is_admin());

-- dispatch board: staff of that centre only
create policy ev_read on public.ops_events for select using (public.is_staff(centre));
create policy ev_write on public.ops_events for insert with check (public.is_staff(centre));
create policy snap_read on public.ops_snapshots for select using (public.is_staff(centre));
create policy snap_insert on public.ops_snapshots for insert with check (public.is_staff(centre));
create policy snap_update on public.ops_snapshots for update using (public.is_staff(centre)) with check (public.is_staff(centre));

-- caller links and updates: staff of that centre only (callers use caller_update())
create policy link_read on public.caller_links for select using (public.is_staff(centre));
create policy link_write on public.caller_links for insert with check (public.is_staff(centre));
create policy cu_read on public.caller_updates for select using (public.is_staff(centre));

-- public reports: staff read and mark picked up (the public uses submit_report())
create policy pr_read on public.public_reports for select using (public.is_staff(centre));
create policy pr_update on public.public_reports for update using (public.is_staff(centre)) with check (public.is_staff(centre));

-- =====================================================================
-- Grants: the public may only call the three public functions
-- =====================================================================
revoke all on all tables in schema public from anon;
grant select on public.centres to anon;
grant select, insert, update, delete on all tables in schema public to authenticated;
revoke execute on all functions in schema public from public, anon;
grant execute on function public.caller_update(text, text, jsonb) to anon, authenticated;
grant execute on function public.submit_report(jsonb)               to anon, authenticated;
grant execute on function public.public_track(text)                 to anon, authenticated;
grant execute on function public.is_staff(text), public.is_admin(),
      public.claim_first_admin(text), public.approve_staff(uuid, text, text) to authenticated;
-- the staff checks only ever answer yes or no, and policies need them for everyone
grant execute on function public.is_staff(text), public.is_admin() to anon;

-- =====================================================================
-- Realtime: push new board events, caller updates and reports to staff
-- (Realtime respects the policies above.)
-- =====================================================================
do $$ begin
  begin alter publication supabase_realtime add table public.ops_events;     exception when duplicate_object then null; end;
  begin alter publication supabase_realtime add table public.caller_updates; exception when duplicate_object then null; end;
  begin alter publication supabase_realtime add table public.public_reports; exception when duplicate_object then null; end;
end $$;

-- =====================================================================
-- Team inbox (added 10 Dec 2026; same as migrations-2026-12-10-team-inbox.sql)
-- =====================================================================
create table if not exists public.team_inbox (
  id          bigserial primary key,
  ref         text unique not null,
  kind        text not null default 'message',
  subject     text not null,
  name        text,
  email       text,
  phone       text,
  body        jsonb not null default '{}'::jsonb,
  text        text,
  page        text,
  status      text not null default 'new' check (status in ('new','in-progress','done')),
  note        text,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz,
  handled_by  uuid
);
create index if not exists team_inbox_time on public.team_inbox (created_at desc);
alter table public.team_inbox enable row level security;
drop policy if exists inbox_read   on public.team_inbox;
drop policy if exists inbox_update on public.team_inbox;
create policy inbox_read   on public.team_inbox for select using (public.is_staff());
create policy inbox_update on public.team_inbox for update using (public.is_staff()) with check (public.is_staff());
revoke all on public.team_inbox from anon;
grant select, update on public.team_inbox to authenticated;

-- The public sends through this function only. It checks sizes and slows down floods.
create or replace function public.submit_message(p jsonb)
returns text language plpgsql security definer set search_path = public as $$
declare v_ref text; v_kind text; v_email text; n int;
begin
  v_kind := case when p->>'kind' in ('message','subscription','parents','partner','compliance','concern') then p->>'kind' else 'message' end;
  if length(coalesce(p->>'subject','')) < 2 then raise exception 'Missing subject'; end if;
  if pg_column_size(coalesce(p->'body','{}'::jsonb)) > 20000 then raise exception 'Message too long'; end if;
  v_email := lower(left(coalesce(p->>'email',''), 200));
  select count(*) into n from public.team_inbox where created_at > now() - interval '10 minutes'
    and v_email <> '' and email = v_email;
  if n >= 8 then raise exception 'Too many messages. Please try again later.'; end if;
  select count(*) into n from public.team_inbox where created_at > now() - interval '10 minutes';
  if n >= 300 then raise exception 'Busy. Please try again shortly.'; end if;
  v_ref := 'M-' || upper(substr(md5(random()::text || clock_timestamp()::text), 1, 6));
  insert into public.team_inbox (ref, kind, subject, name, email, phone, body, text, page)
  values (v_ref, v_kind, left(p->>'subject', 200), left(p->>'name', 160), nullif(v_email,''),
          left(p->>'phone', 40), coalesce(p->'body','{}'::jsonb), left(p->>'text', 8000), left(p->>'page', 80));
  return v_ref;
end $$;
revoke execute on function public.submit_message(jsonb) from public;
grant execute on function public.submit_message(jsonb) to anon, authenticated;

do $$ begin
  begin alter publication supabase_realtime add table public.team_inbox; exception when duplicate_object then null; end;
end $$;

-- =====================================================================
-- Website prices (added 12 Dec 2026; same as migrations-2026-12-12-site-prices.sql)
-- =====================================================================
-- Safe to run more than once.
create table if not exists public.site_prices (
  id              text primary key default 'global' check (id = 'global'),
  prices          jsonb not null default '{}'::jsonb,
  updated_at      timestamptz not null default now(),
  updated_by      uuid,
  updated_by_name text
);
alter table public.site_prices enable row level security;
drop policy if exists prices_read  on public.site_prices;
drop policy if exists prices_admin on public.site_prices;
create policy prices_read  on public.site_prices for select using (true);
create policy prices_admin on public.site_prices for all using (public.is_admin()) with check (public.is_admin());
revoke all on public.site_prices from anon;
grant select on public.site_prices to anon;
grant select, insert, update on public.site_prices to authenticated;
