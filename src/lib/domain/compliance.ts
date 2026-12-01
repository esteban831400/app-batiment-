import type { Compliance, SubcontractorDocKind } from "./enums";

/** Documents obligatoires d'un sous-traitant (vigilance — art. L8222-1 du Code du travail). */
export const REQUIRED_SUB_DOCS: SubcontractorDocKind[] = ["urssaf", "kbis", "decennale", "rc_pro", "liste_etrangers"];
export const EXPIRY_WARNING_DAYS = 30;

export interface DocState {
  kind: SubcontractorDocKind;
  expiresAt: string | null;
  status: Compliance;
  daysLeft: number | null;
}

/**
 * Statut de conformité : un document manquant ou expiré → non conforme (blocage affectation & paiements) ;
 * un document expirant sous 30 jours → expire bientôt.
 */
export function computeCompliance(docs: { kind: SubcontractorDocKind; expiresAt: string | null }[], today: Date = new Date()) {
  const t = Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate());
  const states: DocState[] = REQUIRED_SUB_DOCS.map((kind) => {
    const latest = docs
      .filter((d) => d.kind === kind)
      .sort((a, b) => (b.expiresAt ?? "9999").localeCompare(a.expiresAt ?? "9999"))[0];
    if (!latest) return { kind, expiresAt: null, status: "non_conforme", daysLeft: null };
    if (!latest.expiresAt) return { kind, expiresAt: null, status: "conforme", daysLeft: null };
    const daysLeft = Math.round((Date.parse(latest.expiresAt) - t) / 86_400_000);
    const status: Compliance = daysLeft < 0 ? "non_conforme" : daysLeft <= EXPIRY_WARNING_DAYS ? "expire_bientot" : "conforme";
    return { kind, expiresAt: latest.expiresAt, status, daysLeft };
  });
  const status: Compliance = states.some((s) => s.status === "non_conforme")
    ? "non_conforme"
    : states.some((s) => s.status === "expire_bientot")
      ? "expire_bientot"
      : "conforme";
  return { status, documents: states, blocked: status === "non_conforme" };
}
