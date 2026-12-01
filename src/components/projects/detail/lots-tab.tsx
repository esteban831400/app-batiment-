"use client";
import { useState } from "react";
import { ChevronRight, Diamond, Users } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { fmtDay } from "@/lib/format";
import { cn, formatEUR, formatNumber } from "@/lib/utils";

interface Lot { id: string; code: string; name: string; amount: number }
interface Task {
  id: string; lotId: string; parentId: string | null; kind: "ouvrage" | "tache" | "jalon"; name: string; startDate: string; endDate: string;
  progress: number; quantity: number | null; unit: string | null; amount: number | null; plannedHours: number | null; actualHours: number | null; subcontractorId: string | null;
}

function Bar({ value }: { value: number }) {
  const tone = value >= 1 ? "bg-success" : value > 0 ? "bg-gradient-primary" : "bg-ink/20";
  return (
    <div className="flex w-36 items-center gap-2">
      <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-ink/[0.07]"><div className={cn("h-full rounded-full", tone)} style={{ width: `${value * 100}%` }} /></div>
      <span className="num w-9 text-right text-xs font-semibold">{Math.round(value * 100)} %</span>
    </div>
  );
}

export function LotsTab({ lots, tasks, showAmounts, subNames }: { lots: Lot[]; tasks: Task[]; showAmounts: boolean; subNames: Record<string, string> }) {
  const [open, setOpen] = useState<Set<string>>(() => new Set(lots.slice(0, 2).map((l) => l.id)));
  const [openOuv, setOpenOuv] = useState<Set<string>>(new Set());
  if (lots.length === 0) return <Card><EmptyState illustration="site" title="Aucun lot" description="Les lots sont créés depuis le devis signé." /></Card>;
  const toggle = (set: Set<string>, id: string) => {
    const n = new Set(set);
    if (n.has(id)) n.delete(id);
    else n.add(id);
    return n;
  };
  const milestones = tasks.filter((t) => t.kind === "jalon");
  return (
    <div className="space-y-4">
      <div className="flex justify-end gap-2">
        <Button variant="ghost" size="sm" onClick={() => setOpen(new Set(lots.map((l) => l.id)))}>Tout déplier</Button>
        <Button variant="ghost" size="sm" onClick={() => { setOpen(new Set()); setOpenOuv(new Set()); }}>Tout replier</Button>
      </div>
      <Card className="overflow-hidden">
        <ul aria-label="Lots, ouvrages et tâches">
          {lots.map((lot) => {
            const ouvrages = tasks.filter((t) => t.lotId === lot.id && t.kind === "ouvrage");
            const total = ouvrages.reduce((s, o) => s + (o.amount ?? 0), 0) || 1;
            const lotProgress = ouvrages.reduce((s, o) => s + (o.amount ?? 0) * o.progress, 0) / total;
            const isOpen = open.has(lot.id);
            return (
              <li key={lot.id} className="border-b border-ink/[0.06] last:border-0">
                <button aria-expanded={isOpen} onClick={() => setOpen((s) => toggle(s, lot.id))} className="flex w-full items-center gap-3 px-4 py-3 text-left hover:bg-white/50">
                  <ChevronRight className={cn("size-4 shrink-0 text-ink-2 transition-transform", isOpen && "rotate-90")} aria-hidden />
                  <span className="num w-8 shrink-0 text-xs font-semibold text-ink-3-aa">{lot.code}</span>
                  <span className="min-w-0 flex-1 truncate font-semibold">{lot.name}</span>
                  <span className="hidden text-xs text-ink-2 sm:inline">{ouvrages.length} ouvrage(s)</span>
                  {showAmounts && <span className="num hidden w-28 text-right text-sm font-medium md:inline">{formatEUR(lot.amount)}</span>}
                  <Bar value={lotProgress} />
                </button>
                {isOpen && (
                  <ul className="bg-white/25 pb-2">
                    {ouvrages.map((o) => {
                      const children = tasks.filter((t) => t.parentId === o.id);
                      const oOpen = openOuv.has(o.id);
                      return (
                        <li key={o.id}>
                          <button aria-expanded={oOpen} onClick={() => setOpenOuv((s) => toggle(s, o.id))} className="flex w-full items-center gap-3 py-2 pl-12 pr-4 text-left text-sm hover:bg-white/50">
                            <ChevronRight className={cn("size-3.5 shrink-0 text-ink-2 transition-transform", oOpen && "rotate-90")} aria-hidden />
                            <span className="min-w-0 flex-1">
                              <span className="block truncate font-medium">{o.name}</span>
                              <span className="block text-xs text-ink-2">
                                {o.quantity != null && <span className="num">{formatNumber(o.quantity)} {o.unit}</span>} · {fmtDay(o.startDate)} → {fmtDay(o.endDate)}
                                {o.plannedHours != null && <> · <span className="num">{Math.round(o.actualHours ?? 0)} / {Math.round(o.plannedHours)} h</span></>}
                              </span>
                            </span>
                            {o.subcontractorId && <Badge tone="accent" className="hidden md:inline-flex"><Users /> {subNames[o.subcontractorId] ?? "Sous-traitant"}</Badge>}
                            {showAmounts && <span className="num hidden w-28 text-right md:inline">{formatEUR(o.amount ?? 0)}</span>}
                            <Bar value={o.progress} />
                          </button>
                          {oOpen && (
                            <ul>
                              {children.map((t) => (
                                <li key={t.id}  className="flex items-center gap-3 py-1.5 pl-20 pr-4 text-sm text-ink-2">
                                  <span className="min-w-0 flex-1 truncate">{t.name}</span>
                                  <span className="hidden text-xs sm:inline">{fmtDay(t.startDate)} → {fmtDay(t.endDate)}</span>
                                  <Bar value={t.progress} />
                                </li>
                              ))}
                            </ul>
                          )}
                        </li>
                      );
                    })}
                  </ul>
                )}
              </li>
            );
          })}
        </ul>
      </Card>
      {milestones.length > 0 && (
        <Card className="p-4">
          <p className="mb-3 text-sm font-semibold">Jalons</p>
          <div className="flex flex-wrap gap-2">
            {milestones.map((m) => (
              <Badge key={m.id} tone={m.progress >= 1 ? "success" : "primary"}><Diamond /> {m.name} · {fmtDay(m.startDate)}</Badge>
            ))}
          </div>
        </Card>
      )}
    </div>
  );
}
