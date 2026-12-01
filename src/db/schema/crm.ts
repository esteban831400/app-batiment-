import { boolean, date, index, integer, jsonb, pgTable, text, uuid } from "drizzle-orm/pg-core";
import type { ClientKind, QuoteStatus } from "@/lib/domain/enums";
import { money, qty, ratio } from "./_common";
import { base } from "./_helpers";
import { users } from "./core";
import { employees } from "./hr";
import { projects } from "./projects";

export const clients = pgTable(
  "clients",
  {
    ...base(),
    kind: text("kind").$type<ClientKind>().notNull(),
    name: text("name").notNull(),
    siret: text("siret"),
    email: text("email"),
    phone: text("phone"),
    address: text("address"),
    city: text("city"),
    postalCode: text("postal_code"),
    source: text("source"),
    paymentTermsDays: integer("payment_terms_days").notNull().default(30),
    notes: text("notes"),
  },
  (t) => [index("clients_company_idx").on(t.companyId)],
);

export const contacts = pgTable("contacts", {
  ...base(),
  clientId: uuid("client_id").notNull().references(() => clients.id, { onDelete: "cascade" }),
  firstName: text("first_name").notNull(),
  lastName: text("last_name").notNull(),
  jobTitle: text("job_title"),
  email: text("email"),
  phone: text("phone"),
  isPrimary: boolean("is_primary").notNull().default(false),
});

export const opportunities = pgTable("opportunities", {
  ...base(),
  clientId: uuid("client_id").notNull().references(() => clients.id, { onDelete: "cascade" }),
  title: text("title").notNull(),
  stage: text("stage").$type<"lead" | "qualification" | "chiffrage" | "negociation" | "gagne" | "perdu">().notNull(),
  amount: money("amount").notNull(),
  probability: ratio("probability").notNull(),
  source: text("source"),
  expectedCloseDate: date("expected_close_date", { mode: "string" }),
  ownerId: uuid("owner_id").references(() => employees.id),
});

export const tenders = pgTable("tenders", {
  ...base(),
  clientId: uuid("client_id").references(() => clients.id),
  title: text("title").notNull(),
  reference: text("reference").notNull(),
  deadline: date("deadline", { mode: "string" }).notNull(),
  status: text("status").$type<"veille" | "en_etude" | "depose" | "gagne" | "perdu">().notNull(),
  estimatedAmount: money("estimated_amount"),
  requiredDocuments: jsonb("required_documents").$type<{ label: string; done: boolean }[]>(),
});

export const workItemsLibrary = pgTable("work_items_library", {
  ...base(),
  code: text("code").notNull(),
  label: text("label").notNull(),
  kind: text("kind").$type<"article" | "ouvrage">().notNull(),
  category: text("category").notNull(),
  unit: text("unit").notNull(),
  dryCost: money("dry_cost").notNull(),
  overheadRate: ratio("overhead_rate").notNull(),
  marginRate: ratio("margin_rate").notNull(),
  salePrice: money("sale_price").notNull(),
  laborHours: qty("labor_hours"),
  vatRate: ratio("vat_rate").notNull(),
});

export const workItemComponents = pgTable("work_item_components", {
  ...base(),
  parentId: uuid("parent_id").notNull().references(() => workItemsLibrary.id, { onDelete: "cascade" }),
  childId: uuid("child_id").references(() => workItemsLibrary.id),
  label: text("label").notNull(),
  kind: text("kind").$type<"materiau" | "main_oeuvre" | "materiel" | "sous_traitance">().notNull(),
  quantity: qty("quantity").notNull(),
  unit: text("unit").notNull(),
  unitCost: money("unit_cost").notNull(),
});

export const quotes = pgTable(
  "quotes",
  {
    ...base(),
    clientId: uuid("client_id").notNull().references(() => clients.id),
    projectId: uuid("project_id").references(() => projects.id, { onDelete: "set null" }),
    number: text("number").notNull(),
    title: text("title").notNull(),
    status: text("status").$type<QuoteStatus>().notNull(),
    currentVersion: integer("current_version").notNull().default(1),
    issueDate: date("issue_date", { mode: "string" }).notNull(),
    sentAt: date("sent_at", { mode: "string" }),
    signedAt: date("signed_at", { mode: "string" }),
    validUntil: date("valid_until", { mode: "string" }),
    totalHt: money("total_ht").notNull(),
    totalTva: money("total_tva").notNull(),
    totalTtc: money("total_ttc").notNull(),
    dryCostTotal: money("dry_cost_total").notNull(),
    depositRate: ratio("deposit_rate").notNull().default("0.3"),
    ownerId: uuid("owner_id").references(() => employees.id),
    signedByUserId: uuid("signed_by_user_id").references(() => users.id),
  },
  (t) => [index("quotes_company_idx").on(t.companyId), index("quotes_status_idx").on(t.status)],
);

export const quoteVersions = pgTable("quote_versions", {
  ...base(),
  quoteId: uuid("quote_id").notNull().references(() => quotes.id, { onDelete: "cascade" }),
  version: integer("version").notNull(),
  totalHt: money("total_ht").notNull(),
  note: text("note"),
});

export const quoteLines = pgTable(
  "quote_lines",
  {
    ...base(),
    quoteId: uuid("quote_id").notNull().references(() => quotes.id, { onDelete: "cascade" }),
    version: integer("version").notNull().default(1),
    position: integer("position").notNull(),
    section: text("section").notNull(),
    libraryItemId: uuid("library_item_id").references(() => workItemsLibrary.id),
    label: text("label").notNull(),
    unit: text("unit").notNull(),
    quantity: qty("quantity").notNull(),
    unitPrice: money("unit_price").notNull(),
    unitDryCost: money("unit_dry_cost").notNull(),
    vatRate: ratio("vat_rate").notNull(),
    isOption: boolean("is_option").notNull().default(false),
  },
  (t) => [index("quote_lines_quote_idx").on(t.quoteId)],
);
