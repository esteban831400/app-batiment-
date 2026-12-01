import { z } from "zod";
import { TOWNS } from "@/lib/demo/seed/refs";
import { ACTIVITY } from "./enums";

export const createProjectSchema = z
  .object({
    name: z.string().trim().min(3, "Nom trop court").max(120),
    clientId: z.string().uuid("Choisissez un client"),
    activity: z.enum(ACTIVITY.values as [string, ...string[]]),
    managerId: z.string().uuid("Choisissez un conducteur"),
    address: z.string().trim().min(3, "Adresse requise"),
    city: z.string().refine((c) => TOWNS.some((t) => t.name === c), "Ville inconnue"),
    startDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Date invalide"),
    plannedEndDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Date invalide"),
    contractAmount: z.coerce.number().positive("Montant > 0").max(50_000_000),
  })
  .refine((v) => v.plannedEndDate > v.startDate, { path: ["plannedEndDate"], message: "La fin doit suivre le début" });

export type CreateProjectInput = z.input<typeof createProjectSchema>;
