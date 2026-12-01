import type { Activity, BudgetCategory, ClientKind } from "@/lib/domain/enums";

export const FIRST_NAMES_M = [
  "Thomas", "Nicolas", "Julien", "Maxime", "Kevin", "Romain", "Alexandre", "Anthony", "Sébastien", "Mickaël",
  "Jérôme", "Florian", "Mathieu", "Yannick", "David", "Rachid", "Mehdi", "Fabien", "Cédric", "Ludovic",
  "Baptiste", "Antoine", "Hugo", "Loïc", "Sofiane", "Jordan", "Thierry", "Pascal", "Laurent", "Olivier",
  "Joaquim", "Tiago", "Rui", "Pedro", "Lucas", "Enzo", "Mathis", "Yohan", "Stéphane", "Franck",
];
export const FIRST_NAMES_F = ["Nadia", "Céline", "Aurélie", "Sophie", "Laura", "Émilie", "Isabelle", "Camille", "Marion", "Sarah"];
export const LAST_NAMES = [
  "Martin", "Bernard", "Roux", "Fabre", "Blanc", "Garcia", "Martinez", "Lopez", "Fernandes", "Pereira",
  "Da Silva", "Gomes", "Mercier", "Fontaine", "Chevalier", "Robin", "Faure", "Gauthier", "Barbier", "Perrin",
  "Morin", "Rossi", "Ricci", "Bonnet", "Girard", "Arnaud", "Michel", "Lambert", "Colin", "Vidal",
  "Henry", "Brun", "Sanchez", "Aubert", "Marchand", "Ferri", "Castellano", "Pons", "Baldacci", "Gilles",
  "Rey", "Carle", "Brémond", "Isnard", "Giraud", "Dalmasso", "Cauvin", "Audibert", "Mistral", "Barthélémy",
];

export interface Town {
  name: string;
  cp: string;
  lat: number;
  lng: number;
}

/** Var (83) et Bouches-du-Rhône (13). */
export const TOWNS: Town[] = [
  { name: "Toulon", cp: "83000", lat: 43.1242, lng: 5.928 },
  { name: "La Seyne-sur-Mer", cp: "83500", lat: 43.1007, lng: 5.8788 },
  { name: "Hyères", cp: "83400", lat: 43.1204, lng: 6.1286 },
  { name: "Six-Fours-les-Plages", cp: "83140", lat: 43.0937, lng: 5.8395 },
  { name: "Sanary-sur-Mer", cp: "83110", lat: 43.1192, lng: 5.8014 },
  { name: "Bandol", cp: "83150", lat: 43.1366, lng: 5.7531 },
  { name: "La Garde", cp: "83130", lat: 43.1243, lng: 6.0108 },
  { name: "La Valette-du-Var", cp: "83160", lat: 43.1376, lng: 5.9832 },
  { name: "Le Pradet", cp: "83220", lat: 43.1058, lng: 6.0233 },
  { name: "Ollioules", cp: "83190", lat: 43.1394, lng: 5.8475 },
  { name: "Carqueiranne", cp: "83320", lat: 43.0951, lng: 6.0734 },
  { name: "Solliès-Pont", cp: "83210", lat: 43.1906, lng: 6.0408 },
  { name: "Cuers", cp: "83390", lat: 43.2378, lng: 6.0712 },
  { name: "Le Beausset", cp: "83330", lat: 43.1981, lng: 5.8034 },
  { name: "Brignoles", cp: "83170", lat: 43.4058, lng: 6.0614 },
  { name: "Saint-Maximin-la-Sainte-Baume", cp: "83470", lat: 43.4526, lng: 5.8618 },
  { name: "Draguignan", cp: "83300", lat: 43.5366, lng: 6.4646 },
  { name: "Fréjus", cp: "83600", lat: 43.4331, lng: 6.737 },
  { name: "Saint-Raphaël", cp: "83700", lat: 43.4253, lng: 6.7684 },
  { name: "La Ciotat", cp: "13600", lat: 43.1748, lng: 5.6047 },
  { name: "Aubagne", cp: "13400", lat: 43.2928, lng: 5.5708 },
  { name: "Cassis", cp: "13260", lat: 43.2148, lng: 5.5376 },
  { name: "Marseille", cp: "13008", lat: 43.2433, lng: 5.3848 },
  { name: "Aix-en-Provence", cp: "13100", lat: 43.5297, lng: 5.4474 },
];

