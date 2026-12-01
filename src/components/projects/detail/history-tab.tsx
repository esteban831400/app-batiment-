import { Banknote, Camera, ClipboardList, FilePen, FileSignature, HardHat, Receipt, ShieldAlert, Truck, type LucideIcon } from "lucide-react";
import { ActivityTimeline, type ActivityItem } from "@/components/kpi/activity-timeline";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import type { ProjectDetail } from "@/lib/data/projects";
import { fmtDateTime } from "@/lib/format";

const META: Record<string, { icon: LucideIcon; tone: ActivityItem["tone"] }> = {
  projects: { icon: HardHat, tone: "primary" },
  quotes: { icon: FileSignature, tone: "success" },
  invoices: { icon: Receipt, tone: "primary" },
  payments: { icon: Banknote, tone: "success" },
  daily_reports: { icon: ClipboardList, tone: "accent" },
  photos: { icon: Camera, tone: "accent" },
  reservations_punchlist: { icon: FilePen, tone: "warning" },
  incidents: { icon: ShieldAlert, tone: "danger" },
  deliveries: { icon: Truck, tone: "warning" },
  project_amendments: { icon: FileSignature, tone: "accent" },
};

export function HistoryTab({ d }: { d: ProjectDetail }) {
  if (d.activity.length === 0) return <Card><EmptyState illustration="inbox" title="Aucune action enregistrée" /></Card>;
  const items: ActivityItem[] = d.activity.slice(0, 80).map((a) => {
    const meta = META[a.entityTable] ?? { icon: HardHat, tone: "primary" as const };
    return {
      id: a.id,
      actor: (a.diff as { actor?: string } | null)?.actor ?? "Système",
      action: a.summary ?? `${a.action} sur ${a.entityTable}`,
      time: fmtDateTime(a.createdAt),
      icon: meta.icon,
      tone: meta.tone,
    };
  });
  return (
    <Card className="p-6">
      <ActivityTimeline items={items} />
      {d.activity.length > 80 && <p className="mt-6 text-center text-sm text-ink-2">80 dernières actions sur {d.activity.length} (journal complet horodaté en base).</p>}
    </Card>
  );
}
