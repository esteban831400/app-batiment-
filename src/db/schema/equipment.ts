import { date, integer, pgTable, text, uuid } from "drizzle-orm/pg-core";
import type { EquipmentStatus, MaintenanceKind } from "@/lib/domain/enums";
import { money } from "./_common";
import { base } from "./_helpers";
import { projects } from "./projects";
import { suppliers } from "./purchasing";

export const equipment = pgTable("equipment", {
  ...base(),
  code: text("code").notNull(),
  name: text("name").notNull(),
  category: text("category").$type<"engin" | "vehicule" | "levage" | "outillage">().notNull(),
  brand: text("brand"),
  model: text("model"),
  serialNumber: text("serial_number"),
  status: text("status").$type<EquipmentStatus>().notNull(),
  currentProjectId: uuid("current_project_id").references(() => projects.id, { onDelete: "set null" }),
  hourMeter: integer("hour_meter"),
  mileage: integer("mileage"),
  dailyCost: money("daily_cost").notNull(),
  purchaseDate: date("purchase_date", { mode: "string" }),
});

export const equipmentMaintenance = pgTable("equipment_maintenance", {
  ...base(),
  equipmentId: uuid("equipment_id").notNull().references(() => equipment.id, { onDelete: "cascade" }),
  kind: text("kind").$type<MaintenanceKind>().notNull(),
  dueDate: date("due_date", { mode: "string" }).notNull(),
  doneDate: date("done_date", { mode: "string" }),
  cost: money("cost"),
  provider: text("provider"),
  notes: text("notes"),
});

export const equipmentBookings = pgTable("equipment_bookings", {
  ...base(),
  equipmentId: uuid("equipment_id").notNull().references(() => equipment.id, { onDelete: "cascade" }),
  projectId: uuid("project_id").notNull().references(() => projects.id, { onDelete: "cascade" }),
  startDate: date("start_date", { mode: "string" }).notNull(),
  endDate: date("end_date", { mode: "string" }).notNull(),
});

export const rentals = pgTable("rentals", {
  ...base(),
  label: text("label").notNull(),
  supplierId: uuid("supplier_id").notNull().references(() => suppliers.id),
  projectId: uuid("project_id").references(() => projects.id, { onDelete: "set null" }),
  startDate: date("start_date", { mode: "string" }).notNull(),
  endDate: date("end_date", { mode: "string" }).notNull(),
  dailyRate: money("daily_rate").notNull(),
  status: text("status").$type<"en_cours" | "rendue" | "prolongee">().notNull(),
});
