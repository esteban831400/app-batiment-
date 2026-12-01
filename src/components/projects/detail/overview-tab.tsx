import { AlertTriangle, CalendarDays, CheckCircle2, CloudRain, Mail, MapPin, Phone, Sun, Truck, Users } from "lucide-react";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { DualProgress } from "@/components/kpi/dual-progress";
import { MarginGauge } from "@/components/kpi/margin-gauge";
import type { ProjectDetail } from "@/lib/data/projects";
import { ACTIVITY, CLIENT_KIND, HEALTH, WEATHER_KIND } from "@/lib/domain/enums";
import { daysFromToday, fmtDateLong, fmtDay } from "@/lib/format";
import { formatEUR } from "@/lib/utils";
import { HEALTH_HEX } from "../badges";
import { LazyMiniMap as MiniMap } from "./lazy";
import { Section, Stat } from "./section";

export function OverviewTab({ d }: { d: ProjectDetail }) {
  const { project: p, metrics: m, viewer } = d;
  const milestones = d.tasks.filter((t) => t.kind === "jalon").sort((a, b) => a.startDate.localeCompare(b.startDate));
  const next = milestones.find((t) => t.progress < 1);
  const lastReport = d.reports[0];
  return (
    <div className="grid gap-4 xl:grid-cols-[1.5fr_1fr]">
      <div className="space-y-4">
        <Section title="Avancement" description={viewer.office ? "Physique (tâches pondérées par montant) vs budget consommé" : "Avancement des travaux"}>
          <div className="grid items-center gap-6 sm:grid-cols-[1fr_auto]">
            {viewer.office ? (
              <DualProgress physical={m.physicalProgress} budget={m.budgetConsumed} />
            ) : (
              <div className="space-y-2">
                <div className="flex justify-between text-sm"><span className="text-ink-2">Avancement physique</span><span className="num font-semibold">{Math.round(m.physicalProgress * 100)} %</span></div>
                <div className="h-3 overflow-hidden rounded-full bg-ink/[0.07]"><div className="bg-gradient-primary h-full rounded-full" style={{ width: `${m.physicalProgress * 100}%` }} /></div>
              </div>
            )}
            {viewer.office && m.plannedCost > 0 && <MarginGauge margin={m.projectedMargin} size={128} label="marge projetée" />}
          </div>
          {viewer.office && (
            <div className="mt-5 rounded-[14px] border border-white/70 bg-white/45 p-4">
              <p className="flex items-center gap-2 text-sm font-semibold" style={{ color: HEALTH_HEX[m.health] }}>
                {m.health === "ok" ? <CheckCircle2 className="size-4" aria-hidden /> : <AlertTriangle className="size-4" aria-hidden />}
                Santé : {HEALTH.label[m.health]}
              </p>
              {m.healthReasons.length > 0 ? (
                <ul className="mt-2 list-inside list-disc space-y-1 text-sm text-ink">{m.healthReasons.map((r) => <li key={r}>{r}</li>)}</ul>
              ) : (
                <p className="mt-1 text-sm text-ink-2">Budget, planning et marge dans les clous.</p>
              )}
            </div>
          )}
        </Section>

        <div className="grid gap-4 md:grid-cols-2">
          <Section title="Dates clés">
            <dl className="space-y-2.5 text-sm">
              {[
                ["Démarrage", p.startDate],
                ["Fin contractuelle", p.plannedEndDate],
                ["Fin prévisionnelle", p.forecastEndDate],
                ["Réception", p.receptionDate],
              ].map(([k, v]) => (
                <div key={k} className="flex justify-between gap-3">
                  <dt className="text-ink-2">{k}</dt>
                  <dd className="font-medium">{fmtDateLong(v)}</dd>
                </div>
              ))}
              {m.delayDays > 0 && <Badge tone={m.delayDays > 5 ? "danger" : "warning"}>Retard prévisionnel : {m.delayDays} jours</Badge>}
            </dl>
            {next && (
              <div className="mt-4 flex items-center gap-3 rounded-[14px] bg-primary/[0.08] p-3 text-sm">
                <CalendarDays className="size-4 shrink-0 text-primary" aria-hidden />
                <span>
                  Prochain jalon : <strong>{next.name}</strong> — {fmtDay(next.startDate)}
                  {daysFromToday(next.startDate) >= 0 && <span className="text-ink-2"> (J-{daysFromToday(next.startDate)})</span>}
                </span>
              </div>
            )}
          </Section>
          <Section title="Montants">
            <div className="grid grid-cols-2 gap-2">
              <Stat label="Marché initial HT" value={formatEUR(p.contractAmount)} />
              <Stat label="Avenants signés" value={formatEUR(m.amendmentsAmount)} hint={`${d.amendments.length} avenant(s)`} />
              <Stat label="Marché révisé" value={formatEUR(m.revisedAmount)} />
              <Stat label="Facturé" value={formatEUR(m.billedAmount)} hint={`${Math.round(m.billedRatio * 100)} % du marché`} />
            </div>
          </Section>
        </div>

        {viewer.internal && lastReport && (
          <Section title="Dernier rapport journalier" description={`${fmtDateLong(lastReport.date)} · ${lastReport.author}`}>
            <div className="flex flex-wrap gap-2 text-xs">
              <Badge tone="primary">{lastReport.weather === "pluie" || lastReport.weather === "orage" ? <CloudRain /> : <Sun />} {WEATHER_KIND.label[lastReport.weather]} · {lastReport.temperature}°</Badge>
              <Badge><Users /> {lastReport.headcount} compagnons</Badge>
              {lastReport.deliveries && <Badge tone="accent"><Truck /> {lastReport.deliveries}</Badge>}
            </div>
            <p className="mt-3 text-sm text-ink">{lastReport.workDone}</p>
            {lastReport.issues && <p className="mt-2 rounded-[10px] bg-warning/[0.14] px-3 py-2 text-sm text-warning-dark">⚠ {lastReport.issues}</p>}
          </Section>
        )}
      </div>

      <div className="space-y-4">
        <Section title="Localisation" description={`${p.address}, ${p.postalCode} ${p.city}`}>
          <MiniMap lat={p.lat} lng={p.lng} color={HEALTH_HEX[m.health]} />
          <p className="mt-3 flex items-center gap-2 text-sm text-ink-2">
            <MapPin className="size-4" aria-hidden /> {p.lat.toFixed(4)}, {p.lng.toFixed(4)} · {ACTIVITY.label[p.activity]}
          </p>
        </Section>
        {d.client && (
          <Section title="Client" description={CLIENT_KIND.label[d.client.kind]}>
            <p className="font-semibold">{d.client.name}</p>
            <p className="text-sm text-ink-2">{d.client.address}, {d.client.postalCode} {d.client.city}</p>
            <div className="mt-3 space-y-2">
              {(d.contacts.length ? d.contacts : [{ id: "c", firstName: d.client.name, lastName: "", jobTitle: null, email: d.client.email, phone: d.client.phone }]).map((c) => (
                <div key={c.id} className="flex items-center gap-3 rounded-[12px] bg-white/50 p-2.5 text-sm">
                  <Avatar name={`${c.firstName} ${c.lastName}`.trim()} size={32} />
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-medium">{c.firstName} {c.lastName}</p>
                    {c.jobTitle && <p className="truncate text-xs text-ink-2">{c.jobTitle}</p>}
                  </div>
                  {c.phone && <a href={`tel:${c.phone.replace(/\s/g, "")}`} className="rounded-full p-2 text-ink-2 hover:bg-white" aria-label={`Appeler ${c.firstName}`}><Phone className="size-4" /></a>}
                  {c.email && <a href={`mailto:${c.email}`} className="rounded-full p-2 text-ink-2 hover:bg-white" aria-label={`Écrire à ${c.firstName}`}><Mail className="size-4" /></a>}
                </div>
              ))}
            </div>
          </Section>
        )}
        <Section title="Équipe" description={`${d.team.length} personne(s) affectée(s)`}>
          <ul className="space-y-2.5">
            {[
              d.manager && { id: "m", name: `${d.manager.firstName} ${d.manager.lastName}`, role: "Conducteur de travaux" },
              d.siteManager && { id: "s", name: `${d.siteManager.firstName} ${d.siteManager.lastName}`, role: "Chef de chantier" },
            ]
              .filter((x): x is { id: string; name: string; role: string } => Boolean(x))
              .map((x) => (
                <li key={x.id} className="flex items-center gap-3">
                  <Avatar name={x.name} size={36} />
                  <div><p className="text-sm font-semibold">{x.name}</p><p className="text-xs text-ink-2">{x.role}</p></div>
                </li>
              ))}
          </ul>
          {d.team.length > 0 && (
            <div className="mt-4 flex flex-wrap gap-1.5">
              {d.team.filter((t) => t.role !== "Chef de chantier").map((t) => (
                <Badge key={t.id} tone="neutral">{t.employee.firstName} {t.employee.lastName} · {t.employee.qualification}</Badge>
              ))}
            </div>
          )}
          {viewer.internal && d.equipment.length > 0 && (
            <div className="mt-4">
              <p className="mb-1.5 text-xs font-medium text-ink-2">Matériel sur site</p>
              <div className="flex flex-wrap gap-1.5">{d.equipment.map((e) => <Badge key={e.id} tone="accent"><Truck /> {e.name}</Badge>)}</div>
            </div>
          )}
        </Section>
      </div>
    </div>
  );
}
