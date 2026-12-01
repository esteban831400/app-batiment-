import { cn, formatPercent } from "@/lib/utils";

/**
 * Barre d'avancement chantier : avancement physique vs budget consommé.
 * L'écart est mis en évidence (rouge si budget > avancement + 10 pts).
 */
export function DualProgress({ physical, budget, className, compact }: { physical: number; budget: number; className?: string; compact?: boolean }) {
  const gap = budget - physical;
  const status = gap > 0.1 ? "danger" : gap > 0.03 ? "warning" : "success";
  const budgetFill = {
    danger: "bg-[linear-gradient(90deg,#F25F5C,#FF8F8C)]",
    warning: "bg-[linear-gradient(90deg,#F5B83D,#FFD47A)]",
    success: "bg-[linear-gradient(90deg,#22C38E,#5BE0B3)]",
  }[status];
  const gapText = { danger: "text-danger-dark", warning: "text-warning-dark", success: "text-success-dark" }[status];
  const pct = (v: number) => `${Math.max(0, Math.min(100, v * 100))}%`;
  return (
    <div className={cn("space-y-2", className)}>
      <div className="space-y-1">
        {!compact && (
          <div className="flex justify-between text-xs">
            <span className="text-ink-2">Avancement physique</span>
            <span className="num font-semibold text-ink">{formatPercent(physical, 0)}</span>
          </div>
        )}
        <div className="h-2 overflow-hidden rounded-full bg-ink/[0.07]" role="progressbar" aria-label="Avancement physique" aria-valuenow={Math.round(physical * 100)} aria-valuemin={0} aria-valuemax={100}>
          <div className="bg-gradient-primary h-full rounded-full transition-[width] duration-700" style={{ width: pct(physical) }} />
        </div>
      </div>
      <div className="space-y-1">
        {!compact && (
          <div className="flex justify-between text-xs">
            <span className="text-ink-2">Budget consommé</span>
            <span className="num font-semibold text-ink">{formatPercent(budget, 0)}</span>
          </div>
        )}
        <div className="h-2 overflow-hidden rounded-full bg-ink/[0.07]" role="progressbar" aria-label="Budget consommé" aria-valuenow={Math.round(budget * 100)} aria-valuemin={0} aria-valuemax={100}>
          <div className={cn("h-full rounded-full transition-[width] duration-700", budgetFill)} style={{ width: pct(budget) }} />
        </div>
      </div>
      <p className={cn("text-xs font-medium num", gapText)}>
        {compact ? (
          <>
            {Math.round(physical * 100)} % · budget {Math.round(budget * 100)} % ({gap > 0 ? "+" : ""}
            {Math.round(gap * 100)} pts)
          </>
        ) : (
          <>
            Écart {gap > 0 ? "+" : ""}
            {Math.round(gap * 100)} pts {status === "danger" ? "· dérive budgétaire" : status === "warning" ? "· à surveiller" : "· sous contrôle"}
          </>
        )}
      </p>
    </div>
  );
}
