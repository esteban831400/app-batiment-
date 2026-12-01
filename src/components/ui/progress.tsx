import { cn } from "@/lib/utils";

export function Progress({
  value,
  className,
  tone = "primary",
  label,
}: {
  value: number;
  className?: string;
  tone?: "primary" | "success" | "warning" | "danger" | "accent";
  label?: string;
}) {
  const v = Math.max(0, Math.min(100, value));
  const fill = {
    primary: "bg-gradient-primary",
    success: "bg-[linear-gradient(90deg,#22C38E,#5BE0B3)]",
    warning: "bg-[linear-gradient(90deg,#F5B83D,#FFD47A)]",
    danger: "bg-[linear-gradient(90deg,#F25F5C,#FF8F8C)]",
    accent: "bg-[linear-gradient(90deg,#FF9F43,#FFC285)]",
  }[tone];
  return (
    <div
      role="progressbar"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(v)}
      aria-label={label}
      className={cn("h-2 w-full overflow-hidden rounded-full bg-ink/[0.07] shadow-inner", className)}
    >
      <div className={cn("h-full rounded-full transition-[width] duration-700 ease-out", fill)} style={{ width: `${v}%` }} />
    </div>
  );
}
