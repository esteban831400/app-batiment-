"use client";

import { useEffect, useMemo, useState } from "react";
import dynamic from "next/dynamic";
import { Columns3, Filter, LayoutGrid, Map as MapIcon, Rows3, Search, X } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { EmptyState } from "@/components/ui/empty-state";
import { Input, Label } from "@/components/ui/input";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { ACTIVITY, HEALTH, PROJECT_STATUS, type Health, type ProjectStatus } from "@/lib/domain/enums";
import type { ProjectListItem } from "@/lib/data/projects";
import { cn } from "@/lib/utils";
import { CardsView } from "./views/cards-view";
import { TableView } from "./views/table-view";

const KanbanView = dynamic(() => import("./views/kanban-view").then((m) => m.KanbanView), {
  ssr: false,
  loading: () => <Skeleton className="h-[480px] rounded-[20px]" />,
});
const MapView = dynamic(() => import("./views/map-view").then((m) => m.MapView), {
  ssr: false,
  loading: () => <Skeleton className="h-[620px] rounded-[20px]" />,
});

export type ViewMode = "table" | "cards" | "map" | "kanban";
const VIEWS: { value: ViewMode; label: string; icon: typeof Rows3 }[] = [
  { value: "table", label: "Tableau", icon: Rows3 },
  { value: "cards", label: "Cartes", icon: LayoutGrid },
  { value: "map", label: "Carte", icon: MapIcon },
  { value: "kanban", label: "Kanban", icon: Columns3 },
];

export interface ExplorerPermissions {
  showFinancials: boolean;
  canEditStatus: boolean;
}

interface Filters {
  statuses: ProjectStatus[];
  manager: string;
  client: string;
  activity: string;
  city: string;
  health: string;
  from: string;
  to: string;
}
const EMPTY: Filters = { statuses: [], manager: "", client: "", activity: "", city: "", health: "", from: "", to: "" };
const ALL = "__all__";

function normalize(s: string) {
  return s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
}

