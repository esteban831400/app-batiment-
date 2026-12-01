import { cn, formatPercent } from "@/lib/utils";

/** Seuils de marge : rouge < 8 %, orange 8–15 %, vert > 15 %. */
export function marginTone(margin: number): "danger" | "warning" | "success" {
  if (margin < 0.08) return "danger";
  if (margin <= 0.15) return "warning";
  return "success";
}

const GRADIENTS = {
  danger: ["#F25F5C", "#FF9A8B"],
  warning: ["#F5B83D", "#FF9F43"],
  success: ["#22C38E", "#5AA9FF"],
} as const;

const TEXT = { danger: "text-danger-dark", warning: "text-warning-dark", success: "text-success-dark" } as const;

export function MarginGauge({
  margin,
  size = 120,
  label = "Marge",
  className,
}: {
  margin: number;
  size?: number;
  label?: string;
  className?: string;
}) {
  const tone = marginTone(margin);
  const stroke = Math.max(8, Math.round(size / 11));
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  // échelle de l'anneau : 0 → 30 % de marge
  const ratio = Math.max(0, Math.min(1, margin / 0.3));
  const id = `gauge-${tone}-${size}`;
  const [from, to] = GRADIENTS[tone];
  return (
    <div className={cn("relative inline-flex items-center justify-center", className)} style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90" role="img" aria-label={`${label} : ${formatPercent(margin)}`}>
        <defs>
          <linearGradient id={id} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor={from} />
            <stop offset="100%" stopColor={to} />
          </linearGradient>
        </defs>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="rgba(27,42,65,0.08)" strokeWidth={stroke} />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={`url(#${id})`}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={c * (1 - ratio)}
          style={{ transition: "stroke-dashoffset 900ms cubic-bezier(.16,1,.3,1)" }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className={cn("num font-semibold leading-none", TEXT[tone])} style={{ fontSize: Math.round(size * 0.2) }}>
          {formatPercent(margin)}
        </span>
        <span className="mt-1 text-xs text-ink-2">{label}</span>
      </div>
    </div>
  );
}
