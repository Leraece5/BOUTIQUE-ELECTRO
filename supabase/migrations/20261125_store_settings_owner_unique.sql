-- Corrige l'erreur Postgres 42P10 :
-- « there is no unique or exclusion constraint matching the ON CONFLICT
-- specification » sur store_settings.owner_id.
--
-- À exécuter dans Supabase → SQL Editor → Run.

create unique index if not exists store_settings_owner_id_key
  on public.store_settings (owner_id);

-- Crée les réglages manquants pour les comptes admin déjà existants.
insert into public.store_settings (owner_id, store_name)
select u.id, 'Ma boutique'
from auth.users u
where not exists (
  select 1 from public.store_settings s where s.owner_id = u.id
);
