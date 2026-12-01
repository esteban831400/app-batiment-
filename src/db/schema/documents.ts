import { boolean, integer, pgTable, text, uuid } from "drizzle-orm/pg-core";
import type { DocFolder } from "@/lib/domain/enums";
import { base } from "./_helpers";
import { users } from "./core";
import { projects } from "./projects";

export const documents = pgTable("documents", {
  ...base(),
  projectId: uuid("project_id").references(() => projects.id, { onDelete: "cascade" }),
  folder: text("folder").$type<DocFolder>().notNull(),
  name: text("name").notNull(),
  mimeType: text("mime_type").notNull(),
  sizeKb: integer("size_kb").notNull(),
  tags: text("tags").array().notNull().default([]),
  currentVersion: integer("current_version").notNull().default(1),
  uploadedById: uuid("uploaded_by_id").references(() => users.id),
  sharedWithClient: boolean("shared_with_client").notNull().default(false),
  ocrText: text("ocr_text"),
});

export const documentVersions = pgTable("document_versions", {
  ...base(),
  documentId: uuid("document_id").notNull().references(() => documents.id, { onDelete: "cascade" }),
  version: integer("version").notNull(),
  storagePath: text("storage_path").notNull(),
  note: text("note"),
});
