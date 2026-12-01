import { beforeAll, describe, expect, it } from "vitest";
import { DEMO_USERS } from "@/lib/auth/demo-users";
import type { Dataset } from "@/lib/data/tables";
import { scopeTable, visibleProjectIds } from "@/lib/data/scope";
import { computeCompliance } from "@/lib/domain/compliance";
import { computeProjectMetrics } from "@/lib/domain/project-metrics";
import { generateDataset } from "@/lib/demo/seed/generate";

const TODAY = new Date("2026-12-01T10:00:00Z");
let ds: Dataset;
beforeAll(() => {
  ds = generateDataset(TODAY);
});

function metrics(pid: string) {
  const p = ds.projects.find((x) => x.id === pid)!;
  return computeProjectMetrics({
    status: p.status,
    contractAmount: p.contractAmount,
    physicalProgress: p.physicalProgress,
    plannedEndDate: p.plannedEndDate,
    forecastEndDate: p.forecastEndDate,
    amendments: ds.projectAmendments.filter((a) => a.projectId === pid),
    budgetLines: ds.projectBudgetLines.filter((b) => b.projectId === pid),
    costs: ds.projectCosts.filter((c) => c.projectId === pid),
    invoices: ds.invoices.filter((i) => i.projectId === pid),
  });
}

describe("jeu de données de démo (PROMPT §8)", () => {
  it("est déterministe", () => {
    const again = generateDataset(TODAY);
    expect(again.projects.map((p) => p.id)).toEqual(ds.projects.map((p) => p.id));
    expect(again.invoices.map((i) => i.totalTtc)).toEqual(ds.invoices.map((i) => i.totalTtc));
  });

  it("volumes : 42 salariés, 60 clients, 35 chantiers, 120 devis, 15 sous-traitants, 25 engins", () => {
    expect(ds.employees).toHaveLength(42);
    expect(ds.clients).toHaveLength(60);
    expect(ds.projects).toHaveLength(35);
    expect(ds.quotes).toHaveLength(120);
    expect(ds.subcontractors).toHaveLength(15);
    expect(ds.equipment).toHaveLength(25);
    expect(ds.users).toHaveLength(7);
  });

  it("taux de transformation des devis ≈ 32 %", () => {
    const rate = ds.quotes.filter((q) => q.status === "signe").length / ds.quotes.length;
    expect(rate).toBeGreaterThan(0.29);
    expect(rate).toBeLessThan(0.36);
  });

  it("≈ 300 factures sur 18 mois, dont 12 en retard", () => {
    expect(ds.invoices.length).toBeGreaterThanOrEqual(300);
    expect(ds.invoices.filter((i) => i.status === "en_retard")).toHaveLength(12);
    const oldest = ds.invoices.map((i) => i.issueDate).sort()[0]!;
    expect(oldest < "2025-07-01").toBe(true);
  });

  it("numérotation légale continue par année, sans doublon", () => {
    const nums = ds.invoices.map((i) => i.number);
    expect(new Set(nums).size).toBe(nums.length);
    const y2026 = ds.invoices.filter((i) => i.issueDate.startsWith("2026")).sort((a, b) => a.number.slice(-4).localeCompare(b.number.slice(-4)));
    y2026.forEach((inv, i) => expect(Number(inv.number.slice(-4))).toBe(i + 1));
  });

  it("3 chantiers en dérive budgétaire, 2 en retard, 1 avec accident, 4 en levée de réserves", () => {
    const enCours = ds.projects.filter((p) => p.status === "en_cours");
    const drift = enCours.filter((p) => metrics(p.id).gap > 0.1);
    expect(drift).toHaveLength(3);
    expect(enCours.filter((p) => metrics(p.id).delayDays > 5)).toHaveLength(2);
    expect(ds.incidents.filter((i) => i.kind === "accident" && i.occurredAt > "2026-11-01")).toHaveLength(1);
    expect(ds.projects.filter((p) => p.status === "levee_reserves")).toHaveLength(4);
  });

  it("3 sous-traitants non conformes, 2 engins en VGP dépassée", () => {
    const nonCompliant = ds.subcontractors.filter(
      (s) => computeCompliance(ds.subcontractorDocuments.filter((d) => d.subcontractorId === s.id), TODAY).status === "non_conforme",
    );
    expect(nonCompliant.map((s) => s.name).sort()).toEqual(["Ferronnerie Varoise", "Olivieri Étanchéité", "Sud Démolition"]);
    const overdue = ds.equipmentMaintenance.filter((m) => m.kind === "vgp" && !m.doneDate && m.dueDate < "2026-12-01");
    expect(new Set(overdue.map((m) => m.equipmentId)).size).toBe(2);
  });

  it("situations : situation = cumul − précédent, net = situation − acompte déduit", () => {
    for (const s of ds.progressStatements) {
      expect(s.currentAmount).toBeCloseTo(s.cumulativeAmount - s.previousAmount, 1);
      expect(s.netAmountHt).toBeCloseTo(s.currentAmount - s.depositDeduction, 1);
    }
  });

  it("coordonnées dans le Var / les Bouches-du-Rhône", () => {
    for (const p of ds.projects) {
      expect(p.lat).toBeGreaterThan(43.0);
      expect(p.lat).toBeLessThan(43.6);
      expect(p.lng).toBeGreaterThan(5.3);
      expect(p.lng).toBeLessThan(6.8);
    }
  });
});

