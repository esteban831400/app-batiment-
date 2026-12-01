import { boolean, date, integer, pgTable, text, uuid } from "drizzle-orm/pg-core";
import type { SubcontractorDocKind } from "@/lib/domain/enums";
import { money, ratio } from "./_common";
import { base } from "./_helpers";
import { projects } from "./projects";

export const subcontractors = pgTable("subcontractors", {
  ...base(),
  name: text("name").notNull(),
  specialty: text("specialty").notNull(),
  zone: text("zone").notNull(),
  siret: text("siret").notNull(),
  contactName: text("contact_name").notNull(),
  email: text("email"),
  phone: text("phone"),
  ratingQuality: integer("rating_quality").notNull(),
  ratingDelay: integer("rating_delay").notNull(),
  ratingSafety: integer("rating_safety").notNull(),
});

export const subcontractorDocuments = pgTable("subcontractor_documents", {
  ...base(),
  subcontractorId: uuid("subcontractor_id").notNull().references(() => subcontractors.id, { onDelete: "cascade" }),
  kind: text("kind").$type<SubcontractorDocKind>().notNull(),
  issuedAt: date("issued_at", { mode: "string" }).notNull(),
  expiresAt: date("expires_at", { mode: "string" }),
  fileName: text("file_name").notNull(),
});

export const subcontractContracts = pgTable("subcontract_contracts", {
  ...base(),
  projectId: uuid("project_id").notNull().references(() => projects.id, { onDelete: "cascade" }),
  subcontractorId: uuid("subcontractor_id").notNull().references(() => subcontractors.id),
  number: text("number").notNull(),
  scope: text("scope").notNull(),
  amount: money("amount").notNull(),
  signedAt: date("signed_at", { mode: "string" }),
  status: text("status").$type<"brouillon" | "signe" | "en_cours" | "termine">().notNull(),
  directPayment: boolean("direct_payment").notNull().default(false),
  retentionRate: ratio("retention_rate").notNull().default("0.05"),
  invoicedAmount: money("invoiced_amount").notNull().default("0"),
  paidAmount: money("paid_amount").notNull().default("0"),
});
