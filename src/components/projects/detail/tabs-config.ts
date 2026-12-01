import {
  BarChart3, CalendarRange, Camera, ClipboardList, FileText, FolderOpen, History, LayoutDashboard, ListTree, ShieldCheck,
  ShoppingCart, Receipt, Users, type LucideIcon,
} from "lucide-react";
import type { Role } from "@/lib/auth/roles";

export const PROJECT_TABS = [
  "vue", "budget", "lots", "planning", "journal", "photos", "achats", "sous-traitants", "facturation", "reserves", "documents", "securite", "historique",
] as const;
export type ProjectTab = (typeof PROJECT_TABS)[number];

const OFFICE: Role[] = ["dirigeant", "conducteur", "admin_compta"];
const FIELD: Role[] = ["chef_chantier", "ouvrier"];

export const TAB_META: Record<ProjectTab, { label: string; icon: LucideIcon; roles: Role[] }> = {
  vue: { label: "Vue d'ensemble", icon: LayoutDashboard, roles: [...OFFICE, ...FIELD, "client", "sous_traitant"] },
  budget: { label: "Budget", icon: BarChart3, roles: OFFICE },
  lots: { label: "Lots & tâches", icon: ListTree, roles: [...OFFICE, ...FIELD, "client"] },
  planning: { label: "Planning", icon: CalendarRange, roles: [...OFFICE, ...FIELD, "client", "sous_traitant"] },
  journal: { label: "Journal", icon: ClipboardList, roles: [...OFFICE, ...FIELD] },
  photos: { label: "Photos", icon: Camera, roles: [...OFFICE, ...FIELD, "client"] },
  achats: { label: "Achats", icon: ShoppingCart, roles: [...OFFICE, "chef_chantier"] },
  "sous-traitants": { label: "Sous-traitants", icon: Users, roles: OFFICE },
  facturation: { label: "Facturation", icon: Receipt, roles: [...OFFICE, "client"] },
  reserves: { label: "Réserves", icon: FileText, roles: [...OFFICE, ...FIELD, "client", "sous_traitant"] },
  documents: { label: "Documents", icon: FolderOpen, roles: [...OFFICE, ...FIELD, "client", "sous_traitant"] },
  securite: { label: "Sécurité", icon: ShieldCheck, roles: [...OFFICE, ...FIELD] },
  historique: { label: "Historique", icon: History, roles: [...OFFICE, "chef_chantier"] },
};

export function tabsFor(role: Role) {
  return PROJECT_TABS.filter((t) => TAB_META[t].roles.includes(role));
}