export const STREETS = [
  "avenue de la République", "boulevard du Maréchal Leclerc", "chemin des Oliviers", "rue Jean Jaurès", "avenue des Sports",
  "chemin de la Colle", "rue de la Paix", "avenue Général de Gaulle", "chemin du Vallon", "route de Marseille",
  "boulevard des Pins", "impasse des Cigales", "chemin des Vignes", "avenue Frédéric Mistral", "rue Pasteur",
];

export const CLIENT_SOURCES = ["Bouche-à-oreille", "Site web", "Appel d'offres", "Recommandation architecte", "Salon BTP Var", "Client récurrent"];

export const ORGANIZATIONS: { name: string; kind: ClientKind }[] = [
  { name: "Commune de Hyères", kind: "collectivite" },
  { name: "Commune de Six-Fours-les-Plages", kind: "collectivite" },
  { name: "Métropole Toulon Provence Méditerranée", kind: "collectivite" },
  { name: "Département du Var", kind: "collectivite" },
  { name: "Commune de La Garde", kind: "collectivite" },
  { name: "Commune de Sanary-sur-Mer", kind: "collectivite" },
  { name: "SIVOM du Littoral", kind: "collectivite" },
  { name: "Var Habitat", kind: "bailleur" },
  { name: "Erilia", kind: "bailleur" },
  { name: "Toulon Habitat Méditerranée", kind: "bailleur" },
  { name: "Provence Promotion", kind: "promoteur" },
  { name: "Méditerranée Immobilier", kind: "promoteur" },
  { name: "Kaufman Côte d'Azur", kind: "promoteur" },
  { name: "Azur Résidences", kind: "promoteur" },
  { name: "Clinique Saint-Michel", kind: "professionnel" },
  { name: "Hôtel Les Voiles", kind: "professionnel" },
  { name: "SCI Les Terrasses du Port", kind: "professionnel" },
  { name: "Domaine de la Bégude", kind: "professionnel" },
  { name: "Carrefour Market La Valette", kind: "professionnel" },
  { name: "Naval Group (site Ollioules)", kind: "professionnel" },
  { name: "Six-Fours Aménagement", kind: "professionnel" },
  { name: "Cabinet médical du Mourillon", kind: "professionnel" },
  { name: "SCI Mistral Invest", kind: "professionnel" },
  { name: "Golf de Valgarde", kind: "professionnel" },
  { name: "Camping Les Mimosas", kind: "professionnel" },
];

/** Définition des 35 chantiers de démo (noms, activité, client, statut cible, particularités). */
export interface ProjectBlueprint {
  name: string;
  activity: Activity;
  client: string; // nom d'organisation ou « particulier:Prénom Nom »
  status: import("@/lib/domain/enums").ProjectStatus;
  amount: number;
  town: string;
  flag?: "drift" | "late" | "accident";
  /** Durée en mois. */
  months: number;
}

