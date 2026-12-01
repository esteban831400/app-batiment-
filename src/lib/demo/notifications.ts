export interface DemoNotification {
  id: string;
  title: string;
  body: string;
  minutesAgo: number;
  tone: "danger" | "warning" | "primary" | "success";
  href: string;
}

export const DEMO_NOTIFICATIONS: DemoNotification[] = [
  { id: "n1", title: "Dérive budgétaire", body: "Résidence Les Oliviers : budget consommé 71 % pour 58 % d'avancement.", minutesAgo: 12, tone: "danger", href: "/chantiers?q=Les%20Oliviers" },
  { id: "n2", title: "Attestation URSSAF expirée", body: "Olivieri Étanchéité — paiements bloqués jusqu'à mise à jour.", minutesAgo: 47, tone: "danger", href: "/sous-traitants" },
  { id: "n3", title: "Facture impayée > 45 j", body: "F-2026-0142 · Var Habitat · 48 360 €", minutesAgo: 95, tone: "warning", href: "/facturation?q=F-2026-0142" },
  { id: "n4", title: "Alerte météo J+1", body: "Rafales à 70 km/h prévues sur Hyères — grue à sécuriser.", minutesAgo: 180, tone: "warning", href: "/planning" },
  { id: "n5", title: "Devis signé", body: "Extension maison Dupuis — 86 400 € HT signé électroniquement.", minutesAgo: 320, tone: "success", href: "/commercial" },
];
