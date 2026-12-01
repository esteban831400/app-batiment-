import { boolean, date, doublePrecision, index, integer, jsonb, pgTable, text, timestamp, uuid } from "drizzle-orm/pg-core";
import type { Activity, BudgetCategory, PhotoTag, ProjectStatus, ReservationStatus, WeatherKind } from "@/lib/domain/enums";
import { money, qty, ratio } from "./_common";
import { base } from "./_helpers";
import { clients } from "./crm";
import { employees } from "./hr";
import { subcontractors } from "./subcontractors";

export const projects = pgTable(
  "projects",
  {
    ...base(),
    code: text("code").notNull(),
    name: text("name").notNull(),
    clientId: uuid("client_id").notNull().references(() => clients.id),
    quoteId: uuid("quote_id"),
    managerId: uuid("manager_id").references(() => employees.id),
    siteManagerId: uuid("site_manager_id").references(() => employees.id),
    activity: text("activity").$type<Activity>().notNull(),
    status: text("status").$type<ProjectStatus>().notNull(),
    description: text("description"),
    address: text("address").notNull(),
    city: text("city").notNull(),
    postalCode: text("postal_code").notNull(),
    /** Coordonnées WGS84 (double precision : pas des montants). */
    lat: doublePrecision("lat").notNull(),
    lng: doublePrecision("lng").notNull(),
    startDate: date("start_date", { mode: "string" }),
    plannedEndDate: date("planned_end_date", { mode: "string" }),
    forecastEndDate: date("forecast_end_date", { mode: "string" }),
    receptionDate: date("reception_date", { mode: "string" }),
    contractAmount: money("contract_amount").notNull(),
    physicalProgress: ratio("physical_progress").notNull().default("0"),
    retentionRate: ratio("retention_rate").notNull().default("0.05"),
    retentionMode: text("retention_mode").$type<"retenue" | "caution">().notNull().default("retenue"),
    planImageSeed: integer("plan_image_seed"),
  },
  (t) => [index("projects_company_idx").on(t.companyId), index("projects_status_idx").on(t.status)],
);

export const projectMembers = pgTable("project_members", {
  ...base(),
  projectId: uuid("project_id").notNull().references(() => projects.id, { onDelete: "cascade" }),
  employeeId: uuid("employee_id").notNull().references(() => employees.id, { onDelete: "cascade" }),
  role: text("role").notNull(),
});

export const projectLots = pgTable("project_lots", {
  ...base(),
  projectId: uuid("project_id").notNull().references(() => projects.id, { onDelete: "cascade" }),
  code: text("code").notNull(),
  name: text("name").notNull(),
  position: integer("position").notNull(),
  amount: money("amount").notNull(),
});

export const projectTasks = pgTable(
  "project_tasks",
  {
    ...base(),
    projectId: uuid("project_id").notNull().references(() => projects.id, { onDelete: "cascade" }),
    lotId: uuid("lot_id").notNull().references(() => projectLots.id, { onDelete: "cascade" }),
    /** null = ouvrage ; sinon tâche rattachée à l'ouvrage parent. */
    parentId: uuid("parent_id"),
    kind: text("kind").$type<"ouvrage" | "tache" | "jalon">().notNull(),
    name: text("name").notNull(),
    position: integer("position").notNull(),
    startDate: date("start_date", { mode: "string" }).notNull(),
    endDate: date("end_date", { mode: "string" }).notNull(),
    progress: ratio("progress").notNull().default("0"),
    plannedHours: qty("planned_hours"),
    actualHours: qty("actual_hours"),
    quantity: qty("quantity"),
    unit: text("unit"),
    amount: money("amount"),
    subcontractorId: uuid("subcontractor_id").references(() => subcontractors.id),
  },
  (t) => [index("tasks_project_idx").on(t.projectId)],
);

export const projectBudgetLines = pgTable("project_budget_lines", {
  ...base(),
  projectId: uuid("project_id").notNull().references(() => projects.id, { onDelete: "cascade" }),
  category: text("category").$type<BudgetCategory>().notNull(),
  label: text("label").notNull(),
  plannedAmount: money("planned_amount").notNull(),
  committedAmount: money("committed_amount").notNull().default("0"),
});

