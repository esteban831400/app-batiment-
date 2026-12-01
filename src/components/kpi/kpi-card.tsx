import type { LucideIcon } from "lucide-react";
import { ArrowDownRight, ArrowUpRight, Minus } from "lucide-react";
import { Card } from "@/components/ui/card";
import { cn, formatPercent } from "@/lib/utils";
import { CountUp } from "./count-up";
import { Sparkline } from "./sparkline";
import type { KpiFormat } from "./formatters";

export type KpiTone = "primary" | "accent" | "success" | "warning" | "danger";

const TONES: Record<KpiTone, { chip: string; hex: string }> = {
  primary: { chip: "bg-primary/[0.14] text-primary-dark", hex: "#2F7BF6" },
  accent: { chip: "bg-accent/[0.16] text-accent-dark", hex: "#FF9F43" },
  success: { chip: "bg-success/[0.14] text-success-dark", hex: "#22C38E" },
  warning: { chip: "bg-warning/[0.18] text-warning-dark", hex: "#F5B83D" },
  danger: { chip: "bg-danger/[0.14] text-danger-dark", hex: "#F25F5C" },
};

export interface KpiCardProps {
  label: string;
  value: number;
  format?: KpiFormat;
  icon: LucideIcon;
  tone?: KpiTone;
  /** Variation relative vs période précédente (0.12 = +12 %). */
  delta?: number | null;
  /** true si une hausse est une mauvaise nouvelle (retards, encours…). */
  invertDelta?: boolean;
  trend?: number[];
  hint?: string;
  className?: string;
}

export function KpiCard({ label, value, format = "number", icon: Icon, tone = "primary", delta, invertDelta, trend, hint, className }: KpiCardProps) {
  const t = TONES[tone];
  const good = delta == null ? null : invertDelta ? delta < 0 : delta > 0;
  const DeltaIcon = delta == null || delta === 0 ? Minus : delta > 0 ? ArrowUpRight : ArrowDownRight;
  return (
    <Card interactive className={cn("flex flex-col gap-3 p-5", className)}>
      <div className="flex items-center justify-between gap-3">
        <span className={cn("inline-flex size-10 items-center justify-center rounded-[14px] border border-white/70 shadow-[inset_0_1px_0_rgba(255,255,255,0.9)]", t.chip)}>
          <Icon className="size-5" aria-hidden />
        </span>
        {delta != null && (
          <span
            className={cn(
              "inline-flex items-center gap-0.5 rounded-full px-2 py-0.5 text-xs font-semibold num",
              good ? "bg-success/[0.14] text-success-dark" : delta === 0 ? "bg-ink/[0.06] text-ink-2" : "bg-danger/[0.14] text-danger-dark",
            )}
            aria-label={`Variation ${formatPercent(delta)} par rapport à la période précédente`}
          >
            <DeltaIcon className="size-3.5" aria-hidden />
            {formatPercent(Math.abs(delta))}
          </span>
        )}
      </div>
      <div>
        <p className="text-sm font-medium text-ink-2">{label}</p>
        <p className="mt-1 text-[32px] font-semibold leading-none tracking-tight text-ink">
          <CountUp value={value} format={format} />
        </p>
      </div>
      <div className="flex items-end justify-between gap-2">
        <p className="text-xs text-ink-3-aa">{hint ?? "vs mois précédent"}</p>
        {trend && <Sparkline data={trend} color={t.hex} width={96} height={30} />}
      </div>
    </Card>
  );
}
