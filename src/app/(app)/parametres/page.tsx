import type { Metadata } from "next";
import { PageHeader } from "@/components/layout/page-header";
import { requireUser } from "@/lib/auth/session";
import { ROLE_LABELS } from "@/lib/auth/roles";
import { SettingsPanel } from "./settings-panel";

export const metadata: Metadata = { title: "Paramètres" };

export default async function SettingsPage() {
  const user = await requireUser("parametres");
  return (
    <>
      <PageHeader title="Paramètres" description="Préférences d'affichage et informations de compte." />
      <SettingsPanel
        account={{ fullName: user.fullName, email: user.email, role: ROLE_LABELS[user.role], company: user.companyName, mode: user.mode, scope: user.scopeLabel }}
      />
    </>
  );
}
