-- Rescue4040 · 12 Dec 2026 · Website prices, set from the Admin Portal (#/prices)
-- One row ("global") holds every price the website shows for Protected Venue
-- and Cover my parents. Anyone may read it; only an administrator may change it.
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
