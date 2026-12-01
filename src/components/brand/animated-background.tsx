"use client";
import { motion, useReducedMotion } from "framer-motion";

const BLOBS = [
  { color: "#9CC9FF", size: 560, top: "-8%", left: "-6%", x: [0, 80, -30, 0], y: [0, 50, 90, 0], duration: 48 },
  { color: "#FFD3A8", size: 480, top: "35%", left: "62%", x: [0, -90, 30, 0], y: [0, -60, 40, 0], duration: 56 },
  { color: "#B8F0D8", size: 520, top: "62%", left: "8%", x: [0, 70, 120, 0], y: [0, -40, 20, 0], duration: 62 },
];

/** Fond global : 3 blobs flous qui dérivent lentement + texture de grain à 3 %. */
export function AnimatedBackground() {
  const reduce = useReducedMotion();
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
      {BLOBS.map((b) => (
        <motion.div
          key={b.color}
          className="absolute rounded-full"
          style={{ width: b.size, height: b.size, top: b.top, left: b.left, background: b.color, filter: "blur(120px)", opacity: 0.35 }}
          animate={reduce ? undefined : { x: b.x, y: b.y }}
          transition={{ duration: b.duration, repeat: Infinity, ease: "easeInOut" }}
        />
      ))}
      <div className="noise absolute inset-0" />
    </div>
  );
}