export const PROJECTS: ProjectBlueprint[] = [
  // --- En cours (14) ---
  { name: "Résidence Les Oliviers — 24 logements", activity: "gros_oeuvre", client: "Var Habitat", status: "en_cours", amount: 1_170_000, town: "La Seyne-sur-Mer", flag: "drift", months: 16 },
  { name: "Groupe scolaire Jean-Moulin — extension R+1", activity: "gros_oeuvre", client: "Commune de Hyères", status: "en_cours", amount: 560_000, town: "Hyères", months: 12 },
  { name: "Villa Lemoine — rénovation énergétique", activity: "renovation_energetique", client: "particulier:Claire Lemoine", status: "en_cours", amount: 186_400, town: "Six-Fours-les-Plages", months: 6 },
  { name: "Les Terrasses du Port — 18 logements", activity: "gros_oeuvre", client: "Provence Promotion", status: "en_cours", amount: 930_000, town: "Bandol", flag: "drift", months: 15 },
  { name: "Gymnase Léo-Lagrange — réhabilitation", activity: "renovation_energetique", client: "Commune de La Garde", status: "en_cours", amount: 320_000, town: "La Garde", flag: "late", months: 9 },
  { name: "Pont du Las — reprise d'ouvrage", activity: "ouvrage_art", client: "Métropole Toulon Provence Méditerranée", status: "en_cours", amount: 210_000, town: "Toulon", flag: "accident", months: 7 },
  { name: "VRD Lotissement Les Cigales", activity: "vrd", client: "Azur Résidences", status: "en_cours", amount: 192_000, town: "Solliès-Pont", months: 5 },
  { name: "Clinique Saint-Michel — extension bloc", activity: "gros_oeuvre", client: "Clinique Saint-Michel", status: "en_cours", amount: 460_000, town: "Toulon", flag: "drift", months: 10 },
  { name: "Maison Dupuis — extension 45 m²", activity: "maconnerie", client: "particulier:Marc Dupuis", status: "en_cours", amount: 98_500, town: "Carqueiranne", months: 4 },
  { name: "Hôtel Les Voiles — isolation & façades", activity: "renovation_energetique", client: "Hôtel Les Voiles", status: "en_cours", amount: 256_000, town: "Sanary-sur-Mer", months: 6 },
  { name: "Mur de soutènement RD 559", activity: "ouvrage_art", client: "Département du Var", status: "en_cours", amount: 134_000, town: "Le Pradet", flag: "late", months: 5 },
  { name: "Résidence Le Mistral — 32 logements", activity: "gros_oeuvre", client: "Kaufman Côte d'Azur", status: "en_cours", amount: 1_390_000, town: "La Valette-du-Var", months: 18 },
  { name: "Aménagement place de la Liberté", activity: "vrd", client: "Commune de Sanary-sur-Mer", status: "en_cours", amount: 228_000, town: "Sanary-sur-Mer", months: 6 },
  { name: "Cave du Domaine de la Bégude", activity: "maconnerie", client: "Domaine de la Bégude", status: "en_cours", amount: 236_000, town: "Le Beausset", months: 5 },
  // --- Préparation (3) ---
  { name: "Crèche Les Petits Pins", activity: "gros_oeuvre", client: "Commune de Six-Fours-les-Plages", status: "preparation", amount: 390_000, town: "Six-Fours-les-Plages", months: 9 },
  { name: "Réseaux pluviaux ZA Les Playes", activity: "vrd", client: "Six-Fours Aménagement", status: "preparation", amount: 156_000, town: "Six-Fours-les-Plages", months: 4 },
  { name: "Villa Castellano — piscine & terrasses", activity: "maconnerie", client: "particulier:Lucia Castellano", status: "preparation", amount: 142_000, town: "Cassis", months: 4 },
  // --- Signé (2) ---
  { name: "Collège Font-Pré — rénovation thermique", activity: "renovation_energetique", client: "Département du Var", status: "signe", amount: 620_000, town: "Toulon", months: 10 },
  { name: "Halle du marché couvert", activity: "gros_oeuvre", client: "Commune de Hyères", status: "signe", amount: 345_000, town: "Hyères", months: 8 },
  // --- Réception (2) ---
  { name: "Cabinet médical du Mourillon", activity: "maconnerie", client: "Cabinet médical du Mourillon", status: "reception", amount: 164_000, town: "Toulon", months: 5 },
  { name: "Résidence Azur — 12 logements", activity: "gros_oeuvre", client: "Azur Résidences", status: "reception", amount: 590_000, town: "Ollioules", months: 13 },
  // --- Levée de réserves (4) ---
  { name: "VRD ZA Les Playes — tranche 1", activity: "vrd", client: "Six-Fours Aménagement", status: "levee_reserves", amount: 206_000, town: "Six-Fours-les-Plages", months: 6 },
  { name: "Résidence Les Hauts de Cuers", activity: "gros_oeuvre", client: "Erilia", status: "levee_reserves", amount: 770_000, town: "Cuers", months: 14 },
  { name: "Salle polyvalente de Brignoles", activity: "gros_oeuvre", client: "SIVOM du Littoral", status: "levee_reserves", amount: 430_000, town: "Brignoles", months: 11 },
  { name: "Maison Ferri — surélévation", activity: "maconnerie", client: "particulier:Paul Ferri", status: "levee_reserves", amount: 156_000, town: "La Ciotat", months: 5 },
  // --- GPA (3) ---
  { name: "Golf de Valgarde — club-house", activity: "gros_oeuvre", client: "Golf de Valgarde", status: "gpa", amount: 370_000, town: "La Garde", months: 10 },
  { name: "Parking relais Aubagne", activity: "vrd", client: "Métropole Toulon Provence Méditerranée", status: "gpa", amount: 265_000, town: "Aubagne", months: 7 },
  { name: "Rénovation 40 logements Pontcarral", activity: "renovation_energetique", client: "Toulon Habitat Méditerranée", status: "gpa", amount: 660_000, town: "Toulon", months: 12 },
  // --- Clôturé (2) ---
  { name: "Supermarché — extension réserve", activity: "maconnerie", client: "Carrefour Market La Valette", status: "cloture", amount: 142_000, town: "La Valette-du-Var", months: 5 },
  { name: "Passerelle du Gapeau", activity: "ouvrage_art", client: "Département du Var", status: "cloture", amount: 195_000, town: "Hyères", months: 7 },
  // --- Devis (3) & prospects (2) ---
  { name: "EHPAD Les Lauriers — extension", activity: "gros_oeuvre", client: "Méditerranée Immobilier", status: "devis", amount: 825_000, town: "Fréjus", months: 14 },
  { name: "Camping Les Mimosas — sanitaires", activity: "maconnerie", client: "Camping Les Mimosas", status: "devis", amount: 188_000, town: "Saint-Raphaël", months: 4 },
  { name: "Voirie quartier Saint-Jean", activity: "vrd", client: "Commune de La Garde", status: "devis", amount: 210_000, town: "La Garde", months: 5 },
  { name: "Immeuble SCI Mistral Invest", activity: "renovation_energetique", client: "SCI Mistral Invest", status: "prospect", amount: 280_000, town: "Marseille", months: 8 },
  { name: "Maison Barbier — maison neuve", activity: "gros_oeuvre", client: "particulier:Hélène Barbier", status: "prospect", amount: 155_000, town: "Aix-en-Provence", months: 9 },
];

