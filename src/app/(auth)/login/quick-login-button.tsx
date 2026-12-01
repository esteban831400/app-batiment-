"use client";
import { useTransition } from "react";
import { Loader2 } from "lucide-react";
import type { Role } from "@/lib/auth/roles";
import { loginAsRole } from "./actions";

export function QuickLoginButton({ role, children }: { role: Role; children: React.ReactNode }) {
  const [pending, start] = useTransition();
  return (
    <button
      type="button"
      disabled={pending}
      onClick={() => start(() => loginAsRole(role))}
      className="glass glass-hover flex min-h-[64px] w-full items-center gap-3 rounded-[16px] p-3 text-left disabled:opacity-70"
      data-testid={`quick-login-${role}`}
    >
      {children}
      {pending && <Loader2 className="ml-auto size-4 shrink-0 animate-spin text-primary" aria-label="Connexion…" />}
    </button>
  );
}
