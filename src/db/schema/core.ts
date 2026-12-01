import { boolean, jsonb, pgEnum, pgTable, primaryKey, text, timestamp, uniqueIndex, uuid, index } from "drizzle-orm/pg-core";
import { auditColumns } from "./_common";

export const roleCode = pgEnum("role_code", [
  "dirigeant",
  "conducteur",
  "chef_chantier",
  "admin_compta",
  "ouvrier",
  "client",
  "sous_traitant",
]);

export const companies = pgTable("companies", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: text("name").notNull(),
  legalName: text("legal_name"),
  siret: text("siret"),
  vatNumber: text("vat_number"),
  address: text("address"),
  city: text("city"),
  postalCode: text("postal_code"),
  phone: text("phone"),
  email: text("email"),
  decennialInsurer: text("decennial_insurer"),
  decennialPolicy: text("decennial_policy"),
  logoUrl: text("logo_url"),
  ...auditColumns(),
});

/** Profil applicatif — `id` = auth.users.id. */
export const users = pgTable(
  "users",
  {
    id: uuid("id").primaryKey(),
    companyId: uuid("company_id").notNull().references(() => companies.id, { onDelete: "cascade" }),
    email: text("email").notNull(),
    fullName: text("full_name").notNull(),
    title: text("title"),
    phone: text("phone"),
    avatarUrl: text("avatar_url"),
    /** Rôles externes : entité rattachée (client_id ou subcontractor_id, FK posées en phase 2/7). */
    clientId: uuid("client_id"),
    subcontractorId: uuid("subcontractor_id"),
    isActive: boolean("is_active").notNull().default(true),
    lastSeenAt: timestamp("last_seen_at", { withTimezone: true, mode: "string" }),
    ...auditColumns(),
  },
  (t) => [uniqueIndex("users_company_email_idx").on(t.companyId, t.email), index("users_company_idx").on(t.companyId)],
);

export const roles = pgTable("roles", {
  code: roleCode("code").primaryKey(),
  label: text("label").notNull(),
  isExternal: boolean("is_external").notNull().default(false),
});

export const userRoles = pgTable(
  "user_roles",
  {
    userId: uuid("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
    role: roleCode("role").notNull().references(() => roles.code),
    companyId: uuid("company_id").notNull().references(() => companies.id, { onDelete: "cascade" }),
    isPrimary: boolean("is_primary").notNull().default(true),
    createdAt: timestamp("created_at", { withTimezone: true, mode: "string" }).notNull().defaultNow(),
  },
  (t) => [primaryKey({ columns: [t.userId, t.role] })],
);

export const settings = pgTable(
  "settings",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    companyId: uuid("company_id").notNull().references(() => companies.id, { onDelete: "cascade" }),
    /** null = paramètre entreprise ; sinon préférence utilisateur (layout dashboard, etc.). */
    userId: uuid("user_id").references(() => users.id, { onDelete: "cascade" }),
    key: text("key").notNull(),
    value: jsonb("value").notNull(),
    ...auditColumns(),
  },
  (t) => [uniqueIndex("settings_scope_key_idx").on(t.companyId, t.userId, t.key)],
);

export const activityLog = pgTable(
  "activity_log",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    companyId: uuid("company_id").notNull().references(() => companies.id, { onDelete: "cascade" }),
    actorId: uuid("actor_id"),
    entityTable: text("entity_table").notNull(),
    entityId: uuid("entity_id"),
    projectId: uuid("project_id"),
    summary: text("summary"),
    action: text("action").notNull(), // insert | update | delete | custom
    diff: jsonb("diff"),
    createdAt: timestamp("created_at", { withTimezone: true, mode: "string" }).notNull().defaultNow(),
  },
  (t) => [index("activity_company_created_idx").on(t.companyId, t.createdAt), index("activity_entity_idx").on(t.entityTable, t.entityId)],
);
