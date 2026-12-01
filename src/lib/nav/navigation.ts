import {
  Bot,
  Building2,
  CalendarRange,
  FolderOpen,
  HardHat,
  LayoutDashboard,
  type LucideIcon,
  PieChart,
  Receipt,
  Settings,
  ShieldCheck,
  ShoppingCart,
  Handshake,
  Truck,
  Users,
  Zap,
} from "lucide-react";
import type { ModuleKey } from "@/lib/auth/permissions";

export interface NavItem {
  key: ModuleKey;
  href: `/${string}`;
  label: string;
  icon: LucideIcon;
  /** Phase de livraison (cf. PROMPT §9). */
  phase: number;
  summary: string;
  features: string[];
  section: "pilotage" | "operations" | "support";
}

export const NAVIGATION: NavItem[] = [
  {
    key: "dashboard", href: "/dashboard", label: "Tableau de bord", icon: LayoutDashboard, phase: 3, section: "pilotage",
    summary: "Vue 360° adaptée à votre rôle : finances, chantiers, alertes et activité en temps réel.",
    features: ["KPI animés (CA, marge, trésorerie J+30)", "Carte des chantiers", "Alertes critiques", "Résumé IA du lundi"],
  },
  {
    key: "chantiers", href: "/chantiers", label: "Chantiers", icon: Building2, phase: 2, section: "operations",
    summary: "Liste en 4 vues (tableau, cartes, carte géographique, Kanban) et fiche chantier complète en 13 onglets.",
    features: ["Budget prévu vs réel par poste", "Lots, ouvrages et tâches", "Journal et photos géolocalisées", "Réserves sur plan"],
  },
  {
    key: "planning", href: "/planning", label: "Planning", icon: CalendarRange, phase: 5, section: "operations",
    summary: "Gantt multi-chantiers et planning des ressources avec détection de conflits et météo 7 jours.",
    features: ["Glisser-déposer équipes & engins", "Conflits : congés, maintenance, double affectation", "Jalons OPR / réception", "Alertes météo Open-Meteo"],
  },
  {
    key: "commercial", href: "/commercial", label: "Commercial", icon: Handshake, phase: 4, section: "operations",
    summary: "CRM, pipeline d'opportunités, bibliothèque d'ouvrages, devis versionnés et appels d'offres.",
    features: ["Ouvrages composés avec déboursé sec", "Marge du devis en temps réel", "PDF pro + signature Yousign", "Suivi des DCE"],
  },
  {
    key: "facturation", href: "/facturation", label: "Facturation", icon: Receipt, phase: 4, section: "operations",
    summary: "Acomptes, situations de travaux, retenue de garantie, avoirs, relances et export FEC / Factur-X.",
    features: ["Situations au % cumulé", "Retenue de garantie 5 %", "Autoliquidation sous-traitance", "Relances graduées"],
  },
  {
    key: "achats", href: "/achats", label: "Achats & stocks", icon: ShoppingCart, phase: 7, section: "operations",
    summary: "Demandes d'achat mobiles, bons de commande, livraisons, factures fournisseurs extraites par IA, stock dépôt.",
    features: ["Validation conducteur", "Rapprochement BC ↔ facture", "Imputation chantier", "Seuils mini de stock"],
  },
  {
    key: "equipes", href: "/equipes", label: "Équipes & RH", icon: HardHat, phase: 6, section: "operations",
    summary: "Salariés, habilitations, pointage mobile, validation des heures, congés et notes de frais.",
    features: ["Qualifications N1P1 → cadre", "CACES / SST / AIPR avec échéances", "Export prépa paie", "Coût MO imputé au chantier"],
  },
  {
    key: "materiel", href: "/materiel", label: "Matériel & véhicules", icon: Truck, phase: 7, section: "operations",
    summary: "Parc d'engins, maintenance, VGP, locations externes et carburant.",
    features: ["VGP et contrôles techniques", "Affectation au planning", "Fin de location J-2", "Coût par engin"],
  },
  {
    key: "sous-traitants", href: "/sous-traitants", label: "Sous-traitants", icon: Users, phase: 7, section: "operations",
    summary: "Conformité documentaire automatique (URSSAF, Kbis, décennale), contrats et portail dédié.",
    features: ["Statut ✅ / ⚠️ / ⛔ automatique", "Blocage paiement si non conforme", "Situations sous-traitants", "Portail de dépôt"],
  },
  {
    key: "qse", href: "/qse", label: "QSE / Sécurité", icon: ShieldCheck, phase: 7, section: "operations",
    summary: "PPSPS, DICT, déclaration d'accident en 2 minutes, causeries sécurité et indicateurs TF / TG.",
    features: ["Compteur de jours sans accident", "Émargement digital", "Suivi DICT", "Plans de prévention"],
  },
  {
    key: "documents", href: "/documents", label: "Documents", icon: FolderOpen, phase: 7, section: "support",
    summary: "GED par chantier avec versioning, OCR, génération du DOE et PV de réception signés sur tablette.",
    features: ["Glisser-déposer", "Recherche plein texte", "DOE compilé avec sommaire", "PV avec / sans réserves"],
  },
  {
    key: "rapports", href: "/rapports", label: "Rapports & analyses", icon: PieChart, phase: 10, section: "support",
    summary: "Rentabilité, productivité, Pareto des dérives et suivi commercial, exportables et programmables.",
    features: ["Par chantier, client, conducteur", "Heures prévues vs réalisées", "Export PDF / Excel", "Envoi programmé"],
  },
  {
    key: "automatisations", href: "/automatisations", label: "Automatisations", icon: Zap, phase: 8, section: "support",
    summary: "Moteur Déclencheur → Conditions → Actions, 27 automatisations livrées et webhooks n8n signés HMAC.",
    features: ["Éditeur sans code", "Journal d'exécution", "Webhooks sortants", "Taux d'erreur par règle"],
  },
  {
    key: "assistant", href: "/assistant", label: "Assistant IA", icon: Bot, phase: 9, section: "support",
    summary: "Assistant Claude contextuel : synthèses de chantier, relances, devis assistés, notes vocales.",
    features: ["Résumé de chantier", "Brouillons de relance", "Devis depuis la bibliothèque", "Confirmation avant toute modification"],
  },
  {
    key: "parametres", href: "/parametres", label: "Paramètres", icon: Settings, phase: 1, section: "support",
    summary: "Préférences d'affichage, entreprise et compte.",
    features: [],
  },
];

export const SECTION_LABELS: Record<NavItem["section"], string> = {
  pilotage: "Pilotage",
  operations: "Opérations",
  support: "Support & outils",
};

export function navItem(key: ModuleKey) {
  return NAVIGATION.find((n) => n.key === key)!;
}
