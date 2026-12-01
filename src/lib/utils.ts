import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

const eur = new Intl.NumberFormat("fr-FR", { style: "currency", currency: "EUR", maximumFractionDigits: 0 });
const eur2 = new Intl.NumberFormat("fr-FR", { style: "currency", currency: "EUR", minimumFractionDigits: 2 });
const compact = new Intl.NumberFormat("fr-FR", { notation: "compact", maximumFractionDigits: 1 });
const num = new Intl.NumberFormat("fr-FR", { maximumFractionDigits: 1 });

/** Normalise les espaces insécables Intl (U+202F / U+00A0) en espace insécable standard. */
function nbsp(s: string) {
  return s.replace(/[  ]/g, " ");
}

/** 1234567 → « 1 234 567 € » */
export function formatEUR(value: number, opts: { cents?: boolean } = {}) {
  return nbsp((opts.cents ? eur2 : eur).format(value));
}

/** 1234567 → « 1,2 M€ » ; 45200 → « 45,2 k€ » */
export function formatEURCompact(value: number) {
  const abs = Math.abs(value);
  if (abs >= 1_000_000) return nbsp(`${num.format(value / 1_000_000)} M€`);
  if (abs >= 1_000) return nbsp(`${num.format(value / 1_000)} k€`);
  return formatEUR(value);
}

export function formatNumber(value: number) {
  return nbsp(num.format(value));
}

export function formatCompact(value: number) {
  return nbsp(compact.format(value));
}

/** 0.1234 → « 12,3 % » */
export function formatPercent(ratio: number, digits = 1) {
  return nbsp(
    new Intl.NumberFormat("fr-FR", { style: "percent", maximumFractionDigits: digits, minimumFractionDigits: digits }).format(ratio),
  );
}

/** Variation relative entre deux valeurs (null si base nulle). */
export function variation(current: number, previous: number): number | null {
  if (previous === 0) return null;
  return (current - previous) / Math.abs(previous);
}

export function initials(name: string) {
  return name
    .split(/[\s-]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]!.toUpperCase())
    .join("");
}

const dateFmt = new Intl.DateTimeFormat("fr-FR", { day: "2-digit", month: "short", year: "numeric" });
export function formatDate(d: Date | string) {
  return dateFmt.format(typeof d === "string" ? new Date(d) : d);
}

export function relativeTime(d: Date | string, now: Date = new Date()) {
  const date = typeof d === "string" ? new Date(d) : d;
  const diff = (date.getTime() - now.getTime()) / 1000;
  const rtf = new Intl.RelativeTimeFormat("fr-FR", { numeric: "auto" });
  const abs = Math.abs(diff);
  if (abs < 60) return rtf.format(Math.round(diff), "second");
  if (abs < 3600) return rtf.format(Math.round(diff / 60), "minute");
  if (abs < 86400) return rtf.format(Math.round(diff / 3600), "hour");
  return rtf.format(Math.round(diff / 86400), "day");
}
