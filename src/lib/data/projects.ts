import "server-only";
import { isExternal } from "@/lib/auth/roles";
import { computeCompliance } from "@/lib/domain/compliance";
import type { Activity, Health, ProjectStatus } from "@/lib/domain/enums";
import { computeProjectMetrics, type ProjectMetrics } from "@/lib/domain/project-metrics";
import { getData, type DataAccess } from "./store";
import type { RowOf } from "./tables";

const DAY = 86_400_000;
const todayISO = () => new Date().toISOString().slice(0, 10);

export interface ProjectListItem {
  id: string;
  code: string;
  name: string;
  status: ProjectStatus;
  activity: Activity;
  city: string;
  address: string;
  postalCode: string;
  lat: number;
  lng: number;
  clientId: string;
  clientName: string;
  managerId: string | null;
  managerName: string;
  siteManagerName: string;
  startDate: string | null;
  plannedEndDate: string | null;
  forecastEndDate: string | null;
  receptionDate: string | null;
  contractAmount: number;
  revisedAmount: number;
  physicalProgress: number;
  budgetConsumed: number;
  projectedMargin: number;
  delayDays: number;
  billedRatio: number;
  health: Health;
  healthReasons: string[];
  openReservations: number;
}

function fullName(e: { firstName: string; lastName: string } | undefined) {
  return e ? `${e.firstName} ${e.lastName}` : "—";
}

function groupBy<T>(rows: T[], key: (r: T) => string | null | undefined) {
  const m = new Map<string, T[]>();
  for (const r of rows) {
    const k = key(r);
    if (k == null) continue;
    const arr = m.get(k);
    if (arr) arr.push(r);
    else m.set(k, [r]);
  }
  return m;
}

async function metricsContext(db: DataAccess) {
  const [budget, costs, amendments, invoices, incidents, reservations] = await Promise.all([
    db.get("projectBudgetLines"),
    db.get("projectCosts"),
    db.get("projectAmendments"),
    db.get("invoices"),
    db.get("incidents"),
    db.get("reservationsPunchlist"),
  ]);
  return {
    budget: groupBy(budget, (r) => r.projectId),
    costs: groupBy(costs, (r) => r.projectId),
    amendments: groupBy(amendments, (r) => r.projectId),
    invoices: groupBy(invoices, (r) => r.projectId),
    incidents: groupBy(incidents, (r) => r.projectId),
    reservations: groupBy(reservations, (r) => r.projectId),
  };
}

function metricsFor(p: RowOf<"projects">, ctx: Awaited<ReturnType<typeof metricsContext>>): ProjectMetrics & { openReservations: number } {
  const today = todayISO();
  const since = new Date(Date.now() - 30 * DAY).toISOString();
  const res = ctx.reservations.get(p.id) ?? [];
  const m = computeProjectMetrics({
    status: p.status,
    contractAmount: p.contractAmount,
    physicalProgress: p.physicalProgress,
    plannedEndDate: p.plannedEndDate,
    forecastEndDate: p.forecastEndDate,
    amendments: ctx.amendments.get(p.id) ?? [],
    budgetLines: ctx.budget.get(p.id) ?? [],
    costs: ctx.costs.get(p.id) ?? [],
    invoices: ctx.invoices.get(p.id) ?? [],
    openAccidentsLast30d: (ctx.incidents.get(p.id) ?? []).filter((i) => i.kind === "accident" && i.occurredAt >= since).length,
    overdueReservations: res.filter((r) => r.status !== "levee" && r.dueDate < today).length,
  });
  return { ...m, openReservations: res.filter((r) => r.status !== "levee").length };
}

export async function listProjects(): Promise<ProjectListItem[]> {
  const db = await getData();
  const [projects, clients, employees, ctx] = await Promise.all([db.get("projects"), db.get("clients"), db.get("employees"), metricsContext(db)]);
  const clientName = new Map(clients.map((c) => [c.id, c.name]));
  const emp = new Map(employees.map((e) => [e.id, e]));
  return projects
    .map((p) => {
      const m = metricsFor(p, ctx);
      return {
        id: p.id,
        code: p.code,
        name: p.name,
        status: p.status,
        activity: p.activity,
        city: p.city,
        address: p.address,
        postalCode: p.postalCode,
        lat: p.lat,
        lng: p.lng,
        clientId: p.clientId,
        // Les portails externes n'ont pas accès à la table clients : on affiche le nom de leur propre fiche.
        clientName: clientName.get(p.clientId) ?? (isExternal(db.user.role) ? db.user.fullName : "—"),
        managerId: p.managerId,
        managerName: fullName(emp.get(p.managerId ?? "")),
        siteManagerName: fullName(emp.get(p.siteManagerId ?? "")),
        startDate: p.startDate,
        plannedEndDate: p.plannedEndDate,
        forecastEndDate: p.forecastEndDate,
        receptionDate: p.receptionDate,
        contractAmount: p.contractAmount,
        revisedAmount: m.revisedAmount,
        physicalProgress: m.physicalProgress,
        budgetConsumed: m.budgetConsumed,
        projectedMargin: m.projectedMargin,
        delayDays: m.delayDays,
        billedRatio: m.billedRatio,
        health: m.health,
        healthReasons: m.healthReasons,
        openReservations: m.openReservations,
      } satisfies ProjectListItem;
    })
    .sort((a, b) => a.code.localeCompare(b.code));
}

