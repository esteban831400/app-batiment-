import type { Role } from "@/lib/auth/roles";

/** Sous-ensemble sérialisable de l'utilisateur passé aux composants client. */
export interface ShellUser {
  fullName: string;
  email: string;
  role: Role;
  roleLabel: string;
  title: string;
  scopeLabel?: string;
  companyName: string;
  mode: "supabase" | "demo";
}