/** Lots type par activité (code, libellé, part du marché). */
export const LOTS_BY_ACTIVITY: Record<Activity, [string, string, number][]> = {
  gros_oeuvre: [
    ["01", "Installation de chantier", 0.04],
    ["02", "Terrassements & fondations", 0.16],
    ["03", "Gros œuvre — structure", 0.46],
    ["04", "Maçonnerie & cloisons", 0.18],
    ["05", "Enduits & façades", 0.1],
    ["06", "VRD & abords", 0.06],
  ],
  maconnerie: [
    ["01", "Installation & démolition", 0.08],
    ["02", "Fondations", 0.2],
    ["03", "Maçonnerie", 0.45],
    ["04", "Dallage & chapes", 0.15],
    ["05", "Enduits", 0.12],
  ],
  renovation_energetique: [
    ["01", "Installation & dépose", 0.07],
    ["02", "Isolation thermique par l'extérieur", 0.38],
    ["03", "Menuiseries extérieures", 0.24],
    ["04", "Ventilation & isolation combles", 0.16],
    ["05", "Ravalement & finitions", 0.15],
  ],
  vrd: [
    ["01", "Installation & signalisation", 0.05],
    ["02", "Terrassements généraux", 0.25],
    ["03", "Réseaux EU / EP", 0.3],
    ["04", "Réseaux secs", 0.14],
    ["05", "Chaussées & bordures", 0.26],
  ],
  ouvrage_art: [
    ["01", "Installation & accès", 0.08],
    ["02", "Fondations spéciales", 0.3],
    ["03", "Béton armé", 0.4],
    ["04", "Étanchéité & équipements", 0.14],
    ["05", "Remise en état", 0.08],
  ],
};

