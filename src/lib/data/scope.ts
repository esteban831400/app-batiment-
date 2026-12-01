/**
 * Émulation, en mode démo, des règles RLS de `supabase/migrations/0003_rls_views.sql`.
 * En mode Supabase, c'est Postgres qui filtre : ce module n'est pas utilisé.
 */
import type { Role } from "@/lib/auth/roles";
import type { Dataset, RowOf, TableKey } from "./tables";

export interface ScopeUser {
  id: string;
  role: Role;
}

const OFFICE: Role[] = ["dirigeant", "conducteur", "admin_compta"];
const INTERNAL: Role[] = [...OFFICE, "chef_chantier", "ouvrier"];

/** Tables réservées au bureau (dirigeant, conducteur, compta). */
const OFFICE_ONLY = new Set<TableKey>([
  "opportunities", "tenders", "quotes", "quoteVersions", "quoteLines", "invoiceLines", "payments",
  "retentionGuarantees", "automations", "automationRuns", "webhooks", "projectBudgetLines", "projectCosts", "supplierInvoices",
]);
/** Référentiels internes (tous les internes en lecture). */
const INTERNAL_ONLY = new Set<TableKey>([
  "clients", "contacts", "employees", "certifications", "absences", "suppliers", "stockItems", "stockMovements", "equipment", "equipmentMaintenance",
  "equipmentBookings", "rentals", "workItemsLibrary", "workItemComponents", "projectMembers", "dailyReports", "dailyReportPhotos",
  "purchaseRequests", "purchaseOrders", "purchaseOrderLines", "deliveries", "timeEntries", "expenseReports", "safetyDocuments",
  "dictRequests", "incidents", "safetyTalks", "activityLog", "userRoles", "settings",
]);

export function visibleProjectIds(ds: Dataset, user: ScopeUser): Set<string> {
  if (OFFICE.includes(user.role)) return new Set(ds.projects.map((p) => p.id));
  if (user.role === "chef_chantier" || user.role === "ouvrier") {
    const emp = ds.employees.find((e) => e.userId === user.id);
    if (!emp) return new Set();
    const member = new Set(ds.projectMembers.filter((m) => m.employeeId === emp.id).map((m) => m.projectId));
    return new Set(ds.projects.filter((p) => p.siteManagerId === emp.id || p.managerId === emp.id || member.has(p.id)).map((p) => p.id));
  }
  const u = ds.users.find((x) => x.id === user.id);
  if (user.role === "client") return new Set(ds.projects.filter((p) => p.clientId === u?.clientId).map((p) => p.id));
  if (user.role === "sous_traitant") return new Set(ds.subcontractContracts.filter((c) => c.subcontractorId === u?.subcontractorId).map((c) => c.projectId));
  return new Set();
}

export function scopeTable<K extends TableKey>(ds: Dataset, key: K, user: ScopeUser, visible: Set<string>): RowOf<K>[] {
  const rows = ds[key] as RowOf<K>[];
  const role = user.role;
  const office = OFFICE.includes(role);
  const internal = INTERNAL.includes(role);
  const u = ds.users.find((x) => x.id === user.id);
  const byProject = (r: unknown) => {
    const pid = (r as { projectId?: string | null }).projectId;
    return pid != null && visible.has(pid);
  };

  if (key === "projects") return rows.filter((r) => visible.has((r as RowOf<"projects">).id));
  if (key === "users" || key === "companies" || key === "roles") return internal ? rows : rows.filter((r) => key !== "users" || (r as RowOf<"users">).id === user.id);
  if (key === "notifications" || key === "aiConversations") return rows.filter((r) => (r as { userId: string }).userId === user.id);

  if (key === "invoices") {
    if (office) return rows;
    if (role === "client") return rows.filter((r) => (r as RowOf<"invoices">).clientId === u?.clientId);
    return [];
  }
  if (key === "progressStatements") return office || role === "client" ? rows.filter(byProject) : [];
  if (key === "subcontractors") return internal ? rows : rows.filter((r) => (r as RowOf<"subcontractors">).id === u?.subcontractorId);
  if (key === "subcontractorDocuments" || key === "subcontractContracts") {
    if (office) return rows;
    return rows.filter((r) => (r as { subcontractorId: string }).subcontractorId === u?.subcontractorId);
  }
  if (key === "projectTasks" || key === "reservationsPunchlist") {
    return rows.filter((r) => byProject(r) && (role !== "sous_traitant" || (r as { subcontractorId: string | null }).subcontractorId === u?.subcontractorId));
  }
  if (key === "projectLots") return rows.filter(byProject);
  if (key === "projectAmendments") return role === "sous_traitant" || role === "ouvrier" ? [] : rows.filter(byProject);
  if (key === "photos") return rows.filter((r) => byProject(r) && (internal || (role === "client" && (r as RowOf<"photos">).sharedWithClient)));
  if (key === "documents") {
    return rows.filter((r) => {
      const d = r as RowOf<"documents">;
      return d.projectId == null ? internal : visible.has(d.projectId) && (internal || d.sharedWithClient);
    });
  }
  if (key === "documentVersions") {
    const docs = new Set(scopeTable(ds, "documents", user, visible).map((d) => d.id));
    return rows.filter((r) => docs.has((r as RowOf<"documentVersions">).documentId));
  }
  if (OFFICE_ONLY.has(key)) {
    if (!office) return [];
    return "projectId" in (rows[0] ?? {}) ? rows.filter((r) => (r as { projectId: string | null }).projectId == null || byProject(r)) : rows;
  }
  if (INTERNAL_ONLY.has(key)) {
    if (!internal) return [];
    if (office) return rows;
    // chef / compagnon : données des chantiers visibles, ou sans chantier
    return rows.filter((r) => {
      const pid = (r as { projectId?: string | null }).projectId;
      return pid === undefined || pid === null || visible.has(pid);
    });
  }
  return internal ? rows : [];
}