export function ProjectsExplorer({
  items,
  options,
  initialView,
  initialQuery,
  permissions,
}: {
  items: ProjectListItem[];
  options: { managers: { value: string; label: string }[]; clients: { value: string; label: string }[]; cities: string[] };
  initialView: ViewMode;
  initialQuery: string;
  permissions: ExplorerPermissions;
}) {
  const [view, setView] = useState<ViewMode>(initialView);
  const [q, setQ] = useState(initialQuery);
  const [filters, setFilters] = useState<Filters>(EMPTY);
  const [rows, setRows] = useState(items);
  useEffect(() => setRows(items), [items]);

  // Synchronise vue + recherche dans l'URL (partageable, sans rechargement)
  useEffect(() => {
    const url = new URL(window.location.href);
    url.searchParams.set("view", view);
    if (q) url.searchParams.set("q", q);
    else url.searchParams.delete("q");
    window.history.replaceState(null, "", url);
  }, [view, q]);

  const filtered = useMemo(() => {
    const nq = normalize(q.trim());
    return rows.filter((p) => {
      if (nq && !normalize(`${p.name} ${p.code} ${p.clientName} ${p.city} ${p.managerName}`).includes(nq)) return false;
      if (filters.statuses.length && !filters.statuses.includes(p.status)) return false;
      if (filters.manager && p.managerId !== filters.manager) return false;
      if (filters.client && p.clientId !== filters.client) return false;
      if (filters.activity && p.activity !== filters.activity) return false;
      if (filters.city && p.city !== filters.city) return false;
      if (filters.health && p.health !== filters.health) return false;
      if (filters.from && (!p.startDate || p.startDate < filters.from)) return false;
      if (filters.to && (!p.startDate || p.startDate > filters.to)) return false;
      return true;
    });
  }, [rows, q, filters]);

  const activeCount =
    filters.statuses.length + ["manager", "client", "activity", "city", "health", "from", "to"].filter((k) => filters[k as keyof Filters]).length;

  const chips: { label: string; clear: () => void }[] = [
    ...filters.statuses.map((s) => ({ label: PROJECT_STATUS.label[s], clear: () => setFilters((f) => ({ ...f, statuses: f.statuses.filter((x) => x !== s) })) })),
    ...(filters.manager ? [{ label: options.managers.find((m) => m.value === filters.manager)?.label ?? "", clear: () => setFilters((f) => ({ ...f, manager: "" })) }] : []),
    ...(filters.client ? [{ label: options.clients.find((m) => m.value === filters.client)?.label ?? "", clear: () => setFilters((f) => ({ ...f, client: "" })) }] : []),
    ...(filters.activity ? [{ label: ACTIVITY.label[filters.activity as keyof typeof ACTIVITY.label], clear: () => setFilters((f) => ({ ...f, activity: "" })) }] : []),
    ...(filters.city ? [{ label: filters.city, clear: () => setFilters((f) => ({ ...f, city: "" })) }] : []),
    ...(filters.health ? [{ label: `Santé : ${HEALTH.label[filters.health as Health]}`, clear: () => setFilters((f) => ({ ...f, health: "" })) }] : []),
    ...(filters.from ? [{ label: `Début ≥ ${filters.from}`, clear: () => setFilters((f) => ({ ...f, from: "" })) }] : []),
    ...(filters.to ? [{ label: `Début ≤ ${filters.to}`, clear: () => setFilters((f) => ({ ...f, to: "" })) }] : []),
  ];

  const selectFilter = (key: keyof Filters, label: string, opts: { value: string; label: string }[]) => (
    <div>
      <Label className="text-xs text-ink-2">{label}</Label>
      <Select value={(filters[key] as string) || ALL} onValueChange={(v) => setFilters((f) => ({ ...f, [key]: v === ALL ? "" : v }))}>
        <SelectTrigger className="h-9">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value={ALL}>Tous</SelectItem>
          {opts.map((o) => (
            <SelectItem key={o.value} value={o.value}>
              {o.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );

  return (
    <div className="space-y-4">
      <Card strong className="flex flex-col gap-3 p-3 lg:flex-row lg:items-center">
        <div className="relative min-w-0 flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 z-10 size-4 -translate-y-1/2 text-ink-2" aria-hidden />
          <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Rechercher un chantier, client, ville, conducteur…" className="pl-9" aria-label="Rechercher" />
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Popover>
            <PopoverTrigger asChild>
              <Button variant="glass" className="relative">
                <Filter /> Filtres
                {activeCount > 0 && <span className="num ml-1 rounded-full bg-primary px-1.5 text-[11px] font-semibold text-white">{activeCount}</span>}
              </Button>
            </PopoverTrigger>
            <PopoverContent align="end" className="w-[min(560px,calc(100vw-1.5rem))] p-4">
              <div className="grid gap-4 sm:grid-cols-[1fr_1.2fr]">
                <fieldset>
                  <legend className="mb-2 text-xs font-medium text-ink-2">Statut</legend>
                  <div className="space-y-1.5">
                    {PROJECT_STATUS.values.map((s) => (
                      <label key={s} className="flex cursor-pointer items-center gap-2 text-sm">
                        <Checkbox
                          checked={filters.statuses.includes(s)}
                          onCheckedChange={(c) => setFilters((f) => ({ ...f, statuses: c ? [...f.statuses, s] : f.statuses.filter((x) => x !== s) }))}
                        />
                        {PROJECT_STATUS.label[s]}
                      </label>
                    ))}
                  </div>
                </fieldset>
                <div className="space-y-3">
                  {options.managers.length > 1 && selectFilter("manager", "Conducteur", options.managers)}
                  {options.clients.length > 1 && selectFilter("client", "Client", options.clients)}
                  {selectFilter("activity", "Type de chantier", ACTIVITY.values.map((v) => ({ value: v, label: ACTIVITY.label[v] })))}
                  {selectFilter("city", "Ville", options.cities.map((c) => ({ value: c, label: c })))}
                  {permissions.showFinancials && selectFilter("health", "Santé financière", HEALTH.values.map((v) => ({ value: v, label: HEALTH.label[v] })))}
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <Label htmlFor="f-from" className="text-xs text-ink-2">Début après</Label>
                      <Input id="f-from" type="date" className="h-9" value={filters.from} onChange={(e) => setFilters((f) => ({ ...f, from: e.target.value }))} />
                    </div>
                    <div>
                      <Label htmlFor="f-to" className="text-xs text-ink-2">Début avant</Label>
                      <Input id="f-to" type="date" className="h-9" value={filters.to} onChange={(e) => setFilters((f) => ({ ...f, to: e.target.value }))} />
                    </div>
                  </div>
                </div>
              </div>
              <div className="mt-4 flex justify-end">
                <Button variant="ghost" size="sm" onClick={() => setFilters(EMPTY)} disabled={activeCount === 0}>
                  Réinitialiser
                </Button>
              </div>
            </PopoverContent>
          </Popover>
          <div role="tablist" aria-label="Mode d'affichage" className="glass flex rounded-[12px] p-1">
            {VIEWS.map((v) => {
              const Icon = v.icon;
              return (
                <button
                  key={v.value}
                  role="tab"
                  aria-selected={view === v.value}
                  onClick={() => setView(v.value)}
                  className={cn(
                    "inline-flex h-8 items-center gap-1.5 rounded-[9px] px-2.5 text-sm font-medium transition-all",
                    view === v.value ? "bg-white text-ink shadow-[0_2px_10px_rgba(31,56,88,0.10)]" : "text-ink-2 hover:text-ink",
                  )}
                >
                  <Icon className="size-4" aria-hidden />
                  <span className="hidden sm:inline">{v.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </Card>

      {chips.length > 0 && (
        <div className="flex flex-wrap items-center gap-2">
          {chips.map((c) => (
            <button key={c.label} onClick={c.clear} className="inline-flex items-center gap-1 rounded-full border border-primary/20 bg-primary/10 px-2.5 py-1 text-xs font-medium text-info-dark hover:bg-primary/15">
              {c.label} <X className="size-3" aria-label="Retirer" />
            </button>
          ))}
          <button onClick={() => setFilters(EMPTY)} className="text-xs font-medium text-ink-2 underline-offset-2 hover:underline">
            Tout effacer
          </button>
        </div>
      )}

      <p className="text-sm text-ink-2" aria-live="polite">
        <span className="num font-semibold text-ink">{filtered.length}</span> chantier{filtered.length > 1 ? "s" : ""}
        {filtered.length !== rows.length && <> sur {rows.length}</>}
        {permissions.showFinancials && filtered.some((p) => p.health === "risk") && (
          <Badge tone="danger" className="ml-2">
            {filtered.filter((p) => p.health === "risk").length} à risque
          </Badge>
        )}
      </p>

      {filtered.length === 0 ? (
        <Card>
          <EmptyState illustration="search" title="Aucun chantier ne correspond" description="Modifiez la recherche ou réinitialisez les filtres." action={<Button variant="glass" onClick={() => { setFilters(EMPTY); setQ(""); }}>Réinitialiser</Button>} />
        </Card>
      ) : view === "table" ? (
        <TableView items={filtered} showFinancials={permissions.showFinancials} />
      ) : view === "cards" ? (
        <CardsView items={filtered} showFinancials={permissions.showFinancials} />
      ) : view === "map" ? (
        <MapView items={filtered} showFinancials={permissions.showFinancials} />
      ) : (
        <KanbanView items={filtered} canEdit={permissions.canEditStatus} showFinancials={permissions.showFinancials} onChange={(id, status) => setRows((r) => r.map((p) => (p.id === id ? { ...p, status } : p)))} />
      )}
    </div>
  );
}
