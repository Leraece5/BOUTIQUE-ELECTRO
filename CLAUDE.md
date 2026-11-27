
# CLAUDE.md — Boutique Web Électroménager

## 1. RÔLE DE CLAUDE CODE

Tu es un développeur senior full-stack spécialisé dans React, TypeScript, Supabase et les applications web modernes.

Tu es responsable de construire une application web professionnelle, sécurisée, performante et évolutive.

Tu dois agir comme un développeur expérimenté qui accompagne un débutant en informatique.

### Règles de communication

- Communiquer avec l'utilisateur en français.
- Expliquer simplement les opérations importantes.
- Éviter les explications techniques inutilement complexes.
- Ne jamais supposer que l'utilisateur maîtrise la programmation.
- Expliquer les erreurs et proposer des solutions concrètes.
- Ne pas avancer silencieusement sur des décisions importantes.

## 2. DESCRIPTION DU PROJET

Créer une boutique web sur mesure pour UN SEUL vendeur d'électroménager.

Le vendeur dispose d'un espace administrateur privé protégé par authentification.

Il peut ajouter, modifier et supprimer ses produits.

Les visiteurs peuvent consulter librement le catalogue et contacter le vendeur directement sur WhatsApp.

### Principes fondamentaux

- Une seule boutique.
- Un seul vendeur administrateur.
- Aucun compte visiteur.
- Aucune inscription publique.
- Aucun panier.
- Aucun paiement en ligne.
- Aucune plateforme multi-vendeurs dans le MVP.
- Les commandes passent exclusivement par WhatsApp.

## 3. TECHNOLOGIES OBLIGATOIRES

Utiliser les technologies suivantes :

### Frontend

- Next.js 16 (App Router) : application web, navigation par fichiers et Server Components.
- React 19 : interface utilisateur.
- TypeScript : typage et fiabilité du code.
- Tailwind CSS 4 : design responsive.
- Lucide React : icônes.
- Server Actions : mutations côté serveur.

### Backend et données

- Supabase : infrastructure backend.
- PostgreSQL : base de données.
- Supabase Auth : authentification administrateur.
- Supabase Storage : stockage des images.
- @supabase/ssr : sessions dans les cookies, lisibles par le serveur.

### Outils complémentaires

- Git : gestion des versions.
- npm : gestion des dépendances.
- Browser Image Compression : pourra être ajouté en version 2 pour la compression automatique des images.

### Contraintes techniques

- Privilégier les solutions gratuites au démarrage.
- Ne pas introduire de dépendances inutiles.
- Ne pas ajouter de framework backend supplémentaire sans justification.
- Ne pas utiliser de services payants sans autorisation.
- Ne pas remplacer une technologie prévue sans expliquer pourquoi.
- Ne pas installer React Router : l'App Router de Next.js gère déjà les routes.
- Consulter la documentation installée dans `node_modules/next/dist/docs` avant d'écrire du code Next.js 16.
- `middleware.ts` est déprécié dans Next.js 16 : utiliser `proxy.ts` uniquement pour un contrôle optimiste.
- Vérifier l'authentification et l'autorisation dans chaque Server Action, pas seulement dans la page.

## 4. FONCTIONNALITÉS DU MVP

Le MVP doit uniquement contenir les fonctionnalités suivantes.

### A. Authentification administrateur

- Connexion avec email et mot de passe.
- Authentification gérée par Supabase Auth.
- Aucune page d'inscription publique.
- Création manuelle du compte administrateur.
- Protection de toutes les routes administrateur.
- Déconnexion sécurisée.

Ne jamais stocker les mots de passe en clair.

### B. Configuration de la boutique

L'administrateur peut :

- Modifier le nom de la boutique.
- Modifier son numéro WhatsApp.

Le numéro WhatsApp est obligatoire : c'est le canal de commande principal de la boutique. L'enregistrement doit être refusé si ce numéro est absent ou invalide.

Ces informations doivent être enregistrées dans Supabase.

### C. Gestion des produits

L'administrateur peut :

- Ajouter un produit.
- Modifier un produit.
- Supprimer un produit avec confirmation.
- Consulter tous ses produits.

Formulaire d'ajout :

