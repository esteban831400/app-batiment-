import * as React from "react";
import { cn } from "@/lib/utils";

export const controlBase =
  "w-full rounded-[var(--radius-control)] border border-ink/10 bg-white/60 px-3.5 text-sm text-ink shadow-[inset_0_1px_2px_rgba(31,56,88,0.06)] backdrop-blur-md transition-[border-color,box-shadow,background-color] duration-200 placeholder:text-ink-3 hover:bg-white/75 focus-visible:border-primary/50 focus-visible:bg-white/85 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-primary/15 disabled:cursor-not-allowed disabled:opacity-60 aria-[invalid=true]:border-danger/60 aria-[invalid=true]:ring-danger/15";

export const Input = React.forwardRef<HTMLInputElement, React.InputHTMLAttributes<HTMLInputElement>>(
  ({ className, type = "text", ...props }, ref) => (
    <input ref={ref} type={type} className={cn(controlBase, "h-10", className)} {...props} />
  ),
);
Input.displayName = "Input";

export const Textarea = React.forwardRef<HTMLTextAreaElement, React.TextareaHTMLAttributes<HTMLTextAreaElement>>(
  ({ className, ...props }, ref) => <textarea ref={ref} className={cn(controlBase, "min-h-24 py-2.5", className)} {...props} />,
);
Textarea.displayName = "Textarea";

export function Label({ className, ...props }: React.LabelHTMLAttributes<HTMLLabelElement>) {
  return <label className={cn("mb-1.5 block text-sm font-medium text-ink", className)} {...props} />;
}

export function FieldHint({ className, error, ...props }: React.HTMLAttributes<HTMLParagraphElement> & { error?: boolean }) {
  return <p className={cn("mt-1.5 text-xs", error ? "text-danger-dark" : "text-ink-2", className)} {...props} />;
}
