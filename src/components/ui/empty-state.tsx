import { cn } from "@/lib/utils";

type Illustration = "site" | "documents" | "search" | "inbox" | "chart";

/** Illustrations SVG simples, tons pastel. */
function Art({ kind }: { kind: Illustration }) {
  return (
    <svg viewBox="0 0 200 140" className="h-32 w-auto" aria-hidden>
      <defs>
        <linearGradient id="es-sky" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#DCEBFF" />
          <stop offset="1" stopColor="#F2FBF7" />
        </linearGradient>
        <linearGradient id="es-blue" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#9CC9FF" />
          <stop offset="1" stopColor="#5AA9FF" />
        </linearGradient>
        <linearGradient id="es-peach" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#FFE2C4" />
          <stop offset="1" stopColor="#FFBE76" />
        </linearGradient>
      </defs>
      <ellipse cx="100" cy="124" rx="78" ry="10" fill="#1B2A41" opacity="0.06" />
      <circle cx="100" cy="66" r="56" fill="url(#es-sky)" />
      {kind === "site" && (
        <g>
          <rect x="58" y="70" width="40" height="44" rx="4" fill="#fff" stroke="#9CC9FF" strokeWidth="2" />
          <rect x="102" y="54" width="42" height="60" rx="4" fill="#fff" stroke="#9CC9FF" strokeWidth="2" />
          {[0, 1, 2].map((r) => [0, 1].map((c) => <rect key={`${r}${c}`} x={110 + c * 16} y={64 + r * 14} width="10" height="8" rx="2" fill="#DCEBFF" />))}
          <path d="M40 30 L40 114 M40 32 L132 32 M120 32 L120 46" stroke="#FF9F43" strokeWidth="3" strokeLinecap="round" />
          <rect x="114" y="46" width="12" height="9" rx="2" fill="url(#es-peach)" />
        </g>
      )}
      {kind === "documents" && (
        <g>
          <rect x="66" y="34" width="56" height="72" rx="6" fill="#fff" stroke="#9CC9FF" strokeWidth="2" transform="rotate(-8 94 70)" />
          <rect x="80" y="30" width="56" height="72" rx="6" fill="#fff" stroke="#5AA9FF" strokeWidth="2" />
          <rect x="90" y="44" width="36" height="5" rx="2.5" fill="#DCEBFF" />
          <rect x="90" y="56" width="28" height="5" rx="2.5" fill="#DCEBFF" />
          <rect x="90" y="68" width="32" height="5" rx="2.5" fill="#DCEBFF" />
          <circle cx="130" cy="96" r="12" fill="url(#es-peach)" />
          <path d="M125 96 L129 100 L136 92" stroke="#fff" strokeWidth="2.5" fill="none" strokeLinecap="round" />
        </g>
      )}
      {kind === "search" && (
        <g>
          <circle cx="92" cy="62" r="26" fill="#fff" stroke="url(#es-blue)" strokeWidth="5" />
          <path d="M111 82 L132 104" stroke="#5AA9FF" strokeWidth="8" strokeLinecap="round" />
          <circle cx="84" cy="55" r="6" fill="#DCEBFF" />
        </g>
      )}
      {kind === "inbox" && (
        <g>
          <path d="M56 74 L72 44 L128 44 L144 74 L144 104 L56 104 Z" fill="#fff" stroke="#9CC9FF" strokeWidth="2" />
          <path d="M56 74 L84 74 L90 84 L110 84 L116 74 L144 74" fill="none" stroke="#5AA9FF" strokeWidth="2" />
          <circle cx="100" cy="30" r="8" fill="url(#es-peach)" />
        </g>
      )}
      {kind === "chart" && (
        <g>
          <rect x="54" y="30" width="92" height="80" rx="8" fill="#fff" stroke="#9CC9FF" strokeWidth="2" />
          <rect x="66" y="78" width="12" height="22" rx="3" fill="#DCEBFF" />
          <rect x="84" y="64" width="12" height="36" rx="3" fill="#9CC9FF" />
          <rect x="102" y="52" width="12" height="48" rx="3" fill="url(#es-blue)" />
          <rect x="120" y="70" width="12" height="30" rx="3" fill="url(#es-peach)" />
        </g>
      )}
    </svg>
  );
}

export function EmptyState({
  title,
  description,
  illustration = "inbox",
  action,
  className,
}: {
  title: string;
  description?: React.ReactNode;
  illustration?: Illustration;
  action?: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("flex flex-col items-center justify-center px-6 py-10 text-center", className)}>
      <Art kind={illustration} />
      <h3 className="mt-4 font-display text-lg font-semibold text-ink">{title}</h3>
      {description && <p className="mt-1.5 max-w-md text-sm text-ink-2">{description}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}