/** Options des filtres (conducteurs, clients) issues des chantiers visibles. */
export function filterOptions(items: ProjectListItem[]) {
  const uniq = (pairs: [string, string][]) => [...new Map(pairs).entries()].map(([value, label]) => ({ value, label })).sort((a, b) => a.label.localeCompare(b.label));
  return {
    managers: uniq(items.filter((i) => i.managerId).map((i) => [i.managerId!, i.managerName])),
    clients: uniq(items.map((i) => [i.clientId, i.clientName])),
    cities: [...new Set(items.map((i) => i.city))].sort(),
  };
}

// ---------------------------------------------------------------------------- fiche chantier

export async function getProjectDetail(id: string) {
  const db = await getData();
  const project = (await db.get("projects")).find((p) => p.id === id);
  if (!project) return null;
  const internal = !isExternal(db.user.role);

  const [
    clients, contacts, employees, members, lots, tasks, budgetLines, costs, amendments, reports, reportPhotos, photos,
    reservations, invoices, statements, payments, retention, orders, orderLines, deliveries, supplierInvoices, suppliers,
    contracts, subcontractors, subDocs, documents, safetyDocs, dicts, incidents, talks, activity, equipment, ctx, users,
  ] = await Promise.all([
    db.get("clients"), db.where("contacts", "clientId", project.clientId), db.get("employees"), db.where("projectMembers", "projectId", id),
    db.where("projectLots", "projectId", id), db.where("projectTasks", "projectId", id), db.where("projectBudgetLines", "projectId", id),
    db.where("projectCosts", "projectId", id), db.where("projectAmendments", "projectId", id), db.where("dailyReports", "projectId", id),
    db.get("dailyReportPhotos"), db.where("photos", "projectId", id), db.where("reservationsPunchlist", "projectId", id),
    db.where("invoices", "projectId", id), db.where("progressStatements", "projectId", id), db.get("payments"),
    db.where("retentionGuarantees", "projectId", id), db.where("purchaseOrders", "projectId", id), db.get("purchaseOrderLines"),
    db.where("deliveries", "projectId", id), db.where("supplierInvoices", "projectId", id), db.get("suppliers"),
    db.where("subcontractContracts", "projectId", id), db.get("subcontractors"), db.get("subcontractorDocuments"),
    db.where("documents", "projectId", id), db.where("safetyDocuments", "projectId", id), db.where("dictRequests", "projectId", id),
    db.where("incidents", "projectId", id), db.where("safetyTalks", "projectId", id), db.where("activityLog", "projectId", id),
    db.get("equipment"), metricsContext(db), db.get("users"),
  ]);

  const emp = new Map(employees.map((e) => [e.id, e]));
  const client = clients.find((c) => c.id === project.clientId) ?? null;
  const metrics = metricsFor(project, ctx);
  const photoById = new Map(photos.map((p) => [p.id, p]));
  const reportIds = new Set(reports.map((r) => r.id));
  const photosByReport = groupBy(reportPhotos.filter((rp) => reportIds.has(rp.reportId)), (rp) => rp.reportId);
  const lineByPo = groupBy(orderLines, (l) => l.purchaseOrderId);
  const supplierName = new Map(suppliers.map((s) => [s.id, s.name]));
  const subById = new Map(subcontractors.map((s) => [s.id, s]));
  const docsBySub = groupBy(subDocs, (d) => d.subcontractorId);
  const paymentsByInvoice = groupBy(payments, (p) => p.invoiceId);

  // courbe de consommation : coûts réels cumulés vs valeur acquise (budget × avancement des situations)
  const byMonth = new Map<string, number>();
  for (const c of costs) byMonth.set(c.date.slice(0, 7), (byMonth.get(c.date.slice(0, 7)) ?? 0) + c.amount);
  const progressByMonth = new Map(statements.map((st) => [st.periodEnd.slice(0, 7), st.cumulativeProgress]));
  let cumul = 0;
  let lastProgress = 0;
  const months = [...byMonth.keys()].sort();
  const consumptionCurve = months.map((m, i) => {
    cumul += byMonth.get(m)!;
    lastProgress = i === months.length - 1 ? metrics.physicalProgress : (progressByMonth.get(m) ?? lastProgress);
    return { month: m, actual: Math.round(cumul), earned: Math.round(metrics.plannedCost * lastProgress), budget: Math.round(metrics.plannedCost) };
  });

  const userName = new Map(users.map((u) => [u.id, u.fullName]));

  return {
    viewer: { role: db.user.role, internal, office: ["dirigeant", "conducteur", "admin_compta"].includes(db.user.role) },
    project,
    client,
    contacts,
    manager: emp.get(project.managerId ?? "") ?? null,
    siteManager: emp.get(project.siteManagerId ?? "") ?? null,
    team: members.map((m) => ({ ...m, employee: emp.get(m.employeeId)! })).filter((m) => m.employee),
    metrics,
    lots: lots.sort((a, b) => a.position - b.position),
    tasks: tasks.sort((a, b) => a.position - b.position),
    budgetLines,
    costsByCategory: costs.reduce<Record<string, number>>((acc, c) => ((acc[c.category] = (acc[c.category] ?? 0) + c.amount), acc), {}),
    consumptionCurve,
    amendments: amendments.sort((a, b) => a.number - b.number),
    reports: reports
      .sort((a, b) => b.date.localeCompare(a.date))
      .map((r) => ({ ...r, author: fullName(emp.get(r.authorId ?? "")), photos: (photosByReport.get(r.id) ?? []).map((rp) => photoById.get(rp.photoId)).filter((p): p is RowOf<"photos"> => Boolean(p)) })),
    photos: photos.sort((a, b) => b.takenAt.localeCompare(a.takenAt)).map((p) => ({ ...p, author: fullName(emp.get(p.authorId ?? "")) })),
    reservations: reservations.sort((a, b) => a.number - b.number),
    invoices: invoices
      .sort((a, b) => b.issueDate.localeCompare(a.issueDate))
      .map((i) => ({ ...i, payments: paymentsByInvoice.get(i.id) ?? [] })),
    statements: statements.sort((a, b) => b.number - a.number),
    retention: retention[0] ?? null,
    orders: orders
      .sort((a, b) => b.orderDate.localeCompare(a.orderDate))
      .map((o) => ({ ...o, supplierName: supplierName.get(o.supplierId) ?? "—", lines: lineByPo.get(o.id) ?? [] })),
    deliveries: deliveries.sort((a, b) => b.deliveredAt.localeCompare(a.deliveredAt)).map((d) => ({ ...d, orderNumber: orders.find((o) => o.id === d.purchaseOrderId)?.number ?? "—", supplierName: supplierName.get(orders.find((o) => o.id === d.purchaseOrderId)?.supplierId ?? "") ?? "—" })),
    supplierInvoices: supplierInvoices.sort((a, b) => b.invoiceDate.localeCompare(a.invoiceDate)).map((s) => ({ ...s, supplierName: supplierName.get(s.supplierId) ?? "—", orderNumber: orders.find((o) => o.id === s.purchaseOrderId)?.number ?? null })),
    contracts: contracts.map((c) => {
      const sub = subById.get(c.subcontractorId);
      return { ...c, subcontractor: sub ?? null, compliance: computeCompliance(docsBySub.get(c.subcontractorId) ?? []), documents: docsBySub.get(c.subcontractorId) ?? [] };
    }),
    documents: documents.sort((a, b) => a.folder.localeCompare(b.folder) || a.name.localeCompare(b.name)).map((d) => ({ ...d, uploadedBy: userName.get(d.uploadedById ?? "") ?? "—" })),
    safetyDocs,
    dicts: dicts.sort((a, b) => b.sentAt.localeCompare(a.sentAt)),
    incidents: incidents.sort((a, b) => b.occurredAt.localeCompare(a.occurredAt)).map((i) => ({ ...i, victim: i.victimEmployeeId ? fullName(emp.get(i.victimEmployeeId)) : null })),
    talks: talks.sort((a, b) => b.date.localeCompare(a.date)).map((t) => ({ ...t, animator: fullName(emp.get(t.animatorId ?? "")) })),
    activity: activity.sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
    equipment: equipment.filter((e) => e.currentProjectId === id),
  };
}

export type ProjectDetail = NonNullable<Awaited<ReturnType<typeof getProjectDetail>>>;
