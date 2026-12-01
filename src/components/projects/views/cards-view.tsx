import Link from "next/link";
import { CalendarDays, MapPin, UserRound } from "lucide-react";
import { Card } from "@/components/ui/card";
import { DualProgress } from "@/components/kpi/dual-progress";
import { MarginGauge } from "@/components/kpi/margin-gauge";
import type { ProjectListItem } from "@/lib/data/projects";
import { ACTIVITY } from "@/lib/domain/enums";
import { fmtDay } from "@/lib/format";
import { formatEURCompact } from "@/lib/utils";
import { HealthBadge, StatusBadge } from "../badges";
import { PhotoPlaceholder } from "../photo-placeholder";

function seedOf(id: string) {
  return parseInt(id.replace(/-/g, "").slice(0, 6), 16);
}

export function CardsView({ items, showFinancials }: { items: ProjectListItem[]; showFinancials: boolean }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
      {items.map((p) => {
        const started = p.physicalProgress > 0 || p.budgetConsumed > 0;
        return (
          <Link key={p.id} href={`/chantiers/${p.id}`} className="group rounded-[20px] focus-visible:outline-offset-4">
            <Card interactive className="flex h-full flex-col overflow-hidden">
              <div className="relative">
                <PhotoPlaceholder seed={seedOf(p.id)} tag={p.physicalProgress >= 1 ? "apres" : "pendant"} className="h-32" showIcon={false} />
                <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
                  <StatusBadge status={p.status} className="bg-white/85" />
                </div>
                {showFinancials && started && (
                  <div className="absolute right-3 top-3">
                    <HealthBadge health={p.health} compact title={p.healthReasons[0]} />
                  </div>
                )}
              </div>
              <div className="flex flex-1 flex-col gap-3 p-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="line-clamp-2 font-semibold leading-snug text-ink group-hover:text-primary">{p.name}</p>
                    <p className="mt-0.5 truncate text-xs text-ink-2">
                      <span className="num">{p.code}</span> · {ACTIVITY.label[p.activity]}
                    </p>
                  </div>
                  {showFinancials && started && <MarginGauge margin={p.projectedMargin} size={56} label="marge" />}
                </div>
                <ul className="space-y-1 text-xs text-ink-2">
                  <li className="flex items-center gap-1.5"><MapPin className="size-3.5 shrink-0" aria-hidden /> {p.city}</li>
                  <li className="flex items-center gap-1.5"><UserRound className="size-3.5 shrink-0" aria-hidden /> {p.clientName}</li>
                  <li className="flex items-center gap-1.5">
                    <CalendarDays className="size-3.5 shrink-0" aria-hidden /> {fmtDay(p.startDate)} → {fmtDay(p.forecastEndDate ?? p.plannedEndDate)}
                    {p.delayDays > 0 && <span className="font-semibold text-danger-dark">(+{p.delayDays} j)</span>}
                  </li>
                </ul>
                <div className="mt-auto space-y-3">
                  {showFinancials && started ? (
                    <DualProgress physical={p.physicalProgress} budget={p.budgetConsumed} compact />
                  ) : (
                    <div className="h-2 overflow-hidden rounded-full bg-ink/[0.07]">
                      <div className="bg-gradient-primary h-full rounded-full" style={{ width: `${p.physicalProgress * 100}%` }} />
                    </div>
                  )}
                  <div className="flex items-center justify-between border-t border-white/70 pt-3 text-sm">
                    <span className="text-ink-2">{p.managerName}</span>
                    <span className="num font-semibold text-ink">{formatEURCompact(p.revisedAmount)}</span>
                  </div>
                </div>
              </div>
            </Card>
          </Link>
        );
      })}
    </div>
  );
}
