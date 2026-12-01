import type { StyleSpecification } from "maplibre-gl";

/** Fond clair CARTO Positron (raster, sans clé) légèrement désaturé. */
export const LIGHT_STYLE: StyleSpecification = {
  version: 8,
  sources: {
    carto: {
      type: "raster",
      tiles: ["a", "b", "c", "d"].map((s) => `https://${s}.basemaps.cartocdn.com/rastertiles/light_all/{z}/{x}/{y}.png`),
      tileSize: 256,
      attribution: "© OpenStreetMap · © CARTO",
    },
  },
  layers: [
    { id: "bg", type: "background", paint: { "background-color": "#EEF4FB" } },
    { id: "carto", type: "raster", source: "carto", paint: { "raster-saturation": -0.35, "raster-opacity": 0.95 } },
  ],
};
