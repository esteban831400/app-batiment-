/**
 * Indicateurs de démonstration affichés par le tableau de bord de la phase 1.
 * Ils seront calculés à partir des vues SQL (v_project_financials, v_cash_forecast…) en phase 3.
 */
export const PREVIEW_KPIS = {
  caFactureMois: { value: 612_480, prev: 548_900, trend: [482, 515, 498, 560, 541, 590, 548, 612] },
  carnetCommandes: { value: 4_870_000, prev: 4_620_000, trend: [4.1, 4.3, 4.2, 4.4, 4.5, 4.6, 4.62, 4.87] },
  margeBrute: { value: 0.168, prev: 0.159, trend: [0.15, 0.152, 0.161, 0.158, 0.155, 0.16, 0.159, 0.168] },
  tresoJ30: { value: 384_200, prev: 421_500, trend: [452, 438, 470, 445, 430, 421, 402, 384] },
  encoursClients: { value: 1_126_400, prev: 1_048_000, trend: [960, 990, 1010, 1030, 1020, 1048, 1090, 1126] },
  retardsPaiement: { value: 186_920, prev: 142_300, trend: [98, 110, 125, 131, 128, 142, 170, 187] },
  chantiersActifs: { value: 31, prev: 29, trend: [26, 27, 28, 28, 29, 29, 30, 31] },
  occupation: { value: 0.87, prev: 0.83, trend: [0.78, 0.8, 0.82, 0.84, 0.81, 0.83, 0.85, 0.87] },
};

export const PREVIEW_PROJECTS = [
  { name: "Résidence Les Oliviers", city: "La Seyne-sur-Mer", physical: 0.58, budget: 0.71, margin: 0.052 },
  { name: "Groupe scolaire Jean-Moulin", city: "Hyères", physical: 0.42, budget: 0.44, margin: 0.141 },
  { name: "Villa Lemoine", city: "Six-Fours-les-Plages", physical: 0.76, budget: 0.69, margin: 0.214 },
];

export const PREVIEW_ALERTS = [
  { title: "Dérive budgétaire +13 pts", detail: "Résidence Les Oliviers — conducteur J. Ferrand", tone: "danger" as const },
  { title: "URSSAF expirée", detail: "Olivieri Étanchéité — paiements bloqués", tone: "danger" as const },
  { title: "Facture impayée 52 j", detail: "F-2026-0142 · Var Habitat · 48 360 €", tone: "warning" as const },
];
