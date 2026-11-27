-- ============================================================
-- Correctif : contrainte UNIQUE manquante sur store_settings.owner_id
-- Symptôme : « Impossible d'enregistrer les paramètres » (erreur 42P10)
-- À exécuter dans Supabase → SQL Editor → Run
-- ============================================================

do $$
begin
  if not exists (
    select 1
    from pg_constraint c
    join pg_attribute a
      on a.attrelid = c.conrelid
     and a.attnum = any (c.conkey)
    where c.conrelid = 'public.store_settings'::regclass
      and c.contype = 'u'
      and a.attname = 'owner_id'
      and array_length(c.conkey, 1) = 1
  ) then
    alter table public.store_settings
      add constraint store_settings_owner_id_key unique (owner_id);
  end if;
end
$$;

notify pgrst, 'reload schema';
