# BâtiCore — pilotage 360° pour entreprise du BTP

Application web (desktop, tablette, mobile chantier) qui centralise la gestion d'une PME du BTP : chantiers, devis, situations de travaux, planning, équipes, sous-traitants, QSE, GED, automatisations et assistant IA.
Entreprise de démo : **Batisud Construction** (Var, 42 salariés).

> État : **Phase 1 — Fondations** livrée (design system Glass Light, layout, ⌘K, auth + rôles + RLS, page `/design-system`).
> Les modules métier arrivent phase par phase (voir « Feuille de route »).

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

## Avec Supabase

1. Local : `npx supabase start` (Docker requis) — la migration `supabase/migrations/0001_foundations.sql` et `supabase/seed.sql` sont appliquées automatiquement.
   Cloud : créer un projet, exécuter la migration puis le seed dans l'éditeur SQL.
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
| `npm run format` | Prettier |

## Déploiement Vercel + Supabase

1. Importer le dépôt dans Vercel (framework Next.js détecté).
2. Renseigner les variables d'environnement ci-dessus (Production + Preview).
3. Appliquer migration + seed sur le projet Supabase.
4. Dans Supabase Auth → URL Configuration, ajouter le domaine Vercel.

## Architecture

```
src/app/(auth)/login         connexion + connexion rapide par rôle (server actions)
src/app/(app)/…              layout protégé : sidebar, topbar, ⌘K, barre mobile
src/app/(app)/design-system  vitrine des composants
src/components/ui            primitives re-thémées Glass Light (Radix + CVA)
src/components/kpi           carte KPI, jauge de marge, double barre, timeline, sparkline
src/lib/auth                 rôles, matrice d'accès, session (Supabase ou démo)
src/db/schema                schéma Drizzle
supabase/                    migrations SQL versionnées, RLS, seed
tests/unit                   Vitest
```

## Feuille de route

1. ✅ Fondations
2. Données & chantiers — schéma complet, seed 18 mois, module Chantiers
3. Dashboard par rôle
4. Commercial & facturation
5. Planning & ressources
6. Terrain mobile / PWA hors ligne
7. Achats, stocks, matériel, sous-traitants, QSE, GED
8. Automatisations (27 règles + webhooks n8n)
9. IA (Claude)
10. Portail client, rapports, tests E2E, audit perf/a11y
