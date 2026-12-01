-- =====================================================================
-- BâtiCore — Phase 2 : liens, triggers, RLS métier, vues KPI
-- =====================================================================

-- ---------- Liens utilisateurs ↔ entités externes ---------------------
alter table public.users
  drop constraint if exists users_client_fk,
  add constraint users_client_fk foreign key (client_id) references public.clients(id) on delete set null,
  drop constraint if exists users_subcontractor_fk,
  add constraint users_subcontractor_fk foreign key (subcontractor_id) references public.subcontractors(id) on delete set null;

-- Historique rattaché au chantier (onglet « Historique » de la fiche)
alter table public.activity_log add column if not exists project_id uuid references public.projects(id) on delete cascade;
alter table public.activity_log add column if not exists summary text;
create index if not exists activity_project_idx on public.activity_log(project_id, created_at desc);

-- ---------- Helpers d'identité -----------------------------------------
create or replace function public.auth_employee_id() returns uuid
language sql stable security definer set search_path = public as $$
  select id from public.employees where user_id = auth.uid() limit 1
$$;

create or replace function public.auth_client_id() returns uuid
language sql stable security definer set search_path = public as $$
  select client_id from public.users where id = auth.uid()
$$;

create or replace function public.auth_subcontractor_id() returns uuid
language sql stable security definer set search_path = public as $$
  select subcontractor_id from public.users where id = auth.uid()
$$;

create or replace function public.is_office() returns boolean
language sql stable security definer set search_path = public as $$
  select public.has_role('dirigeant', 'conducteur', 'admin_compta')
$$;

/**
 * Visibilité d'un chantier :
 *  - dirigeant / conducteur / admin-compta : tous les chantiers de l'entreprise ;
 *  - chef de chantier / compagnon : chantiers dont ils sont responsables ou membres ;
 *  - client : ses chantiers ; sous-traitant : chantiers où il a un contrat.
 */
create or replace function public.can_see_project(pid uuid) returns boolean
language plpgsql stable security definer set search_path = public as $$
declare
  p record;
  emp uuid;
begin
  if pid is null then return false; end if;
  select id, company_id, client_id, manager_id, site_manager_id into p from public.projects where id = pid;
  if not found or p.company_id is distinct from public.auth_company_id() then return false; end if;
  if public.is_office() then return true; end if;
  if public.has_role('chef_chantier', 'ouvrier') then
    emp := public.auth_employee_id();
    return emp is not null and (
      p.site_manager_id = emp or p.manager_id = emp
      or exists (select 1 from public.project_members m where m.project_id = pid and m.employee_id = emp)
    );
  end if;
  if public.has_role('client') then
    return p.client_id = public.auth_client_id();
  end if;
  if public.has_role('sous_traitant') then
    return exists (select 1 from public.subcontract_contracts c where c.project_id = pid and c.subcontractor_id = public.auth_subcontractor_id());
  end if;
  return false;
end $$;

-- ---------- Journal d'activité : version enrichie ----------------------
create or replace function public.log_activity() returns trigger
language plpgsql security definer set search_path = public as $$
declare
  rec jsonb := to_jsonb(coalesce(new, old));
  pid uuid;
begin
  if coalesce(current_setting('baticore.seeding', true), '') = 'on' then
    return null;
  end if;
  pid := case when tg_table_name = 'projects' then (rec->>'id')::uuid else (rec->>'project_id')::uuid end;
  insert into public.activity_log(company_id, actor_id, entity_table, entity_id, project_id, action, diff)
  values (
    (rec->>'company_id')::uuid, auth.uid(), tg_table_name, (rec->>'id')::uuid, pid, lower(tg_op),
    case tg_op
      when 'UPDATE' then jsonb_build_object('old', to_jsonb(old), 'new', to_jsonb(new))
      when 'DELETE' then to_jsonb(old)
      else to_jsonb(new)
    end
  );
  return null;
end $$;

do $$
declare t text;
begin
  foreach t in array array[
    'projects', 'project_amendments', 'project_tasks', 'daily_reports', 'photos', 'reservations_punchlist',
    'quotes', 'invoices', 'progress_statements', 'payments', 'purchase_orders', 'deliveries', 'supplier_invoices',
    'subcontract_contracts', 'subcontractor_documents', 'incidents', 'dict_requests', 'safety_documents', 'documents'
  ] loop
    execute format('drop trigger if exists trg_%1$s_activity on public.%1$I', t);
    execute format('create trigger trg_%1$s_activity after insert or update or delete on public.%1$I for each row execute function public.log_activity()', t);
  end loop;
