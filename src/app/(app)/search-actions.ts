"use server";

import { getData } from "@/lib/data/store";
import { canAccess } from "@/lib/auth/permissions";
import { CLIENT_KIND, INVOICE_STATUS, PROJECT_STATUS } from "@/lib/domain/enums";
import type { SearchEntry } from "@/lib/search/types";
import { formatEUR } from "@/lib/utils";

/** Index de la recherche globale ⌘K, construit depuis les données visibles par l'utilisateur. */
export async function getSearchIndex(): Promise<SearchEntry[]> {
  const db = await getData();
  const role = db.user.role;
  const out: SearchEntry[] = [];
  if (canAccess(role, "chantiers")) {
    for (const p of await db.get("projects")) {
      out.push({ id: p.id, kind: "chantier", title: p.name, subtitle: `${p.code} · ${p.city} · ${PROJECT_STATUS.label[p.status]}`, href: `/chantiers/${p.id}` });
    }
  }
  if (canAccess(role, "commercial")) {
    const projects = await db.get("projects");
    for (const c of await db.get("clients")) {
      const n = projects.filter((p) => p.clientId === c.id).length;
      out.push({ id: c.id, kind: "client", title: c.name, subtitle: `${CLIENT_KIND.label[c.kind]} · ${c.city}${n ? ` · ${n} chantier(s)` : ""}`, href: `/commercial?q=${encodeURIComponent(c.name)}` });
    }
  }
  if (canAccess(role, "facturation") && role !== "client") {
    const clients = new Map((await db.get("clients")).map((c) => [c.id, c.name]));
    const invoices = (await db.get("invoices")).sort((a, b) => b.issueDate.localeCompare(a.issueDate)).slice(0, 400);
    for (const i of invoices) {
      out.push({ id: i.id, kind: "facture", title: i.number, subtitle: `${clients.get(i.clientId) ?? ""} · ${formatEUR(i.totalTtc)} TTC · ${INVOICE_STATUS.label[i.status]}`, href: `/facturation?q=${i.number}` });
    }
  }
  if (canAccess(role, "equipes") && role !== "ouvrier") {
    for (const e of await db.get("employees")) {
      out.push({ id: e.id, kind: "salarie", title: `${e.firstName} ${e.lastName}`, subtitle: `${e.position} · ${e.qualification}`, href: `/equipes?q=${encodeURIComponent(e.lastName)}` });
    }
  }
  return out;
}
