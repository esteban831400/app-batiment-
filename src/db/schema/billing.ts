import { boolean, date, index, integer, pgTable, text, uuid } from "drizzle-orm/pg-core";
import type { InvoiceKind, InvoiceStatus, StatementStatus } from "@/lib/domain/enums";
import { money, qty, ratio } from "./_common";
import { base } from "./_helpers";
import { clients } from "./crm";
import { projects } from "./projects";

export const invoices = pgTable(
  "invoices",
  {
    ...base(),
    clientId: uuid("client_id").notNull().references(() => clients.id),
    projectId: uuid("project_id").references(() => projects.id, { onDelete: "set null" }),
    number: text("number").notNull(),
    kind: text("kind").$type<InvoiceKind>().notNull(),
    status: text("status").$type<InvoiceStatus>().notNull(),
    label: text("label").notNull(),
    issueDate: date("issue_date", { mode: "string" }).notNull(),
    dueDate: date("due_date", { mode: "string" }).notNull(),
    totalHt: money("total_ht").notNull(),
    totalTva: money("total_tva").notNull(),
    totalTtc: money("total_ttc").notNull(),
    retentionAmount: money("retention_amount").notNull().default("0"),
    depositDeduction: money("deposit_deduction").notNull().default("0"),
    amountPaid: money("amount_paid").notNull().default("0"),
    paidAt: date("paid_at", { mode: "string" }),
    reverseCharge: boolean("reverse_charge").notNull().default(false),
    reminderLevel: integer("reminder_level").notNull().default(0),
    lastReminderAt: date("last_reminder_at", { mode: "string" }),
    progressStatementId: uuid("progress_statement_id"),
  },
  (t) => [index("invoices_company_idx").on(t.companyId), index("invoices_project_idx").on(t.projectId), index("invoices_due_idx").on(t.dueDate)],
);

export const invoiceLines = pgTable("invoice_lines", {
  ...base(),
  invoiceId: uuid("invoice_id").notNull().references(() => invoices.id, { onDelete: "cascade" }),
  position: integer("position").notNull(),
  label: text("label").notNull(),
  quantity: qty("quantity").notNull(),
  unit: text("unit").notNull(),
  unitPrice: money("unit_price").notNull(),
  vatRate: ratio("vat_rate").notNull(),
  totalHt: money("total_ht").notNull(),
});

export const progressStatements = pgTable("progress_statements", {
  ...base(),
  projectId: uuid("project_id").notNull().references(() => projects.id, { onDelete: "cascade" }),
  number: integer("number").notNull(),
  periodEnd: date("period_end", { mode: "string" }).notNull(),
  cumulativeProgress: ratio("cumulative_progress").notNull(),
  cumulativeAmount: money("cumulative_amount").notNull(),
  previousAmount: money("previous_amount").notNull(),
  currentAmount: money("current_amount").notNull(),
  depositDeduction: money("deposit_deduction").notNull(),
  retentionAmount: money("retention_amount").notNull(),
  revisionAmount: money("revision_amount").notNull().default("0"),
  netAmountHt: money("net_amount_ht").notNull(),
  status: text("status").$type<StatementStatus>().notNull(),
  invoiceId: uuid("invoice_id").references(() => invoices.id, { onDelete: "set null" }),
});

export const payments = pgTable("payments", {
  ...base(),
  invoiceId: uuid("invoice_id").notNull().references(() => invoices.id, { onDelete: "cascade" }),
  amount: money("amount").notNull(),
  paidAt: date("paid_at", { mode: "string" }).notNull(),
  method: text("method").$type<"virement" | "cheque" | "lcr" | "cb">().notNull(),
  reference: text("reference"),
});

export const retentionGuarantees = pgTable("retention_guarantees", {
  ...base(),
  projectId: uuid("project_id").notNull().references(() => projects.id, { onDelete: "cascade" }),
  amount: money("amount").notNull(),
  mode: text("mode").$type<"retenue" | "caution">().notNull(),
  bankGuaranteeRef: text("bank_guarantee_ref"),
  receptionDate: date("reception_date", { mode: "string" }),
  releaseDate: date("release_date", { mode: "string" }),
  status: text("status").$type<"retenue" | "a_liberer" | "liberee">().notNull(),
});
