import { Ban, FileCheck2, Star } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import type { ProjectDetail } from "@/lib/data/projects";
import { COMPLIANCE, SUB_DOC_KIND } from "@/lib/domain/enums";
import { fmtDate } from "@/lib/format";
import { formatEUR } from "@/lib/utils";

export function SubcontractorsTab({ d }: { d: ProjectDetail }) {
  if (d.contracts.length === 0) return <Card><EmptyState illustration="documents" title="Aucun sous-traitant" description="Les contrats de sous-traitance du chantier apparaîtront ici." /></Card>;
  return (
    <div className="grid gap-4 lg:grid-cols-2">
      {d.contracts.map((c) => {
        const s = c.subcontractor;
        const rating = s ? Math.round(((s.ratingQuality + s.ratingDelay + s.ratingSafety) / 3) * 10) / 10 : 0;
        return (
          <Card key={c.id} className="p-5">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="truncate font-semibold">{s?.name ?? "—"}</p>
                <p className="text-sm text-ink-2">{s?.specialty} · contrat <span className="num">{c.number}</span></p>
              </div>
              <Badge tone={COMPLIANCE.tone[c.compliance.status]} dot>{COMPLIANCE.label[c.compliance.status]}</Badge>
            </div>
            {c.compliance.blocked && (
              <p className="mt-3 flex items-center gap-2 rounded-[12px] bg-danger/[0.12] px-3 py-2 text-sm font-medium text-danger-dark">
                <Ban className="size-4 shrink-0" aria-hidden /> Affectation et paiements bloqués tant que les documents ne sont pas à jour.
              </p>
            )}
            <p className="mt-3 text-sm text-ink">{c.scope}</p>
            <div className="mt-4 grid grid-cols-3 gap-2 text-sm">
              <div><p className="text-xs text-ink-2">Marché</p><p className="num font-semibold">{formatEUR(c.amount)}</p></div>
              <div><p className="text-xs text-ink-2">Situations</p><p className="num font-semibold">{formatEUR(c.invoicedAmount)}</p></div>
              <div><p className="text-xs text-ink-2">Payé</p><p className="num font-semibold">{formatEUR(c.paidAmount)}</p></div>
            </div>
            <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-ink/[0.07]">
              <div className="bg-gradient-primary h-full rounded-full" style={{ width: `${Math.min(100, (c.invoicedAmount / (c.amount || 1)) * 100)}%` }} />
            </div>
            <div className="mt-4 flex flex-wrap gap-1.5">
              {c.compliance.documents.map((doc) => (
                <Badge key={doc.kind} tone={COMPLIANCE.tone[doc.status]} title={doc.expiresAt ? `Expire le ${fmtDate(doc.expiresAt)}` : "Manquant"}>
                  <FileCheck2 /> {SUB_DOC_KIND.label[doc.kind].replace("Attestation de vigilance ", "")}
                  {doc.daysLeft != null && doc.daysLeft <= 30 && <span className="num"> ({doc.daysLeft < 0 ? `expiré ${-doc.daysLeft} j` : `J-${doc.daysLeft}`})</span>}
                </Badge>
              ))}
            </div>
            <div className="mt-4 flex flex-wrap items-center gap-3 border-t border-white/70 pt-3 text-xs text-ink-2">
              <span className="flex items-center gap-1"><Star className="size-3.5 fill-warning text-warning" aria-hidden /> {rating}/5</span>
              {c.directPayment && <Badge tone="primary">Paiement direct</Badge>}
              <span>Retenue {Math.round(c.retentionRate * 100)} %</span>
              <span>{s?.contactName} · {s?.phone}</span>
            </div>
          </Card>
        );
      })}
    </div>
  );
}
