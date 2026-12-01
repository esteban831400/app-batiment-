import type { Role } from "./roles";

/** Modules de l'application (= entrées de la sidebar). */
export const MODULES = [
  "dashboard",
  "chantiers",
  "planning",
  "commercial",
  "facturation",
  "achats",
  "equipes",
  "materiel",
  "sous-traitants",
  "qse",
  "documents",
  "rapports",
  "automatisations",
  "assistant",
  "parametres",
] as const;

export type ModuleKey = (typeof MODULES)[number];

const ALL_INTERNAL: Role[] = ["dirigeant", "conducteur", "chef_chantier", "admin_compta", "ouvrier"];

/**
 * Matrice d'accès en lecture aux modules. La RLS Postgres reste la source de vérité
 * pour les données ; cette matrice pilote la navigation et la garde des routes.
 */
export const MODULE_ACCESS: Record<ModuleKey, readonly Role[]> = {
  dashboard: [...ALL_INTERNAL, "client", "sous_traitant"],
  chantiers: ["dirigeant", "conducteur", "chef_chantier", "admin_compta", "client"],
  planning: [...ALL_INTERNAL, "sous_traitant"],
  commercial: ["dirigeant", "conducteur", "admin_compta"],
  facturation: ["dirigeant", "conducteur", "admin_compta", "client"],
  achats: ["dirigeant", "conducteur", "chef_chantier", "admin_compta"],
  equipes: ["dirigeant", "conducteur", "chef_chantier", "admin_compta", "ouvrier"],
  materiel: ["dirigeant", "conducteur", "chef_chantier"],
  "sous-traitants": ["dirigeant", "conducteur", "admin_compta", "sous_traitant"],
  qse: ["dirigeant", "conducteur", "chef_chantier", "ouvrier"],
  documents: [...ALL_INTERNAL, "client", "sous_traitant"],
  rapports: ["dirigeant", "conducteur", "admin_compta"],
  automatisations: ["dirigeant", "admin_compta"],
  assistant: ["dirigeant", "conducteur", "chef_chantier", "admin_compta"],
  parametres: [...ALL_INTERNAL, "client", "sous_traitant"],
};

export function canAccess(role: Role, module: ModuleKey) {
  return MODULE_ACCESS[module].includes(role);
}

/** Déduit le module à partir d'un chemin d'URL (`/chantiers/123` → `chantiers`). */
export function moduleFromPath(pathname: string): ModuleKey | null {
  const seg = pathname.split("/").filter(Boolean)[0];
  if (!seg) return "dashboard";
  return (MODULES as readonly string[]).includes(seg) ? (seg as ModuleKey) : null;
}

/** Actions sensibles (écriture) — utilisées par les server actions des phases suivantes. */
export const ACTIONS = {
  "quote.sign": ["dirigeant", "conducteur", "client"],
  "invoice.issue": ["dirigeant", "admin_compta"],
  "budget.edit": ["dirigeant", "conducteur"],
  "time.validate": ["dirigeant", "conducteur"],
  "time.punch": ["chef_chantier", "ouvrier", "conducteur"],
  "report.daily": ["chef_chantier", "conducteur"],
  "incident.declare": ["dirigeant", "conducteur", "chef_chantier", "ouvrier"],
  "automation.edit": ["dirigeant", "admin_compta"],
  "subcontractor.upload": ["sous_traitant", "admin_compta", "conducteur"],
  "settings.company": ["dirigeant"],
  "project.create": ["dirigeant", "conducteur", "admin_compta"],
  "project.edit": ["dirigeant", "conducteur"],
} as const satisfies Record<string, readonly Role[]>;

export type ActionKey = keyof typeof ACTIONS;

export function can(role: Role, action: ActionKey) {
  return (ACTIONS[action] as readonly Role[]).includes(role);
}
