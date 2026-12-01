"use server";

import { randomUUID } from "node:crypto";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { can } from "@/lib/auth/permissions";
import { getData } from "@/lib/data/store";
import { ACTIVITY, PROJECT_STATUS } from "@/lib/domain/enums";
import { createProjectSchema, type CreateProjectInput } from "@/lib/domain/project-schema";
import { TOWNS } from "@/lib/demo/seed/refs";
import { COMPANY_ID } from "@/lib/demo/seed/generate";

export interface ActionResult {
  ok: boolean;
  error?: string;
  id?: string;
}

const statusSchema = z.object({ id: z.string().uuid(), status: z.enum(PROJECT_STATUS.values as [string, ...string[]]) });

export async function updateProjectStatus(input: { id: string; status: string }): Promise<ActionResult> {
  const db = await getData();
  if (!can(db.user.role, "project.edit")) return { ok: false, error: "Votre rôle ne permet pas de modifier le statut d'un chantier." };
  const parsed = statusSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: "Statut invalide" };
  const project = (await db.get("projects")).find((p) => p.id === parsed.data.id);
  if (!project) return { ok: false, error: "Chantier introuvable" };
  const status = parsed.data.status as (typeof PROJECT_STATUS.values)[number];
  const today = new Date().toISOString().slice(0, 10);
  await db.update("projects", project.id, {
    status,
    ...(status === "en_cours" && !project.startDate ? { startDate: today } : {}),
    ...(status === "reception" && !project.receptionDate ? { receptionDate: today, physicalProgress: 1 } : {}),
  });
  await db.insert("activityLog", {
    id: randomUUID(), companyId: project.companyId, actorId: db.user.id, entityTable: "projects", entityId: project.id, projectId: project.id,
    action: "update", diff: { actor: db.user.fullName }, summary: `a passé le chantier en « ${PROJECT_STATUS.label[status]} ».`, createdAt: new Date().toISOString(),
  });
  revalidatePath("/chantiers");
  revalidatePath(`/chantiers/${project.id}`);
  return { ok: true };
}


export async function createProject(input: CreateProjectInput): Promise<ActionResult> {
  const db = await getData();
  if (!can(db.user.role, "project.create")) return { ok: false, error: "Votre rôle ne permet pas de créer un chantier." };
  const parsed = createProjectSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0]?.message ?? "Formulaire invalide" };
  const v = parsed.data;
  const town = TOWNS.find((t) => t.name === v.city)!;
  const projects = await db.get("projects");
  const year = v.startDate.slice(0, 4);
  const seq = projects.filter((p) => p.code.startsWith(`CH-${year}`)).length + 1;
  const now = new Date().toISOString();
  const companyId = projects[0]?.companyId ?? COMPANY_ID;
  const id = randomUUID();
  await db.insert("projects", {
    id, companyId, createdAt: now, updatedAt: now, createdBy: db.user.id,
    code: `CH-${year}-${String(seq + 100).padStart(3, "0")}`, name: v.name, clientId: v.clientId, quoteId: null, managerId: v.managerId, siteManagerId: null,
    activity: v.activity as (typeof ACTIVITY.values)[number], status: "preparation", description: null, address: v.address, city: town.name, postalCode: town.cp,
    lat: town.lat + (Math.random() - 0.5) * 0.01, lng: town.lng + (Math.random() - 0.5) * 0.01, startDate: v.startDate, plannedEndDate: v.plannedEndDate,
    forecastEndDate: v.plannedEndDate, receptionDate: null, contractAmount: v.contractAmount, physicalProgress: 0, retentionRate: 0.05, retentionMode: "retenue",
    planImageSeed: Math.floor(Math.random() * 9999),
  });
  await db.insert("activityLog", {
    id: randomUUID(), companyId, actorId: db.user.id, entityTable: "projects", entityId: id, projectId: id, action: "insert",
    diff: { actor: db.user.fullName }, summary: "a créé le chantier.", createdAt: now,
  });
  revalidatePath("/chantiers");
  return { ok: true, id };
}
