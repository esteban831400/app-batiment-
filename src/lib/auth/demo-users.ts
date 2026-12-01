import type { Role } from "./roles";

export interface DemoUser {
  id: string;
  email: string;
  fullName: string;
  role: Role;
  title: string;
  /** Pour les rôles externes : entité rattachée (client / sous-traitant). */
  scopeLabel?: string;
}

/** Les 7 comptes de démo (un par rôle). Mot de passe Supabase : `Batisud2026!` */
export const DEMO_PASSWORD = "Batisud2026!";

export const DEMO_USERS: readonly DemoUser[] = [
  { id: "00000000-0000-4000-8000-000000000001", email: "dirigeant@batisud.demo", fullName: "Philippe Arnaud", role: "dirigeant", title: "Gérant" },
  { id: "00000000-0000-4000-8000-000000000002", email: "conducteur@batisud.demo", fullName: "Julien Ferrand", role: "conducteur", title: "Conducteur de travaux" },
  { id: "00000000-0000-4000-8000-000000000003", email: "chef@batisud.demo", fullName: "Karim Benali", role: "chef_chantier", title: "Chef de chantier" },
  { id: "00000000-0000-4000-8000-000000000004", email: "compta@batisud.demo", fullName: "Sandrine Morel", role: "admin_compta", title: "Assistante administrative" },
  { id: "00000000-0000-4000-8000-000000000005", email: "ouvrier@batisud.demo", fullName: "Lucas Giraud", role: "ouvrier", title: "Maçon N3P2" },
  { id: "00000000-0000-4000-8000-000000000006", email: "client@batisud.demo", fullName: "Claire Lemoine", role: "client", title: "Cliente", scopeLabel: "Villa Lemoine — Six-Fours" },
  { id: "00000000-0000-4000-8000-000000000007", email: "soustraitant@batisud.demo", fullName: "Marc Olivieri", role: "sous_traitant", title: "Gérant", scopeLabel: "Olivieri Étanchéité" },
];

export function findDemoUser(id: string) {
  return DEMO_USERS.find((u) => u.id === id) ?? null;
}
