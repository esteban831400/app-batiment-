// Copie le worker MapLibre dans public/vendor (Next ne sait pas résoudre le worker ESM relatif au bundle).
import { copyFileSync, mkdirSync, existsSync } from "node:fs";
const src = "node_modules/maplibre-gl/dist/maplibre-gl-worker.mjs";
if (existsSync(src)) {
  mkdirSync("public/vendor", { recursive: true });
  copyFileSync(src, "public/vendor/maplibre-gl-worker.mjs");
}
