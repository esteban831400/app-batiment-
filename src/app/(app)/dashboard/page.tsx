import type { Metadata } from "next";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  Banknote,
  BriefcaseBusiness,
  Building2,
  CheckCircle2,
  Clock,
  FileSignature,
  Gauge,
  HardHat,
  Receipt,
  ShieldAlert,
  Users,
  Wallet,
} from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { KpiCard } from "@/components/kpi/kpi-card";
import { MarginGauge } from "@/components/kpi/margin-gauge";
import { DualProgress } from "@/components/kpi/dual-progress";
import { ActivityTimeline } from "@/components/kpi/activity-timeline";
import { requireUser } from "@/lib/auth/session";
import { canAccess, MODULES, type ModuleKey } from "@/lib/auth/permissions";
import { ROLE_LABELS } from "@/lib/auth/roles";
import { NAVIGATION, navItem } from "@/lib/nav/navigation";
import { getExecutiveOverview } from "@/lib/data/dashboard";
import { listProjects } from "@/lib/data/projects";
import { cn, variation } from "@/lib/utils";

export const metadata: Metadata = { title: "Tableau de bord" };

function greeting(d = new Date()) {
  const part = new Intl.DateTimeFormat("fr-FR", { hour: "numeric", hourCycle: "h23", timeZone: "Europe/Paris" })
    .formatToParts(d)
    .find((p) => p.type === "hour");
  return Number(part?.value ?? 12) < 18 ? "Bonjour" : "Bonsoir";
}

