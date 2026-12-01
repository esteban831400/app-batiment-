"use server";

import { getExecutiveOverview } from "@/lib/data/dashboard";
import { listProjects } from "@/lib/data/projects";
import { getData } from "@/lib/data/store";

export interface NotificationItem {
  id: string;
  title: string;
  body: string;
  tone: "danger" | "warning" | "primary" | "success";
  href: string;
}

/** Notifications de la cloche — dérivées des alertes métier visibles par l'utilisateur. */
export async function getNotifications(): Promise<NotificationItem[]> {
  const db = await getData();
  const role = db.user.role;
  if (role === "dirigeant" || role === "conducteur" || role === "admin_compta") {
    const { alerts } = await getExecutiveOverview();
    return alerts.slice(0, 8).map((a) => ({ id: a.id, title: a.title, body: a.detail, tone: a.tone, href: a.href }));
  }
  if (role === "chef_chantier" || role === "ouvrier" || role === "client") {
    const today = new Date().toISOString().slice(0, 10);
    const [projects, reports, reservations] = await Promise.all([listProjects(), db.get("dailyReports"), db.get("reservationsPunchlist")]);
    const out: NotificationItem[] = [];
    for (const p of projects.filter((x) => x.status === "en_cours")) {
      if (role === "chef_chantier" && !reports.some((r) => r.projectId === p.id && r.date === today)) {
        out.push({ id: `rep-${p.id}`, title: "Rapport du jour à saisir", body: p.name, tone: "warning", href: `/chantiers/${p.id}?tab=journal` });
      }
    }
    const overdue = reservations.filter((r) => r.status !== "levee" && r.dueDate < today);
    for (const r of overdue.slice(0, 5)) {
      const p = projects.find((x) => x.id === r.projectId);
      out.push({ id: `res-${r.id}`, title: `Réserve n°${r.number} en retard`, body: `${r.title} — ${p?.name ?? ""}`, tone: "danger", href: `/chantiers/${r.projectId}?tab=reserves` });
    }
    return out;
  }
  return [];
}