/** Grand livre des coûts réels imputés au chantier (MO pointée, factures fournisseurs, location…). */
export const projectCosts = pgTable(
  "project_costs",
  {
    ...base(),
    projectId: uuid("project_id").notNull().references(() => projects.id, { onDelete: "cascade" }),
    category: text("category").$type<BudgetCategory>().notNull(),
    date: date("date", { mode: "string" }).notNull(),
    amount: money("amount").notNull(),
    label: text("label").notNull(),
    source: text("source").$type<"pointage" | "facture_fournisseur" | "location" | "sous_traitance" | "note_frais" | "autre">().notNull(),
  },
  (t) => [index("costs_project_date_idx").on(t.projectId, t.date)],
);

export const projectAmendments = pgTable("project_amendments", {
  ...base(),
  projectId: uuid("project_id").notNull().references(() => projects.id, { onDelete: "cascade" }),
  number: integer("number").notNull(),
  title: text("title").notNull(),
  amount: money("amount").notNull(),
  status: text("status").$type<"brouillon" | "envoye" | "signe" | "refuse">().notNull(),
  signedAt: date("signed_at", { mode: "string" }),
});

export const dailyReports = pgTable(
  "daily_reports",
  {
    ...base(),
    projectId: uuid("project_id").notNull().references(() => projects.id, { onDelete: "cascade" }),
    date: date("date", { mode: "string" }).notNull(),
    authorId: uuid("author_id").references(() => employees.id),
    weather: text("weather").$type<WeatherKind>().notNull(),
    temperature: integer("temperature"),
    headcount: integer("headcount").notNull(),
    hoursTotal: qty("hours_total").notNull(),
    workDone: text("work_done").notNull(),
    issues: text("issues"),
    isWeatherStop: boolean("is_weather_stop").notNull().default(false),
    deliveries: text("deliveries"),
  },
  (t) => [index("reports_project_date_idx").on(t.projectId, t.date)],
);

export const photos = pgTable(
  "photos",
  {
    ...base(),
    projectId: uuid("project_id").notNull().references(() => projects.id, { onDelete: "cascade" }),
    lotId: uuid("lot_id").references(() => projectLots.id, { onDelete: "set null" }),
    authorId: uuid("author_id").references(() => employees.id),
    takenAt: timestamp("taken_at", { withTimezone: true, mode: "string" }).notNull(),
    caption: text("caption").notNull(),
    tag: text("tag").$type<PhotoTag>().notNull(),
    lat: doublePrecision("lat"),
    lng: doublePrecision("lng"),
    /** Placeholder visuel : graine de dégradé + icône (pas d'image externe en démo). */
    seed: integer("seed").notNull(),
    storagePath: text("storage_path"),
    sharedWithClient: boolean("shared_with_client").notNull().default(false),
    annotations: jsonb("annotations").$type<{ x: number; y: number; text: string }[]>(),
    pairId: uuid("pair_id"),
  },
  (t) => [index("photos_project_idx").on(t.projectId)],
);

export const dailyReportPhotos = pgTable("daily_report_photos", {
  ...base(),
  reportId: uuid("report_id").notNull().references(() => dailyReports.id, { onDelete: "cascade" }),
  photoId: uuid("photo_id").notNull().references(() => photos.id, { onDelete: "cascade" }),
});

export const reservationsPunchlist = pgTable("reservations_punchlist", {
  ...base(),
  projectId: uuid("project_id").notNull().references(() => projects.id, { onDelete: "cascade" }),
  lotId: uuid("lot_id").references(() => projectLots.id, { onDelete: "set null" }),
  number: integer("number").notNull(),
  title: text("title").notNull(),
  description: text("description"),
  location: text("location").notNull(),
  planX: ratio("plan_x"),
  planY: ratio("plan_y"),
  responsibleType: text("responsible_type").$type<"interne" | "sous_traitant">().notNull(),
  responsibleName: text("responsible_name").notNull(),
  subcontractorId: uuid("subcontractor_id").references(() => subcontractors.id),
  dueDate: date("due_date", { mode: "string" }).notNull(),
  status: text("status").$type<ReservationStatus>().notNull(),
  photoId: uuid("photo_id").references(() => photos.id, { onDelete: "set null" }),
  liftedAt: date("lifted_at", { mode: "string" }),
});

