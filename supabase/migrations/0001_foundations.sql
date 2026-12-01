-- =====================================================================
-- BâtiCore — Phase 1 : fondations (entreprises, utilisateurs, rôles, RLS)
-- =====================================================================

create extension if not exists "pgcrypto";

-- ---------- Types ----------------------------------------------------
do $$ begin
  create type public.role_code as enum (
    'dirigeant', 'conducteur', 'chef_chantier', 'admin_compta', 'ouvrier', 'client', 'sous_traitant'
  );
exception when duplicate_object then null; end $$;

-- ---------- Tables ---------------------------------------------------
create table if not exists public.companies (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  legal_name text,
  siret text,
  vat_number text,
  address text,
  city text,
  postal_code text,
  phone text,
  email text,
  decennial_insurer text,
  decennial_policy text,
  logo_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  created_by uuid
);

create table if not exists public.users (
  id uuid primary key references auth.users(id) on delete cascade,
  company_id uuid not null references public.companies(id) on delete cascade,
  email text not null,
  full_name text not null,
  title text,
  phone text,
  avatar_url text,
  client_id uuid,
  subcontractor_id uuid,
  is_active boolean not null default true,
  last_seen_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  created_by uuid
);
create unique index if not exists users_company_email_idx on public.users(company_id, email);
create index if not exists users_company_idx on public.users(company_id);

create table if not exists public.roles (
  code public.role_code primary key,
  label text not null,
  is_external boolean not null default false
);

create table if not exists public.user_roles (
  user_id uuid not null references public.users(id) on delete cascade,
  role public.role_code not null references public.roles(code),
  company_id uuid not null references public.companies(id) on delete cascade,
  is_primary boolean not null default true,
  created_at timestamptz not null default now(),
  primary key (user_id, role)
);

create table if not exists public.settings (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.companies(id) on delete cascade,
  user_id uuid references public.users(id) on delete cascade,
  key text not null,
  value jsonb not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  created_by uuid
);
create unique index if not exists settings_scope_key_idx on public.settings(company_id, user_id, key);

create table if not exists public.activity_log (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.companies(id) on delete cascade,
  actor_id uuid,
  entity_table text not null,
  entity_id uuid,
  action text not null,
  diff jsonb,
  created_at timestamptz not null default now()
);
create index if not exists activity_company_created_idx on public.activity_log(company_id, created_at desc);
create index if not exists activity_entity_idx on public.activity_log(entity_table, entity_id);

insert into public.roles(code, label, is_external) values
  ('dirigeant', 'Dirigeant', false),
  ('conducteur', 'Conducteur de travaux', false),
  ('chef_chantier', 'Chef de chantier', false),
  ('admin_compta', 'Assistante administrative / compta', false),
  ('ouvrier', 'Ouvrier / compagnon', false),
  ('client', 'Client (portail)', true),
  ('sous_traitant', 'Sous-traitant (portail)', true)
on conflict (code) do update set label = excluded.label, is_external = excluded.is_external;

-- ---------- Helpers RLS (security definer, search_path figé) -----------
create or replace function public.auth_company_id() returns uuid
language sql stable security definer set search_path = public as $$
  select company_id from public.users where id = auth.uid()
$$;

create or replace function public.auth_role() returns public.role_code
language sql stable security definer set search_path = public as $$
  select role from public.user_roles where user_id = auth.uid() order by is_primary desc limit 1
$$;

create or replace function public.has_role(variadic wanted public.role_code[]) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.user_roles where user_id = auth.uid() and role = any(wanted))
$$;

create or replace function public.is_internal() returns boolean
language sql stable security definer set search_path = public as $$
  select public.has_role('dirigeant', 'conducteur', 'chef_chantier', 'admin_compta', 'ouvrier')
$$;

-- ---------- updated_at -------------------------------------------------
create or replace function public.touch_updated_at() returns trigger
language plpgsql as $$
begin
  new.updated_at := now();
  return new;
end $$;

drop trigger if exists trg_companies_touch on public.companies;
create trigger trg_companies_touch before update on public.companies for each row execute function public.touch_updated_at();
drop trigger if exists trg_users_touch on public.users;
create trigger trg_users_touch before update on public.users for each row execute function public.touch_updated_at();
drop trigger if exists trg_settings_touch on public.settings;
create trigger trg_settings_touch before update on public.settings for each row execute function public.touch_updated_at();

-- ---------- Rôle principal → JWT (app_metadata.role) -------------------
-- Le middleware Next lit le rôle dans le JWT sans requête supplémentaire.
create or replace function public.sync_role_claim() returns trigger
language plpgsql security definer set search_path = public, auth as $$
declare
  uid uuid := coalesce(new.user_id, old.user_id);
  primary_role public.role_code;
  cid uuid;