end $$;

-- updated_at sur toutes les tables métier
do $$
declare t text;
begin
  for t in
    select c.table_name from information_schema.columns c
    where c.table_schema = 'public' and c.column_name = 'updated_at'
      and c.table_name not in ('companies', 'users', 'settings')
  loop
    execute format('drop trigger if exists trg_%1$s_touch on public.%1$I', t);
    execute format('create trigger trg_%1$s_touch before update on public.%1$I for each row execute function public.touch_updated_at()', t);
  end loop;
end $$;

-- ---------- RLS ---------------------------------------------------------
-- 1) Tables internes (référentiels entreprise) : lecture interne, écriture bureau.
do $$
declare t text;
begin
  foreach t in array array[
    'clients', 'contacts', 'employees', 'certifications', 'absences', 'suppliers', 'stock_items', 'stock_movements',
    'equipment', 'equipment_maintenance', 'equipment_bookings', 'rentals', 'work_items_library', 'work_item_components'
  ] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('drop policy if exists %1$s_select on public.%1$I', t);
    execute format('create policy %1$s_select on public.%1$I for select to authenticated using (company_id = public.auth_company_id() and public.is_internal())', t);
    execute format('drop policy if exists %1$s_write on public.%1$I', t);
    execute format('create policy %1$s_write on public.%1$I for all to authenticated using (company_id = public.auth_company_id() and public.is_office()) with check (company_id = public.auth_company_id())', t);
  end loop;
end $$;

-- 2) Tables commerciales & financières : bureau uniquement (dirigeant, conducteur, compta).
do $$
declare t text;
begin
  foreach t in array array[
    'opportunities', 'tenders', 'quotes', 'quote_versions', 'quote_lines',
    'invoice_lines', 'payments', 'retention_guarantees', 'automations', 'automation_runs', 'webhooks'
  ] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('drop policy if exists %1$s_office on public.%1$I', t);
    execute format('create policy %1$s_office on public.%1$I for all to authenticated using (company_id = public.auth_company_id() and public.is_office()) with check (company_id = public.auth_company_id())', t);
  end loop;
end $$;

-- 3) Tables rattachées à un chantier, réservées aux internes qui voient le chantier.
do $$
declare t text;
begin
  foreach t in array array[
    'project_members', 'project_budget_lines', 'project_costs', 'daily_reports', 'daily_report_photos',
    'purchase_requests', 'purchase_orders', 'purchase_order_lines', 'deliveries', 'supplier_invoices',
    'time_entries', 'expense_reports', 'safety_documents', 'dict_requests', 'incidents', 'safety_talks'
  ] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('drop policy if exists %1$s_internal on public.%1$I', t);
  end loop;
end $$;

create policy project_members_internal on public.project_members for all to authenticated
  using (public.is_internal() and public.can_see_project(project_id)) with check (public.is_office());
create policy project_budget_lines_internal on public.project_budget_lines for all to authenticated
  using (public.is_office() and public.can_see_project(project_id)) with check (public.is_office());
create policy project_costs_internal on public.project_costs for all to authenticated
  using (public.is_office() and public.can_see_project(project_id)) with check (public.is_office());
create policy daily_reports_internal on public.daily_reports for all to authenticated
  using (public.is_internal() and public.can_see_project(project_id))
  with check (public.has_role('dirigeant', 'conducteur', 'chef_chantier') and public.can_see_project(project_id));
create policy daily_report_photos_internal on public.daily_report_photos for all to authenticated
  using (company_id = public.auth_company_id() and public.is_internal())
  with check (company_id = public.auth_company_id());
create policy purchase_requests_internal on public.purchase_requests for all to authenticated
  using (public.is_internal() and public.can_see_project(project_id))
  with check (public.has_role('dirigeant', 'conducteur', 'chef_chantier') and public.can_see_project(project_id));
create policy purchase_orders_internal on public.purchase_orders for all to authenticated
  using (company_id = public.auth_company_id() and (public.is_office() or (public.has_role('chef_chantier') and public.can_see_project(project_id))))
  with check (company_id = public.auth_company_id() and public.is_office());
create policy purchase_order_lines_internal on public.purchase_order_lines for all to authenticated
  using (company_id = public.auth_company_id() and public.has_role('dirigeant', 'conducteur', 'admin_compta', 'chef_chantier'))
  with check (company_id = public.auth_company_id() and public.is_office());
