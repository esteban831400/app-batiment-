import { timestamp, uuid } from "drizzle-orm/pg-core";

/** Colonnes communes à toutes les tables métier (cf. PROMPT §7). */
export const auditColumns = {
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  createdBy: uuid("created_by"),
};
