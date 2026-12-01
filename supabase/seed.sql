-- =====================================================================
-- BâtiCore — seed Phase 1 : entreprise Batisud + 7 comptes de démo
-- Mot de passe commun : Batisud2026!
-- (le seed complet — salariés, chantiers, devis, factures… — arrive en phase 2)
-- =====================================================================

insert into public.companies (id, name, legal_name, siret, vat_number, address, city, postal_code, phone, email, decennial_insurer, decennial_policy)
values ('10000000-0000-4000-8000-000000000001', 'Batisud Construction', 'Batisud Construction SAS', '812 345 678 00027', 'FR27812345678',
        '145 avenue de l''Université', 'La Garde', '83130', '04 94 00 12 34', 'contact@batisud.demo', 'SMABTP', 'DEC-2026-48213')
on conflict (id) do nothing;

do $$
declare
  u record;
  company uuid := '10000000-0000-4000-8000-000000000001';
begin
  for u in select * from (values
    ('00000000-0000-4000-8000-000000000001'::uuid, 'dirigeant@batisud.demo',    'Philippe Arnaud', 'Gérant',                    'dirigeant'::public.role_code),
    ('00000000-0000-4000-8000-000000000002'::uuid, 'conducteur@batisud.demo',   'Julien Ferrand',  'Conducteur de travaux',     'conducteur'),
    ('00000000-0000-4000-8000-000000000003'::uuid, 'chef@batisud.demo',         'Karim Benali',    'Chef de chantier',          'chef_chantier'),
    ('00000000-0000-4000-8000-000000000004'::uuid, 'compta@batisud.demo',       'Sandrine Morel',  'Assistante administrative', 'admin_compta'),
    ('00000000-0000-4000-8000-000000000005'::uuid, 'ouvrier@batisud.demo',      'Lucas Giraud',    'Maçon N3P2',                'ouvrier'),
    ('00000000-0000-4000-8000-000000000006'::uuid, 'client@batisud.demo',       'Claire Lemoine',  'Cliente',                   'client'),
    ('00000000-0000-4000-8000-000000000007'::uuid, 'soustraitant@batisud.demo', 'Marc Olivieri',   'Gérant',                    'sous_traitant')
  ) as t(id, email, full_name, title, role)
  loop
    insert into auth.users (instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
                            raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
                            confirmation_token, recovery_token, email_change_token_new, email_change)
    values ('00000000-0000-0000-0000-000000000000', u.id, 'authenticated', 'authenticated', u.email,
            crypt('Batisud2026!', gen_salt('bf')), now(),
            jsonb_build_object('provider', 'email', 'providers', array['email']),
            jsonb_build_object('full_name', u.full_name), now(), now(), '', '', '', '')
    on conflict (id) do nothing;

    insert into auth.identities (id, user_id, provider_id, identity_data, provider, last_sign_in_at, created_at, updated_at)
    values (gen_random_uuid(), u.id, u.id::text,
            jsonb_build_object('sub', u.id::text, 'email', u.email, 'email_verified', true),
            'email', now(), now(), now())
    on conflict do nothing;

    insert into public.users (id, company_id, email, full_name, title)
    values (u.id, company, u.email, u.full_name, u.title)
    on conflict (id) do nothing;

    insert into public.user_roles (user_id, role, company_id, is_primary)
    values (u.id, u.role, company, true)
    on conflict (user_id, role) do nothing;
  end loop;
end $$;
