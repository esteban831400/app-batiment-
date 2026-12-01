import type { Metadata } from "next";
import { Building2, HardHat, Calculator, Hammer, UserRound, Handshake, Crown, ShieldCheck } from "lucide-react";
import { Logo } from "@/components/brand/logo";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { DEMO_USERS } from "@/lib/auth/demo-users";
import { ROLE_LABELS, type Role } from "@/lib/auth/roles";
import { isSupabaseConfigured } from "@/lib/env";
import { LoginForm } from "./login-form";
import { QuickLoginButton } from "./quick-login-button";

export const metadata: Metadata = { title: "Connexion" };

const ROLE_ICON: Record<Role, typeof Crown> = {
  dirigeant: Crown,
  conducteur: Building2,
  chef_chantier: HardHat,
  admin_compta: Calculator,
  ouvrier: Hammer,
  client: UserRound,
  sous_traitant: Handshake,
};

const ROLE_TONE: Record<Role, string> = {
  dirigeant: "bg-primary/[0.14] text-primary-dark",
  conducteur: "bg-[#8B6CF6]/[0.14] text-[#5B3FC4]",
  chef_chantier: "bg-accent/[0.16] text-accent-dark",
  admin_compta: "bg-success/[0.14] text-success-dark",
  ouvrier: "bg-warning/[0.18] text-warning-dark",
  client: "bg-[#2AA8C4]/[0.14] text-[#126d82]",
  sous_traitant: "bg-danger/[0.12] text-danger-dark",
};

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const { error } = await searchParams;
  return (
    <main id="main" className="mx-auto grid min-h-dvh w-full max-w-6xl items-center gap-8 px-4 py-10 lg:grid-cols-[1fr_1.1fr] lg:gap-12">
      <section className="flex flex-col gap-6 lg:order-first">
        <Logo />
        <div>
          <h1 className="font-display text-3xl font-bold leading-tight tracking-tight text-ink sm:text-[40px]">
            Pilotez vos chantiers,
            <br />
            <span className="text-gradient-primary">sans angle mort.</span>
          </h1>
          <p className="mt-3 max-w-md text-base text-ink-2">
            Devis, situations, planning, équipes, sous-traitants et sécurité réunis dans une seule application — du bureau jusqu&apos;au chantier.
          </p>
        </div>
        <ul className="grid max-w-md gap-2 text-sm text-ink">
          {["Marges et trésorerie en temps réel", "Rapport journalier hors ligne sur mobile", "27 automatisations métier prêtes à l'emploi"].map((t) => (
            <li key={t} className="flex items-center gap-2">
              <ShieldCheck className="size-4 text-success" aria-hidden /> {t}
            </li>
          ))}
        </ul>
        <Card className="max-w-md p-6">
          <h2 className="font-display text-lg font-semibold">Connexion</h2>
          <p className="mb-4 text-sm text-ink-2">Accédez à l&apos;espace Batisud Construction.</p>
          {error === "demo" && (
            <p role="alert" className="mb-4 rounded-[12px] bg-danger/[0.12] px-3 py-2 text-sm text-danger-dark">
              Le compte de démo est introuvable sur ce projet Supabase. Lancez le seed (voir README).
            </p>
          )}
          <LoginForm />
        </Card>
      </section>

      <section aria-labelledby="quick-title" className="order-first lg:order-none">
        <Card strong className="p-5 sm:p-6">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <h2 id="quick-title" className="font-display text-lg font-semibold">
              Se connecter en tant que…
            </h2>
            <Badge tone={isSupabaseConfigured ? "success" : "accent"} dot>
              {isSupabaseConfigured ? "Supabase connecté" : "Mode démo autonome"}
            </Badge>
          </div>
          <ul className="grid gap-2.5 sm:grid-cols-2">
            {DEMO_USERS.map((u) => {
              const Icon = ROLE_ICON[u.role];
              return (
                <li key={u.id}>
                  <QuickLoginButton role={u.role}>
                    <span className={`inline-flex size-11 shrink-0 items-center justify-center rounded-[14px] ${ROLE_TONE[u.role]}`}>
                      <Icon className="size-5" aria-hidden />
                    </span>
                    <span className="min-w-0 text-left">
                      <span className="block truncate text-sm font-semibold text-ink">{ROLE_LABELS[u.role]}</span>
                      <span className="block truncate text-xs text-ink-2">
                        {u.fullName}
                        {u.scopeLabel ? ` · ${u.scopeLabel}` : ""}
                      </span>
                    </span>
                  </QuickLoginButton>
                </li>
              );
            })}
          </ul>
          <p className="mt-4 text-xs text-ink-2">
            Comptes de démonstration — mot de passe commun <code className="rounded bg-white/70 px-1 py-0.5 font-mono">Batisud2026!</code>
          </p>
        </Card>
      </section>
    </main>
  );
}
