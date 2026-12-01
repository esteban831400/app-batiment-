/**
 * Référentiels métier BTP partagés par le schéma (colonnes `text` typées), le seed et l'UI.
 * Chaque liste est ordonnée (ordre d'affichage / de cycle de vie).
 */

type Tone = "neutral" | "primary" | "success" | "warning" | "danger" | "accent";

function labels<T extends string>(entries: readonly (readonly [T, string, Tone?])[]) {
  return {
    values: entries.map((e) => e[0]) as T[],
    label: Object.fromEntries(entries.map((e) => [e[0], e[1]])) as Record<T, string>,
    tone: Object.fromEntries(entries.map((e) => [e[0], e[2] ?? "neutral"])) as Record<T, Tone>,
  };
}

export const PROJECT_STATUS = labels([
  ["prospect", "Prospect", "neutral"],
  ["devis", "Devis", "neutral"],
  ["signe", "Signé", "success"],
  ["preparation", "Préparation", "accent"],
  ["en_cours", "En cours", "primary"],
  ["reception", "Réception", "accent"],
  ["levee_reserves", "Levée de réserves", "warning"],
  ["gpa", "Garantie de parfait achèvement", "success"],
  ["cloture", "Clôturé", "neutral"],
] as const);
export type ProjectStatus = (typeof PROJECT_STATUS.values)[number];

/** Statuts pour lesquels le chantier est « actif » (production en cours ou imminente). */
export const ACTIVE_PROJECT_STATUSES: ProjectStatus[] = ["preparation", "en_cours", "reception", "levee_reserves"];

export const ACTIVITY = labels([
  ["gros_oeuvre", "Gros œuvre", "primary"],
  ["maconnerie", "Maçonnerie", "accent"],
  ["renovation_energetique", "Rénovation énergétique", "success"],
  ["vrd", "VRD", "warning"],
  ["ouvrage_art", "Ouvrage d'art", "neutral"],
] as const);
export type Activity = (typeof ACTIVITY.values)[number];

export const CLIENT_KIND = labels([
  ["particulier", "Particulier"],
  ["professionnel", "Professionnel"],
  ["collectivite", "Collectivité"],
  ["promoteur", "Promoteur"],
  ["bailleur", "Bailleur social"],
] as const);
export type ClientKind = (typeof CLIENT_KIND.values)[number];

export const BUDGET_CATEGORY = labels([
  ["main_oeuvre", "Main-d'œuvre", "primary"],
  ["materiaux", "Matériaux", "accent"],
  ["materiel", "Matériel", "warning"],
  ["sous_traitance", "Sous-traitance", "success"],
  ["frais_divers", "Frais divers", "neutral"],
] as const);
export type BudgetCategory = (typeof BUDGET_CATEGORY.values)[number];

export const HEALTH = labels([
  ["ok", "Sous contrôle", "success"],
  ["watch", "À surveiller", "warning"],
  ["risk", "À risque", "danger"],
] as const);
export type Health = (typeof HEALTH.values)[number];

export const QUOTE_STATUS = labels([
  ["brouillon", "Brouillon", "neutral"],
  ["envoye", "Envoyé", "primary"],
  ["relance", "Relancé", "warning"],
  ["signe", "Signé", "success"],
  ["refuse", "Refusé", "danger"],
  ["expire", "Expiré", "neutral"],
] as const);
export type QuoteStatus = (typeof QUOTE_STATUS.values)[number];

export const INVOICE_KIND = labels([
  ["acompte", "Acompte", "accent"],
  ["situation", "Situation", "primary"],
  ["finale", "Finale", "success"],
  ["avoir", "Avoir", "danger"],
] as const);
export type InvoiceKind = (typeof INVOICE_KIND.values)[number];

export const INVOICE_STATUS = labels([
  ["brouillon", "Brouillon", "neutral"],
  ["emise", "Émise", "primary"],
  ["partielle", "Partiellement payée", "warning"],
  ["payee", "Payée", "success"],
  ["en_retard", "En retard", "danger"],
  ["annulee", "Annulée", "neutral"],
] as const);
export type InvoiceStatus = (typeof INVOICE_STATUS.values)[number];

export const STATEMENT_STATUS = labels([
  ["brouillon", "Brouillon", "neutral"],
  ["validee", "Validée", "primary"],
  ["facturee", "Facturée", "success"],
] as const);
export type StatementStatus = (typeof STATEMENT_STATUS.values)[number];

export const RESERVATION_STATUS = labels([
  ["ouverte", "Ouverte", "danger"],
  ["en_cours", "En cours", "warning"],
  ["levee", "Levée", "success"],
] as const);
export type ReservationStatus = (typeof RESERVATION_STATUS.values)[number];

