import "server-only";
import { computeCompliance } from "@/lib/domain/compliance";
import { ACTIVE_PROJECT_STATUSES } from "@/lib/domain/enums";
import { listProjects, type ProjectListItem } from "./projects";
import { getData } from "./store";

const DAY = 86_400_000;
const iso = (d: Date) => d.toISOString().slice(0, 10);
const monthKey = (d: string) => d.slice(0, 7);

export interface Alert {
  id: string;
  severity: number; // plus grand = plus urgent
  tone: "danger" | "warning";
  title: string;
  detail: string;
  href: string;
}

/** KPI dirigeant calculés depuis les données (version phase 2 — enrichie par les vues SQL en phase 3). */
export async function getExecutiveOverview() {
  const db = await getData();
  const today = new Date();
  const T = iso(today);
  const [projects, invoices, supplierInvoices, timeEntries, employees, subs, subDocs, maintenance, equipment, incidents, clients] = await Promise.all([
    listProjects(),
    db.get("invoices"),
    db.get("supplierInvoices"),
    db.get("timeEntries"),
    db.get("employees"),
    db.get("subcontractors"),
    db.get("subcontractorDocuments"),
    db.get("equipmentMaintenance"),
    db.get("equipment"),
    db.get("incidents"),
    db.get("clients"),
  ]);
  const clientName = new Map(clients.map((c) => [c.id, c.name]));

  // CA facturé par mois (8 derniers mois)
  const months: string[] = [];
  for (let i = 7; i >= 0; i--) months.push(monthKey(iso(new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth() - i, 1)))));
  const caByMonth = new Map(months.map((m) => [m, 0]));
  for (const i of invoices) {
    if (i.status === "brouillon" || i.status === "annulee") continue;
    const m = monthKey(i.issueDate);
    if (caByMonth.has(m)) caByMonth.set(m, caByMonth.get(m)! + (i.kind === "avoir" ? -i.totalHt : i.totalHt));
  }
  const caTrend = months.map((m) => Math.round(caByMonth.get(m)!));
  // CA du dernier mois clos vs le mois précédent (les situations sont émises en début de mois suivant)
  const closedMonth = months[months.length - 2]!;
  const caMonth = caByMonth.get(closedMonth)!;
  const caPrev = caByMonth.get(months[months.length - 3]!)!;
  const caMonthLabel = new Intl.DateTimeFormat("fr-FR", { month: "long", timeZone: "UTC" }).format(new Date(`${closedMonth}-01T00:00:00Z`));

  const unpaid = invoices.filter((i) => ["emise", "partielle", "en_retard"].includes(i.status));
  const due = (i: (typeof invoices)[number]) => i.totalTtc - i.amountPaid - i.retentionAmount;
  const encours = unpaid.reduce((s, i) => s + due(i), 0);
  const late = unpaid.filter((i) => i.status === "en_retard");
  const lateAmount = late.reduce((s, i) => s + due(i), 0);

  const in30 = iso(new Date(today.getTime() + 30 * DAY));
  const inflow30 = unpaid.filter((i) => i.dueDate <= in30).reduce((s, i) => s + due(i), 0);
  const outflow30 = supplierInvoices.filter((s) => s.status !== "payee" && s.dueDate <= in30).reduce((s, i) => s + i.totalTtc, 0);

  const carnet = projects
    .filter((p) => ["signe", "preparation", "en_cours", "reception"].includes(p.status))
    .reduce((s, p) => s + p.revisedAmount * Math.max(0, 1 - p.billedRatio), 0);
  const running = projects.filter((p) => p.physicalProgress > 0 || p.budgetConsumed > 0);
  const weight = running.reduce((s, p) => s + p.revisedAmount, 0) || 1;
  const margin = running.reduce((s, p) => s + p.projectedMargin * p.revisedAmount, 0) / weight;
  const active = projects.filter((p) => ACTIVE_PROJECT_STATUSES.includes(p.status));

  // occupation : heures pointées sur 5 derniers jours ouvrés / capacité (35 h × compagnons actifs)
  const since = iso(new Date(today.getTime() - 7 * DAY));
  const prodActive = employees.filter((e) => e.trade === "production" && e.status === "actif").length || 1;
  const hours = timeEntries.filter((t) => t.date >= since && t.date < T).reduce((s, t) => s + t.hours, 0);
  const occupation = Math.min(1, hours / (prodActive * 35));

  // ---------------------------------------------------------------- alertes critiques
  const alerts: Alert[] = [];
  for (const p of projects) {
    if (p.status === "en_cours" && p.budgetConsumed - p.physicalProgress > 0.1) {
      alerts.push({ id: `drift-${p.id}`, severity: 90 + (p.budgetConsumed - p.physicalProgress) * 100, tone: "danger", title: `Dérive budgétaire +${Math.round((p.budgetConsumed - p.physicalProgress) * 100)} pts`, detail: `${p.name} — ${p.managerName}`, href: `/chantiers/${p.id}?tab=budget` });
    }
    if (p.delayDays > 5) alerts.push({ id: `late-${p.id}`, severity: 70 + p.delayDays / 2, tone: "warning", title: `Retard planning de ${p.delayDays} jours`, detail: p.name, href: `/chantiers/${p.id}?tab=planning` });
  }
  for (const i of late) {
    const days = Math.round((Date.parse(T) - Date.parse(i.dueDate)) / DAY);
    if (days > 45) alerts.push({ id: `inv-${i.id}`, severity: 80 + days / 10, tone: "danger", title: `Facture impayée depuis ${days} j`, detail: `${i.number} · ${clientName.get(i.clientId) ?? ""} · ${Math.round(due(i)).toLocaleString("fr-FR")} €`, href: `/facturation?q=${i.number}` });
  }
  for (const s of subs) {
    const c = computeCompliance(subDocs.filter((d) => d.subcontractorId === s.id), today);
    if (c.status === "non_conforme") {
      const doc = c.documents.find((d) => d.status === "non_conforme");
      alerts.push({ id: `sub-${s.id}`, severity: 85, tone: "danger", title: `${doc?.kind === "urssaf" ? "Attestation URSSAF" : "Document obligatoire"} expiré(e)`, detail: `${s.name} — paiements bloqués`, href: "/sous-traitants" });
    }
  }
  for (const m of maintenance.filter((x) => x.kind === "vgp" && !x.doneDate && x.dueDate < T)) {
    const e = equipment.find((x) => x.id === m.equipmentId);
    alerts.push({ id: `vgp-${m.id}`, severity: 75, tone: "danger", title: "VGP dépassée", detail: `${e?.name ?? "Engin"} (${e?.code ?? ""}) — engin immobilisé`, href: "/materiel" });
  }
  for (const inc of incidents.filter((x) => x.kind === "accident" && x.occurredAt >= iso(new Date(today.getTime() - 30 * DAY)))) {
    const p = projects.find((x) => x.id === inc.projectId);
    alerts.push({ id: `acc-${inc.id}`, severity: 95, tone: "danger", title: "Accident du travail déclaré", detail: `${p?.name ?? "Chantier"} — ${inc.lostDays} j d'arrêt`, href: p ? `/chantiers/${p.id}?tab=securite` : "/qse" });
  }
  alerts.sort((a, b) => b.severity - a.severity);

  const watch: ProjectListItem[] = [...running.filter((p) => p.status === "en_cours")]
    .sort((a, b) => (a.health === b.health ? b.budgetConsumed - b.physicalProgress - (a.budgetConsumed - a.physicalProgress) : a.health === "risk" ? -1 : b.health === "risk" ? 1 : a.health === "watch" ? -1 : 1))
    .slice(0, 3);

  return {
    kpis: {
      caMonth, caPrev, caMonthLabel, caTrend: caTrend.slice(0, -1), carnet, margin, encours, lateAmount, lateCount: late.length,
      cashFlow30: inflow30 - outflow30, inflow30, outflow30, activeCount: active.length, occupation,
    },
    alerts,
    watch,
  };
}
