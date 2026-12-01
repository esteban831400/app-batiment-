import { Diamond } from "lucide-react";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { cn } from "@/lib/utils";

interface GTask { id: string; lotId: string; parentId: string | null; kind: string; name: string; startDate: string; endDate: string; progress: number }
interface GLot { id: string; code: string; name: string }

const DAY = 86_400_000;
const t = (d: string) => Date.parse(d.length === 10 ? `${d}T00:00:00Z` : d);
const monthFmt = new Intl.DateTimeFormat("fr-FR", { month: "short", year: "2-digit", timeZone: "UTC" });
const dayFmt = new Intl.DateTimeFormat("fr-FR", { day: "2-digit", month: "short", timeZone: "UTC" });

/** Gantt du chantier (lecture) : lots → ouvrages, jalons, ligne « aujourd'hui », retard en rouge. */
export function Gantt({ lots, tasks, plannedEnd }: { lots: GLot[]; tasks: GTask[]; plannedEnd: string | null }) {
  const bars = tasks.filter((x) => x.kind !== "tache");
  if (bars.length === 0) return <Card><EmptyState illustration="chart" title="Planning vide" description="Aucune tâche planifiée pour ce chantier." /></Card>;
  const start = Math.min(...bars.map((b) => t(b.startDate))) - 7 * DAY;
  const end = Math.max(...bars.map((b) => t(b.endDate)), plannedEnd ? t(plannedEnd) : 0) + 14 * DAY;
  const span = end - start;
  const pct = (ms: number) => `${((ms - start) / span) * 100}%`;
  const width = (a: number, b: number) => `${Math.max(0.6, ((b - a) / span) * 100)}%`;
  const now = Date.now();
  const months: number[] = [];
  for (let d = new Date(start); d.getTime() < end; d = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 1))) {
    months.push(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), 1));
  }
  const minWidth = Math.max(760, months.length * 90);

  const Row = ({ label, sub, children, strong }: { label: string; sub?: string; children: React.ReactNode; strong?: boolean }) => (
    <div className="grid grid-cols-[220px_1fr] border-b border-ink/[0.05] last:border-0">
      <div className={cn("sticky left-0 z-10 truncate border-r border-ink/[0.06] bg-white/80 px-3 py-2 text-sm backdrop-blur", strong ? "font-semibold" : "pl-6 text-ink-2")} title={label}>
        {label}
        {sub && <span className="block text-[11px] font-normal text-ink-3-aa">{sub}</span>}
      </div>
      <div className="relative h-full min-h-9">{children}</div>
    </div>
  );

  return (
    <Card className="overflow-hidden p-0">
      <div className="overflow-x-auto">
        <div style={{ minWidth }} className="relative">
          {/* échelle */}
          <div className="grid grid-cols-[220px_1fr] border-b border-ink/[0.08] bg-white/60">
            <div className="sticky left-0 z-10 border-r border-ink/[0.06] bg-white/80 px-3 py-2 text-xs font-semibold uppercase tracking-wide text-ink-3-aa backdrop-blur">Lot / ouvrage</div>
            <div className="relative h-9">
              {months.map((m) => (
                <span key={m} className="absolute top-0 flex h-full items-center border-l border-ink/[0.08] pl-2 text-xs font-medium capitalize text-ink-2" style={{ left: pct(m) }}>
                  {monthFmt.format(m)}
                </span>
              ))}
            </div>
          </div>
          <div className="relative">
            {/* grille mensuelle + aujourd'hui (dans la colonne temps) */}
            <div className="pointer-events-none absolute inset-y-0 left-[220px] right-0">
              {months.map((m) => <span key={m} className="absolute inset-y-0 border-l border-ink/[0.05]" style={{ left: pct(m) }} />)}
              {now > start && now < end && (
                <span className="absolute inset-y-0 z-20 w-0.5 bg-danger/70" style={{ left: pct(now) }}>
                  <span className="absolute -top-0 left-1 whitespace-nowrap rounded bg-danger px-1 text-[10px] font-semibold text-white">Auj.</span>
                </span>
              )}
              {plannedEnd && <span className="absolute inset-y-0 border-l-2 border-dashed border-ink/30" style={{ left: pct(t(plannedEnd)) }} title="Fin contractuelle" />}
            </div>
            {lots.map((lot) => {
              const ouvr = bars.filter((b) => b.lotId === lot.id && b.kind === "ouvrage");
              if (ouvr.length === 0) return null;
              const ls = Math.min(...ouvr.map((o) => t(o.startDate)));
              const le = Math.max(...ouvr.map((o) => t(o.endDate)));
              return (
                <div key={lot.id}>
                  <Row label={`${lot.code} · ${lot.name}`} strong>
                    <span className="absolute top-1/2 h-2 -translate-y-1/2 rounded-full bg-ink/25" style={{ left: pct(ls), width: width(ls, le) }} />
                  </Row>
                  {ouvr.map((o) => {
                    const s = t(o.startDate);
                    const e = t(o.endDate) + DAY;
                    const late = o.progress < 1 && t(o.endDate) < now;
                    return (
                      <Row key={o.id} label={o.name} sub={`${dayFmt.format(s)} → ${dayFmt.format(t(o.endDate))}`}>
                        <span
                          className={cn("absolute top-1/2 h-5 -translate-y-1/2 overflow-hidden rounded-md border", late ? "border-danger/40 bg-danger/15" : "border-primary/25 bg-primary/12")}
                          style={{ left: pct(s), width: width(s, e) }}
                          title={`${o.name} — ${Math.round(o.progress * 100)} %${late ? " (en retard)" : ""}`}
                        >
                          <span className={cn("block h-full", late ? "bg-danger/60" : o.progress >= 1 ? "bg-success/70" : "bg-gradient-primary opacity-80")} style={{ width: `${o.progress * 100}%` }} />
                        </span>
                      </Row>
                    );
                  })}
                </div>
              );
            })}
            <Row label="Jalons" strong>
              {bars.filter((b) => b.kind === "jalon").map((j) => (
                <span key={j.id} className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2" style={{ left: pct(t(j.startDate)) }} title={`${j.name} — ${dayFmt.format(t(j.startDate))}`}>
                  <Diamond className={cn("size-4", j.progress >= 1 ? "fill-success text-success" : "fill-accent text-accent")} aria-label={j.name} />
                </span>
              ))}
            </Row>
          </div>
        </div>
      </div>
      <div className="flex flex-wrap gap-4 border-t border-ink/[0.06] px-4 py-2.5 text-xs text-ink-2">
        <span className="flex items-center gap-1.5"><span className="bg-gradient-primary h-2 w-5 rounded" /> Réalisé</span>
        <span className="flex items-center gap-1.5"><span className="h-2 w-5 rounded bg-danger/60" /> En retard</span>
        <span className="flex items-center gap-1.5"><span className="h-3 w-0.5 bg-danger/70" /> Aujourd&apos;hui</span>
        <span className="flex items-center gap-1.5"><span className="h-3 border-l-2 border-dashed border-ink/30" /> Fin contractuelle</span>
        <span className="flex items-center gap-1.5"><Diamond className="size-3 fill-accent text-accent" /> Jalon</span>
      </div>
    </Card>
  );
}