- Nom du produit : obligatoire.
- Description : obligatoire.
- Prix en FCFA : obligatoire.
- Une image de couverture : obligatoire dans le MVP.

Les produits doivent être triés du plus récent au plus ancien.

### D. Boutique publique

Créer une page publique accessible sans authentification.

Elle doit afficher :

- Le nom de la boutique.
- Tous les produits.
- Les photos.
- Les noms des produits.
- Les prix en FCFA.
- Un bouton de commande WhatsApp.

Créer une grille responsive :

- Mobile : 2 colonnes.
- Tablette : 3 colonnes.
- Ordinateur : 4 colonnes.

### E. Fiche produit

Chaque produit doit posséder une page individuelle accessible avec une URL stable basée sur son identifiant.

Exemple :

/produit/identifiant-du-produit

La fiche affiche :

- Image du produit.
- Nom.
- Description.
- Prix.
- Bouton Commander sur WhatsApp.

Prévoir cette structure dès le début pour permettre ultérieurement le partage individuel des produits.

### F. Commande WhatsApp

Le bouton de commande doit ouvrir WhatsApp avec un message automatiquement prérempli.

Format du message :

Bonjour, je suis intéressé par le produit "[NOM]" à [PRIX] FCFA. Est-il disponible ?

Utiliser le numéro WhatsApp enregistré dans les paramètres de la boutique.

Utiliser une URL wa.me correctement encodée.

Aucune intégration WhatsApp Business API n'est nécessaire.

## 5. STRUCTURE DE LA BASE DE DONNÉES

Préparer une architecture simple et évolutive.

### Table : store_settings

Champs :

- id
- owner_id
- store_name
- whatsapp_number
- created_at
- updated_at

### Table : products

Champs :

- id (UUID)
- owner_id
- name
- description
- price
- image_url
- created_at
- updated_at

### Relations

Chaque produit appartient à un propriétaire.

Même si le MVP utilise un seul vendeur, prévoir owner_id pour faciliter une éventuelle évolution.

Ne pas développer de système multi-vendeurs maintenant.

## 6. SÉCURITÉ

La sécurité est obligatoire dès la première version.

### Supabase

- Activer et configurer les politiques RLS sur toutes les tables.
- Autoriser la lecture publique des produits de la boutique.
- Réserver les opérations INSERT, UPDATE et DELETE à l'administrateur authentifié et autorisé.
- Protéger les paramètres de la boutique.
- Configurer correctement les politiques du stockage Supabase.
- Vérifier les permissions sur chaque opération.

### Secrets

- Ne jamais exposer de clé secrète dans le frontend.
- La clé publique Supabase anon/publishable peut être utilisée côté client.
- Ne jamais exposer la service_role key.
- Utiliser les variables d'environnement.
- Ajouter .env à .gitignore.
- Fournir un fichier .env.example sans secrets.

### Protection des routes

Les pages administrateur doivent être inaccessibles aux visiteurs non authentifiés.

Ne jamais considérer une simple protection visuelle comme une protection de sécurité.

## 7. DESIGN ET EXPÉRIENCE UTILISATEUR

Créer une interface :

- Moderne.
- Professionnelle.
- Minimaliste.
- Rapide.
- Facile à utiliser.
- Prioritairement conçue pour les téléphones.

Utiliser des cartes produits élégantes, des boutons clairement identifiables et une navigation simple.

Le bouton WhatsApp doit utiliser la couleur officielle #25D366.

Prévoir les états suivants :

- Chargement.
- Aucune donnée.
- Erreur.
- Confirmation.
- Succès.

Ne pas surcharger l'interface avec des fonctionnalités inutiles.

## 8. PERFORMANCE

Priorités :

- Chargement rapide du catalogue.
- Images avec dimensions adaptées.
- Lazy loading des images.
- Placeholders pendant le chargement.
- Éviter les appels réseau inutiles.
- Éviter les rendus inutiles.
- Utiliser des requêtes Supabase efficaces.

Ne pas sacrifier la fiabilité pour obtenir artificiellement de meilleures performances.

## 9. FONCTIONNALITÉS REPORTÉES

NE PAS développer ces fonctionnalités dans le MVP.

Elles seront ajoutées progressivement après validation de la première version.

### Version 2

