import type { Metadata } from "next";
import { Building2, HardHat, TriangleAlert, Wallet } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { KpiCard } from "@/components/kpi/kpi-card";
import { ProjectsExplorer, type ViewMode } from "@/components/projects/projects-explorer";
import { NewProjectDialog } from "@/components/projects/new-project-dialog";
import { can } from "@/lib/auth/permissions";
import { requireUser } from "@/lib/auth/session";
import { getData } from "@/lib/data/store";
import { filterOptions, listProjects } from "@/lib/data/projects";
import { ACTIVE_PROJECT_STATUSES } from "@/lib/domain/enums";
import { TOWNS } from "@/lib/demo/seed/refs";

export const metadata: Metadata = { title: "Chantiers" };

const VIEWS: ViewMode[] = ["table", "cards", "map", "kanban"];

export default async function ChantiersPage({ searchParams }: { searchParams: Promise<{ view?: string; q?: string; new?: string }> }) {
  const user = await requireUser("chantiers");
  const sp = await searchParams;
  const items = await listProjects();
  const office = ["dirigeant", "conducteur", "admin_compta"].includes(user.role);
  const canCreate = can(user.role, "project.create");
  const active = items.filter((p) => ACTIVE_PROJECT_STATUSES.includes(p.status));
  const carnet = items.filter((p) => ["signe", "preparation", "en_cours", "reception"].includes(p.status)).reduce((s, p) => s + p.revisedAmount * (1 - p.billedRatio), 0);

  let dialog = null;
  if (canCreate) {
    const db = await getData();
    const [clients, employees] = await Promise.all([db.get("clients"), db.get("employees")]);
    dialog = (
      <NewProjectDialog
        defaultOpen={sp.new === "1"}
        clients={clients.map((c) => ({ value: c.id, label: c.name })).sort((a, b) => a.label.localeCompare(b.label))}
        managers={employees.filter((e) => e.position.startsWith("Conduct") && e.trade === "encadrement").map((e) => ({ value: e.id, label: `${e.firstName} ${e.lastName}` }))}
        cities={TOWNS.map((t) => t.name).sort()}
      />
    );
  }

  return (
    <>
      <PageHeader
        title="Chantiers"
        description={user.role === "client" ? "Le suivi de vos travaux avec Batisud Construction." : "Tous les chantiers, du prospect à la garantie de parfait achèvement."}
        actions={dialog}
      />
      {office && (
        <section aria-label="Synthèse" className="mb-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <KpiCard label="Chantiers actifs" value={active.length} icon={Building2} tone="primary" hint={`${items.length} au total`} />
          <KpiCard label="Reste à facturer (carnet)" value={carnet} format="eurCompact" icon={Wallet} tone="accent" hint="Signés & en cours" />
          <KpiCard label="Chantiers à risque" value={items.filter((p) => p.health === "risk").length} icon={TriangleAlert} tone="danger" hint="Dérive, retard, marge, accident" />
          <KpiCard label="Réserves ouvertes" value={items.reduce((s, p) => s + p.openReservations, 0)} icon={HardHat} tone="warning" hint={`${items.filter((p) => p.status === "levee_reserves").length} chantiers en levée`} />
        </section>
      )}
      <ProjectsExplorer
        items={items}
        options={filterOptions(items)}
        initialView={VIEWS.includes(sp.view as ViewMode) ? (sp.view as ViewMode) : "table"}
        initialQuery={sp.q ?? ""}
        permissions={{ showFinancials: office, canEditStatus: can(user.role, "project.edit") }}
      />
    </>
  );
}
