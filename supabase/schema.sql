-- NutriLog: datos privados por usuario. Se ejecuta en Supabase → SQL Editor.
create table public.food_entries (
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  id      text not null check (length(id) between 1 and 64),
  day     date not null,
  data    jsonb not null check (pg_column_size(data) < 4000),
  primary key (user_id, id)
);

create table public.water_days (
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  day     date not null,
  ml      integer not null check (ml between 0 and 50000),
  primary key (user_id, day)
);

create table public.profiles (
  user_id uuid primary key default auth.uid() references auth.users on delete cascade,
  data    jsonb not null check (pg_column_size(data) < 4000)
);

-- Análisis de fotos hechos cada día. Solo lo toca consume_scan().
create table public.scan_usage (
  user_id uuid not null references auth.users on delete cascade,
  day     date not null,
  count   integer not null default 1,
  primary key (user_id, day)
);

alter table public.food_entries enable row level security;
alter table public.water_days   enable row level security;
alter table public.profiles     enable row level security;
alter table public.scan_usage   enable row level security;

revoke all on public.food_entries, public.water_days, public.profiles, public.scan_usage from anon, authenticated;
grant select, insert, update, delete on public.food_entries, public.water_days, public.profiles to authenticated;

create policy "Solo lo propio" on public.food_entries for all to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "Solo lo propio" on public.water_days for all to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "Solo lo propio" on public.profiles for all to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

-- Gasta un análisis del usuario. Devuelve false si ya ha hecho 50 hoy.
create function public.consume_scan() returns boolean
language plpgsql security definer set search_path = '' as $$
declare used integer;
begin
  if auth.uid() is null then raise exception 'Sin sesión' using errcode = '42501'; end if;
  insert into public.scan_usage as u (user_id, day)
  values (auth.uid(), (now() at time zone 'Europe/Madrid')::date)
  on conflict (user_id, day) do update set count = u.count + 1 where u.count < 50
  returning count into used;
  return used is not null;
end $$;

revoke execute on function public.consume_scan() from public, anon;
grant execute on function public.consume_scan() to authenticated;

-- Borra la cuenta de quien la llama; sus datos se borran en cascada.
create or replace function public.delete_account() returns void
language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null then raise exception 'Sin sesión' using errcode = '42501'; end if;
  delete from auth.users where id = auth.uid();
end $$;

revoke execute on function public.delete_account() from public, anon;
grant execute on function public.delete_account() to authenticated;
