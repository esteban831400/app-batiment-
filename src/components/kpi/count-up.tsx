"use client";
import { useEffect, useRef, useState } from "react";
import { animate, useInView, useReducedMotion } from "framer-motion";
import { KPI_FORMATTERS, type KpiFormat } from "./formatters";

/** Valeur animée (count-up) ; respecte prefers-reduced-motion. */
export function CountUp({ value, format = "number", duration = 1.1 }: { value: number; format?: KpiFormat; duration?: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, amount: 0 });
  const reduce = useReducedMotion();
  const [display, setDisplay] = useState(value);

  useEffect(() => {
    if (reduce || !inView) {
      setDisplay(value);
      return;
    }
    const controls = animate(0, value, { duration, ease: [0.16, 1, 0.3, 1], onUpdate: setDisplay });
    return () => controls.stop();
  }, [inView, reduce, value, duration]);

  return (
    <span ref={ref} className="num">
      {KPI_FORMATTERS[format](display)}
    </span>
  );
}
