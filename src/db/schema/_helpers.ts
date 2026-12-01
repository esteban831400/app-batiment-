import { uuid } from "drizzle-orm/pg-core";
import { auditColumns } from "./_common";
import { companies } from "./core";

/** id + company_id (multi-entreprise) + audit. */
export const base = () => ({
  id: uuid("id").primaryKey().defaultRandom(),
  companyId: uuid("company_id")
    .notNull()
    .references(() => companies.id, { onDelete: "cascade" }),
  ...auditColumns(),
});
