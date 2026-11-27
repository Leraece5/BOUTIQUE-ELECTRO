# Boutique Web Électroménager

Vitrine pour un seul vendeur d'électroménager : catalogue public, fiches produits et commandes par WhatsApp. L'administrateur gère les produits depuis un espace privé.

## Technologies

- Next.js 16 (App Router), React 19, TypeScript
- Tailwind CSS 4, Lucide React
- Supabase (Auth, PostgreSQL, Storage) avec `@supabase/ssr`

## Installation

```bash
npm install
cp .env.example .env.local
```

Renseignez dans `.env.local` les valeurs du projet Supabase :

```text
NEXT_PUBLIC_SUPABASE_URL=https://votre-projet.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=votre-cle-publishable
```

La clé `publishable` peut être utilisée côté client. La clé `service_role` ne doit jamais être placée dans le projet.

## Configuration de Supabase

1. Ouvrir le projet Supabase, puis **SQL Editor**.
2. Copier le contenu de `supabase_schema.sql` (à la racine du dossier du projet) et l'exécuter.
3. Si le projet avait déjà été configuré avec une version antérieure du schéma, exécuter aussi `supabase/migrations/20261125_store_settings_owner_unique.sql`.
4. Créer le compte administrateur dans **Authentication → Users → Add user** (email + mot de passe). Aucune inscription publique n'est prévue.
5. Vérifier que le bucket `product-images` existe et qu'il est public.

## Utilisation

1. Se connecter sur `/login` avec le compte administrateur.
2. Renseigner le nom de la boutique et le **numéro WhatsApp (obligatoire)** dans `/admin/parametres`.
3. Ajouter des produits avec une photo depuis `/admin/produits/nouveau`.
4. La boutique publique est disponible sur `/` et chaque produit sur `/produit/<id>`.

## Commandes

```bash
npm run dev     # serveur de développement, http://localhost:3000
npm run lint    # vérification du code
npm run build   # compilation de production
npm start       # serveur de production
```

## État du projet

- [x] Fondations Next.js, configuration Supabase et schéma de base de données
- [x] Clients Supabase navigateur/serveur, couche d'accès aux données et protection serveur
- [x] Connexion administrateur, déconnexion et protection des routes
- [x] Gestion des produits (ajout, modification, suppression, image) et paramètres de la boutique
- [x] Catalogue public, fiches produits et boutons WhatsApp
- [ ] Contacts secondaires (téléphone, Telegram, lien de canal) — reporté
