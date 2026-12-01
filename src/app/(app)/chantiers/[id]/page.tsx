import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, MapPin, UserRound } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { HealthBadge, StatusBadge } from "@/components/projects/badges";
import { PROJECT_TABS, TAB_META, tabsFor, type ProjectTab } from "@/components/projects/detail/tabs-config";
import { OverviewTab } from "@/components/projects/detail/overview-tab";
import { BudgetTab } from "@/components/projects/detail/budget-tab";
import { LotsTab } from "@/components/projects/detail/lots-tab";
import { Gantt } from "@/components/projects/detail/gantt";
import { JournalTab } from "@/components/projects/detail/journal-tab";
import { PhotosTab } from "@/components/projects/detail/photos-tab";
import { PurchasesTab } from "@/components/projects/detail/purchases-tab";
import { SubcontractorsTab } from "@/components/projects/detail/subcontractors-tab";
import { BillingTab } from "@/components/projects/detail/billing-tab";
import { ReservationsTab } from "@/components/projects/detail/reservations-tab";
import { DocumentsTab } from "@/components/projects/detail/documents-tab";
import { SafetyTab } from "@/components/projects/detail/safety-tab";
import { HistoryTab } from "@/components/projects/detail/history-tab";
import { requireUser } from "@/lib/auth/session";
import { getProjectDetail, type ProjectDetail } from "@/lib/data/projects";
import { ACTIVITY } from "@/lib/domain/enums";
import { fmtDay } from "@/lib/format";
import { cn, formatEURCompact, formatPercent } from "@/lib/utils";

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  const d = await getProjectDetail(id).catch(() => null);
  return { title: d?.project.name ?? "Chantier" };
}

function renderTab(tab: ProjectTab, d: ProjectDetail) {
  switch (tab) {
    case "vue":
      return <OverviewTab d={d} />;
    case "budget":
      return <BudgetTab d={d} />;
    case "lots":
      return (
        <LotsTab
          lots={d.lots}
          tasks={d.tasks}
          showAmounts={d.viewer.office}
          subNames={Object.fromEntries(d.contracts.filter((c) => c.subcontractor).map((c) => [c.subcontractorId, c.subcontractor!.name]))}
        />
      );
    case "planning":
      return <Gantt lots={d.lots} tasks={d.tasks} plannedEnd={d.project.plannedEndDate} />;
    case "journal":
      return <JournalTab d={d} />;
    case "photos":
      return <PhotosTab photos={d.photos} lots={d.lots} />;
    case "achats":
      return <PurchasesTab d={d} />;
    case "sous-traitants":
      return <SubcontractorsTab d={d} />;
    case "facturation":
      return <BillingTab d={d} />;
    case "reserves": {
      const seedOf = new Map(d.photos.map((p) => [p.id, p.seed]));
      return (
        <ReservationsTab
          planSeed={d.project.planImageSeed ?? 1}
          items={d.reservations.map((r) => ({ ...r, photoSeed: r.photoId ? (seedOf.get(r.photoId) ?? null) : null }))}
        />
      );
    }
    case "documents":
      return <DocumentsTab d={d} />;
    case "securite":
      return <SafetyTab d={d} />;
    case "historique":
      return <HistoryTab d={d} />;
  }
}

export default async function ProjectPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ tab?: string }> }) {
  const user = await requireUser("chantiers");
  const [{ id }, sp] = await Promise.all([params, searchParams]);
  const d = await getProjectDetail(id);
  if (!d) notFound();
  const tabs = tabsFor(user.role);
  const tab = (PROJECT_TABS as readonly string[]).includes(sp.tab ?? "") && tabs.includes(sp.tab as ProjectTab) ? (sp.tab as ProjectTab) : "vue";
  const { project: p, metrics: m, viewer } = d;
  const started = m.physicalProgress > 0 || m.actualCost > 0;

  return (
    <div className="space-y-5">
      <div>
        <Link href="/chantiers" className="mb-3 inline-flex items-center gap-1.5 text-sm font-medium text-ink-2 hover:text-ink">
          <ArrowLeft className="size-4" aria-hidden /> Chantiers
        </Link>
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div className="min-w-0">
            <div className="mb-2 flex flex-wrap items-center gap-2">
              <StatusBadge status={p.status} />
              {viewer.office && started && <HealthBadge health={m.health} title={m.healthReasons.join(" · ")} />}
              <Badge>{ACTIVITY.label[p.activity]}</Badge>
              <span className="num text-sm text-ink-2">{p.code}</span>
            </div>
            <h1 className="font-display text-2xl font-bold tracking-tight sm:text-[32px] sm:leading-tight">{p.name}</h1>
            <p className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-ink-2">
              <span className="flex items-center gap-1.5"><UserRound className="size-4" aria-hidden /> {d.client?.name ?? (viewer.internal ? "—" : user.fullName)}</span>
              <span className="flex items-center gap-1.5"><MapPin className="size-4" aria-hidden /> {p.city}</span>
              {d.manager && <span>Conducteur : {d.manager.firstName} {d.manager.lastName}</span>}
            </p>
          </div>
          <Card strong className="grid shrink-0 grid-cols-2 gap-x-6 gap-y-2 px-5 py-3 sm:grid-cols-4">
            {[
              ["Marché révisé", formatEURCompact(m.revisedAmount), ""],
              ["Avancement", formatPercent(m.physicalProgress, 0), ""],
              ...(viewer.office && started ? [["Marge projetée", formatPercent(m.projectedMargin), m.projectedMargin < 0.08 ? "text-danger-dark" : m.projectedMargin <= 0.15 ? "text-warning-dark" : "text-success-dark"]] : viewer.office || user.role === "client"
                ? [["Facturé", formatPercent(m.billedRatio, 0), ""]]
                : [["Réserves ouvertes", String(m.openReservations), m.openReservations > 0 ? "text-warning-dark" : ""]]),
              ["Fin prévue", fmtDay(p.forecastEndDate ?? p.plannedEndDate), m.delayDays > 5 ? "text-danger-dark" : ""],
            ].map(([k, v, cls]) => (
              <div key={k}>
                <p className="text-xs text-ink-2">{k}</p>
                <p className={cn("num text-lg font-semibold", cls)}>{v}</p>
              </div>
            ))}
          </Card>
        </div>
      </div>

      <nav aria-label="Onglets du chantier" className="glass sticky top-[88px] z-10 -mx-1 flex gap-1 overflow-x-auto rounded-[16px] p-1">
        {tabs.map((t) => {
          const Icon = TAB_META[t].icon;
          const active = t === tab;
          return (
            <Link
              key={t}
              href={`/chantiers/${p.id}?tab=${t}`}
              scroll={false}
              aria-current={active ? "page" : undefined}
              className={cn(
                "inline-flex h-9 shrink-0 items-center gap-1.5 rounded-[12px] px-3 text-sm font-medium transition-all",
                active ? "bg-white text-ink shadow-[0_2px_10px_rgba(31,56,88,0.10)]" : "text-ink-2 hover:bg-white/50 hover:text-ink",
              )}
            >
              <Icon className={cn("size-4", active && "text-primary")} aria-hidden />
              {TAB_META[t].label}
            </Link>
          );
        })}
      </nav>

      <div>{renderTab(tab, d)}</div>
    </div>
  );
}
