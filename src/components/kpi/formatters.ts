import { formatEUR, formatEURCompact, formatNumber, formatPercent } from "@/lib/utils";

/** Formateurs sérialisables par clé (les fonctions ne traversent pas la frontière server → client). */
export const KPI_FORMATTERS = {
  number: (n: number) => formatNumber(Math.round(n)),
  eur: (n: number) => formatEUR(Math.round(n)),
  eurCompact: (n: number) => formatEURCompact(n),
  percent: (n: number) => formatPercent(n),
  days: (n: number) => `${Math.round(n)} j`,
} as const;

export type KpiFormat = keyof typeof KPI_FORMATTERS;
