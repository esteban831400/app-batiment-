import { AlertTriangle, CheckCircle2, CircleAlert } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { HEALTH, PROJECT_STATUS, type Health, type ProjectStatus } from "@/lib/domain/enums";

export function StatusBadge({ status, className }: { status: ProjectStatus; className?: string }) {
  return (
    <Badge tone={PROJECT_STATUS.tone[status]} dot className={className}>
      {PROJECT_STATUS.label[status]}
    </Badge>
  );
}

const HEALTH_ICON = { ok: CheckCircle2, watch: CircleAlert, risk: AlertTriangle } as const;

export function HealthBadge({ health, compact, title }: { health: Health; compact?: boolean; title?: string }) {
  const Icon = HEALTH_ICON[health];
  return (
    <Badge tone={HEALTH.tone[health]} title={title}>
      <Icon aria-hidden />
      {compact ? <span className="sr-only">{HEALTH.label[health]}</span> : HEALTH.label[health]}
    </Badge>
  );
}

export const HEALTH_HEX: Record<Health, string> = { ok: "#22C38E", watch: "#F5B83D", risk: "#F25F5C" };
