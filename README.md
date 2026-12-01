# BâtiCore — pilotage 360° pour entreprise du BTP

Application web (desktop, tablette, mobile chantier) qui centralise la gestion d'une PME du BTP : chantiers, devis, situations de travaux, planning, équipes, sous-traitants, QSE, GED, automatisations et assistant IA.
Entreprise de démo : **Batisud Construction** (Var, 42 salariés).

> État : **Phases 1 & 2 livrées** — design system Glass Light, auth + rôles + RLS, schéma complet (62 tables), données de démo sur 18 mois,
> module **Chantiers** (liste en 4 vues + fiche en 13 onglets). Les autres modules arrivent phase par phase (voir « Feuille de route »).

## Démarrage rapide (mode démo, sans backend)

```bash
npm install
npm run dev
```

Ouvrir http://localhost:3000 → écran de connexion → **« Se connecter en tant que… »**.
Sans variables Supabase, l'app tourne en **mode démo autonome** : session signée HMAC dans un cookie, aucune base requise.

## Comptes de démo

| Rôle | E-mail | Nom |
|---|---|---|
| Dirigeant | dirigeant@batisud.demo | Philippe Arnaud |
| Conducteur de travaux | conducteur@batisud.demo | Julien Ferrand |
| Chef de chantier | chef@batisud.demo | Karim Benali |
| Assistante admin. & compta | compta@batisud.demo | Sandrine Morel |
| Compagnon | ouvrier@batisud.demo | Lucas Giraud |
| Client (portail) | client@batisud.demo | Claire Lemoine — Villa Lemoine |
| Sous-traitant (portail) | soustraitant@batisud.demo | Marc Olivieri — Olivieri Étanchéité |

Mot de passe commun : `Batisud2026!`

## Données

Une **source unique** génère les données de démo : `src/lib/demo/seed/generate.ts` (déterministe, dates relatives au jour courant).

| Usage | Comment |
|---|---|
| Mode démo (sans backend) | le jeu est généré en mémoire au démarrage (~150 ms) ; les règles RLS sont reproduites par `src/lib/data/scope.ts` |
| Supabase | `supabase/seed.sql` est produit par `npm run db:seed:generate` (≈ 11 300 lignes) |

Contenu : 42 salariés, 60 clients, 35 chantiers (tous statuts, dont 3 en dérive budgétaire, 2 en retard, 1 avec accident, 4 en levée de réserves),
120 devis (≈ 33 % signés), 301 factures sur 18 mois dont 12 en retard, 183 situations, 15 sous-traitants dont 3 non conformes,
25 engins dont 2 en VGP dépassée, ~500 rapports journaliers, ~800 photos (placeholders générés), 1 100 événements d'historique.
Ces invariants sont vérifiés par `tests/unit/demo-dataset.test.ts`.

## Avec Supabase

1. Local : `npx supabase start` (Docker requis) — les migrations `supabase/migrations/000*.sql` et `supabase/seed.sql` sont appliquées automatiquement.
   Cloud : créer un projet, exécuter les 3 migrations dans l'ordre puis `supabase/seed.sql` dans l'éditeur SQL.
   Régénérer le seed (dates « fraîches ») : `npm run db:seed:generate`.
2. Copier `.env.example` en `.env.local` et renseigner :

| Variable | Rôle |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` / `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Active le mode Supabase (Auth + RLS) |
| `SUPABASE_SERVICE_ROLE_KEY` | Jobs serveur (phases 8–9) |
| `DATABASE_URL` | Drizzle (`npm run db:generate`) |
| `DEMO_SESSION_SECRET` | Secret HMAC du cookie en mode démo (≥ 32 caractères en prod) |
| `ANTHROPIC_API_KEY`, `RESEND_API_KEY`, `YOUSIGN_API_KEY`, `N8N_WEBHOOK_SECRET` | Phases suivantes |

Le rôle principal d'un utilisateur est recopié par trigger dans `auth.users.raw_app_meta_data.role`, lu par le middleware sans requête supplémentaire.

## Scripts

| Commande | Effet |
|---|---|
| `npm run dev` | Serveur de dev |
| `npm run build` / `npm start` | Build et serveur de production |
| `npm run lint` · `npm run typecheck` | ESLint · TypeScript strict |
| `npm test` | Tests unitaires Vitest |
| `npm run db:seed:generate` | Régénère `supabase/seed.sql` depuis le générateur de démo |
| `npm run format` | Prettier |

## Déploiement Vercel + Supabase

1. Importer le dépôt dans Vercel (framework Next.js détecté).
2. Renseigner les variables d'environnement ci-dessus (Production + Preview).
3. Appliquer migration + seed sur le projet Supabase.
4. Dans Supabase Auth → URL Configuration, ajouter le domaine Vercel.

La carte utilise les tuiles claires CARTO Positron (`*.basemaps.cartocdn.com`, sans clé) ; le worker MapLibre est copié dans `public/vendor` au `postinstall`.

## Architecture

```
src/app/(auth)/login         connexion + connexion rapide par rôle (server actions)
src/app/(app)/…              layout protégé : sidebar, topbar, ⌘K, barre mobile
src/app/(app)/design-system  vitrine des composants
src/components/ui            primitives re-thémées Glass Light (Radix + CVA)
src/components/kpi           carte KPI, jauge de marge, double barre, timeline, sparkline
src/lib/auth                 rôles, matrice d'accès, session (Supabase ou démo)
src/app/(app)/chantiers      liste 4 vues + fiche chantier [id]?tab=…
src/components/projects      vues (tableau, cartes, carte MapLibre, Kanban), onglets de la fiche
src/lib/domain               référentiels, calculs métier purs (marge, santé, conformité)
src/lib/data                 accès aux données (démo mémoire ou Supabase), repository chantiers
src/lib/demo/seed            générateur de données de démo (source unique)
src/db/schema                schéma Drizzle (62 tables)
supabase/migrations          0001 fondations · 0002 schéma métier · 0003 RLS, triggers, vues KPI
scripts/                     génération du seed SQL, copie du worker MapLibre
tests/unit                   Vitest
```

## Feuille de route

1. ✅ Fondations
2. ✅ Données & chantiers — schéma complet, seed 18 mois, module Chantiers
3. Dashboard par rôle
4. Commercial & facturation
5. Planning & ressources
6. Terrain mobile / PWA hors ligne
7. Achats, stocks, matériel, sous-traitants, QSE, GED
8. Automatisations (27 règles + webhooks n8n)
9. IA (Claude)
10. Portail client, rapports, tests E2E, audit perf/a11y
