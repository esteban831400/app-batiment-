"use client";
import { Toaster as Sonner } from "sonner";

/** Toasts vitrés en bas à droite. */
export function Toaster() {
  return (
    <Sonner
      position="bottom-right"
      gap={10}
      toastOptions={{
        unstyled: true,
        classNames: {
          toast:
            "glass-strong flex w-[356px] items-start gap-3 rounded-[16px] p-4 text-sm text-ink [&_[data-icon]]:mt-0.5",
          title: "font-semibold",
          description: "text-ink-2 mt-0.5",
          actionButton: "ml-auto rounded-lg bg-primary px-2.5 py-1 text-xs font-medium text-white",
          success: "[&_[data-icon]]:text-success",
          error: "[&_[data-icon]]:text-danger",
          warning: "[&_[data-icon]]:text-warning-dark",
          info: "[&_[data-icon]]:text-primary",
        },
      }}
    />
  );
}
export { toast } from "sonner";