export default async function DashboardPage({ searchParams }: { searchParams: Promise<{ denied?: string }> }) {
  const user = await requireUser("dashboard");
  const { denied } = await searchParams;
  const deniedModule = denied && (MODULES as readonly string[]).includes(denied) ? navItem(denied as ModuleKey) : null;
  const firstName = user.fullName.split(" ")[0];
  const today = new Intl.DateTimeFormat("fr-FR", { weekday: "long", day: "numeric", month: "long", timeZone: "Europe/Paris" }).format(new Date());
  const showFinance = canAccess(user.role, "facturation") && user.role !== "client";
  const shortcuts = NAVIGATION.filter((n) => n.key !== "dashboard" && canAccess(user.role, n.key)).slice(0, 6);
  const overview = showFinance ? await getExecutiveOverview() : null;
  const K = overview?.kpis;
  const myProjects = !showFinance && canAccess(user.role, "chantiers")
    ? (await listProjects()).filter((p) => ["en_cours", "preparation", "reception", "levee_reserves"].includes(p.status)).slice(0, 3)
    : [];
  const watch = overview?.watch ?? myProjects;

  return (
    <>
      <PageHeader
        eyebrow={<Badge tone="primary">{ROLE_LABELS[user.role]}{user.scopeLabel ? ` · ${user.scopeLabel}` : ""}</Badge>}
        title={`${greeting()} ${firstName} 👋`}
        description={<span className="first-letter:uppercase">{today} — voici l&apos;essentiel de {user.role === "client" ? "votre chantier" : user.companyName}.</span>}
        actions={
          showFinance ? (
            <>
              <Button variant="glass" asChild>
                <Link href="/rapports">
                  <Gauge /> Rapports
                </Link>
              </Button>
              <Button asChild>
                <Link href="/commercial?new=quote">
                  <FileSignature /> Nouveau devis
                </Link>
              </Button>
            </>
          ) : undefined
        }
      />

      {deniedModule && (
        <Card className="mb-5 flex items-center gap-3 border-warning/40 p-4" role="status">
          <ShieldAlert className="size-5 shrink-0 text-warning-dark" aria-hidden />
          <p className="text-sm text-ink">
            Votre rôle <strong>{ROLE_LABELS[user.role]}</strong> n&apos;a pas accès au module <strong>{deniedModule.label}</strong>.
          </p>
        </Card>
      )}

      {K && (
        <section aria-label="Indicateurs clés" className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <KpiCard label={`CA facturé — ${K.caMonthLabel}`} value={K.caMonth} format="eurCompact" icon={Receipt} tone="primary" delta={variation(K.caMonth, K.caPrev)} trend={K.caTrend} hint="vs mois précédent" />
          <KpiCard label="Carnet de commandes" value={K.carnet} format="eurCompact" icon={BriefcaseBusiness} tone="accent" hint="Reste à facturer sur marchés signés" />
          <KpiCard label="Marge brute projetée" value={K.margin} format="percent" icon={Gauge} tone={K.margin < 0.08 ? "danger" : K.margin <= 0.15 ? "warning" : "success"} hint="Pondérée par montant, chantiers démarrés" />
          <KpiCard label="Flux de trésorerie J+30" value={K.cashFlow30} format="eurCompact" icon={Wallet} tone={K.cashFlow30 < 0 ? "danger" : "primary"} hint={`+${Math.round(K.inflow30 / 1000)} k€ / −${Math.round(K.outflow30 / 1000)} k€ attendus`} />
          <KpiCard label="Encours clients" value={K.encours} format="eurCompact" icon={Banknote} tone="warning" hint="Factures émises non soldées (TTC)" />
          <KpiCard label="Retards de paiement" value={K.lateAmount} format="eurCompact" icon={Clock} tone="danger" hint={`${K.lateCount} facture(s) échue(s)`} />
          <KpiCard label="Chantiers actifs" value={K.activeCount} format="number" icon={Building2} tone="accent" hint="Préparation → levée de réserves" />
          <KpiCard label="Occupation des équipes" value={K.occupation} format="percent" icon={Users} tone="success" hint="Heures pointées / capacité (7 j)" />
        </section>
      )}

      <div className="mt-5 grid gap-4 xl:grid-cols-[1.4fr_1fr]">
        {watch.length > 0 ? (
          <Card>
            <CardHeader>
              <div>
                <CardTitle>{showFinance ? "Chantiers à surveiller" : user.role === "client" ? "Votre chantier" : "Vos chantiers"}</CardTitle>
                <CardDescription>{showFinance ? "Avancement physique vs budget consommé" : "Avancement des travaux"}</CardDescription>
              </div>
              <Button variant="ghost" size="sm" asChild>
                <Link href="/chantiers">
                  Tous <ArrowRight />
                </Link>
              </Button>
            </CardHeader>
            <CardContent className="grid gap-3">
              {watch.map((p) => (
                <Link key={p.id} href={`/chantiers/${p.id}`} className="glass-hover grid items-center gap-4 rounded-[16px] border border-white/70 bg-white/45 p-4 sm:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)]">
                  <div className="flex min-w-0 items-center gap-3">
                    {showFinance && <MarginGauge margin={p.projectedMargin} size={72} label="marge" />}
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-ink">{p.name}</p>
                      <p className="truncate text-xs text-ink-2">{p.city}{showFinance && p.healthReasons[0] ? ` · ${p.healthReasons[0]}` : ""}</p>
                    </div>
                  </div>
                  {showFinance ? (
                    <DualProgress physical={p.physicalProgress} budget={p.budgetConsumed} />
                  ) : (
                    <div className="space-y-1">
                      <div className="flex justify-between text-xs"><span className="text-ink-2">Avancement</span><span className="num font-semibold">{Math.round(p.physicalProgress * 100)} %</span></div>
                      <div className="h-2 overflow-hidden rounded-full bg-ink/[0.07]"><div className="bg-gradient-primary h-full rounded-full" style={{ width: `${p.physicalProgress * 100}%` }} /></div>
                    </div>
                  )}
                </Link>
              ))}
            </CardContent>
          </Card>
        ) : (
          <Card>
            <CardHeader>
              <div>
                <CardTitle>Accès rapides</CardTitle>
                <CardDescription>Vos modules</CardDescription>
              </div>
            </CardHeader>
            <CardContent className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {shortcuts.map((s) => {
                const Icon = s.icon;
                return (
                  <Link key={s.key} href={s.href} className="glass glass-hover flex min-h-24 flex-col items-start justify-between rounded-[16px] p-4">
                    <Icon className="size-6 text-primary" aria-hidden />
                    <span className="text-sm font-semibold text-ink">{s.label}</span>
                  </Link>
                );
              })}
            </CardContent>
          </Card>
        )}

        {overview ? (
          <Card>
            <CardHeader>
              <div>
                <CardTitle className="flex items-center gap-2">
                  <AlertTriangle className="size-4 text-danger" aria-hidden /> Alertes critiques
                </CardTitle>
                <CardDescription>Les 3 sujets les plus urgents</CardDescription>
              </div>
              <Badge tone="danger">{overview.alerts.length}</Badge>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2.5">
                {overview.alerts.slice(0, 3).map((a) => (
                  <li key={a.id}>
                    <Link href={a.href} className="flex items-start gap-3 rounded-[14px] border border-white/70 bg-white/50 p-3 transition-colors hover:bg-white/80">
                      <span className={cn("mt-1.5 size-2 shrink-0 rounded-full", a.tone === "danger" ? "bg-danger" : "bg-warning")} aria-hidden />
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-ink">{a.title}</p>
                        <p className="truncate text-xs text-ink-2">{a.detail}</p>
                      </div>
                    </Link>
                  </li>
                ))}
                {overview.alerts.length > 3 && <li className="px-1 text-xs text-ink-2">+ {overview.alerts.length - 3} autre(s) alerte(s) — centre d&apos;alertes complet en phase 3.</li>}
              </ul>
            </CardContent>
          </Card>
        ) : (
          <Card>
            <CardHeader>
              <div>
                <CardTitle>Activité récente</CardTitle>
                <CardDescription>Sur vos chantiers</CardDescription>
              </div>
            </CardHeader>
            <CardContent>
              <ActivityTimeline
                items={[
                  { id: "1", actor: "Karim Benali", action: "a publié le rapport journalier — 6 compagnons, coulage dalle R+1.", time: "il y a 25 min", icon: HardHat, tone: "accent" },
                  { id: "2", actor: "Julien Ferrand", action: "a validé la livraison béton du jeudi.", time: "il y a 2 h", icon: CheckCircle2, tone: "success" },
                  { id: "3", actor: "Sandrine Morel", action: "a émis la situation n°4.", time: "hier", icon: Receipt, tone: "primary" },
                ]}
              />
            </CardContent>
          </Card>
        )}
      </div>
    </>
  );
}
