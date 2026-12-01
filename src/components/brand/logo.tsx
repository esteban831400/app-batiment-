import { cn } from "@/lib/utils";

export function LogoMark({ className, size = 36 }: { className?: string; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" className={cn("shrink-0", className)} aria-hidden>
      <defs>
        <linearGradient id="bc-logo" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#5AA9FF" />
          <stop offset="1" stopColor="#2F7BF6" />
        </linearGradient>
      </defs>
      <rect width="40" height="40" rx="12" fill="url(#bc-logo)" />
      <rect x="0.5" y="0.5" width="39" height="39" rx="11.5" fill="none" stroke="#fff" strokeOpacity="0.45" />
      <path d="M10 29 L10 18 L20 11 L30 18 L30 29" fill="none" stroke="#fff" strokeWidth="2.6" strokeLinejoin="round" strokeLinecap="round" />
      <rect x="16" y="21" width="8" height="8" rx="1.5" fill="#FF9F43" />
    </svg>
  );
}

export function Logo({ collapsed, className }: { collapsed?: boolean; className?: string }) {
  return (
    <span className={cn("flex items-center gap-2.5", className)}>
      <LogoMark />
      {!collapsed && (
        <span className="leading-tight">
          <span className="block font-display text-[17px] font-bold tracking-tight text-ink">
            Bâti<span className="text-gradient-primary">Core</span>
          </span>
          <span className="block text-[11px] font-medium text-ink-3-aa">Pilotage BTP 360°</span>
        </span>
      )}
    </span>
  );
}
