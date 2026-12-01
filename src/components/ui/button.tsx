import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

export const buttonVariants = cva(
  "relative inline-flex select-none items-center justify-center gap-2 whitespace-nowrap rounded-[var(--radius-control)] font-medium transition-[transform,box-shadow,background-color,color] duration-200 active:scale-[0.98] disabled:pointer-events-none disabled:opacity-50 [&_svg]:size-4 [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        primary:
          "bg-gradient-primary text-white shadow-[0_6px_20px_rgba(47,123,246,0.35),inset_0_1px_0_rgba(255,255,255,0.35)] hover:shadow-[0_10px_28px_rgba(47,123,246,0.42),inset_0_1px_0_rgba(255,255,255,0.4)]",
        glass: "glass text-ink hover:bg-white/80",
        accent:
          "bg-[linear-gradient(135deg,#FF9F43,#FFBE76)] text-[#3d2200] shadow-[0_6px_20px_rgba(255,159,67,0.35),inset_0_1px_0_rgba(255,255,255,0.4)]",
        ghost: "text-ink-2 hover:bg-white/60 hover:text-ink",
        outline: "border border-ink/10 bg-white/40 text-ink hover:bg-white/80",
        danger: "bg-danger text-white shadow-[0_6px_20px_rgba(242,95,92,0.3)] hover:bg-danger-dark",
        link: "h-auto px-0 text-primary underline-offset-4 hover:underline",
      },
      size: {
        sm: "h-8 px-3 text-xs",
        md: "h-10 px-4 text-sm",
        lg: "h-12 px-6 text-base",
        xl: "h-14 px-7 text-base [&_svg]:size-5",
        icon: "size-10",
        "icon-sm": "size-8",
      },
    },
    defaultVariants: { variant: "primary", size: "md" },
  },
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild, ...props }, ref) => {
    const Comp = asChild ? Slot : "button";
    return <Comp ref={ref} className={cn(buttonVariants({ variant, size }), className)} {...props} />;
  },
);
Button.displayName = "Button";