describe("émulation RLS du mode démo", () => {
  const user = (role: (typeof DEMO_USERS)[number]["role"]) => {
    const u = DEMO_USERS.find((x) => x.role === role)!;
    return { id: u.id, role: u.role };
  };
  const scoped = <K extends keyof Dataset>(role: Parameters<typeof user>[0], key: K) => {
    const u = user(role);
    return scopeTable(ds, key, u, visibleProjectIds(ds, u));
  };

  it("le dirigeant voit tout", () => {
    expect(scoped("dirigeant", "projects")).toHaveLength(35);
    expect(scoped("dirigeant", "projectBudgetLines").length).toBe(ds.projectBudgetLines.length);
  });

  it("le chef de chantier ne voit que ses chantiers, sans données financières", () => {
    const projects = scoped("chef_chantier", "projects");
    expect(projects.length).toBeGreaterThan(0);
    expect(projects.length).toBeLessThan(10);
    expect(scoped("chef_chantier", "projectBudgetLines")).toHaveLength(0);
    expect(scoped("chef_chantier", "invoices")).toHaveLength(0);
    const ids = new Set(projects.map((p) => p.id));
    expect(scoped("chef_chantier", "dailyReports").every((r) => ids.has(r.projectId))).toBe(true);
  });

  it("le client ne voit que son chantier, ses factures et les photos partagées", () => {
    const projects = scoped("client", "projects");
    expect(projects.map((p) => p.name)).toEqual(["Villa Lemoine — rénovation énergétique"]);
    const clientId = projects[0]!.clientId;
    expect(scoped("client", "invoices").every((i) => i.clientId === clientId)).toBe(true);
    expect(scoped("client", "photos").every((p) => p.sharedWithClient)).toBe(true);
    expect(scoped("client", "projectCosts")).toHaveLength(0);
    expect(scoped("client", "employees")).toHaveLength(0);
  });

  it("le sous-traitant ne voit que ses contrats et documents", () => {
    const sub = ds.subcontractors.find((s) => s.name === "Olivieri Étanchéité")!;
    expect(scoped("sous_traitant", "subcontractContracts").every((c) => c.subcontractorId === sub.id)).toBe(true);
    expect(scoped("sous_traitant", "subcontractorDocuments").every((d) => d.subcontractorId === sub.id)).toBe(true);
    expect(scoped("sous_traitant", "photos")).toHaveLength(0);
    expect(scoped("sous_traitant", "invoices")).toHaveLength(0);
  });
});
