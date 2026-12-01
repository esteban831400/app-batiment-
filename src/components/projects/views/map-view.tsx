"use client";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { maplibregl } from "../maplibre";
type MlMap = maplibregl.Map;
type Marker = maplibregl.Marker;
import "maplibre-gl/dist/maplibre-gl.css";
import { Card } from "@/components/ui/card";
import type { ProjectListItem } from "@/lib/data/projects";
import { HEALTH, PROJECT_STATUS } from "@/lib/domain/enums";
import { formatEURCompact } from "@/lib/utils";
import { HEALTH_HEX } from "../badges";
import { LIGHT_STYLE } from "../map-style";

const STATUS_HEX: Record<string, string> = { neutral: "#94A3B8", primary: "#2F7BF6", success: "#22C38E", warning: "#F5B83D", accent: "#FF9F43", danger: "#F25F5C" };

function escapeHtml(s: string) {
  return s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
}

export function MapView({ items, showFinancials }: { items: ProjectListItem[]; showFinancials: boolean }) {
  const container = useRef<HTMLDivElement>(null);
  const map = useRef<MlMap | null>(null);
  const markers = useRef<Marker[]>([]);
  const router = useRouter();
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (!container.current || map.current) return;
    const instance = new maplibregl.Map({ container: container.current, style: LIGHT_STYLE, center: [5.95, 43.2], zoom: 8.4, attributionControl: { compact: true } });
    instance.addControl(new maplibregl.NavigationControl({ showCompass: false }), "top-right");
    instance.on("load", () => setReady(true));
    map.current = instance;
    return () => {
      map.current?.remove();
      map.current = null;
    };
  }, []);

  useEffect(() => {
    const m = map.current;
    if (!m) return;
    markers.current.forEach((mk) => mk.remove());
    markers.current = items.map((p) => {
      const color = showFinancials ? HEALTH_HEX[p.health] : STATUS_HEX[PROJECT_STATUS.tone[p.status]]!;
      const el = document.createElement("button");
      el.type = "button";
      el.setAttribute("aria-label", p.name);
      el.style.cssText = `width:22px;height:22px;border-radius:999px;background:${color};border:3px solid #fff;box-shadow:0 4px 12px rgba(31,56,88,.3);cursor:pointer`;
      const popup = new maplibregl.Popup({ offset: 14, closeButton: false, className: "bc-popup" }).setHTML(
        `<div style="font-family:var(--font-sans);min-width:200px">
          <p style="font-weight:600;color:#1B2A41;margin:0 0 2px">${escapeHtml(p.name)}</p>
          <p style="font-size:12px;color:#5B6B82;margin:0 0 6px">${escapeHtml(p.city)} · ${escapeHtml(PROJECT_STATUS.label[p.status])}</p>
          <p style="font-size:12px;margin:0;color:#1B2A41">Avancement <b>${Math.round(p.physicalProgress * 100)} %</b> · ${escapeHtml(formatEURCompact(p.revisedAmount))}</p>
          ${showFinancials ? `<p style="font-size:12px;margin:4px 0 0;color:${color};font-weight:600">${escapeHtml(HEALTH.label[p.health])}</p>` : ""}
        </div>`,
      );
      el.addEventListener("mouseenter", () => popup.setLngLat([p.lng, p.lat]).addTo(m));
      el.addEventListener("mouseleave", () => popup.remove());
      el.addEventListener("click", () => router.push(`/chantiers/${p.id}`));
      return new maplibregl.Marker({ element: el }).setLngLat([p.lng, p.lat]).addTo(m);
    });
    if (items.length > 0) {
      const b = new maplibregl.LngLatBounds();
      items.forEach((p) => b.extend([p.lng, p.lat]));
      m.fitBounds(b, { padding: 60, maxZoom: 12, duration: ready ? 600 : 0 });
    }
  }, [items, showFinancials, router, ready]);

  return (
    <Card className="relative overflow-hidden p-0">
      <div ref={container} className="h-[min(620px,70dvh)] w-full" />
      <div className="glass-strong absolute bottom-3 left-3 flex flex-wrap gap-3 rounded-[12px] px-3 py-2 text-xs">
        {showFinancials
          ? HEALTH.values.map((h) => (
              <span key={h} className="flex items-center gap-1.5">
                <span className="size-2.5 rounded-full" style={{ background: HEALTH_HEX[h] }} /> {HEALTH.label[h]}
              </span>
            ))
          : <span>Cliquez sur un point pour ouvrir la fiche chantier.</span>}
      </div>
    </Card>
  );
}