/** Ouvrages type par lot (libellé, unité, prix de vente unitaire). */
export const OUVRAGES_BY_LOT: Record<string, [string, string, number][]> = {
  "Installation de chantier": [["Base vie & clôtures", "fft", 1], ["Grue à tour — montage/démontage", "fft", 1]],
  "Installation & démolition": [["Démolition cloisons existantes", "m²", 1], ["Évacuation gravats", "m³", 1]],
  "Installation & dépose": [["Échafaudage de façade", "m²", 1], ["Dépose menuiseries existantes", "u", 1]],
  "Installation & signalisation": [["Signalisation temporaire", "fft", 1], ["Constat d'huissier", "fft", 1]],
  "Installation & accès": [["Piste d'accès engins", "ml", 1], ["Batardeau", "fft", 1]],
  "Terrassements & fondations": [["Terrassement en pleine masse", "m³", 1], ["Semelles filantes BA", "m³", 1], ["Longrines BA", "ml", 1]],
  Fondations: [["Fouilles en rigole", "m³", 1], ["Semelles filantes BA", "m³", 1]],
  "Fondations spéciales": [["Micropieux", "ml", 1], ["Massifs de fondation", "m³", 1]],
  "Gros œuvre — structure": [["Voiles BA 20 cm", "m²", 1], ["Dalles pleines BA 20 cm", "m²", 1], ["Poteaux & poutres BA", "m³", 1], ["Escaliers préfabriqués", "u", 1]],
  "Béton armé": [["Tablier BA", "m³", 1], ["Culées & piles", "m³", 1]],
  "Maçonnerie & cloisons": [["Mur parpaing 20 cm", "m²", 1], ["Cloisons briques 5 cm", "m²", 1]],
  Maçonnerie: [["Mur parpaing 20 cm", "m²", 1], ["Linteaux & chaînages", "ml", 1], ["Muret pierre sèche", "m²", 1]],
  "Dallage & chapes": [["Dallage BA 15 cm", "m²", 1], ["Chape ciment", "m²", 1]],
  "Enduits & façades": [["Enduit monocouche gratté", "m²", 1], ["Appuis de fenêtre", "u", 1]],
  Enduits: [["Enduit monocouche gratté", "m²", 1]],
  "VRD & abords": [["Réseaux EU/EP", "ml", 1], ["Enrobés parking", "m²", 1]],
  "Isolation thermique par l'extérieur": [["ITE polystyrène 14 cm", "m²", 1], ["Habillage tableaux", "ml", 1]],
  "Menuiseries extérieures": [["Fenêtres PVC double vitrage", "u", 1], ["Porte-fenêtres alu", "u", 1]],
  "Ventilation & isolation combles": [["VMC double flux", "u", 1], ["Isolation combles soufflée 40 cm", "m²", 1]],
  "Ravalement & finitions": [["Peinture façade siloxane", "m²", 1], ["Garde-corps", "ml", 1]],
  "Terrassements généraux": [["Décapage terre végétale", "m²", 1], ["Déblais / remblais", "m³", 1]],
  "Réseaux EU / EP": [["Canalisation PVC Ø200", "ml", 1], ["Regards de visite", "u", 1]],
  "Réseaux secs": [["Fourreaux TPC", "ml", 1], ["Chambres de tirage", "u", 1]],
  "Chaussées & bordures": [["Grave non traitée", "m³", 1], ["Enrobés BBSG 6 cm", "m²", 1], ["Bordures T2", "ml", 1]],
  "Étanchéité & équipements": [["Étanchéité tablier", "m²", 1], ["Garde-corps", "ml", 1]],
  "Remise en état": [["Remise en état des abords", "fft", 1]],
};

export const BUDGET_SPLIT: Record<Activity, Record<BudgetCategory, number>> = {
  gros_oeuvre: { main_oeuvre: 0.38, materiaux: 0.32, materiel: 0.12, sous_traitance: 0.13, frais_divers: 0.05 },
  maconnerie: { main_oeuvre: 0.46, materiaux: 0.3, materiel: 0.08, sous_traitance: 0.1, frais_divers: 0.06 },
  renovation_energetique: { main_oeuvre: 0.32, materiaux: 0.36, materiel: 0.07, sous_traitance: 0.2, frais_divers: 0.05 },
  vrd: { main_oeuvre: 0.28, materiaux: 0.3, materiel: 0.27, sous_traitance: 0.1, frais_divers: 0.05 },
  ouvrage_art: { main_oeuvre: 0.34, materiaux: 0.28, materiel: 0.18, sous_traitance: 0.15, frais_divers: 0.05 },
};

export const BUDGET_LABELS: Record<BudgetCategory, string> = {
  main_oeuvre: "Main-d'œuvre (heures × taux chargé)",
  materiaux: "Matériaux & fournitures",
  materiel: "Matériel & engins (interne + location)",
  sous_traitance: "Sous-traitance",
  frais_divers: "Frais de chantier divers",
};

