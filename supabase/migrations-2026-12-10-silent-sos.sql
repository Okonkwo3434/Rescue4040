-- Rescue4040 · 10 Dec 2026 · Silent SOS (*4040# and coded SMS)
-- Safe to run more than once. Already included in schema.sql for new projects.
alter table public.public_reports add column if not exists silent boolean not null default false;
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
revoke execute on function public.submit_report(jsonb) from public;
grant execute on function public.submit_report(jsonb) to anon, authenticated;
