export const PREF_COOKIES = {
  sidebar: "bc_sidebar",
  sun: "bc_sun",
  period: "bc_period",
} as const;

export const PERIODS = [
  { value: "month", label: "Ce mois-ci" },
  { value: "quarter", label: "Ce trimestre" },
  { value: "year", label: "Année en cours" },
  { value: "12m", label: "12 derniers mois" },
] as const;

export type Period = (typeof PERIODS)[number]["value"];

export function isPeriod(v: unknown): v is Period {
  return PERIODS.some((p) => p.value === v);
}

export interface Preferences {
  sidebarCollapsed: boolean;
  sunMode: boolean;
  period: Period;
}
