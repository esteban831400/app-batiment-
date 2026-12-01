import "server-only";

export interface Weather {
  temperature: number;
  windKmh: number;
  code: number;
  label: string;
  kind: "sun" | "cloud" | "rain" | "storm" | "snow" | "fog";
  place: string;
}

/** Codes WMO → libellé FR. */
export function describeWeather(code: number): Pick<Weather, "label" | "kind"> {
  if (code === 0) return { label: "Ensoleillé", kind: "sun" };
  if (code <= 2) return { label: "Éclaircies", kind: "sun" };
  if (code === 3) return { label: "Couvert", kind: "cloud" };
  if (code === 45 || code === 48) return { label: "Brouillard", kind: "fog" };
  if (code >= 51 && code <= 67) return { label: "Pluie", kind: "rain" };
  if (code >= 71 && code <= 77) return { label: "Neige", kind: "snow" };
  if (code >= 80 && code <= 82) return { label: "Averses", kind: "rain" };
  if (code >= 95) return { label: "Orages", kind: "storm" };
  return { label: "Variable", kind: "cloud" };
}

/** Météo actuelle sur la zone (Toulon par défaut), mise en cache 30 min. Renvoie null si l'API est injoignable. */
export async function getCurrentWeather(lat = 43.1242, lon = 5.928, place = "Toulon"): Promise<Weather | null> {
  try {
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,weather_code,wind_speed_10m&timezone=Europe%2FParis`;
    const res = await fetch(url, { next: { revalidate: 1800 }, signal: AbortSignal.timeout(2500) });
    if (!res.ok) return null;
    const json = (await res.json()) as { current?: { temperature_2m: number; weather_code: number; wind_speed_10m: number } };
    if (!json.current) return null;
    const { temperature_2m, weather_code, wind_speed_10m } = json.current;
    return { temperature: Math.round(temperature_2m), windKmh: Math.round(wind_speed_10m), code: weather_code, place, ...describeWeather(weather_code) };
  } catch {
    return null;
  }
}
