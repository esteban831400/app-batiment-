import type { LucideIcon } from "lucide-react";
import { Avatar } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";

export interface ActivityItem {
  id: string;
  actor: string;
  action: React.ReactNode;
  time: string;
  icon: LucideIcon;
  tone?: "primary" | "success" | "warning" | "danger" | "accent";
}

const TONE: Record<NonNullable<ActivityItem["tone"]>, string> = {
  primary: "bg-primary/[0.14] text-primary-dark",
  success: "bg-success/[0.14] text-success-dark",
  warning: "bg-warning/[0.18] text-warning-dark",
  danger: "bg-danger/[0.14] text-danger-dark",
  accent: "bg-accent/[0.16] text-accent-dark",
};

/** Fil vertical avec avatars et icônes d'événement. */
export function ActivityTimeline({ items, className }: { items: ActivityItem[]; className?: string }) {
  return (
    <ol className={cn("relative space-y-5", className)}>
      <span aria-hidden className="absolute bottom-2 left-[17px] top-2 w-px bg-gradient-to-b from-primary/30 via-ink/10 to-transparent" />
      {items.map((it) => {
        const Icon = it.icon;
        return (
          <li key={it.id} className="relative flex gap-3">
            <div className="relative">
              <Avatar name={it.actor} size={36} />
              <span className={cn("absolute -bottom-1 -right-1 inline-flex size-5 items-center justify-center rounded-full border-2 border-white", TONE[it.tone ?? "primary"])}>
                <Icon className="size-3" aria-hidden />
              </span>
            </div>
            <div className="min-w-0 flex-1 pt-0.5">
              <p className="text-sm text-ink">
                <span className="font-semibold">{it.actor}</span> {it.action}
              </p>
              <p className="mt-0.5 text-xs text-ink-3-aa">{it.time}</p>
            </div>
          </li>
        );
      })}
    </ol>
  );
}
