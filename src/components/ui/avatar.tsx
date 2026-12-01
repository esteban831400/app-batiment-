import { cn, initials } from "@/lib/utils";

const PALETTE = [
  "from-[#5AA9FF] to-[#2F7BF6]",
  "from-[#FFBE76] to-[#FF9F43]",
  "from-[#5BE0B3] to-[#22C38E]",
  "from-[#C3A6FF] to-[#8B6CF6]",
  "from-[#FF8F8C] to-[#F25F5C]",
  "from-[#7FD6E8] to-[#2AA8C4]",
];

function hash(s: string) {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0;
  return Math.abs(h);
}

export function Avatar({ name, size = 36, className }: { name: string; size?: number; className?: string }) {
  return (
    <span
      role="img"
      aria-label={name}
      className={cn(
        "inline-flex shrink-0 items-center justify-center rounded-full bg-gradient-to-br font-semibold text-white ring-2 ring-white/80 shadow-[0_4px_12px_rgba(31,56,88,0.15)]",
        PALETTE[hash(name) % PALETTE.length],
        className,
      )}
      style={{ width: size, height: size, fontSize: Math.round(size * 0.38) }}
    >
      {initials(name)}
    </span>
  );
}
