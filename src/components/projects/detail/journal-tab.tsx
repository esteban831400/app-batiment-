import { Cloud, CloudLightning, CloudRain, Snowflake, Sun, Truck, Users, Wind, Clock, TriangleAlert } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import type { ProjectDetail } from "@/lib/data/projects";
import { WEATHER_KIND, type WeatherKind } from "@/lib/domain/enums";
import { fmtDateLong } from "@/lib/format";
import { PhotoPlaceholder } from "../photo-placeholder";

const WEATHER_ICON: Record<WeatherKind, typeof Sun> = { soleil: Sun, nuageux: Cloud, pluie: CloudRain, vent: Wind, orage: CloudLightning, gel: Snowflake };

export function JournalTab({ d }: { d: ProjectDetail }) {
  if (d.reports.length === 0) return <Card><EmptyState illustration="documents" title="Aucun rapport journalier" description="Les rapports sont saisis sur mobile par le chef de chantier (même hors ligne)." /></Card>;
  const today = new Date().toISOString().slice(0, 10);
  const missingToday = ["en_cours"].includes(d.project.status) && d.reports[0]?.date !== today;
  const totalHours = d.reports.reduce((s, r) => s + r.hoursTotal, 0);
  const stops = d.reports.filter((r) => r.isWeatherStop).length;
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        <Badge tone="primary">{d.reports.length} rapports</Badge>
        <Badge><Clock /> <span className="num">{Math.round(totalHours)}</span> h déclarées</Badge>
        {stops > 0 && <Badge tone="warning"><Wind /> {stops} arrêt(s) intempéries</Badge>}
        {missingToday && <Badge tone="danger"><TriangleAlert /> Rapport du jour non saisi</Badge>}
      </div>
      <ol className="relative space-y-4 before:absolute before:bottom-4 before:left-[19px] before:top-4 before:w-px before:bg-ink/10">
        {d.reports.slice(0, 30).map((r) => {
          const Icon = WEATHER_ICON[r.weather];
          return (
            <li key={r.id} className="relative pl-12">
              <span className="absolute left-0 top-4 inline-flex size-10 items-center justify-center rounded-full border-2 border-white bg-primary/[0.12] text-primary-dark shadow-sm">
                <Icon className="size-5" aria-label={WEATHER_KIND.label[r.weather]} />
              </span>
              <Card className="p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="font-semibold capitalize">{fmtDateLong(r.date)}</p>
                  <div className="flex flex-wrap gap-1.5">
                    <Badge>{WEATHER_KIND.label[r.weather]} · {r.temperature}°</Badge>
                    <Badge><Users /> {r.headcount}</Badge>
                    <Badge><Clock /> <span className="num">{r.hoursTotal}</span> h</Badge>
                    {r.isWeatherStop && <Badge tone="warning">Intempéries</Badge>}
                  </div>
                </div>
                <p className="mt-2 text-sm text-ink">{r.workDone}</p>
                {r.deliveries && <p className="mt-2 flex items-center gap-1.5 text-sm text-ink-2"><Truck className="size-4" aria-hidden /> {r.deliveries}</p>}
                {r.issues && <p className="mt-2 rounded-[10px] bg-warning/[0.14] px-3 py-2 text-sm text-warning-dark">⚠ {r.issues}</p>}
                {r.photos.length > 0 && (
                  <div className="mt-3 flex gap-2">
                    {r.photos.map((ph) => <PhotoPlaceholder key={ph.id} seed={ph.seed} tag={ph.tag} label={ph.caption} className="h-16 w-24 rounded-[10px]" />)}
                  </div>
                )}
                <p className="mt-3 text-xs text-ink-3-aa">Rédigé par {r.author}</p>
              </Card>
            </li>
          );
        })}
      </ol>
      {d.reports.length > 30 && <p className="text-center text-sm text-ink-2">30 rapports les plus récents affichés sur {d.reports.length}.</p>}
    </div>
  );
}