/** Bibliothèque d'articles & ouvrages : [code, libellé, type, catégorie, unité, déboursé sec, heures MO, TVA]. */
export const LIBRARY: [string, string, "article" | "ouvrage", string, string, number, number, number][] = [
  ["MAT-001", "Béton C25/30 prêt à l'emploi", "article", "Béton", "m³", 118, 0, 0.2],
  ["MAT-002", "Parpaing creux 20×20×50", "article", "Maçonnerie", "u", 1.42, 0, 0.2],
  ["MAT-003", "Mortier bâtard (sac 35 kg)", "article", "Maçonnerie", "u", 6.8, 0, 0.2],
  ["MAT-004", "Acier HA FeE500 façonné", "article", "Armatures", "kg", 1.35, 0, 0.2],
  ["MAT-005", "Treillis soudé ST25C", "article", "Armatures", "u", 38, 0, 0.2],
  ["MAT-006", "Brique plâtrière 5 cm", "article", "Maçonnerie", "m²", 9.6, 0, 0.2],
  ["MAT-007", "Enduit monocouche (sac 25 kg)", "article", "Façades", "u", 11.9, 0, 0.2],
  ["MAT-008", "Isolant PSE graphité 140 mm", "article", "Isolation", "m²", 21.5, 0, 0.055],
  ["MAT-009", "Fenêtre PVC 2 vantaux 125×135", "article", "Menuiseries", "u", 385, 0, 0.055],
  ["MAT-010", "Canalisation PVC CR8 Ø200", "article", "Réseaux", "ml", 14.2, 0, 0.2],
  ["MAT-011", "Enrobé BBSG 0/10", "article", "Voirie", "t", 92, 0, 0.2],
  ["MAT-012", "Grave non traitée 0/31,5", "article", "Voirie", "t", 18.5, 0, 0.2],
  ["MO-001", "Main-d'œuvre compagnon (N3P2)", "article", "Main-d'œuvre", "h", 38.5, 1, 0.2],
  ["MO-002", "Main-d'œuvre chef d'équipe", "article", "Main-d'œuvre", "h", 46, 1, 0.2],
  ["MAT-L01", "Mini-pelle 5 T avec chauffeur", "article", "Matériel", "j", 520, 0, 0.2],
  ["MAT-L02", "Location échafaudage", "article", "Matériel", "m²·sem", 3.2, 0, 0.2],
  ["OUV-001", "Mur parpaing 20 cm (y.c. mortier, chaînages)", "ouvrage", "Maçonnerie", "m²", 41.8, 0.65, 0.2],
  ["OUV-002", "Dalle pleine BA 20 cm", "ouvrage", "Gros œuvre", "m²", 78.4, 0.9, 0.2],
  ["OUV-003", "Voile BA 20 cm banché", "ouvrage", "Gros œuvre", "m²", 96.5, 1.2, 0.2],
  ["OUV-004", "Semelle filante BA 50×30", "ouvrage", "Fondations", "ml", 58.2, 0.55, 0.2],
  ["OUV-005", "Dallage BA 15 cm sur hérisson", "ouvrage", "Gros œuvre", "m²", 52.6, 0.5, 0.2],
  ["OUV-006", "Enduit monocouche gratté", "ouvrage", "Façades", "m²", 24.3, 0.35, 0.2],
  ["OUV-007", "ITE PSE 14 cm + enduit mince", "ouvrage", "Isolation", "m²", 84.7, 0.8, 0.055],
  ["OUV-008", "Fenêtre PVC posée (dépose comprise)", "ouvrage", "Menuiseries", "u", 512, 3.5, 0.055],
  ["OUV-009", "Isolation combles soufflée 40 cm", "ouvrage", "Isolation", "m²", 19.8, 0.12, 0.055],
  ["OUV-010", "Canalisation EU Ø200 posée en tranchée", "ouvrage", "Réseaux", "ml", 68.4, 0.6, 0.2],
  ["OUV-011", "Regard de visite béton Ø1000", "ouvrage", "Réseaux", "u", 845, 6, 0.2],
  ["OUV-012", "Chaussée GNT 30 cm + enrobé 6 cm", "ouvrage", "Voirie", "m²", 46.2, 0.15, 0.2],
  ["OUV-013", "Bordure T2 posée sur béton", "ouvrage", "Voirie", "ml", 32.6, 0.3, 0.2],
  ["OUV-014", "Terrassement en pleine masse (évacuation)", "ouvrage", "Terrassement", "m³", 21.4, 0.08, 0.2],
  ["OUV-015", "Linteau BA coulé en place", "ouvrage", "Maçonnerie", "ml", 44.9, 0.7, 0.2],
  ["OUV-016", "Escalier béton préfabriqué posé", "ouvrage", "Gros œuvre", "u", 2860, 8, 0.2],
  ["OUV-017", "VMC double flux logement", "ouvrage", "Ventilation", "u", 2450, 10, 0.055],
  ["OUV-018", "Chape ciment 5 cm", "ouvrage", "Sols", "m²", 18.6, 0.25, 0.1],
  ["OUV-019", "Démolition cloison maçonnée", "ouvrage", "Démolition", "m²", 16.4, 0.4, 0.1],
  ["OUV-020", "Muret pierre sèche", "ouvrage", "Maçonnerie", "m²", 148, 3.2, 0.1],
  ["OUV-021", "Micropieu Ø150 (forage + armature)", "ouvrage", "Fondations spéciales", "ml", 168, 0.9, 0.2],
  ["OUV-022", "Garde-corps acier galvanisé", "ouvrage", "Serrurerie", "ml", 186, 1.1, 0.2],
  ["OUV-023", "Fourreau TPC Ø90 en tranchée commune", "ouvrage", "Réseaux secs", "ml", 12.8, 0.08, 0.2],
  ["OUV-024", "Peinture façade siloxane 2 couches", "ouvrage", "Façades", "m²", 14.9, 0.22, 0.1],
];

