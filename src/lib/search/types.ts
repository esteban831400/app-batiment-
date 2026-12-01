export type SearchKind = "chantier" | "client" | "facture" | "salarie";

export interface SearchEntry {
  id: string;
  kind: SearchKind;
  title: string;
  subtitle: string;
  href: string;
}
