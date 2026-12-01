/** Utilitaires de dates en jours calendaires (ISO yyyy-mm-dd, UTC). */
export function iso(d: Date) {
  return d.toISOString().slice(0, 10);
}
export function addDays(d: Date | string, n: number) {
  const x = typeof d === "string" ? new Date(d + "T00:00:00Z") : new Date(d);
  x.setUTCDate(x.getUTCDate() + n);
  return x;
}
export function addMonths(d: Date | string, n: number) {
  const x = typeof d === "string" ? new Date(d + "T00:00:00Z") : new Date(d);
  x.setUTCMonth(x.getUTCMonth() + n);
  return x;
}
export function daysBetween(a: Date | string, b: Date | string) {
  const da = typeof a === "string" ? new Date(a + "T00:00:00Z") : a;
  const db = typeof b === "string" ? new Date(b + "T00:00:00Z") : b;
  return Math.round((db.getTime() - da.getTime()) / 86_400_000);
}
export function isWeekend(d: Date) {
  const w = d.getUTCDay();
  return w === 0 || w === 6;
}
/** Jours ouvrés entre deux dates incluses. */
export function workdays(from: Date | string, to: Date | string) {
  const out: Date[] = [];
  for (let d = addDays(from, 0); d <= addDays(to, 0); d = addDays(d, 1)) if (!isWeekend(d)) out.push(d);
  return out;
}
export function endOfMonth(d: Date) {
  return new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 0));
}
export function startOfDayUTC(d = new Date()) {
  return new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()));
}
