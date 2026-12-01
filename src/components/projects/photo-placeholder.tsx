import { Building2, Camera, HardHat, Package, ShieldAlert, Sparkles, type LucideIcon } from "lucide-react";
import type { PhotoTag } from "@/lib/domain/enums";
import { cn } from "@/lib/utils";

const PALETTES = [
  ["#9CC9FF", "#5AA9FF", "#DCEBFF"],
  ["#FFD3A8", "#FF9F43", "#FFF1E2"],
  ["#B8F0D8", "#22C38E", "#E8FBF3"],
  ["#C9D6FF", "#8B9CF6", "#EEF1FF"],
  ["#FFE29A", "#F5B83D", "#FFF7DD"],
  ["#A8E6F0", "#2AA8C4", "#E3F7FB"],
];
const ICON: Record<PhotoTag, LucideIcon> = { avant: Building2, pendant: HardHat, apres: Sparkles, reserve: ShieldAlert, securite: ShieldAlert, livraison: Package };

/** Photo de chantier générée (dégradé + silhouette + icône) — aucune image externe en démo. */
export function PhotoPlaceholder({
  seed,
  tag = "pendant",
  className,
  label,
  showIcon = true,
}: {
  seed: number;
  tag?: PhotoTag;
  className?: string;
  label?: string;
  showIcon?: boolean;
}) {
  const [a, b, c] = PALETTES[seed % PALETTES.length]!;
  const Icon = ICON[tag] ?? Camera;
  const h1 = 40 + (seed % 37);
  const h2 = 55 + ((seed >> 3) % 30);
  const h3 = 30 + ((seed >> 5) % 40);
  const crane = seed % 3 === 0;
  const id = `ph-${seed}`;
  return (
    <div className={cn("relative overflow-hidden bg-white", className)} role={label ? "img" : undefined} aria-label={label} aria-hidden={label ? undefined : true}>
      <svg viewBox="0 0 160 120" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 size-full">
        <defs>
          <linearGradient id={`${id}-sky`} x1="0" y1="0" x2="0.6" y2="1">
            <stop offset="0" stopColor={c} />
            <stop offset="1" stopColor={a} />
          </linearGradient>
        </defs>
        <rect width="160" height="120" fill={`url(#${id}-sky)`} />
        <circle cx={30 + (seed % 90)} cy={24} r={10} fill="#fff" opacity="0.7" />
        <rect x="14" y={120 - h1} width="34" height={h1} rx="2" fill={b} opacity="0.55" />
        <rect x="54" y={120 - h2} width="40" height={h2} rx="2" fill={b} opacity="0.75" />
        <rect x="100" y={120 - h3} width="46" height={h3} rx="2" fill={b} opacity="0.45" />
        {Array.from({ length: 6 }, (_, i) => (
          <rect key={i} x={60 + (i % 3) * 11} y={120 - h2 + 8 + Math.floor(i / 3) * 12} width="6" height="6" rx="1" fill="#fff" opacity="0.65" />
        ))}
        {crane && (
          <g stroke="#FF9F43" strokeWidth="2.5" strokeLinecap="round" opacity="0.9">
            <path d="M130 120 V22 M118 24 H156 M148 24 V38" />
          </g>
        )}
        <rect y="112" width="160" height="8" fill="#1B2A41" opacity="0.08" />
      </svg>
      {showIcon && (
        <span className="absolute bottom-2 left-2 inline-flex size-7 items-center justify-center rounded-full bg-white/80 text-ink-2 shadow-sm backdrop-blur">
          <Icon className="size-3.5" aria-hidden />
        </span>
      )}
    </div>
  );
}