create policy deliveries_internal on public.deliveries for all to authenticated
  using (company_id = public.auth_company_id() and (public.is_office() or (public.has_role('chef_chantier') and public.can_see_project(project_id))))
  with check (company_id = public.auth_company_id() and public.has_role('dirigeant', 'conducteur', 'chef_chantier', 'admin_compta'));
create policy supplier_invoices_internal on public.supplier_invoices for all to authenticated
  using (company_id = public.auth_company_id() and public.is_office())
  with check (company_id = public.auth_company_id());
create policy time_entries_internal on public.time_entries for all to authenticated
  using (company_id = public.auth_company_id() and (public.is_office() or employee_id = public.auth_employee_id()
         or (public.has_role('chef_chantier') and public.can_see_project(project_id))))
  with check (company_id = public.auth_company_id());
create policy expense_reports_internal on public.expense_reports for all to authenticated
  using (company_id = public.auth_company_id() and (public.is_office() or employee_id = public.auth_employee_id()))
  with check (company_id = public.auth_company_id());
create policy safety_documents_internal on public.safety_documents for all to authenticated
  using (company_id = public.auth_company_id() and public.is_internal() and (project_id is null or public.can_see_project(project_id)))
  with check (company_id = public.auth_company_id() and public.has_role('dirigeant', 'conducteur', 'chef_chantier'));
create policy dict_requests_internal on public.dict_requests for all to authenticated
  using (public.is_internal() and public.can_see_project(project_id))
  with check (public.has_role('dirigeant', 'conducteur', 'chef_chantier'));
create policy incidents_internal on public.incidents for all to authenticated
  using (company_id = public.auth_company_id() and public.is_internal() and (project_id is null or public.can_see_project(project_id)))
  with check (company_id = public.auth_company_id() and public.is_internal());
create policy safety_talks_internal on public.safety_talks for all to authenticated
  using (company_id = public.auth_company_id() and public.is_internal() and (project_id is null or public.can_see_project(project_id)))
  with check (company_id = public.auth_company_id() and public.has_role('dirigeant', 'conducteur', 'chef_chantier'));

-- 4) Tables visibles aussi par les portails externes (client / sous-traitant).
alter table public.projects enable row level security;
drop policy if exists projects_select on public.projects;
create policy projects_select on public.projects for select to authenticated using (public.can_see_project(id));
drop policy if exists projects_write on public.projects;
create policy projects_write on public.projects for all to authenticated
  using (company_id = public.auth_company_id() and public.is_office())
  with check (company_id = public.auth_company_id());

alter table public.project_lots enable row level security;
drop policy if exists project_lots_select on public.project_lots;
create policy project_lots_select on public.project_lots for select to authenticated using (public.can_see_project(project_id));
drop policy if exists project_lots_write on public.project_lots;
create policy project_lots_write on public.project_lots for all to authenticated
  using (public.is_office() and public.can_see_project(project_id)) with check (public.is_office());

alter table public.project_tasks enable row level security;
drop policy if exists project_tasks_select on public.project_tasks;
create policy project_tasks_select on public.project_tasks for select to authenticated
  using (public.can_see_project(project_id) and (not public.has_role('sous_traitant') or subcontractor_id = public.auth_subcontractor_id()));
drop policy if exists project_tasks_write on public.project_tasks;
create policy project_tasks_write on public.project_tasks for all to authenticated
  using (public.has_role('dirigeant', 'conducteur', 'chef_chantier') and public.can_see_project(project_id))
  with check (public.has_role('dirigeant', 'conducteur', 'chef_chantier'));

alter table public.project_amendments enable row level security;
drop policy if exists project_amendments_select on public.project_amendments;
create policy project_amendments_select on public.project_amendments for select to authenticated
  using (public.can_see_project(project_id) and not public.has_role('sous_traitant', 'ouvrier'));
drop policy if exists project_amendments_write on public.project_amendments;
create policy project_amendments_write on public.project_amendments for all to authenticated
  using (public.is_office() and public.can_see_project(project_id)) with check (public.is_office());

alter table public.photos enable row level security;
drop policy if exists photos_select on public.photos;
create policy photos_select on public.photos for select to authenticated
  using (public.can_see_project(project_id) and (public.is_internal() or (public.has_role('client') and shared_with_client)));
