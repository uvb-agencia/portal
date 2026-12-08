-- UVB · Portal do Cliente — database, security rules and private storage
-- Run once in Supabase → SQL Editor.

-- ───────── Tables ─────────
create table if not exists public.admins (
  email text primary key check (email = lower(email))
);
insert into public.admins(email) values ('uniquevibrationalblueprint@gmail.com') on conflict do nothing;

create table if not exists public.clients (
  id uuid primary key default gen_random_uuid(),
  full_name text not null,
  email text unique check (email is null or email = lower(email)),
  phone text,
  notes text,
  created_at timestamptz not null default now()
);

create table if not exists public.deliveries (
  id uuid primary key default gen_random_uuid(),
  client_id uuid not null references public.clients(id) on delete cascade,
  title text not null default 'Entrega de vídeos',
  description text,
  total_amount_mt integer not null default 0 check (total_amount_mt >= 0),
  status text not null default 'entregue' check (status in ('em_producao','entregue')),
  ordered_at date,
  delivered_at date,
  created_at timestamptz not null default now()
);

create table if not exists public.payments (
  id uuid primary key default gen_random_uuid(),
  delivery_id uuid not null references public.deliveries(id) on delete cascade,
  amount_mt integer not null check (amount_mt > 0),
  method text not null default 'M-Pesa' check (method in ('M-Pesa','e-Mola','Transferência bancária','Numerário','Outro')),
  paid_at date not null default current_date,
  note text,
  created_at timestamptz not null default now()
);

create table if not exists public.videos (
  id uuid primary key default gen_random_uuid(),
  delivery_id uuid not null references public.deliveries(id) on delete cascade,
  title text not null,
  subtitle text,
  sort_order integer not null default 1,
  duration_seconds numeric,
  width integer,
  height integer,
  file_size_bytes bigint,
  final_path text,
  preview_path text,
  poster_path text,
  created_at timestamptz not null default now()
);

create table if not exists public.download_events (
  id uuid primary key default gen_random_uuid(),
  video_id uuid not null references public.videos(id) on delete cascade,
  email text,
  created_at timestamptz not null default now()
);

create index if not exists deliveries_client_idx on public.deliveries(client_id);
create index if not exists payments_delivery_idx on public.payments(delivery_id);
create index if not exists videos_delivery_idx on public.videos(delivery_id);

-- ───────── API access (rows are still protected by the security rules below) ─────────
grant usage on schema public to anon, authenticated;
grant select, insert, update, delete on public.clients, public.deliveries, public.payments, public.videos to authenticated;
grant select on public.admins to authenticated;
grant select, insert on public.download_events to authenticated;

-- ───────── Helper functions ─────────
create or replace function public.jwt_email() returns text
language sql stable as $$ select lower(coalesce(auth.jwt() ->> 'email', '')) $$;

create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.admins a where a.email = public.jwt_email())
$$;

create or replace function public.my_client_id() returns uuid
language sql stable security definer set search_path = public as $$
  select c.id from public.clients c where c.email = public.jwt_email() limit 1
$$;

create or replace function public.delivery_paid_mt(d uuid) returns integer
language sql stable security definer set search_path = public as $$
  select coalesce(sum(p.amount_mt),0)::int from public.payments p where p.delivery_id = d
$$;

create or replace function public.delivery_is_paid(d uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select coalesce((select public.delivery_paid_mt(d) >= x.total_amount_mt from public.deliveries x where x.id = d), false)
$$;

-- Lets the login page know whether to send a code (only registered clients and the admin get one).
create or replace function public.can_request_access(p_email text) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.clients where email = lower(trim(p_email)))
      or exists (select 1 from public.admins where email = lower(trim(p_email)))
$$;
grant execute on function public.can_request_access(text) to anon, authenticated;
grant execute on function public.is_admin(), public.my_client_id(), public.jwt_email(), public.delivery_paid_mt(uuid), public.delivery_is_paid(uuid) to authenticated;

-- ───────── Row level security ─────────
alter table public.admins enable row level security;
alter table public.clients enable row level security;
alter table public.deliveries enable row level security;
alter table public.payments enable row level security;
alter table public.videos enable row level security;
alter table public.download_events enable row level security;

drop policy if exists admins_admin on public.admins;
create policy admins_admin on public.admins for select to authenticated using (public.is_admin());

drop policy if exists clients_admin on public.clients;
create policy clients_admin on public.clients for all to authenticated using (public.is_admin()) with check (public.is_admin());
drop policy if exists clients_self on public.clients;
create policy clients_self on public.clients for select to authenticated using (email = public.jwt_email());

drop policy if exists deliveries_admin on public.deliveries;
create policy deliveries_admin on public.deliveries for all to authenticated using (public.is_admin()) with check (public.is_admin());
drop policy if exists deliveries_self on public.deliveries;
create policy deliveries_self on public.deliveries for select to authenticated using (client_id = public.my_client_id());

drop policy if exists payments_admin on public.payments;
create policy payments_admin on public.payments for all to authenticated using (public.is_admin()) with check (public.is_admin());
drop policy if exists payments_self on public.payments;
create policy payments_self on public.payments for select to authenticated
  using (exists (select 1 from public.deliveries d where d.id = delivery_id and d.client_id = public.my_client_id()));

drop policy if exists videos_admin on public.videos;
create policy videos_admin on public.videos for all to authenticated using (public.is_admin()) with check (public.is_admin());
drop policy if exists videos_self on public.videos;
create policy videos_self on public.videos for select to authenticated
  using (exists (select 1 from public.deliveries d where d.id = delivery_id and d.client_id = public.my_client_id()));

drop policy if exists downloads_admin on public.download_events;
create policy downloads_admin on public.download_events for select to authenticated using (public.is_admin());
drop policy if exists downloads_self_insert on public.download_events;
create policy downloads_self_insert on public.download_events for insert to authenticated
  with check (email = public.jwt_email() and exists (
    select 1 from public.videos v join public.deliveries d on d.id = v.delivery_id
    where v.id = video_id and d.client_id = public.my_client_id() and public.delivery_is_paid(d.id)));

-- ───────── Private storage ─────────
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('deliveries','deliveries', false, 52428800, array['video/mp4','video/quicktime','image/jpeg','image/png'])
on conflict (id) do update set public = false, file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "uvb admin all" on storage.objects;
create policy "uvb admin all" on storage.objects for all to authenticated
  using (bucket_id = 'deliveries' and public.is_admin())
  with check (bucket_id = 'deliveries' and public.is_admin());

-- Clients may read their own posters and previews; the final file only once the delivery is fully paid.
drop policy if exists "uvb client read" on storage.objects;
create policy "uvb client read" on storage.objects for select to authenticated
  using (bucket_id = 'deliveries' and exists (
    select 1 from public.videos v join public.deliveries d on d.id = v.delivery_id
    where d.client_id = public.my_client_id()
      and (storage.objects.name = v.poster_path
        or storage.objects.name = v.preview_path
        or (storage.objects.name = v.final_path and public.delivery_is_paid(d.id)))));

-- Keep-alive ping target (free projects pause after a week without activity).
create or replace function public.ping() returns text language sql stable as $$ select 'ok' $$;
grant execute on function public.ping() to anon;
