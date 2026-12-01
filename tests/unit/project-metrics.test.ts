import { describe, expect, it } from "vitest";
import { computeProjectMetrics, costPerformanceFactor, type MetricsInput } from "@/lib/domain/project-metrics";

const base: MetricsInput = {
  status: "en_cours",
  contractAmount: 1_000_000,
  physicalProgress: 0.5,
  plannedEndDate: "2027-06-30",
  forecastEndDate: "2027-06-30",
  amendments: [],
  budgetLines: [{ plannedAmount: 820_000, committedAmount: 450_000 }],
  costs: [{ amount: 410_000 }],
  invoices: [],
};

describe("computeProjectMetrics", () => {
  it("chantier sous contrôle : consommation alignée sur l'avancement", () => {
    const m = computeProjectMetrics(base);
    expect(m.budgetConsumed).toBeCloseTo(0.5);
    expect(m.projectedCost).toBeCloseTo(820_000);
    expect(m.projectedMargin).toBeCloseTo(0.18);
    expect(m.health).toBe("ok");
  });

  it("dérive budgétaire > 10 pts → à risque, marge projetée dégradée", () => {
    const m = computeProjectMetrics({ ...base, costs: [{ amount: 820_000 * 0.63 }] });
    expect(m.gap).toBeCloseTo(0.13);
    expect(m.health).toBe("risk");
    expect(m.healthReasons[0]).toMatch(/Dérive budgétaire/);
    expect(m.projectedMargin).toBeLessThan(0.18);
  });

  it("intègre les avenants signés uniquement", () => {
    const m = computeProjectMetrics({ ...base, amendments: [{ amount: 50_000, status: "signe" }, { amount: 30_000, status: "envoye" }] });
    expect(m.revisedAmount).toBe(1_050_000);
    expect(m.amendmentsAmount).toBe(50_000);
  });

  it("retard > 5 jours → à risque", () => {
    const m = computeProjectMetrics({ ...base, forecastEndDate: "2027-07-12" });
    expect(m.delayDays).toBe(12);
    expect(m.health).toBe("risk");
  });

  it("facturé net des avoirs, hors brouillons", () => {
    const m = computeProjectMetrics({
      ...base,
      invoices: [
        { kind: "situation", status: "payee", totalHt: 200_000 },
        { kind: "avoir", status: "payee", totalHt: 5_000 },
        { kind: "situation", status: "brouillon", totalHt: 90_000 },
      ],
    });
    expect(m.billedAmount).toBe(195_000);
  });

  it("chantier terminé : plus de reste à dépenser", () => {
    const m = computeProjectMetrics({ ...base, physicalProgress: 1, costs: [{ amount: 790_000 }] });
    expect(m.remainingCost).toBe(0);
    expect(m.projectedMargin).toBeCloseTo(0.21);
  });
});

describe("costPerformanceFactor", () => {
  it("neutre en début de chantier", () => expect(costPerformanceFactor(300, 100, 0.1)).toBe(1));
  it("extrapole la dérive, borné à 1,5", () => {
    expect(costPerformanceFactor(60, 100, 0.5)).toBeCloseTo(1.2);
    expect(costPerformanceFactor(100, 100, 0.5)).toBe(1.5);
  });
  it("jamais d'effet favorable (prudence)", () => expect(costPerformanceFactor(40, 100, 0.5)).toBe(1));
});
