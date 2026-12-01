/**
 * Rôles applicatifs BâtiCore. Les codes sont identiques à ceux de la table `roles`
 * (cf. supabase/migrations) et aux claims RLS.
 */
export const ROLES = [
  "dirigeant",
  "conducteur",
  "chef_chantier",
  "admin_compta",
  "ouvrier",
  "client",
  "sous_traitant",
] as const;

export type Role = (typeof ROLES)[number];

export const ROLE_LABELS: Record<Role, string> = {
  dirigeant: "Dirigeant",
  conducteur: "Conducteur de travaux",
  chef_chantier: "Chef de chantier",
  admin_compta: "Assistante admin. & compta",
  ouvrier: "Compagnon",
  client: "Client",
  sous_traitant: "Sous-traitant",
};

export const EXTERNAL_ROLES: ReadonlySet<Role> = new Set(["client", "sous_traitant"]);

export function isRole(value: unknown): value is Role {
  return typeof value === "string" && (ROLES as readonly string[]).includes(value);
}

export function isExternal(role: Role) {
  return EXTERNAL_ROLES.has(role);
}
