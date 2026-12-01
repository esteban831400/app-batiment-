import { ShieldCheck } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Table, TBody, TD, TH, THead, TR } from "@/components/ui/table";
import type { ProjectDetail } from "@/lib/data/projects";
import { DICT_STATUS, INCIDENT_KIND, SAFETY_DOC_KIND } from "@/lib/domain/enums";
import { daysFromToday, fmtDate, fmtDateTime } from "@/lib/format";
import { Section, Stat } from "./section";

export function SafetyTab({ d }: { d: ProjectDetail }) {
  const accidents = d.incidents.filter((i) => i.kind === "accident");
  const lastAccident = accidents[0];
  const since = lastAccident ? -daysFromToday(lastAccident.occurredAt.slice(0, 10)) : d.project.startDate ? -daysFromToday(d.project.startDate) : 0;
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-2 md:grid-cols-4">
        <Card className="col-span-2 flex items-center gap-4 p-4 md:col-span-1">
          <span className="inline-flex size-12 items-center justify-center rounded-[14px] bg-success/[0.14] text-success-dark"><ShieldCheck className="size-6" aria-hidden /></span>
          <div><p className="num text-3xl font-semibold leading-none">{Math.max(0, since)}</p><p className="mt-1 text-xs text-ink-2">jours sans accident</p></div>
        </Card>
        <Stat label="Accidents" value={accidents.length} tone={accidents.length ? "danger" : "success"} hint={lastAccident ? `dernier le ${fmtDate(lastAccident.occurredAt)}` : "aucun"} />
        <Stat label="Presqu'accidents" value={d.incidents.filter((i) => i.kind === "presqu_accident").length} />
        <Stat label="Causeries (8 sem.)" value={d.talks.length} hint={`${d.talks.reduce((s, t) => s + t.attendees.length, 0)} émargements`} />
      </div>
      {d.incidents.length > 0 && (
        <Section title="Accidents & presqu'accidents">
          <ul className="space-y-2">
            {d.incidents.map((i) => (
              <li key={i.id} className="rounded-[14px] border border-white/70 bg-white/45 p-3 text-sm">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <Badge tone={INCIDENT_KIND.tone[i.kind]} dot>{INCIDENT_KIND.label[i.kind]}</Badge>
                  <span className="text-xs text-ink-2">{fmtDateTime(i.occurredAt)}</span>
                </div>
                <p className="mt-2">{i.description}</p>
                <p className="mt-1 text-xs text-ink-2">
                  {i.victim && <>Victime : {i.victim} · </>}
                  {i.lostDays > 0 && <>{i.lostDays} jours d&apos;arrêt · </>}
                  Témoins : {(i.witnesses ?? []).join(", ") || "—"} · {i.status === "clos" ? "Clos" : i.status === "en_analyse" ? "En analyse (arbre des causes)" : "Déclaré"}
                  {i.declaredToCpamAt && <> · déclaré CPAM le {fmtDate(i.declaredToCpamAt)}</>}
                </p>
              </li>
            ))}
          </ul>
        </Section>
      )}
      <div className="grid gap-4 xl:grid-cols-2">
        <Section title="PPSPS & plans de prévention">
          <ul className="space-y-2">
            {d.safetyDocs.map((s) => (
              <li key={s.id} className="flex items-center justify-between gap-3 rounded-[12px] bg-white/45 p-3 text-sm">
                <span><Badge className="mr-2">{SAFETY_DOC_KIND.label[s.kind]}</Badge>{s.title} <span className="text-ink-2">v{s.version}</span></span>
                <Badge tone={s.status === "diffuse" ? "success" : "warning"}>{s.status === "diffuse" ? "Diffusé" : s.status === "brouillon" ? "Brouillon" : "À mettre à jour"}</Badge>
              </li>
            ))}
            {d.safetyDocs.length === 0 && <li className="text-sm text-ink-2">Aucun document.</li>}
          </ul>
        </Section>
        <Section title="DICT" description="Déclarations d'intention de commencement de travaux">
          {d.dicts.length === 0 ? <p className="text-sm text-ink-2">Pas de DICT requise.</p> : (
            <Table>
              <THead><TR className="hover:bg-transparent"><TH>Réf.</TH><TH>Exploitant</TH><TH>Validité</TH><TH>Réponse</TH></TR></THead>
              <TBody>
                {d.dicts.map((x) => (
                  <TR key={x.id}>
                    <TD className="num text-xs">{x.reference}</TD>
                    <TD><span className="block">{x.operator}</span><span className="text-xs text-ink-2">{x.network}</span></TD>
                    <TD>{fmtDate(x.validUntil)}</TD>
                    <TD><Badge tone={DICT_STATUS.tone[x.status]} dot>{DICT_STATUS.label[x.status]}</Badge></TD>
                  </TR>
                ))}
              </TBody>
            </Table>
          )}
        </Section>
      </div>
      {d.talks.length > 0 && (
        <Section title="Causeries sécurité (quart d'heure sécurité)">
          <Table>
            <THead><TR className="hover:bg-transparent"><TH>Date</TH><TH>Thème</TH><TH>Animateur</TH><TH className="text-right">Émargements</TH></TR></THead>
            <TBody>
              {d.talks.map((t) => (
                <TR key={t.id}><TD>{fmtDate(t.date)}</TD><TD>{t.topic}</TD><TD className="text-ink-2">{t.animator}</TD><TD className="num text-right">{t.attendees.length}</TD></TR>
              ))}
            </TBody>
          </Table>
        </Section>
      )}
    </div>
  );
}
