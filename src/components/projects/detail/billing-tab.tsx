import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { Table, TBody, TD, TH, THead, TR } from "@/components/ui/table";
import type { ProjectDetail } from "@/lib/data/projects";
import { INVOICE_KIND, INVOICE_STATUS, STATEMENT_STATUS } from "@/lib/domain/enums";
import { daysFromToday, fmtDate, fmtMonth } from "@/lib/format";
import { cn, formatEUR, formatPercent } from "@/lib/utils";
import { Section, Stat } from "./section";

export function BillingTab({ d }: { d: ProjectDetail }) {
  const m = d.metrics;
  if (d.invoices.length === 0 && d.statements.length === 0) {
    return <Card><EmptyState illustration="documents" title="Pas encore de facturation" description="La facture d'acompte est générée à la signature ; les situations chaque fin de mois à partir de l'avancement." /></Card>;
  }
  const valid = d.invoices.filter((i) => i.status !== "brouillon" && i.status !== "annulee");
  const ttc = valid.reduce((s, i) => s + (i.kind === "avoir" ? -i.totalTtc : i.totalTtc), 0);
  const paid = valid.reduce((s, i) => s + (i.kind === "avoir" ? 0 : i.amountPaid), 0);
  const retention = valid.reduce((s, i) => s + i.retentionAmount, 0);
  const deposits = valid.filter((i) => i.kind === "acompte").reduce((s, i) => s + i.totalHt, 0);
  const overdue = valid.filter((i) => i.status === "en_retard");
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-2 md:grid-cols-3 2xl:grid-cols-6">
        <Stat label="Marché révisé HT" value={formatEUR(m.revisedAmount)} />
        <Stat label="Facturé HT" value={formatEUR(m.billedAmount)} hint={formatPercent(m.billedRatio, 0)} />
        <Stat label="Reste à facturer HT" value={formatEUR(Math.max(0, m.revisedAmount - m.billedAmount))} />
        <Stat label="Encaissé TTC" value={formatEUR(paid)} hint={`sur ${formatEUR(ttc - retention)} exigibles`} />
        <Stat label="Acomptes perçus HT" value={formatEUR(deposits)} />
        <Stat label={d.retention?.mode === "caution" ? "Caution bancaire" : "Retenue de garantie"} value={formatEUR(d.retention?.amount ?? retention)} hint={d.retention?.releaseDate ? `Libération ${fmtDate(d.retention.releaseDate)}` : "5 % — libérée à réception + 1 an"} tone={d.retention?.status === "a_liberer" ? "warning" : undefined} />
      </div>
      {overdue.length > 0 && (
        <p className="rounded-[14px] bg-danger/[0.1] px-4 py-3 text-sm text-danger-dark">
          <strong>{overdue.length} facture(s) en retard</strong> — {formatEUR(overdue.reduce((s, i) => s + i.totalTtc - i.amountPaid - i.retentionAmount, 0))} TTC à recouvrer. Relances graduées actives.
        </p>
      )}
      {d.statements.length > 0 && (
        <Section title="Situations de travaux" description="Montant de la situation = cumul − situations précédentes ; acompte déduit au prorata ; retenue de garantie 5 % TTC">
          <Table>
            <THead>
              <TR className="hover:bg-transparent">
                <TH>N°</TH><TH>Période</TH><TH className="text-right">Avanc. cumulé</TH><TH className="text-right">Cumul HT</TH><TH className="hidden text-right lg:table-cell">Précédent</TH>
                <TH className="text-right">Situation HT</TH><TH className="hidden text-right md:table-cell">Acompte déduit</TH><TH className="hidden text-right md:table-cell">RG</TH><TH className="text-right">Net HT</TH><TH>Statut</TH>
              </TR>
            </THead>
            <TBody>
              {d.statements.map((s) => (
                <TR key={s.id}>
                  <TD className="num font-semibold">{s.number}</TD>
                  <TD className="capitalize">{fmtMonth(s.periodEnd)}</TD>
                  <TD className="num text-right">{formatPercent(s.cumulativeProgress, 0)}</TD>
                  <TD className="num text-right">{formatEUR(s.cumulativeAmount)}</TD>
                  <TD className="num hidden text-right text-ink-2 lg:table-cell">{formatEUR(s.previousAmount)}</TD>
                  <TD className="num text-right font-medium">{formatEUR(s.currentAmount)}</TD>
                  <TD className="num hidden text-right text-ink-2 md:table-cell">{s.depositDeduction ? `−\u00a0${formatEUR(s.depositDeduction)}` : "—"}</TD>
                  <TD className="num hidden text-right text-ink-2 md:table-cell">{s.retentionAmount ? `−\u00a0${formatEUR(s.retentionAmount)}` : "—"}</TD>
                  <TD className="num text-right font-semibold">{formatEUR(s.netAmountHt)}</TD>
                  <TD><Badge tone={STATEMENT_STATUS.tone[s.status]} dot>{STATEMENT_STATUS.label[s.status]}</Badge></TD>
                </TR>
              ))}
            </TBody>
          </Table>
        </Section>
      )}
      <Section title="Factures">
        <Table>
          <THead><TR className="hover:bg-transparent"><TH>N°</TH><TH>Type</TH><TH className="hidden lg:table-cell">Libellé</TH><TH>Émise</TH><TH>Échéance</TH><TH className="text-right">TTC</TH><TH>Statut</TH></TR></THead>
          <TBody>
            {d.invoices.map((i) => {
              const late = i.status === "en_retard" ? -daysFromToday(i.dueDate) : 0;
              return (
                <TR key={i.id}>
                  <TD className="num font-semibold">{i.number}</TD>
                  <TD><Badge tone={INVOICE_KIND.tone[i.kind]}>{INVOICE_KIND.label[i.kind]}</Badge></TD>
                  <TD className="hidden max-w-xs truncate text-ink-2 lg:table-cell">{i.label}</TD>
                  <TD>{fmtDate(i.issueDate)}</TD>
                  <TD className={cn(late > 0 && "font-semibold text-danger-dark")}>{fmtDate(i.dueDate)}{late > 0 && <span className="block text-xs">+{late} j · relance n°{i.reminderLevel}</span>}</TD>
                  <TD className="num text-right">{formatEUR(i.kind === "avoir" ? -i.totalTtc : i.totalTtc)}</TD>
                  <TD><Badge tone={INVOICE_STATUS.tone[i.status]} dot>{INVOICE_STATUS.label[i.status]}</Badge></TD>
                </TR>
              );
            })}
          </TBody>
        </Table>
      </Section>
      {d.amendments.length > 0 && (
        <Section title="Avenants">
          <ul className="space-y-2">
            {d.amendments.map((a) => (
              <li key={a.id} className="flex items-center justify-between gap-3 rounded-[12px] bg-white/45 p-3 text-sm">
                <span><span className="num font-semibold">n°{a.number}</span> — {a.title}</span>
                <span className="flex items-center gap-3">
                  <span className="num font-semibold">{formatEUR(a.amount)}</span>
                  <Badge tone={a.status === "signe" ? "success" : "primary"}>{a.status === "signe" ? "Signé" : "Envoyé"}</Badge>
                </span>
              </li>
            ))}
          </ul>
        </Section>
      )}
    </div>
  );
}
