import { date, index, integer, pgTable, text, uuid } from "drizzle-orm/pg-core";
import type { PurchaseOrderStatus, SupplierInvoiceStatus } from "@/lib/domain/enums";
import { money, qty, ratio } from "./_common";
import { base } from "./_helpers";
import { employees } from "./hr";
import { projects } from "./projects";

export const suppliers = pgTable("suppliers", {
  ...base(),
  name: text("name").notNull(),
  category: text("category").$type<"negoce" | "beton" | "location" | "acier" | "outillage" | "carburant" | "isolation">().notNull(),
  email: text("email"),
  phone: text("phone"),
  city: text("city"),
  paymentTermsDays: integer("payment_terms_days").notNull().default(45),
  discountRate: ratio("discount_rate").notNull().default("0"),
});

export const purchaseRequests = pgTable("purchase_requests", {
  ...base(),
  projectId: uuid("project_id").notNull().references(() => projects.id, { onDelete: "cascade" }),
  requestedById: uuid("requested_by_id").references(() => employees.id),
  label: text("label").notNull(),
  quantity: qty("quantity"),
  unit: text("unit"),
  neededBy: date("needed_by", { mode: "string" }),
  estimatedAmount: money("estimated_amount"),
  status: text("status").$type<"soumise" | "validee" | "refusee" | "commandee">().notNull(),
  purchaseOrderId: uuid("purchase_order_id"),
});

export const purchaseOrders = pgTable(
  "purchase_orders",
  {
    ...base(),
    projectId: uuid("project_id").references(() => projects.id, { onDelete: "set null" }),
    supplierId: uuid("supplier_id").notNull().references(() => suppliers.id),
    number: text("number").notNull(),
    status: text("status").$type<PurchaseOrderStatus>().notNull(),
    orderDate: date("order_date", { mode: "string" }).notNull(),
    expectedDate: date("expected_date", { mode: "string" }),
    totalHt: money("total_ht").notNull(),
  },
  (t) => [index("po_project_idx").on(t.projectId)],
);

export const purchaseOrderLines = pgTable("purchase_order_lines", {
  ...base(),
  purchaseOrderId: uuid("purchase_order_id").notNull().references(() => purchaseOrders.id, { onDelete: "cascade" }),
  label: text("label").notNull(),
  quantity: qty("quantity").notNull(),
  unit: text("unit").notNull(),
  unitPrice: money("unit_price").notNull(),
});

export const deliveries = pgTable("deliveries", {
  ...base(),
  purchaseOrderId: uuid("purchase_order_id").notNull().references(() => purchaseOrders.id, { onDelete: "cascade" }),
  projectId: uuid("project_id").references(() => projects.id, { onDelete: "set null" }),
  deliveredAt: date("delivered_at", { mode: "string" }).notNull(),
  status: text("status").$type<"conforme" | "ecart">().notNull(),
  notes: text("notes"),
  photoSeed: integer("photo_seed"),
});

export const supplierInvoices = pgTable("supplier_invoices", {
  ...base(),
  supplierId: uuid("supplier_id").notNull().references(() => suppliers.id),
  projectId: uuid("project_id").references(() => projects.id, { onDelete: "set null" }),
  purchaseOrderId: uuid("purchase_order_id").references(() => purchaseOrders.id, { onDelete: "set null" }),
  number: text("number").notNull(),
  invoiceDate: date("invoice_date", { mode: "string" }).notNull(),
  dueDate: date("due_date", { mode: "string" }).notNull(),
  totalHt: money("total_ht").notNull(),
  totalTva: money("total_tva").notNull(),
  totalTtc: money("total_ttc").notNull(),
  status: text("status").$type<SupplierInvoiceStatus>().notNull(),
  matchDelta: ratio("match_delta"),
  ocrConfidence: ratio("ocr_confidence"),
});

export const stockItems = pgTable("stock_items", {
  ...base(),
  reference: text("reference").notNull(),
  label: text("label").notNull(),
  unit: text("unit").notNull(),
  quantity: qty("quantity").notNull(),
  minQuantity: qty("min_quantity").notNull(),
  unitCost: money("unit_cost").notNull(),
  location: text("location").notNull(),
  preferredSupplierId: uuid("preferred_supplier_id").references(() => suppliers.id),
});

export const stockMovements = pgTable("stock_movements", {
  ...base(),
  stockItemId: uuid("stock_item_id").notNull().references(() => stockItems.id, { onDelete: "cascade" }),
  projectId: uuid("project_id").references(() => projects.id, { onDelete: "set null" }),
  kind: text("kind").$type<"entree" | "sortie" | "retour">().notNull(),
  quantity: qty("quantity").notNull(),
  date: date("date", { mode: "string" }).notNull(),
});
