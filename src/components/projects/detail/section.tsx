import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";

export function Section({ title, description, actions, children, className, contentClassName }: {
  title: React.ReactNode;
  description?: React.ReactNode;
  actions?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
  contentClassName?: string;
}) {
  return (
    <Card className={cn("min-w-0", className)}>
      <CardHeader>
        <div className="min-w-0">
          <CardTitle>{title}</CardTitle>
          {description && <CardDescription>{description}</CardDescription>}
        </div>
        {actions}
      </CardHeader>
      <CardContent className={contentClassName}>{children}</CardContent>
    </Card>
  );
}

export function Stat({ label, value, hint, tone }: { label: string; value: React.ReactNode; hint?: React.ReactNode; tone?: "danger" | "success" | "warning" }) {
  const color = tone === "danger" ? "text-danger-dark" : tone === "success" ? "text-success-dark" : tone === "warning" ? "text-warning-dark" : "text-ink";
  return (
    <div className="min-w-0 rounded-[14px] border border-white/70 bg-white/45 p-3">
      <p className="truncate text-xs text-ink-2">{label}</p>
      <p className={cn("num mt-1 text-base font-semibold leading-tight sm:text-lg", color)}>{value}</p>
      {hint && <p className="mt-0.5 truncate text-xs text-ink-3-aa">{hint}</p>}
    </div>
  );
}
