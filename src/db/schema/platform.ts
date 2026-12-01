import { boolean, index, integer, jsonb, pgTable, text, timestamp, uuid } from "drizzle-orm/pg-core";
import { base } from "./_helpers";
import { users } from "./core";

export const automations = pgTable("automations", {
  ...base(),
  key: text("key").notNull(),
  name: text("name").notNull(),
  category: text("category").notNull(),
  trigger: jsonb("trigger").$type<Record<string, unknown>>().notNull(),
  conditions: jsonb("conditions").$type<Record<string, unknown>[]>().notNull(),
  actions: jsonb("actions").$type<Record<string, unknown>[]>().notNull(),
  isActive: boolean("is_active").notNull().default(true),
  lastRunAt: timestamp("last_run_at", { withTimezone: true, mode: "string" }),
  runCount: integer("run_count").notNull().default(0),
  errorCount: integer("error_count").notNull().default(0),
});

export const automationRuns = pgTable(
  "automation_runs",
  {
    ...base(),
    automationId: uuid("automation_id").notNull().references(() => automations.id, { onDelete: "cascade" }),
    status: text("status").$type<"succes" | "erreur" | "ignore">().notNull(),
    startedAt: timestamp("started_at", { withTimezone: true, mode: "string" }).notNull(),
    durationMs: integer("duration_ms").notNull(),
    entityTable: text("entity_table"),
    entityId: uuid("entity_id"),
    log: jsonb("log").$type<{ step: string; ok: boolean; detail?: string }[]>().notNull(),
  },
  (t) => [index("runs_automation_idx").on(t.automationId, t.startedAt)],
);

export const webhooks = pgTable("webhooks", {
  ...base(),
  event: text("event").notNull(),
  url: text("url").notNull(),
  secret: text("secret").notNull(),
  isActive: boolean("is_active").notNull().default(true),
  lastStatus: integer("last_status"),
  lastDeliveredAt: timestamp("last_delivered_at", { withTimezone: true, mode: "string" }),
});

export const notifications = pgTable(
  "notifications",
  {
    ...base(),
    userId: uuid("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
    title: text("title").notNull(),
    body: text("body").notNull(),
    tone: text("tone").$type<"primary" | "success" | "warning" | "danger">().notNull(),
    href: text("href"),
    readAt: timestamp("read_at", { withTimezone: true, mode: "string" }),
  },
  (t) => [index("notifications_user_idx").on(t.userId, t.createdAt)],
);

export const aiConversations = pgTable("ai_conversations", {
  ...base(),
  userId: uuid("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  title: text("title").notNull(),
  context: jsonb("context").$type<Record<string, unknown>>(),
  messages: jsonb("messages").$type<{ role: "user" | "assistant"; content: string; at: string }[]>().notNull(),
});
