# Décisions techniques prises en autonomie

## Phase 1

1. **Double mode d'authentification.** Si `NEXT_PUBLIC_SUPABASE_URL` est absent, l'app fonctionne en *mode démo autonome* : session dans un cookie httpOnly signé HMAC-SHA256 (Web Crypto, compatible Edge), comptes de démo en dur. L'app est donc testable dès `npm run dev`, sans Docker ni projet cloud. Avec Supabase, on passe par Supabase Auth + RLS, et les mêmes comptes sont créés par le seed.
2. **Rôle dans le JWT.** Le rôle principal (`user_roles.is_primary`) est recopié par trigger dans `auth.users.raw_app_meta_data.role` / `company_id`. Le middleware filtre ainsi les routes sans requête SQL. La RLS reste la source de vérité côté données (fonctions `auth_company_id()`, `has_role()`, `is_internal()` en `security definer` avec `search_path` figé).
3. **Matrice d'accès unique** (`src/lib/auth/permissions.ts`) pour la navigation, la garde des routes (middleware + `requireUser(module)`) et les actions sensibles. Les rôles externes (client, sous-traitant) passent par le même shell avec un menu réduit ; les portails dédiés arrivent en phases 7 et 10.
4. **Composants shadcn écrits à la main** sur Radix plutôt que générés par la CLI : on les re-thème directement en Glass Light, sans couche « shadcn par défaut » à surcharger.
5. **Polices auto-hébergées** via `@fontsource-variable` (Inter, Plus Jakarta Sans), pas `next/font/google` : le build ne dépend pas du réseau et rien n'est envoyé à Google.
6. **Contraste AA.** `#94A3B8` (texte tertiaire du brief) fait environ 2,5:1 sur verre clair. Il est réservé au décoratif (placeholders, icônes) ; le texte tertiaire lisible utilise `#66768C` (≈ 4,6:1). Les badges utilisent des teintes foncées (`*-dark`) sur fond à 14 %.
7. **Topbar et barre mobile plus opaques** (`white/80–85`) que le jeton `--glass-bg-strong` : le contenu qui défile dessous restait lisible à travers le verre, ce qui gênait la lecture.
8. **Préférences UI en cookies** (barre latérale repliée, mode plein soleil, période) : le serveur les lit, donc pas de saut de mise en page à l'hydratation. La persistance par utilisateur (table `settings`) prend le relais en phase 3 pour le layout des widgets.
9. **Modules pas encore livrés** : au lieu d'une page vide, un écran « périmètre prévu » qui indique la phase de livraison. Navigation, droits et design sont déjà réels.
10. **Météo** : Open-Meteo (sans clé), cache 30 min, délai max 2,5 s ; si l'API ne répond pas, la topbar affiche « Météo indisponible » au lieu d'une erreur.
11. **Tableau de bord phase 1** : indicateurs de démonstration statiques (`src/lib/demo/dashboard-preview.ts`). En phase 3, ils seront calculés à partir des vues SQL `v_project_financials`, `v_cash_forecast` et `v_quote_funnel`.
12. **Journal d'activité** : une fonction trigger générique `log_activity()`, à brancher sur chaque table métier, et `activity_log` est ajoutée à la publication Realtime pour le fil temps réel.
