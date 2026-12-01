"use client";
import { useEffect, useRef } from "react";
import { maplibregl } from "../maplibre";
import "maplibre-gl/dist/maplibre-gl.css";
import { LIGHT_STYLE } from "../map-style";

export function MiniMap({ lat, lng, color = "#2F7BF6" }: { lat: number; lng: number; color?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!ref.current) return;
    const m = new maplibregl.Map({ container: ref.current, style: LIGHT_STYLE, center: [lng, lat], zoom: 14, interactive: false, attributionControl: false });
    const el = document.createElement("div");
    el.style.cssText = `width:20px;height:20px;border-radius:999px;background:${color};border:3px solid #fff;box-shadow:0 4px 12px rgba(31,56,88,.35)`;
    new maplibregl.Marker({ element: el }).setLngLat([lng, lat]).addTo(m);
    return () => m.remove();
  }, [lat, lng, color]);
  return <div ref={ref} className="h-44 w-full overflow-hidden rounded-[14px] border border-white/70" role="img" aria-label="Localisation du chantier" />;
}
