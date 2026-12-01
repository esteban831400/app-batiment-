import { MarginGauge } from "@/components/kpi/margin-gauge";
import { EmptyState } from "@/components/ui/empty-state";
import { Card } from "@/components/ui/card";
import { Table, TBody, TD, TH, THead, TR } from "@/components/ui/table";
import type { ProjectDetail } from "@/lib/data/projects";
import { BUDGET_CATEGORY, type BudgetCategory } from "@/lib/domain/enums";
import { cn, formatEUR, formatPercent } from "@/lib/utils";
import { LazyBudgetChart as BudgetChart } from "./lazy";
import { Section, Stat } from "./section";

export function BudgetTab({ d }: { d: ProjectDetail }) {
  const m = d.metrics;
  if (d.budgetLines.length === 0) {
    return <Card><EmptyState illustration="chart" title="Budget non initialisé" description="Le budget prévisionnel est créé automatiquement à la signature du devis (déboursé sec par poste)." /></Card>;
  }
  const rows = BUDGET_CATEGORY.values.map((cat) => {
    const line = d.budgetLines.find((b) => b.category === cat);
    const planned = line?.plannedAmount ?? 0;
    const actual = d.costsByCategory[cat] ?? 0;
    return { cat, planned, committed: line?.committedAmount ?? 0, actual, remaining: planned - actual, ratio: planned > 0 ? actual / planned : 0 };
  });
  const tot = rows.reduce((a, r) => ({ planned: a.planned + r.planned, committed: a.committed + r.committed, actual: a.actual + r.actual }), { planned: 0, committed: 0, actual: 0 });
  return (
    <div className="space-y-4">
      <div className="grid gap-4 lg:grid-cols-[1fr_auto]">
        <div className="grid grid-cols-2 gap-2 md:grid-cols-3">
          <Stat label="Déboursé sec prévu" value={formatEUR(m.plannedCost)} />
          <Stat label="Engagé" value={formatEUR(m.committedCost)} />
          <Stat label="Réel consommé" value={formatEUR(m.actualCost)} hint={`${formatPercent(m.budgetConsumed, 0)} du budget`} tone={m.gap > 0.1 ? "danger" : undefined} />
          <Stat label="Reste à dépenser (projeté)" value={formatEUR(m.remainingCost)} />
          <Stat label="Coût final projeté" value={formatEUR(m.projectedCost)} tone={m.projectedCost > m.plannedCost * 1.03 ? "danger" : "success"} />
          <Stat label="Écart vs avancement" value={`${m.gap > 0 ? "+" : ""}${Math.round(m.gap * 100)} pts`} tone={m.gap > 0.1 ? "danger" : m.gap > 0.03 ? "warning" : "success"} />
        </div>
        <Card className="flex items-center justify-center gap-6 px-6 py-4">
          <div className="text-center"><MarginGauge margin={m.plannedMargin} size={96} label="prévue" /></div>
          <div className="text-center"><MarginGauge margin={m.projectedMargin} size={96} label="projetée" /></div>
        </Card>
      </div>

      <Section title="Budget par poste" description="Déboursé sec prévu vs réel imputé (pointages, factures fournisseurs, locations, sous-traitance)">
        <Table>
          <THead>
            <TR className="hover:bg-transparent">
              <TH>Poste</TH>
              <TH className="text-right">Prévu</TH>
              <TH className="text-right">Engagé</TH>
              <TH className="text-right">Réel</TH>
              <TH className="min-w-40">Consommation</TH>
              <TH className="text-right">Reste</TH>
            </TR>
          </THead>
          <TBody>
            {rows.map((r) => (
              <TR key={r.cat}>
                <TD className="font-medium">{BUDGET_CATEGORY.label[r.cat as BudgetCategory]}</TD>
                <TD className="num text-right">{formatEUR(r.planned)}</TD>
                <TD className="num text-right text-ink-2">{formatEUR(r.committed)}</TD>
                <TD className="num text-right font-semibold">{formatEUR(r.actual)}</TD>
                <TD>
                  <div className="flex items-center gap-2">
                    <div className="relative h-2 flex-1 overflow-hidden rounded-full bg-ink/[0.07]">
                      <div className={cn("h-full rounded-full", r.ratio > m.physicalProgress + 0.1 ? "bg-danger" : r.ratio > m.physicalProgress + 0.03 ? "bg-warning" : "bg-success")} style={{ width: `${Math.min(100, r.ratio * 100)}%` }} />
                      <div className="absolute inset-y-0 w-0.5 bg-ink/60" style={{ left: `${m.physicalProgress * 100}%` }} title="Avancement physique" />
                    </div>
                    <span className="num w-10 text-right text-xs">{Math.round(r.ratio * 100)} %</span>
                  </div>
                </TD>
                <TD className={cn("num text-right", r.remaining < 0 && "font-semibold text-danger-dark")}>{formatEUR(r.remaining)}</TD>
              </TR>
            ))}
            <TR className="font-semibold hover:bg-transparent">
              <TD>Total</TD>
              <TD className="num text-right">{formatEUR(tot.planned)}</TD>
              <TD className="num text-right">{formatEUR(tot.committed)}</TD>
              <TD className="num text-right">{formatEUR(tot.actual)}</TD>
              <TD><span className="text-xs text-ink-2">Trait vertical = avancement physique ({Math.round(m.physicalProgress * 100)} %)</span></TD>
              <TD className="num text-right">{formatEUR(tot.planned - tot.actual)}</TD>
            </TR>
          </TBody>
        </Table>
      </Section>

      {d.consumptionCurve.length > 1 && (
        <Section title="Courbe de consommation" description="Si les coûts réels passent au-dessus de la valeur acquise, le chantier dérive.">
          <BudgetChart data={d.consumptionCurve} />
        </Section>
      )}
    </div>
  );
}
