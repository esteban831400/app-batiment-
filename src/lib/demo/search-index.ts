/**
 * Index de recherche ⌘K. En phase 1 il est alimenté par un extrait statique des données de démo ;
 * à partir de la phase 2 il est construit depuis la base (chantiers, clients, factures, salariés).
 */
export type SearchKind = "chantier" | "client" | "facture" | "salarie";

export interface SearchEntry {
  id: string;
  kind: SearchKind;
  title: string;
  subtitle: string;
  href: string;
}

export const SEARCH_INDEX: SearchEntry[] = [
  { id: "c1", kind: "chantier", title: "Villa Lemoine", subtitle: "Six-Fours-les-Plages · Rénovation énergétique", href: "/chantiers?q=Villa%20Lemoine" },
  { id: "c2", kind: "chantier", title: "Résidence Les Oliviers — 24 logements", subtitle: "La Seyne-sur-Mer · Gros œuvre", href: "/chantiers?q=Les%20Oliviers" },
  { id: "c3", kind: "chantier", title: "Groupe scolaire Jean-Moulin", subtitle: "Hyères · Extension R+1", href: "/chantiers?q=Jean-Moulin" },
  { id: "c4", kind: "chantier", title: "VRD ZA Les Playes", subtitle: "Six-Fours · Voirie & réseaux", href: "/chantiers?q=Les%20Playes" },
  { id: "c5", kind: "chantier", title: "Pont du Las — reprise d'ouvrage", subtitle: "Toulon · Ouvrage d'art", href: "/chantiers?q=Pont%20du%20Las" },
  { id: "k1", kind: "client", title: "Commune de Hyères", subtitle: "Collectivité · 4 chantiers", href: "/commercial?q=Hyeres" },
  { id: "k2", kind: "client", title: "Var Habitat", subtitle: "Bailleur social · 3 chantiers", href: "/commercial?q=Var%20Habitat" },
  { id: "k3", kind: "client", title: "Claire Lemoine", subtitle: "Particulier · Villa Lemoine", href: "/commercial?q=Lemoine" },
  { id: "k4", kind: "client", title: "Provence Promotion", subtitle: "Promoteur · 2 chantiers", href: "/commercial?q=Provence%20Promotion" },
  { id: "f1", kind: "facture", title: "F-2026-0142", subtitle: "Var Habitat · 48 360 € · en retard de 52 j", href: "/facturation?q=F-2026-0142" },
  { id: "f2", kind: "facture", title: "F-2026-0188", subtitle: "Commune de Hyères · Situation n°4", href: "/facturation?q=F-2026-0188" },
  { id: "s1", kind: "salarie", title: "Karim Benali", subtitle: "Chef de chantier · CACES R482", href: "/equipes?q=Benali" },
  { id: "s2", kind: "salarie", title: "Lucas Giraud", subtitle: "Maçon N3P2 · SST", href: "/equipes?q=Giraud" },
  { id: "s3", kind: "salarie", title: "Nadia Rossi", subtitle: "Conductrice d'engins · CACES R372", href: "/equipes?q=Rossi" },
];
