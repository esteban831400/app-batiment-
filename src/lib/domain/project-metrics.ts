import type { Health } from "./enums";

/**
 * Indicateurs financiers et de santé d'un chantier — logique pure, testée unitairement.
 * Même formule que la vue SQL `v_project_financials`.
 */
export interface MetricsInput {
  status: string;
  contractAmount: number;
  physicalProgress: number;
  plannedEndDate: string | null;
  forecastEndDate: string | null;
  amendments: { amount: number; status: string }[];
  budgetLines: { plannedAmount: number; committedAmount: number }[];
  costs: { amount: number }[];
  invoices: { kind: string; status: string; totalHt: number }[];
  openAccidentsLast30d?: number;
  overdueReservations?: number;
}

export interface ProjectMetrics {
  revisedAmount: number;
  amendmentsAmount: number;
  plannedCost: number;
  actualCost: number;
  committedCost: number;
  remainingCost: number;
  projectedCost: number;
  projectedMargin: number;
  plannedMargin: number;
  budgetConsumed: number;
  physicalProgress: number;
  gap: number;
  billedAmount: number;
  billedRatio: number;
  delayDays: number;
  health: Health;
  healthReasons: string[];
}

const sum = (xs: number[]) => xs.reduce((a, b) => a + b, 0);

/** Indice de performance coût borné : au-delà de 15 % d'avancement, on extrapole la dérive constatée. */
export function costPerformanceFactor(actual: number, planned: number, progress: number) {
  if (progress < 0.15 || planned <= 0) return 1;
  const earned = planned * progress;
  return Math.max(1, Math.min(1.5, actual / earned));
}

export function computeProjectMetrics(i: MetricsInput): ProjectMetrics {
  const amendmentsAmount = sum(i.amendments.filter((a) => a.status === "signe").map((a) => a.amount));
  const revisedAmount = i.contractAmount + amendmentsAmount;
  const plannedCost = sum(i.budgetLines.map((b) => b.plannedAmount));
  const committedCost = sum(i.budgetLines.map((b) => b.committedAmount));
  const actualCost = sum(i.costs.map((c) => c.amount));
  const p = Math.max(0, Math.min(1, i.physicalProgress));
  const finished = p >= 1;
  const remainingCost = finished ? 0 : Math.max(0, plannedCost * (1 - p) * costPerformanceFactor(actualCost, plannedCost, p));
  const projectedCost = actualCost + remainingCost;
  const projectedMargin = revisedAmount > 0 && plannedCost > 0 ? 1 - projectedCost / revisedAmount : 0;
  const plannedMargin = revisedAmount > 0 && plannedCost > 0 ? 1 - plannedCost / revisedAmount : 0;
  const budgetConsumed = plannedCost > 0 ? actualCost / plannedCost : 0;
  const gap = budgetConsumed - p;
  const billedAmount = sum(
    i.invoices.filter((x) => x.status !== "brouillon" && x.status !== "annulee").map((x) => (x.kind === "avoir" ? -x.totalHt : x.totalHt)),
  );
  const delayDays =
    i.plannedEndDate && i.forecastEndDate
      ? Math.max(0, Math.round((Date.parse(i.forecastEndDate) - Date.parse(i.plannedEndDate)) / 86_400_000))
      : 0;

  const reasons: { level: Health; text: string }[] = [];
  const started = p > 0 || actualCost > 0;
  if (started && !finished) {
    if (gap > 0.1) reasons.push({ level: "risk", text: `Dérive budgétaire : +${Math.round(gap * 100)} pts vs avancement` });
    else if (gap > 0.03) reasons.push({ level: "watch", text: `Budget en avance de ${Math.round(gap * 100)} pts sur l'avancement` });
  }
  if (delayDays > 5) reasons.push({ level: "risk", text: `Retard planning de ${delayDays} jours` });
  else if (delayDays > 0) reasons.push({ level: "watch", text: `Glissement de ${delayDays} jours` });
  if (started && plannedCost > 0) {
    if (projectedMargin < 0.05) reasons.push({ level: "risk", text: `Marge projetée faible (${(projectedMargin * 100).toFixed(1)} %)` });
    else if (projectedMargin < 0.1) reasons.push({ level: "watch", text: `Marge projetée sous 10 % (${(projectedMargin * 100).toFixed(1)} %)` });
  }
  if ((i.openAccidentsLast30d ?? 0) > 0) reasons.push({ level: "risk", text: "Accident du travail déclaré (30 derniers jours)" });
  if ((i.overdueReservations ?? 0) > 0) reasons.push({ level: "watch", text: `${i.overdueReservations} réserve(s) non levée(s) à échéance` });

  const health: Health = reasons.some((r) => r.level === "risk") ? "risk" : reasons.some((r) => r.level === "watch") ? "watch" : "ok";
  return {
    revisedAmount,
    amendmentsAmount,
    plannedCost,
    actualCost,
    committedCost,
    remainingCost,
    projectedCost,
    projectedMargin,
    plannedMargin,
    budgetConsumed,
    physicalProgress: p,
    gap,
    billedAmount,
    billedRatio: revisedAmount > 0 ? billedAmount / revisedAmount : 0,
    delayDays,
    health,
    healthReasons: reasons.sort((a, b) => (a.level === b.level ? 0 : a.level === "risk" ? -1 : 1)).map((r) => r.text),
  };
}