export const SUPPLIERS: [string, "negoce" | "beton" | "location" | "acier" | "outillage" | "carburant" | "isolation", string][] = [
  ["Point P La Garde", "negoce", "La Garde"],
  ["Gedimat Six-Fours", "negoce", "Six-Fours-les-Plages"],
  ["Bigmat Hyères", "negoce", "Hyères"],
  ["Unibéton Toulon", "beton", "Toulon"],
  ["Lafarge Bétons Var", "beton", "La Seyne-sur-Mer"],
  ["Kiloutou La Valette", "location", "La Valette-du-Var"],
  ["Loxam Toulon Est", "location", "La Garde"],
  ["Ferroflex Armatures", "acier", "Brignoles"],
  ["Würth Provence", "outillage", "Aubagne"],
  ["TotalEnergies Pro", "carburant", "Marseille"],
  ["Isover Distribution Sud", "isolation", "Aix-en-Provence"],
  ["Tereva Réseaux", "negoce", "Toulon"],
];

/** Sous-traitants : nom, spécialité, zone. Les 3 derniers indices (2, 6, 11) auront des documents expirés. */
export const SUBCONTRACTORS: [string, string, string, string][] = [
  ["Olivieri Étanchéité", "Étanchéité", "Var", "Marc Olivieri"],
  ["Azur Électricité", "Électricité", "Var / BdR", "Stéphane Mercier"],
  ["Provence Plâtrerie", "Plâtrerie & doublages", "Var", "Ahmed Belkacem"],
  ["Menuiseries du Sud", "Menuiseries extérieures", "Var", "Jean-Luc Roux"],
  ["Thermo Clim 83", "Plomberie & CVC", "Var", "Yannick Fabre"],
  ["Var Enrobés", "Enrobés & voirie", "Var", "Christophe Gilles"],
  ["Ferronnerie Varoise", "Serrurerie", "Var", "Bruno Isnard"],
  ["Géotech Forages", "Fondations spéciales", "PACA", "Laurent Carle"],
  ["Peintures Méditerranée", "Peinture & ravalement", "Var / BdR", "Kevin Pons"],
  ["Carrelages Castellane", "Carrelage & faïence", "Var", "Didier Castellane"],
  ["Échafaudages Provençaux", "Échafaudage", "PACA", "Romain Vidal"],
  ["Sud Démolition", "Démolition & désamiantage", "Var", "Farid Haddad"],
  ["Toitures Barthélémy", "Couverture & zinguerie", "Var", "Gilles Barthélémy"],
  ["Espaces Verts du Littoral", "Espaces verts", "Var", "Nathalie Audibert"],
  ["Hydro Réseaux", "Réseaux humides", "Var / BdR", "Patrice Mistral"],
];