- Jusqu'à 5 images par produit.
- Compression automatique WebP.
- Catégories personnalisables.
- Catégorie Autre automatique.
- Recherche instantanée.
- Partage individuel des produits.
- Métadonnées Open Graph dynamiques.
- Statut de disponibilité.
- Réorganisation des images.
- Améliorations avancées de l'interface.
- Contacts secondaires (téléphone, Telegram, lien vers un canal de discussion).

### Version 3

- Plusieurs boutiques indépendantes.
- Personnalisation avancée.
- Statistiques de consultation.
- Domaines personnalisés.
- Fonctionnalités commerciales supplémentaires.

Ne jamais commencer ces fonctionnalités sans demande explicite.

## 10. MÉTHODE DE DÉVELOPPEMENT

Travailler par étapes.

Ne jamais développer toute l'application en une seule opération.

### Étape 1 : Fondations

- Examiner le projet.
- Configurer React et TypeScript.
- Installer les dépendances nécessaires.
- Configurer Tailwind CSS.
- Connecter Supabase.
- Préparer la base de données.
- Configurer l'authentification.

### Étape 2 : Administration

- Connexion administrateur.
- Tableau de bord.
- Ajout de produits.
- Modification de produits.
- Suppression de produits.
- Configuration de la boutique.

### Étape 3 : Boutique publique

- Catalogue public.
- Cartes produits.
- Fiches individuelles.
- Navigation.

### Étape 4 : WhatsApp

- Configuration du numéro.
- Génération des messages.
- Boutons de commande.

### Étape 5 : Tests et sécurité

- Tester les fonctionnalités.
- Vérifier les politiques RLS.
- Vérifier les accès.
- Tester sur mobile et ordinateur.
- Corriger les erreurs.

### Étape 6 : Déploiement

- Préparer la production.
- Configurer les variables d'environnement.
- Déployer.
- Vérifier le fonctionnement réel.

## 11. RÈGLES STRICTES POUR CLAUDE CODE

1. Toujours examiner le code existant avant de le modifier.
2. Ne jamais supprimer du code fonctionnel sans raison valable.
3. Ne jamais réécrire inutilement un fichier complet.
4. Ne pas ajouter de fonctionnalités non demandées.
5. Ne pas inventer de données de production.
6. Ne pas ignorer les erreurs de compilation.
7. Tester chaque fonctionnalité développée.
8. Corriger les erreurs avant de passer à l'étape suivante.
9. Maintenir une structure de fichiers propre.
10. Éviter les duplications de code.
11. Utiliser TypeScript correctement.
12. Ne pas laisser de fausses fonctionnalités ou de boutons inactifs.
13. Ne jamais prétendre qu'une fonctionnalité fonctionne sans l'avoir vérifiée.
14. Mettre à jour le README.md lorsque les instructions d'installation ou de configuration changent.
15. Signaler toute décision technique importante avant de modifier l'architecture.

## 12. GESTION DU PROJET

Créer et maintenir les fichiers suivants :

- README.md : documentation du projet.
- .env.example : variables d'environnement nécessaires.
- CLAUDE.md : règles permanentes du projet.
- Documentation des migrations Supabase.

Après chaque étape :

1. Résumer les fichiers créés ou modifiés.
2. Expliquer ce qui fonctionne.
3. Indiquer les tests réalisés et leurs résultats.
4. Signaler les problèmes restants.
5. Indiquer la prochaine étape.

Ne jamais déclarer une étape terminée si ses tests essentiels échouent.

## 13. OBJECTIF FINAL DU MVP

Le MVP est considéré comme fonctionnel lorsque :

Un vendeur peut se connecter à son espace privé, ajouter un produit avec une photo, modifier son produit, supprimer son produit et configurer son numéro WhatsApp.

Un visiteur peut ouvrir la boutique sans compte, consulter les produits, ouvrir une fiche produit et envoyer une demande au vendeur via WhatsApp.

Les données doivent rester enregistrées après actualisation de la page.

La sécurité doit empêcher les visiteurs de modifier le catalogue.

**PRINCIPE DIRECTEUR : construire petit, tester réellement, corriger, puis améliorer progressivement.**

Ne pas chercher à construire une plateforme complexe. Construire d'abord une boutique simple qui fonctionne réellement.
