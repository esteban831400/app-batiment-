import { date, integer, jsonb, pgTable, text, timestamp, uuid } from "drizzle-orm/pg-core";
import type { DictStatus, IncidentKind, SafetyDocKind } from "@/lib/domain/enums";
import { base } from "./_helpers";
import { employees } from "./hr";
import { projects } from "./projects";

export const safetyDocuments = pgTable("safety_documents", {
  ...base(),
  projectId: uuid("project_id").references(() => projects.id, { onDelete: "cascade" }),
  kind: text("kind").$type<SafetyDocKind>().notNull(),
  title: text("title").notNull(),
  version: integer("version").notNull().default(1),
  issuedAt: date("issued_at", { mode: "string" }).notNull(),
  status: text("status").$type<"brouillon" | "diffuse" | "a_mettre_a_jour">().notNull(),
});

export const dictRequests = pgTable("dict_requests", {
  ...base(),
  projectId: uuid("project_id").notNull().references(() => projects.id, { onDelete: "cascade" }),
  reference: text("reference").notNull(),
  operator: text("operator").notNull(),
  network: text("network").notNull(),
  sentAt: date("sent_at", { mode: "string" }).notNull(),
  status: text("status").$type<DictStatus>().notNull(),
  validUntil: date("valid_until", { mode: "string" }),
  notes: text("notes"),
});

export const incidents = pgTable("incidents", {
  ...base(),
  projectId: uuid("project_id").references(() => projects.id, { onDelete: "set null" }),
  kind: text("kind").$type<IncidentKind>().notNull(),
  severity: text("severity").$type<"leger" | "moyen" | "grave">().notNull(),
  occurredAt: timestamp("occurred_at", { withTimezone: true, mode: "string" }).notNull(),
  description: text("description").notNull(),
  victimEmployeeId: uuid("victim_employee_id").references(() => employees.id),
  lostDays: integer("lost_days").notNull().default(0),
  witnesses: jsonb("witnesses").$type<string[]>(),
  status: text("status").$type<"declare" | "en_analyse" | "clos">().notNull(),
  declaredToCpamAt: date("declared_to_cpam_at", { mode: "string" }),
});

export const safetyTalks = pgTable("safety_talks", {
  ...base(),
  projectId: uuid("project_id").references(() => projects.id, { onDelete: "cascade" }),
  date: date("date", { mode: "string" }).notNull(),
  topic: text("topic").notNull(),
  animatorId: uuid("animator_id").references(() => employees.id),
  attendees: jsonb("attendees").$type<{ employeeId: string; signedAt: string }[]>().notNull(),
});
