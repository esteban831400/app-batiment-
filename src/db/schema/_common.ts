import { numeric, timestamp, uuid } from "drizzle-orm/pg-core";

/** Colonnes d'audit communes (cf. PROMPT §7). Fonction : un builder par table. */
export const auditColumns = () => ({
  createdAt: timestamp("created_at", { withTimezone: true, mode: "string" }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true, mode: "string" }).notNull().defaultNow(),
  createdBy: uuid("created_by"),
});

/** Montants : numeric(12,2), jamais de float. */
export const money = (name: string) => numeric(name, { precision: 12, scale: 2 });
/** Ratios / pourcentages (0.0000 → 1.0000) et quantités. */
export const ratio = (name: string) => numeric(name, { precision: 6, scale: 4 });
export const qty = (name: string) => numeric(name, { precision: 12, scale: 3 });