begin
  select role, company_id into primary_role, cid
  from public.user_roles where user_id = uid order by is_primary desc limit 1;
  update auth.users
     set raw_app_meta_data = coalesce(raw_app_meta_data, '{}'::jsonb)
       || jsonb_build_object('role', primary_role, 'company_id', cid)
   where id = uid;
  return null;
end $$;

drop trigger if exists trg_user_roles_claim on public.user_roles;
create trigger trg_user_roles_claim after insert or update or delete on public.user_roles
for each row execute function public.sync_role_claim();

-- ---------- Journal d'activité générique ------------------------------
-- Attaché à chaque table métier : `create trigger ... execute function public.log_activity();`
create or replace function public.log_activity() returns trigger
language plpgsql security definer set search_path = public as $$
declare
  rec jsonb := to_jsonb(coalesce(new, old));
begin
  insert into public.activity_log(company_id, actor_id, entity_table, entity_id, action, diff)
  values (
    (rec->>'company_id')::uuid,
    auth.uid(),
    tg_table_name,
    (rec->>'id')::uuid,
    lower(tg_op),
    case tg_op
      when 'UPDATE' then jsonb_build_object('old', to_jsonb(old), 'new', to_jsonb(new))
      when 'DELETE' then to_jsonb(old)
      else to_jsonb(new)
    end
  );
  return null;
end $$;

drop trigger if exists trg_companies_activity on public.companies;
drop trigger if exists trg_users_activity on public.users;
create trigger trg_users_activity after insert or update or delete on public.users
for each row execute function public.log_activity();

-- ---------- Row Level Security ----------------------------------------
alter table public.companies enable row level security;
alter table public.users enable row level security;
alter table public.roles enable row level security;
alter table public.user_roles enable row level security;
alter table public.settings enable row level security;
alter table public.activity_log enable row level security;

-- companies : chacun voit son entreprise ; seul le dirigeant la modifie.
drop policy if exists companies_select on public.companies;
create policy companies_select on public.companies for select to authenticated
  using (id = public.auth_company_id());
drop policy if exists companies_update on public.companies;
create policy companies_update on public.companies for update to authenticated
  using (id = public.auth_company_id() and public.has_role('dirigeant'))
  with check (id = public.auth_company_id());

-- users : les internes voient les collègues ; un externe ne voit que lui-même.
drop policy if exists users_select on public.users;
create policy users_select on public.users for select to authenticated
  using (
    company_id = public.auth_company_id()
    and (public.is_internal() or id = auth.uid())
  );
drop policy if exists users_update_self on public.users;
create policy users_update_self on public.users for update to authenticated
  using (id = auth.uid()) with check (id = auth.uid() and company_id = public.auth_company_id());
drop policy if exists users_admin_write on public.users;
create policy users_admin_write on public.users for all to authenticated
  using (company_id = public.auth_company_id() and public.has_role('dirigeant', 'admin_compta'))
  with check (company_id = public.auth_company_id());

-- roles : référentiel lisible par tous les connectés.
drop policy if exists roles_select on public.roles;
create policy roles_select on public.roles for select to authenticated using (true);

-- user_roles : lecture interne ; attribution réservée au dirigeant.
drop policy if exists user_roles_select on public.user_roles;
create policy user_roles_select on public.user_roles for select to authenticated
  using (company_id = public.auth_company_id() and (public.is_internal() or user_id = auth.uid()));
drop policy if exists user_roles_write on public.user_roles;
create policy user_roles_write on public.user_roles for all to authenticated
  using (company_id = public.auth_company_id() and public.has_role('dirigeant'))
  with check (company_id = public.auth_company_id());

-- settings : préférences perso de chacun + paramètres entreprise (écriture dirigeant/compta).
drop policy if exists settings_select on public.settings;
create policy settings_select on public.settings for select to authenticated
  using (company_id = public.auth_company_id() and (user_id is null or user_id = auth.uid()));
drop policy if exists settings_write_self on public.settings;
create policy settings_write_self on public.settings for all to authenticated
  using (company_id = public.auth_company_id() and user_id = auth.uid())
  with check (company_id = public.auth_company_id() and user_id = auth.uid());
drop policy if exists settings_write_company on public.settings;
create policy settings_write_company on public.settings for all to authenticated
  using (company_id = public.auth_company_id() and user_id is null and public.has_role('dirigeant', 'admin_compta'))
  with check (company_id = public.auth_company_id() and user_id is null);

-- activity_log : lecture interne uniquement ; écriture via triggers (security definer).
drop policy if exists activity_select on public.activity_log;
create policy activity_select on public.activity_log for select to authenticated
  using (company_id = public.auth_company_id() and public.is_internal());

-- Realtime pour le fil d'activité (phase 3)
do $$ begin
  alter publication supabase_realtime add table public.activity_log;
exception when undefined_object or duplicate_object then null; end $$;