drop policy if exists photos_write on public.photos;
create policy photos_write on public.photos for all to authenticated
  using (public.is_internal() and public.can_see_project(project_id)) with check (public.is_internal());

alter table public.reservations_punchlist enable row level security;
drop policy if exists reservations_select on public.reservations_punchlist;
create policy reservations_select on public.reservations_punchlist for select to authenticated
  using (public.can_see_project(project_id) and (not public.has_role('sous_traitant') or subcontractor_id = public.auth_subcontractor_id()));
drop policy if exists reservations_write on public.reservations_punchlist;
create policy reservations_write on public.reservations_punchlist for all to authenticated
  using (public.has_role('dirigeant', 'conducteur', 'chef_chantier') and public.can_see_project(project_id))
  with check (public.has_role('dirigeant', 'conducteur', 'chef_chantier'));

alter table public.invoices enable row level security;
drop policy if exists invoices_select on public.invoices;
create policy invoices_select on public.invoices for select to authenticated
  using (company_id = public.auth_company_id() and (public.is_office() or (public.has_role('client') and client_id = public.auth_client_id())));
drop policy if exists invoices_write on public.invoices;
create policy invoices_write on public.invoices for all to authenticated
  using (company_id = public.auth_company_id() and public.is_office()) with check (company_id = public.auth_company_id());

alter table public.progress_statements enable row level security;
drop policy if exists statements_select on public.progress_statements;
create policy statements_select on public.progress_statements for select to authenticated
  using (public.can_see_project(project_id) and (public.is_office() or public.has_role('client')));
drop policy if exists statements_write on public.progress_statements;
create policy statements_write on public.progress_statements for all to authenticated
  using (public.is_office() and public.can_see_project(project_id)) with check (public.is_office());

alter table public.documents enable row level security;
drop policy if exists documents_select on public.documents;
create policy documents_select on public.documents for select to authenticated
  using (company_id = public.auth_company_id() and (
    (project_id is null and public.is_internal())
    or (project_id is not null and public.can_see_project(project_id) and (public.is_internal() or shared_with_client))
  ));
drop policy if exists documents_write on public.documents;
create policy documents_write on public.documents for all to authenticated
  using (company_id = public.auth_company_id() and public.has_role('dirigeant', 'conducteur', 'chef_chantier', 'admin_compta'))
  with check (company_id = public.auth_company_id());

alter table public.document_versions enable row level security;
drop policy if exists document_versions_select on public.document_versions;
create policy document_versions_select on public.document_versions for select to authenticated
  using (exists (select 1 from public.documents d where d.id = document_id));
drop policy if exists document_versions_write on public.document_versions;
create policy document_versions_write on public.document_versions for all to authenticated
  using (company_id = public.auth_company_id() and public.has_role('dirigeant', 'conducteur', 'chef_chantier', 'admin_compta'))
  with check (company_id = public.auth_company_id());

-- Sous-traitants : le portail ne voit que sa propre fiche, ses documents et contrats.
alter table public.subcontractors enable row level security;
drop policy if exists subcontractors_select on public.subcontractors;
create policy subcontractors_select on public.subcontractors for select to authenticated
  using (company_id = public.auth_company_id() and (public.is_internal() or id = public.auth_subcontractor_id()));
drop policy if exists subcontractors_write on public.subcontractors;
create policy subcontractors_write on public.subcontractors for all to authenticated
  using (company_id = public.auth_company_id() and public.is_office()) with check (company_id = public.auth_company_id());

alter table public.subcontractor_documents enable row level security;
drop policy if exists sub_docs_select on public.subcontractor_documents;
create policy sub_docs_select on public.subcontractor_documents for select to authenticated
  using (company_id = public.auth_company_id() and (public.is_office() or subcontractor_id = public.auth_subcontractor_id()));
drop policy if exists sub_docs_insert_portal on public.subcontractor_documents;
create policy sub_docs_insert_portal on public.subcontractor_documents for insert to authenticated
  with check (company_id = public.auth_company_id() and (public.is_office() or subcontractor_id = public.auth_subcontractor_id()));
drop policy if exists sub_docs_office on public.subcontractor_documents;
create policy sub_docs_office on public.subcontractor_documents for update to authenticated
  using (company_id = public.auth_company_id() and public.is_office());

alter table public.subcontract_contracts enable row level security;
drop policy if exists contracts_select on public.subcontract_contracts;
create policy contracts_select on public.subcontract_contracts for select to authenticated
  using (company_id = public.auth_company_id() and (public.is_office() or subcontractor_id = public.auth_subcontractor_id()));
