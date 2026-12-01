import { FileText, Share2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import type { ProjectDetail } from "@/lib/data/projects";
import { DOC_FOLDER, type DocFolder } from "@/lib/domain/enums";
import { fmtDate } from "@/lib/format";
import { Section } from "./section";

export function DocumentsTab({ d }: { d: ProjectDetail }) {
  if (d.documents.length === 0) return <Card><EmptyState illustration="documents" title="Aucun document" description="Plans, CCTP, DPGF, PV et DOE du chantier." /></Card>;
  const folders = DOC_FOLDER.values.filter((f) => d.documents.some((x) => x.folder === f));
  return (
    <div className="grid gap-4 lg:grid-cols-2">
      {folders.map((f: DocFolder) => (
        <Section key={f} title={DOC_FOLDER.label[f]} description={`${d.documents.filter((x) => x.folder === f).length} document(s)`}>
          <ul className="space-y-1.5">
            {d.documents.filter((x) => x.folder === f).map((doc) => (
              <li key={doc.id} className="flex items-center gap-3 rounded-[12px] p-2 text-sm hover:bg-white/60">
                <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-[10px] bg-danger/[0.1] text-danger-dark"><FileText className="size-4" aria-hidden /></span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-medium">{doc.name}</span>
                  <span className="block text-xs text-ink-2">v{doc.currentVersion} · {(doc.sizeKb / 1024).toFixed(1)} Mo · {fmtDate(doc.createdAt)} · {doc.uploadedBy}</span>
                </span>
                {doc.sharedWithClient && <Badge tone="primary" title="Visible sur le portail client"><Share2 /> Client</Badge>}
              </li>
            ))}
          </ul>
        </Section>
      ))}
    </div>
  );
}
