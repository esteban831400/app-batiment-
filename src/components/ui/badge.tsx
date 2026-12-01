import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

/** Pastilles vitrées teintées : fond couleur à 14 % + texte couleur foncée. */
export const badgeVariants = cva(
  "inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border px-2.5 py-0.5 text-xs font-medium backdrop-blur-sm [&_svg]:size-3",
  {
    variants: {
      tone: {
        neutral: "border-ink/10 bg-ink-2/[0.10] text-ink",
        primary: "border-primary/20 bg-primary/[0.14] text-info-dark",
        success: "border-success/25 bg-success/[0.14] text-success-dark",
        warning: "border-warning/30 bg-warning/[0.18] text-warning-dark",
        danger: "border-danger/25 bg-danger/[0.14] text-danger-dark",
        accent: "border-accent/30 bg-accent/[0.16] text-accent-dark",
      },
    },
    defaultVariants: { tone: "neutral" },
  },
);

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement>, VariantProps<typeof badgeVariants> {
  dot?: boolean;
}

const DOT: Record<string, string> = {
  neutral: "bg-ink-2",
  primary: "bg-primary",
  success: "bg-success",
  warning: "bg-warning",
  danger: "bg-danger",
  accent: "bg-accent",
};

export function Badge({ className, tone, dot, children, ...props }: BadgeProps) {
  return (
    <span className={cn(badgeVariants({ tone }), className)} {...props}>
      {dot && <span aria-hidden className={cn("size-1.5 rounded-full", DOT[tone ?? "neutral"])} />}
      {children}
    </span>
  );
}
