import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { Table, TBody, TD, TH, THead, TR } from "@/components/ui/table";
import type { ProjectDetail } from "@/lib/data/projects";
import { PO_STATUS, SUPPLIER_INVOICE_STATUS } from "@/lib/domain/enums";
import { fmtDate } from "@/lib/format";
import { cn, formatEUR, formatPercent } from "@/lib/utils";
import { Section, Stat } from "./section";

export function PurchasesTab({ d }: { d: ProjectDetail }) {
  if (d.orders.length === 0) return <Card><EmptyState illustration="inbox" title="Aucun achat" description="Les demandes d'achat du chantier, validées par le conducteur, deviennent des bons de commande." /></Card>;
  const ordered = d.orders.reduce((s, o) => s + o.totalHt, 0);
  const invoiced = d.supplierInvoices.reduce((s, i) => s + i.totalHt, 0);
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-2 md:grid-cols-4">
        <Stat label="Commandé HT" value={formatEUR(ordered)} hint={`${d.orders.length} bons de commande`} />
        <Stat label="Facturé fournisseurs HT" value={formatEUR(invoiced)} hint={`${d.supplierInvoices.length} factures`} />
        <Stat label="Livraisons avec écart" value={d.deliveries.filter((x) => x.status === "ecart").length} tone={d.deliveries.some((x) => x.status === "ecart") ? "warning" : "success"} />
        <Stat label="Factures à traiter" value={d.supplierInvoices.filter((x) => x.status === "a_valider" || x.status === "ecart").length} tone="warning" />
      </div>
      <Section title="Bons de commande">
        <Table>
          <THead><TR className="hover:bg-transparent"><TH>N°</TH><TH>Fournisseur</TH><TH>Date</TH><TH className="hidden md:table-cell">Articles</TH><TH>Statut</TH><TH className="text-right">Total HT</TH></TR></THead>
          <TBody>
            {d.orders.map((o) => (
              <TR key={o.id}>
                <TD className="num font-medium">{o.number}</TD>
                <TD>{o.supplierName}</TD>
                <TD>{fmtDate(o.orderDate)}</TD>
                <TD className="hidden max-w-xs truncate text-ink-2 md:table-cell">{o.lines.map((l) => l.label).join(", ")}</TD>
                <TD><Badge tone={PO_STATUS.tone[o.status]} dot>{PO_STATUS.label[o.status]}</Badge></TD>
                <TD className="num text-right">{formatEUR(o.totalHt)}</TD>
              </TR>
            ))}
          </TBody>
        </Table>
      </Section>
      <div className="grid gap-4 xl:grid-cols-2">
        <Section title="Livraisons">
          <ul className="space-y-2">
            {d.deliveries.slice(0, 12).map((x) => (
              <li key={x.id} className="flex items-start justify-between gap-3 rounded-[12px] bg-white/45 p-3 text-sm">
                <div className="min-w-0">
                  <p className="font-medium">{x.supplierName} · <span className="num">{x.orderNumber}</span></p>
                  <p className="text-xs text-ink-2">{fmtDate(x.deliveredAt)} — {x.notes}</p>
                </div>
                <Badge tone={x.status === "ecart" ? "warning" : "success"}>{x.status === "ecart" ? "Écart" : "Conforme"}</Badge>
              </li>
            ))}
          </ul>
        </Section>
        <Section title="Factures fournisseurs" description="Extraction IA + rapprochement automatique avec le bon de commande">
          <Table>
            <THead><TR className="hover:bg-transparent"><TH>Fournisseur</TH><TH>Date</TH><TH>Écart BC</TH><TH>Statut</TH><TH className="text-right">HT</TH></TR></THead>
            <TBody>
              {d.supplierInvoices.slice(0, 12).map((s) => (
                <TR key={s.id}>
                  <TD><span className="block font-medium">{s.supplierName}</span><span className="num text-xs text-ink-2">{s.number}</span></TD>
                  <TD>{fmtDate(s.invoiceDate)}</TD>
                  <TD className={cn("num", (s.matchDelta ?? 0) > 0.02 ? "font-semibold text-danger-dark" : "text-ink-2")}>{s.matchDelta != null ? formatPercent(s.matchDelta) : "—"}</TD>
                  <TD><Badge tone={SUPPLIER_INVOICE_STATUS.tone[s.status]} dot>{SUPPLIER_INVOICE_STATUS.label[s.status]}</Badge></TD>
                  <TD className="num text-right">{formatEUR(s.totalHt)}</TD>
                </TR>
              ))}
            </TBody>
          </Table>
        </Section>
      </div>
    </div>
  );
}