drop policy if exists contracts_write on public.subcontract_contracts;
create policy contracts_write on public.subcontract_contracts for all to authenticated
  using (company_id = public.auth_company_id() and public.is_office()) with check (company_id = public.auth_company_id());

-- Notifications & conversations IA : strictement personnelles.
alter table public.notifications enable row level security;
drop policy if exists notifications_own on public.notifications;
create policy notifications_own on public.notifications for all to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());
alter table public.ai_conversations enable row level security;
drop policy if exists ai_conversations_own on public.ai_conversations;
create policy ai_conversations_own on public.ai_conversations for all to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());

-- Historique : visible pour les chantiers que l'on voit.
drop policy if exists activity_select on public.activity_log;
create policy activity_select on public.activity_log for select to authenticated
  using (company_id = public.auth_company_id() and public.is_internal() and (project_id is null or public.can_see_project(project_id)));

-- ---------- Vues KPI (security_invoker : la RLS de l'appelant s'applique) -------
create or replace view public.v_project_financials with (security_invoker = true) as
with base as (
with amend as (
  select project_id, coalesce(sum(amount) filter (where status = 'signe'), 0) as amount
  from public.project_amendments group by project_id
), budget as (
  select project_id, sum(planned_amount) as planned from public.project_budget_lines group by project_id
), cost as (
  select project_id, sum(amount) as actual from public.project_costs group by project_id
), billed as (
  select project_id, sum(total_ht) filter (where kind <> 'avoir') - coalesce(sum(total_ht) filter (where kind = 'avoir'), 0) as billed
  from public.invoices where status <> 'annulee' and status <> 'brouillon' group by project_id
)
select
  p.id as project_id,
  p.company_id,
  p.status,
  p.contract_amount + coalesce(a.amount, 0) as revised_amount,
  coalesce(b.planned, 0) as planned_cost,
  coalesce(c.actual, 0) as actual_cost,
  p.physical_progress,
  case when coalesce(b.planned, 0) > 0 then round(coalesce(c.actual, 0) / b.planned, 4) else 0 end as budget_consumed,
  coalesce(bi.billed, 0) as billed_amount,
  -- coût projeté = réel + reste à faire × facteur de dérive constaté (borné 1 → 1,5, actif au-delà de 15 % d'avancement)
  coalesce(c.actual, 0) + case when p.physical_progress >= 1 then 0 else
    coalesce(b.planned, 0) * (1 - p.physical_progress) * case
      when p.physical_progress < 0.15 or coalesce(b.planned, 0) = 0 then 1
      else greatest(1, least(1.5, coalesce(c.actual, 0) / (b.planned * p.physical_progress))) end
  end as projected_cost
from public.projects p
left join amend a on a.project_id = p.id
left join budget b on b.project_id = p.id
left join cost c on c.project_id = p.id
left join billed bi on bi.project_id = p.id
)
select base.*,
  case when revised_amount > 0 and planned_cost > 0 then round(1 - projected_cost / revised_amount, 4) else 0 end as projected_margin
from base;

create or replace view public.v_cash_forecast with (security_invoker = true) as
with days as (
  select generate_series(current_date, current_date + 90, interval '1 day')::date as day
), inflow as (
  select greatest(due_date, current_date) as day, sum(total_ttc - amount_paid - retention_amount) as amount
  from public.invoices where status in ('emise', 'partielle', 'en_retard') group by 1
), outflow as (
  select greatest(due_date, current_date) as day, sum(total_ttc) as amount
  from public.supplier_invoices where status in ('a_valider', 'validee', 'ecart') group by 1
)
select d.day, coalesce(i.amount, 0) as inflow, coalesce(o.amount, 0) as outflow,
       sum(coalesce(i.amount, 0) - coalesce(o.amount, 0)) over (order by d.day) as cumulative_net
from days d left join inflow i on i.day = d.day left join outflow o on o.day = d.day;

create or replace view public.v_quote_funnel with (security_invoker = true) as
select company_id,
       count(*) filter (where status in ('envoye', 'relance', 'signe', 'refuse', 'expire')) as sent,
       count(*) filter (where status = 'relance' or (status <> 'brouillon' and current_version > 1)) as reminded,
       count(*) filter (where status = 'signe') as signed,
       coalesce(sum(total_ht) filter (where status = 'signe'), 0) as signed_amount
from public.quotes group by company_id;
