const dShort = new Intl.DateTimeFormat("fr-FR", { day: "2-digit", month: "short", timeZone: "UTC" });
const dLong = new Intl.DateTimeFormat("fr-FR", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
const dFull = new Intl.DateTimeFormat("fr-FR", { day: "2-digit", month: "2-digit", year: "numeric", timeZone: "UTC" });
const dMonth = new Intl.DateTimeFormat("fr-FR", { month: "short", year: "2-digit", timeZone: "UTC" });
const dTime = new Intl.DateTimeFormat("fr-FR", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit", timeZone: "Europe/Paris" });

const parse = (d: string) => new Date(d.length === 10 ? `${d}T00:00:00Z` : d);

/** « 12 déc. » */
export const fmtDay = (d: string | null | undefined) => (d ? dShort.format(parse(d)) : "—");
/** « 12 décembre 2026 » */
export const fmtDateLong = (d: string | null | undefined) => (d ? dLong.format(parse(d)) : "—");
/** « 12/12/2026 » */
export const fmtDate = (d: string | null | undefined) => (d ? dFull.format(parse(d)) : "—");
/** « déc. 26 » à partir de « 2026-12 » ou d'une date */
export const fmtMonth = (d: string) => dMonth.format(parse(d.length === 7 ? `${d}-01` : d));
/** « 12 déc., 14:32 » */
export const fmtDateTime = (d: string) => dTime.format(parse(d));

export function daysFromToday(d: string) {
  const t = new Date();
  const today = Date.UTC(t.getUTCFullYear(), t.getUTCMonth(), t.getUTCDate());
  return Math.round((parse(d).getTime() - today) / 86_400_000);
}