export const PO_STATUS = labels([
  ["brouillon", "Brouillon", "neutral"],
  ["envoye", "Envoyé", "primary"],
  ["livre_partiel", "Livré partiellement", "warning"],
  ["livre", "Livré", "success"],
  ["facture", "Facturé", "success"],
] as const);
export type PurchaseOrderStatus = (typeof PO_STATUS.values)[number];

export const SUPPLIER_INVOICE_STATUS = labels([
  ["a_valider", "À valider", "warning"],
  ["ecart", "Écart à traiter", "danger"],
  ["validee", "Validée", "primary"],
  ["payee", "Payée", "success"],
] as const);
export type SupplierInvoiceStatus = (typeof SUPPLIER_INVOICE_STATUS.values)[number];

export const COMPLIANCE = labels([
  ["conforme", "Conforme", "success"],
  ["expire_bientot", "Expire bientôt", "warning"],
  ["non_conforme", "Non conforme", "danger"],
] as const);
export type Compliance = (typeof COMPLIANCE.values)[number];

export const SUB_DOC_KIND = labels([
  ["urssaf", "Attestation de vigilance URSSAF"],
  ["kbis", "Extrait Kbis"],
  ["decennale", "Assurance décennale"],
  ["rc_pro", "Responsabilité civile pro"],
  ["liste_etrangers", "Liste des salariés étrangers"],
] as const);
export type SubcontractorDocKind = (typeof SUB_DOC_KIND.values)[number];

export const DOC_FOLDER = labels([
  ["plans", "Plans"],
  ["cctp", "CCTP"],
  ["dpgf", "DPGF"],
  ["administratif", "Administratif"],
  ["pv", "PV"],
  ["doe", "DOE"],
  ["entreprise", "Entreprise"],
] as const);
export type DocFolder = (typeof DOC_FOLDER.values)[number];

export const PHOTO_TAG = labels([
  ["avant", "Avant", "neutral"],
  ["pendant", "Pendant", "primary"],
  ["apres", "Après", "success"],
  ["reserve", "Réserve", "danger"],
  ["securite", "Sécurité", "warning"],
  ["livraison", "Livraison", "accent"],
] as const);
export type PhotoTag = (typeof PHOTO_TAG.values)[number];

export const INCIDENT_KIND = labels([
  ["accident", "Accident du travail", "danger"],
  ["presqu_accident", "Presqu'accident", "warning"],
  ["premiers_soins", "Premiers soins", "accent"],
] as const);
export type IncidentKind = (typeof INCIDENT_KIND.values)[number];

export const SAFETY_DOC_KIND = labels([
  ["ppsps", "PPSPS"],
  ["plan_prevention", "Plan de prévention"],
  ["pgc", "PGC (coordonnateur SPS)"],
  ["permis_feu", "Permis de feu"],
] as const);
export type SafetyDocKind = (typeof SAFETY_DOC_KIND.values)[number];

export const DICT_STATUS = labels([
  ["en_attente", "En attente de réponse", "warning"],
  ["recue", "Réponse reçue", "success"],
  ["reserve", "Réponse avec réserves", "accent"],
  ["expiree", "Expirée", "danger"],
] as const);
export type DictStatus = (typeof DICT_STATUS.values)[number];

export const WEATHER_KIND = labels([
  ["soleil", "Ensoleillé"],
  ["nuageux", "Nuageux"],
  ["pluie", "Pluie"],
  ["vent", "Vent fort"],
  ["orage", "Orage"],
  ["gel", "Gel"],
] as const);
export type WeatherKind = (typeof WEATHER_KIND.values)[number];

export const QUALIFICATIONS = ["N1P1", "N1P2", "N2P1", "N2P2", "N3P1", "N3P2", "N4P1", "N4P2", "ETAM", "Cadre"] as const;
export type Qualification = (typeof QUALIFICATIONS)[number];

export const EQUIPMENT_STATUS = labels([
  ["disponible", "Disponible", "success"],
  ["affecte", "Affecté", "primary"],
  ["maintenance", "En maintenance", "warning"],
  ["hors_service", "Hors service", "danger"],
] as const);
export type EquipmentStatus = (typeof EQUIPMENT_STATUS.values)[number];

export const MAINTENANCE_KIND = labels([
  ["entretien", "Entretien périodique"],
  ["vgp", "VGP"],
  ["controle_technique", "Contrôle technique"],
  ["assurance", "Assurance"],
] as const);
export type MaintenanceKind = (typeof MAINTENANCE_KIND.values)[number];

export type ToneName = Tone;
