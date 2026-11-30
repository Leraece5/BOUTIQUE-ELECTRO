-- ============================================================
-- Transfert de la boutique vers le compte du client
-- À exécuter dans Supabase → SQL Editor → Run
--
-- Avant d'exécuter :
-- 1. Créer le compte du client dans Authentication → Users
--    (cocher « Auto Confirm User » si disponible).
-- 2. Remplacer les deux emails ci-dessous.
-- 3. Vérifier qu'il n'y a pas d'erreur dans le résultat.
--
-- Le script transfère :
--   - tous les produits de l'ancien compte vers le nouveau ;
--   - les paramètres de la boutique (nom + WhatsApp) vers le nouveau compte.
--
-- Les images restent dans le dossier Storage de l'ancien compte.
-- Elles restent visibles publiquement, mais le nouveau compte ne pourra
-- pas les supprimer via l'application (RLS Storage). Pour repartir propre :
--   1. se connecter avec le compte client ;
--   2. modifier chaque produit et réenvoyer l'image ;
--   3. supprimer les anciens fichiers dans Storage → product-images/<ancien_uuid>/.
-- ============================================================

do $$
declare
  old_email text := 'judeskpogan@gmail.com
  new_email text := 'meskangmarion@gmail.com';
  old_id uuid;
  new_id uuid;
  old_settings_id uuid;
  new_settings_id uuid;
  moved_products integer := 0;
begin
  select id into old_id
  from auth.users
  where lower(email) = lower(old_email);

  select id into new_id
  from auth.users
  where lower(email) = lower(new_email);

  if old_id is null then
    raise exception 'Compte admin actuel introuvable pour l''email %.', old_email;
  end if;

  if new_id is null then
    raise exception 'Compte client introuvable pour l''email %. Crée-le d''abord dans Authentication → Users.', new_email;
  end if;

  if old_id = new_id then
    raise exception 'Les deux emails correspondent au même compte.';
  end if;

  update public.products
  set owner_id = new_id
  where owner_id = old_id;

  get diagnostics moved_products = row_count;

  select id into old_settings_id
  from public.store_settings
  where owner_id = old_id
  limit 1;

  select id into new_settings_id
  from public.store_settings
  where owner_id = new_id
  limit 1;

  if old_settings_id is not null then
    if new_settings_id is not null then
      update public.store_settings
      set store_name = (
            select store_name
            from public.store_settings
            where id = old_settings_id
          ),
          whatsapp_number = (
            select whatsapp_number
            from public.store_settings
            where id = old_settings_id
          ),
          updated_at = now()
      where id = new_settings_id;

      delete from public.store_settings
      where id = old_settings_id;
    else
      update public.store_settings
      set owner_id = new_id
      where id = old_settings_id;
    end if;
  else
    raise notice 'Aucun réglage existant pour l''ancien compte. Le client devra configurer la boutique.';
  end if;

  raise notice 'Transfert terminé : % produit(s) transféré(s).', moved_products;
  raise notice 'Ancien compte : % (%)', old_email, old_id;
  raise notice 'Nouveau compte : % (%)', new_email, new_id;
end
$$;

-- Vérification après exécution :
-- select count(*) as produits from public.products
-- where owner_id = (select id from auth.users where lower(email) = lower('client@example.com'));
--
-- select store_name, whatsapp_number from public.store_settings
-- where owner_id = (select id from auth.users where lower(email) = lower('client@example.com'));
