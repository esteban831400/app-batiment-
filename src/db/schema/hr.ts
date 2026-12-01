import { boolean, date, index, pgTable, text, uuid } from "drizzle-orm/pg-core";
import type { Qualification } from "@/lib/domain/enums";
import { money, qty } from "./_common";
import { base } from "./_helpers";
import { users } from "./core";
import { projects } from "./projects";

export const employees = pgTable(
  "employees",
  {
    ...base(),
    userId: uuid("user_id").references(() => users.id, { onDelete: "set null" }),
    firstName: text("first_name").notNull(),
    lastName: text("last_name").notNull(),
    position: text("position").notNull(),
    trade: text("trade").$type<"direction" | "encadrement" | "administratif" | "production">().notNull(),
    qualification: text("qualification").$type<Qualification>().notNull(),
    hourlyCost: money("hourly_cost").notNull(),
    hireDate: date("hire_date", { mode: "string" }).notNull(),
    phone: text("phone"),
    email: text("email"),
    status: text("status").$type<"actif" | "conge" | "arret">().notNull().default("actif"),
    medicalVisitDue: date("medical_visit_due", { mode: "string" }),
    ppeIssued: boolean("ppe_issued").notNull().default(true),
  },
  (t) => [index("employees_company_idx").on(t.companyId)],
);

export const certifications = pgTable("certifications", {
  ...base(),
  employeeId: uuid("employee_id").notNull().references(() => employees.id, { onDelete: "cascade" }),
  kind: text("kind").notNull(),
  label: text("label").notNull(),
  issuedAt: date("issued_at", { mode: "string" }).notNull(),
  expiresAt: date("expires_at", { mode: "string" }),
});

export const timeEntries = pgTable(
  "time_entries",
  {
    ...base(),
    employeeId: uuid("employee_id").notNull().references(() => employees.id, { onDelete: "cascade" }),
    projectId: uuid("project_id").references(() => projects.id, { onDelete: "set null" }),
    date: date("date", { mode: "string" }).notNull(),
    hours: qty("hours").notNull(),
    overtimeHours: qty("overtime_hours").notNull().default("0"),
    mealAllowance: boolean("meal_allowance").notNull().default(true),
    travelZone: text("travel_zone"),
    weatherStop: boolean("weather_stop").notNull().default(false),
    status: text("status").$type<"saisi" | "valide">().notNull(),
  },
  (t) => [index("time_project_date_idx").on(t.projectId, t.date)],
);

export const absences = pgTable("absences", {
  ...base(),
  employeeId: uuid("employee_id").notNull().references(() => employees.id, { onDelete: "cascade" }),
  kind: text("kind").$type<"conges" | "maladie" | "formation" | "intemperies" | "accident_travail">().notNull(),
  startDate: date("start_date", { mode: "string" }).notNull(),
  endDate: date("end_date", { mode: "string" }).notNull(),
  status: text("status").$type<"demandee" | "validee" | "refusee">().notNull(),
});

export const expenseReports = pgTable("expense_reports", {
  ...base(),
  employeeId: uuid("employee_id").notNull().references(() => employees.id, { onDelete: "cascade" }),
  projectId: uuid("project_id").references(() => projects.id, { onDelete: "set null" }),
  date: date("date", { mode: "string" }).notNull(),
  label: text("label").notNull(),
  category: text("category").notNull(),
  amount: money("amount").notNull(),
  vatAmount: money("vat_amount").notNull().default("0"),
  status: text("status").$type<"soumise" | "validee" | "remboursee" | "refusee">().notNull(),
});
