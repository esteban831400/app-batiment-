import { getTableColumns, getTableName, type Table } from "drizzle-orm";
import * as s from "@/db/schema";

/**
 * Registre des tables, dans l'ordre d'insertion compatible avec les clés étrangères.
 * Il sert au jeu de données de démo, à la génération du seed SQL et au chargement Supabase.
 */
export const TABLES = {
  companies: s.companies,
  users: s.users,
  roles: s.roles,
  userRoles: s.userRoles,
  employees: s.employees,
  clients: s.clients,
  contacts: s.contacts,
  subcontractors: s.subcontractors,
  subcontractorDocuments: s.subcontractorDocuments,
  suppliers: s.suppliers,
  workItemsLibrary: s.workItemsLibrary,
  workItemComponents: s.workItemComponents,
  projects: s.projects,
  projectMembers: s.projectMembers,
  projectLots: s.projectLots,
  projectTasks: s.projectTasks,
  projectBudgetLines: s.projectBudgetLines,
  projectCosts: s.projectCosts,
  projectAmendments: s.projectAmendments,
  opportunities: s.opportunities,
  tenders: s.tenders,
  quotes: s.quotes,
  quoteVersions: s.quoteVersions,
  quoteLines: s.quoteLines,
  dailyReports: s.dailyReports,
  photos: s.photos,
  dailyReportPhotos: s.dailyReportPhotos,
  reservationsPunchlist: s.reservationsPunchlist,
  invoices: s.invoices,
  invoiceLines: s.invoiceLines,
  progressStatements: s.progressStatements,
  payments: s.payments,
  retentionGuarantees: s.retentionGuarantees,
  purchaseOrders: s.purchaseOrders,
  purchaseOrderLines: s.purchaseOrderLines,
  purchaseRequests: s.purchaseRequests,
  deliveries: s.deliveries,
  supplierInvoices: s.supplierInvoices,
  stockItems: s.stockItems,
  stockMovements: s.stockMovements,
  certifications: s.certifications,
  timeEntries: s.timeEntries,
  absences: s.absences,
  expenseReports: s.expenseReports,
  equipment: s.equipment,
  equipmentMaintenance: s.equipmentMaintenance,
  equipmentBookings: s.equipmentBookings,
  rentals: s.rentals,
  subcontractContracts: s.subcontractContracts,
  safetyDocuments: s.safetyDocuments,
  dictRequests: s.dictRequests,
  incidents: s.incidents,
  safetyTalks: s.safetyTalks,
  documents: s.documents,
  documentVersions: s.documentVersions,
  automations: s.automations,
  automationRuns: s.automationRuns,
  webhooks: s.webhooks,
  notifications: s.notifications,
  aiConversations: s.aiConversations,
  settings: s.settings,
  activityLog: s.activityLog,
} as const;

export type TableKey = keyof typeof TABLES;

type Cols<T extends Table> = T["_"]["columns"];
type NumericIfNumeric<C> = C extends { _: { columnType: "PgNumeric"; notNull: infer N } }
  ? N extends true
    ? number
    : number | null
  : never;

/** Ligne d'une table avec les colonnes `numeric` exposées en `number` (au lieu de string). */
export type Row<T extends Table> = {
  [K in keyof T["$inferSelect"]]: K extends keyof Cols<T>
    ? Cols<T>[K] extends { _: { columnType: "PgNumeric" } }
      ? NumericIfNumeric<Cols<T>[K]>
      : T["$inferSelect"][K]
    : T["$inferSelect"][K];
};

export type Dataset = { [K in TableKey]: Row<(typeof TABLES)[K]>[] };

export type RowOf<K extends TableKey> = Row<(typeof TABLES)[K]>;

/** Métadonnées colonnes : clé TS → nom SQL + nature (numeric, json, array). */
export function columnMeta(key: TableKey) {
  const table = TABLES[key] as Table;
  return {
    sqlName: getTableName(table),
    columns: Object.entries(getTableColumns(table)).map(([prop, col]) => ({
      prop,
      name: col.name,
      numeric: col.columnType === "PgNumeric",
      json: col.columnType === "PgJsonb",
      array: col.columnType === "PgArray",
      enumLike: col.columnType === "PgEnumColumn",
    })),
  };
}