export const EQUIPMENT: [string, string, "engin" | "vehicule" | "levage" | "outillage", string, string, number][] = [
  ["ENG-01", "Mini-pelle 5 T", "engin", "Kubota", "KX057-5", 180],
  ["ENG-02", "Mini-pelle 2,7 T", "engin", "Takeuchi", "TB230", 140],
  ["ENG-03", "Pelle sur pneus 14 T", "engin", "Caterpillar", "M314", 420],
  ["ENG-04", "Chargeuse compacte", "engin", "Bobcat", "S530", 160],
  ["ENG-05", "Tractopelle", "engin", "JCB", "3CX", 240],
  ["ENG-06", "Compacteur tandem 2,5 T", "engin", "Bomag", "BW 120", 110],
  ["ENG-07", "Dumper 3 T", "engin", "Wacker Neuson", "DW30", 90],
  ["LEV-01", "Grue à tour 40 m", "levage", "Potain", "MDT 219", 380],
  ["LEV-02", "Grue mobile automontante", "levage", "Potain", "Igo T 85", 290],
  ["LEV-03", "Chariot télescopique 14 m", "levage", "Manitou", "MT 1440", 175],
  ["LEV-04", "Chariot télescopique 7 m", "levage", "JCB", "531-70", 130],
  ["LEV-05", "Nacelle ciseaux 12 m", "levage", "Haulotte", "Compact 12", 85],
  ["VEH-01", "Camion benne 19 T", "vehicule", "Renault Trucks", "D Wide", 230],
  ["VEH-02", "Camion plateau grue", "vehicule", "Iveco", "Eurocargo", 210],
  ["VEH-03", "Fourgon équipe 9 places", "vehicule", "Renault", "Master", 75],
  ["VEH-04", "Fourgon équipe 9 places", "vehicule", "Ford", "Transit", 75],
  ["VEH-05", "Utilitaire benne", "vehicule", "Iveco", "Daily", 70],
  ["VEH-06", "Utilitaire benne", "vehicule", "Renault", "Master benne", 70],
  ["VEH-07", "Pick-up conducteur", "vehicule", "Toyota", "Hilux", 55],
  ["VEH-08", "Véhicule de liaison", "vehicule", "Peugeot", "Partner", 40],
  ["OUT-01", "Bétonnière 350 L", "outillage", "Altrad", "B350", 15],
  ["OUT-02", "Plaque vibrante 400 kg", "outillage", "Weber", "CR 6", 25],
  ["OUT-03", "Banches métalliques (jeu)", "outillage", "Outinord", "Pano 2,80", 60],
  ["OUT-04", "Groupe électrogène 20 kVA", "outillage", "SDMO", "R22", 35],
  ["OUT-05", "Scie de sol thermique", "outillage", "Husqvarna", "FS 400", 30],
];

export const DAILY_WORK: Record<string, string[]> = {
  gros_oeuvre: [
    "Ferraillage et coffrage des voiles du niveau R+{n}.",
    "Coulage de la dalle du plancher haut R+{n} ({m} m³), vibration et talochage.",
    "Décoffrage des voiles, reprise des banches pour la travée suivante.",
    "Pose des prédalles et des réservations, contrôle des niveaux.",
    "Réalisation des longrines et des réseaux sous dallage.",
    "Montage des murs de refend en blocs béton, pose des linteaux.",
  ],
  maconnerie: [
    "Élévation des murs en parpaings 20 cm, pose des chaînages.",
    "Coulage des linteaux et appuis, réception des aciers.",
    "Réalisation de la chape et des seuils.",
    "Démolition des cloisons existantes et évacuation des gravats.",
    "Enduit monocouche sur façade sud, protection des menuiseries.",
  ],
  renovation_energetique: [
    "Pose de l'isolant PSE 14 cm sur façade {f}, chevillage.",
    "Dépose des anciennes menuiseries et pose de {m} fenêtres PVC.",
    "Armature et sous-enduit sur ITE façade {f}.",
    "Isolation des combles par soufflage, repérage des boîtiers électriques.",
    "Installation de la VMC double flux et des gaines en combles.",
  ],
  vrd: [
    "Terrassement de la tranchée réseau EU sur {m} ml, blindage.",
    "Pose de la canalisation PVC Ø200 et des regards de visite.",
    "Remblaiement compacté par couches, essais à la plaque.",
    "Mise en œuvre de la GNT et réglage de la plateforme.",
    "Pose des bordures T2 et des caniveaux CC1.",
  ],
  ouvrage_art: [
    "Forage et injection des micropieux côté culée {f}.",
    "Ferraillage du chevêtre, contrôle par le bureau de contrôle.",
    "Coulage du béton de la pile n°{n}, cure du béton.",
    "Hydrodémolition des bétons dégradés sous tablier.",
    "Mise en place de l'étanchéité du tablier, relevés.",
  ],
};

export const DAILY_ISSUES = [
  "Livraison béton retardée de 45 min (toupie bloquée sur l'A57).",
  "Absence d'un compagnon (enfant malade).",
  "Réservation électricien manquante sur plan, à reprendre.",
  "Écart d'implantation de 3 cm constaté, corrigé avec le géomètre.",
  "Pompe à béton en panne 1 h, remplacement par le loueur.",
  "Visite du coordonnateur SPS : rappel port du harnais en rive.",
  "Riverain mécontent du bruit, rappel des horaires affichés.",
  "Rupture d'enduit chez le négoce, livraison reportée à demain.",
];
