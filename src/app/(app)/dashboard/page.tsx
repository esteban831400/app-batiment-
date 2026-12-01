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
import { PREVIEW_ALERTS, PREVIEW_KPIS as K, PREVIEW_PROJECTS } from "@/lib/demo/dashboard-preview";
import { variation } from "@/lib/utils";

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

      {showFinance && (
        <section aria-label="Indicateurs clés" className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <KpiCard label="CA facturé du mois" value={K.caFactureMois.value} format="eurCompact" icon={Receipt} tone="primary" delta={variation(K.caFactureMois.value, K.caFactureMois.prev)} trend={K.caFactureMois.trend} />
          <KpiCard label="Carnet de commandes" value={K.carnetCommandes.value} format="eurCompact" icon={BriefcaseBusiness} tone="accent" delta={variation(K.carnetCommandes.value, K.carnetCommandes.prev)} trend={K.carnetCommandes.trend} />
          <KpiCard label="Marge brute globale" value={K.margeBrute.value} format="percent" icon={Gauge} tone="success" delta={variation(K.margeBrute.value, K.margeBrute.prev)} trend={K.margeBrute.trend} />
          <KpiCard label="Trésorerie prév. J+30" value={K.tresoJ30.value} format="eurCompact" icon={Wallet} tone="primary" delta={variation(K.tresoJ30.value, K.tresoJ30.prev)} trend={K.tresoJ30.trend} />
          <KpiCard label="Encours clients" value={K.encoursClients.value} format="eurCompact" icon={Banknote} tone="warning" invertDelta delta={variation(K.encoursClients.value, K.encoursClients.prev)} trend={K.encoursClients.trend} />
          <KpiCard label="Retards de paiement" value={K.retardsPaiement.value} format="eurCompact" icon={Clock} tone="danger" invertDelta delta={variation(K.retardsPaiement.value, K.retardsPaiement.prev)} trend={K.retardsPaiement.trend} />
          <KpiCard label="Chantiers actifs" value={K.chantiersActifs.value} format="number" icon={Building2} tone="accent" delta={variation(K.chantiersActifs.value, K.chantiersActifs.prev)} trend={K.chantiersActifs.trend} />
          <KpiCard label="Occupation des équipes" value={K.occupation.value} format="percent" icon={Users} tone="success" delta={variation(K.occupation.value, K.occupation.prev)} trend={K.occupation.trend} />
        </section>
      )}

      <div className="mt-5 grid gap-4 xl:grid-cols-[1.4fr_1fr]">
        {user.role !== "sous_traitant" && user.role !== "ouvrier" ? (
          <Card>
            <CardHeader>
              <div>
                <CardTitle>Chantiers à surveiller</CardTitle>
                <CardDescription>Avancement physique vs budget consommé</CardDescription>
              </div>
              <Button variant="ghost" size="sm" asChild>
                <Link href="/chantiers">
                  Tous <ArrowRight />
                </Link>
              </Button>
            </CardHeader>
            <CardContent className="grid gap-3">
              {(user.role === "client" ? PREVIEW_PROJECTS.filter((p) => p.name === "Villa Lemoine") : PREVIEW_PROJECTS).map((p) => (
                <div key={p.name} className="grid items-center gap-4 rounded-[16px] border border-white/70 bg-white/45 p-4 sm:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)]">
                  <div className="flex min-w-0 items-center gap-3">
                    {user.role !== "client" && <MarginGauge margin={p.margin} size={72} label="marge" />}
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-ink">{p.name}</p>
                      <p className="truncate text-xs text-ink-2">{p.city}</p>
                    </div>
                  </div>
                  <DualProgress physical={p.physical} budget={p.budget} />
                </div>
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

        {showFinance ? (
          <Card>
            <CardHeader>
              <div>
                <CardTitle className="flex items-center gap-2">
                  <AlertTriangle className="size-4 text-danger" aria-hidden /> Alertes critiques
                </CardTitle>
                <CardDescription>Les 3 sujets les plus urgents</CardDescription>
              </div>
              <Badge tone="danger">{PREVIEW_ALERTS.length}</Badge>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2.5">
                {PREVIEW_ALERTS.map((a) => (
                  <li key={a.title} className="flex items-start gap-3 rounded-[14px] border border-white/70 bg-white/50 p-3">
                    <span className={a.tone === "danger" ? "mt-1.5 size-2 shrink-0 rounded-full bg-danger" : "mt-1.5 size-2 shrink-0 rounded-full bg-warning"} aria-hidden />
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-ink">{a.title}</p>
                      <p className="text-xs text-ink-2">{a.detail}</p>
                    </div>
                  </li>
                ))}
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
