"use client";
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { PREF_COOKIES, type Period, type Preferences } from "@/lib/preferences/shared";

interface PreferencesContextValue extends Preferences {
  setSidebarCollapsed: (v: boolean) => void;
  setSunMode: (v: boolean) => void;
  setPeriod: (v: Period) => void;
}

const Ctx = createContext<PreferencesContextValue | null>(null);

function writeCookie(name: string, value: string) {
  document.cookie = `${name}=${encodeURIComponent(value)}; path=/; max-age=${60 * 60 * 24 * 365}; samesite=lax`;
}

export function PreferencesProvider({ initial, children }: { initial: Preferences; children: React.ReactNode }) {
  const [prefs, setPrefs] = useState<Preferences>(initial);

  useEffect(() => {
    document.documentElement.dataset.sun = prefs.sunMode ? "on" : "off";
  }, [prefs.sunMode]);

  const setSidebarCollapsed = useCallback((v: boolean) => {
    writeCookie(PREF_COOKIES.sidebar, v ? "1" : "0");
    setPrefs((p) => ({ ...p, sidebarCollapsed: v }));
  }, []);
  const setSunMode = useCallback((v: boolean) => {
    writeCookie(PREF_COOKIES.sun, v ? "1" : "0");
    setPrefs((p) => ({ ...p, sunMode: v }));
  }, []);
  const setPeriod = useCallback((v: Period) => {
    writeCookie(PREF_COOKIES.period, v);
    setPrefs((p) => ({ ...p, period: v }));
  }, []);

  const value = useMemo(() => ({ ...prefs, setSidebarCollapsed, setSunMode, setPeriod }), [prefs, setSidebarCollapsed, setSunMode, setPeriod]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function usePreferences() {
  const v = useContext(Ctx);
  if (!v) throw new Error("usePreferences doit être utilisé dans <PreferencesProvider>");
  return v;
}
