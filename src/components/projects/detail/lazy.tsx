"use client";
import dynamic from "next/dynamic";
import { Skeleton } from "@/components/ui/skeleton";

/** Composants lourds (MapLibre, Recharts) chargés à la demande, hors bundle initial. */
export const LazyMiniMap = dynamic(() => import("./mini-map").then((m) => m.MiniMap), { ssr: false, loading: () => <Skeleton className="h-44 rounded-[14px]" /> });
export const LazyBudgetChart = dynamic(() => import("./budget-chart").then((m) => m.BudgetChart), { ssr: false, loading: () => <Skeleton className="h-72 rounded-[14px]" /> });
