"use client";
import * as maplibregl from "maplibre-gl";

// Worker servi depuis /public (copié au postinstall depuis node_modules).
maplibregl.setWorkerUrl("/vendor/maplibre-gl-worker.mjs");

export { maplibregl };
