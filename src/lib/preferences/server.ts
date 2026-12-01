import "server-only";
import { cookies } from "next/headers";
import { isPeriod, PREF_COOKIES, type Preferences } from "./shared";

export async function getPreferences(): Promise<Preferences> {
  const c = await cookies();
  const period = c.get(PREF_COOKIES.period)?.value;
  return {
    sidebarCollapsed: c.get(PREF_COOKIES.sidebar)?.value === "1",
    sunMode: c.get(PREF_COOKIES.sun)?.value === "1",
    period: isPeriod(period) ? period : "month",
  };
}
