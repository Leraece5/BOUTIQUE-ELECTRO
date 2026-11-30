-- ============================================================
-- Boutique Web Électroménager — schéma Supabase (MVP)
-- À exécuter une seule fois dans : Supabase → SQL Editor → Run
-- ============================================================

-- 1. Tables ---------------------------------------------------

create table if not exists public.store_settings (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null unique references auth.users (id) on delete cascade,
  store_name text not null default 'Ma boutique',
  whatsapp_number text,
  logo_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Si la table existait déjà sans contrainte unique (ancienne version du
-- schéma), on l'ajoute : le trigger handle_new_user et les upserts en ont
-- besoin (erreur Postgres 42P10 sinon).
create unique index if not exists store_settings_owner_id_key
  on public.store_settings (owner_id);

create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users (id) on delete cascade,
  name text not null,
  description text not null,
  price integer not null check (price >= 0),
  image_url text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists products_owner_id_idx on public.products (owner_id);
create index if not exists products_created_at_idx on public.products (created_at desc);

-- 2. updated_at automatique -----------------------------------

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists products_set_updated_at on public.products;
create trigger products_set_updated_at
before update on public.products
for each row execute function public.set_updated_at();

drop trigger if exists store_settings_set_updated_at on public.store_settings;
create trigger store_settings_set_updated_at
before update on public.store_settings
for each row execute function public.set_updated_at();

-- 3. Création automatique des réglages à l'inscription admin ---

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.store_settings (owner_id, store_name)
  values (new.id, 'Ma boutique')
  on conflict (owner_id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_user();

-- 4. Sécurité RLS ---------------------------------------------

alter table public.products enable row level security;
alter table public.store_settings enable row level security;

-- Rend le script rejouable sans erreur
drop policy if exists "products_public_read" on public.products;
drop policy if exists "store_settings_public_read" on public.store_settings;
drop policy if exists "products_owner_insert" on public.products;
drop policy if exists "products_owner_update" on public.products;
drop policy if exists "products_owner_delete" on public.products;
drop policy if exists "store_settings_owner_insert" on public.store_settings;
drop policy if exists "store_settings_owner_update" on public.store_settings;

-- Catalogue et infos boutique : lecture publique
create policy "products_public_read"
on public.products for select
to anon, authenticated
using (true);

create policy "store_settings_public_read"
on public.store_settings for select
to anon, authenticated
using (true);

-- Écritures réservées au propriétaire authentifié
create policy "products_owner_insert"
on public.products for insert
to authenticated
with check (auth.uid() = owner_id);

create policy "products_owner_update"
on public.products for update
to authenticated
using (auth.uid() = owner_id)
with check (auth.uid() = owner_id);

create policy "products_owner_delete"
on public.products for delete
to authenticated
using (auth.uid() = owner_id);

create policy "store_settings_owner_insert"
on public.store_settings for insert
to authenticated
with check (auth.uid() = owner_id);

create policy "store_settings_owner_update"
on public.store_settings for update
to authenticated
using (auth.uid() = owner_id)
with check (auth.uid() = owner_id);

-- 5. Stockage des images (bucket public) ----------------------
-- Chemins attendus : product-images/<owner_id>/<fichier>

insert into storage.buckets (id, name, public)
values ('product-images', 'product-images', true)
on conflict (id) do update set public = true;

drop policy if exists "product_images_public_read" on storage.objects;
drop policy if exists "product_images_owner_insert" on storage.objects;
drop policy if exists "product_images_owner_update" on storage.objects;
drop policy if exists "product_images_owner_delete" on storage.objects;

create policy "product_images_public_read"
on storage.objects for select
to anon, authenticated
using (bucket_id = 'product-images');

create policy "product_images_owner_insert"
on storage.objects for insert
to authenticated
with check (
  bucket_id = 'product-images'
  and (storage.foldername(name))[1] = auth.uid()::text
);

create policy "product_images_owner_update"
on storage.objects for update
to authenticated
using (
  bucket_id = 'product-images'
  and (storage.foldername(name))[1] = auth.uid()::text
);

create policy "product_images_owner_delete"
on storage.objects for delete
to authenticated
using (
  bucket_id = 'product-images'
  and (storage.foldername(name))[1] = auth.uid()::text
);
