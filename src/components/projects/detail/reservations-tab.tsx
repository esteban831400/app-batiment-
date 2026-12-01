"use client";
import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { RESERVATION_STATUS, type ReservationStatus } from "@/lib/domain/enums";
import { daysFromToday, fmtDate } from "@/lib/format";
import { cn } from "@/lib/utils";
import { PhotoPlaceholder } from "../photo-placeholder";
import { FloorPlan } from "./floor-plan";

export interface ReservationItem {
  id: string; number: number; title: string; description: string | null; location: string; planX: number | null; planY: number | null;
  responsibleType: "interne" | "sous_traitant"; responsibleName: string; dueDate: string; status: ReservationStatus; liftedAt: string | null; photoSeed: number | null;
}

const PIN: Record<ReservationStatus, string> = { ouverte: "bg-danger", en_cours: "bg-warning", levee: "bg-success" };

export function ReservationsTab({ items, planSeed }: { items: ReservationItem[]; planSeed: number }) {
  const [filter, setFilter] = useState<ReservationStatus | "all">("all");
  const [active, setActive] = useState<string | null>(null);
  if (items.length === 0) return <Card><EmptyState illustration="documents" title="Aucune réserve" description="Les réserves sont saisies lors des OPR et de la réception, avec photo et localisation sur plan." /></Card>;
  const shown = items.filter((r) => filter === "all" || r.status === filter);
  const counts = RESERVATION_STATUS.values.map((s) => [s, items.filter((r) => r.status === s).length] as const);
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Filtrer par statut">
        {([["all", items.length] as const, ...counts]).map(([s, n]) => (
          <button
            key={s}
            role="radio"
            aria-checked={filter === s}
            onClick={() => setFilter(s)}
            className={cn("rounded-full border px-3 py-1 text-sm transition-colors", filter === s ? "border-primary bg-primary/10 font-semibold text-primary-dark" : "border-ink/10 bg-white/50 text-ink-2 hover:bg-white")}
          >
            {s === "all" ? "Toutes" : RESERVATION_STATUS.label[s]} <span className="num">({n})</span>
          </button>
        ))}
      </div>
      <div className="grid gap-4 xl:grid-cols-[1.1fr_1fr]">
        <Card className="overflow-hidden p-3">
          <div className="relative aspect-[640/420] w-full overflow-hidden rounded-[14px]">
            <FloorPlan seed={planSeed} />
            {shown.filter((r) => r.planX != null).map((r) => (
              <button
                key={r.id}
                onClick={() => setActive(r.id)}
                onMouseEnter={() => setActive(r.id)}
                className={cn(
                  "absolute flex size-7 -translate-x-1/2 -translate-y-full items-center justify-center rounded-full rounded-bl-none border-2 border-white text-[11px] font-bold text-white shadow-lg transition-transform",
                  PIN[r.status],
                  active === r.id && "z-10 scale-125",
                )}
                style={{ left: `${(r.planX ?? 0) * 100}%`, top: `${(r.planY ?? 0) * 100}%`, transform: "translate(-50%, -100%) rotate(-45deg)" }}
                aria-label={`Réserve n°${r.number} — ${r.title}`}
              >
                <span style={{ transform: "rotate(45deg)" }}>{r.number}</span>
              </button>
            ))}
          </div>
          <div className="mt-2 flex gap-4 px-1 text-xs text-ink-2">
            {RESERVATION_STATUS.values.map((s) => <span key={s} className="flex items-center gap-1.5"><span className={cn("size-2.5 rounded-full", PIN[s])} /> {RESERVATION_STATUS.label[s]}</span>)}
          </div>
        </Card>
        <ul className="max-h-[560px] space-y-2 overflow-y-auto pr-1">
          {shown.map((r) => {
            const overdue = r.status !== "levee" && daysFromToday(r.dueDate) < 0;
            return (
              <li key={r.id}>
                <button
                  onClick={() => setActive(r.id)}
                  className={cn("glass flex w-full gap-3 rounded-[16px] p-3 text-left transition-shadow", active === r.id && "ring-2 ring-primary/40")}
                >
                  {r.photoSeed != null && <PhotoPlaceholder seed={r.photoSeed} tag="reserve" className="h-16 w-20 shrink-0 rounded-[10px]" />}
                  <span className="min-w-0 flex-1">
                    <span className="flex items-start justify-between gap-2">
                      <span className="font-semibold"><span className="num text-ink-2">n°{r.number}</span> {r.title}</span>
                      <Badge tone={RESERVATION_STATUS.tone[r.status]} dot>{RESERVATION_STATUS.label[r.status]}</Badge>
                    </span>
                    <span className="mt-0.5 block text-xs text-ink-2">{r.location} · {r.responsibleType === "sous_traitant" ? "Sous-traitant" : "Interne"} : {r.responsibleName}</span>
                    <span className={cn("mt-0.5 block text-xs", overdue ? "font-semibold text-danger-dark" : "text-ink-3-aa")}>
                      {r.status === "levee" ? `Levée le ${fmtDate(r.liftedAt)}` : `Échéance ${fmtDate(r.dueDate)}${overdue ? ` — dépassée de ${-daysFromToday(r.dueDate)} j` : ""}`}
                    </span>
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}
