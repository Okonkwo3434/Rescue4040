-- Rescue4040 · 10 Dec 2026 · Team inbox (support@rescue4040.com on the website)
-- Every form on the site, every plan sign-up and every Cover my parents request
-- lands here. Approved staff read it at #/inbox. Safe to run more than once.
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
