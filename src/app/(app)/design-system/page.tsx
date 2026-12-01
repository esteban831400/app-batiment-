import type { Metadata } from "next";
import { Building2, CheckCircle2, FileSignature, HardHat, Receipt, Truck, Wallet, AlertTriangle } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar } from "@/components/ui/avatar";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { Separator } from "@/components/ui/separator";
import { EmptyState } from "@/components/ui/empty-state";
import { Table, TBody, TD, TH, THead, TR } from "@/components/ui/table";
import { KpiCard } from "@/components/kpi/kpi-card";
import { MarginGauge } from "@/components/kpi/margin-gauge";
import { DualProgress } from "@/components/kpi/dual-progress";
import { ActivityTimeline } from "@/components/kpi/activity-timeline";
import { Sparkline } from "@/components/kpi/sparkline";
import { requireUser } from "@/lib/auth/session";
import { formatEUR } from "@/lib/utils";
import { InteractiveShowcase } from "./interactive-showcase";

export const metadata: Metadata = { title: "Design system" };

const COLORS = [
  { name: "Primaire", hex: "#2F7BF6", cls: "bg-gradient-primary" },
  { name: "Accent BTP", hex: "#FF9F43", cls: "bg-accent" },
  { name: "Succès", hex: "#22C38E", cls: "bg-success" },
  { name: "Alerte", hex: "#F5B83D", cls: "bg-warning" },
  { name: "Danger", hex: "#F25F5C", cls: "bg-danger" },
  { name: "Texte", hex: "#1B2A41", cls: "bg-ink" },
  { name: "Texte 2", hex: "#5B6B82", cls: "bg-ink-2" },
  { name: "Texte 3", hex: "#94A3B8", cls: "bg-ink-3" },
];

const TYPE_SCALE = [40, 32, 24, 20, 16, 14, 12];

function Section({ id, title, description, children }: { id: string; title: string; description?: string; children: React.ReactNode }) {
  return (
    <section id={id} aria-labelledby={`${id}-t`} className="scroll-mt-24">
      <div className="mb-3">
        <h2 id={`${id}-t`} className="font-display text-xl font-semibold text-ink">{title}</h2>
        {description && <p className="text-sm text-ink-2">{description}</p>}
      </div>
      {children}
    </section>
  );
}

export default async function DesignSystemPage() {
  await requireUser();
  return (
    <div className="space-y-10">
      <PageHeader
        eyebrow={<Badge tone="accent" dot>Glass Light v1</Badge>}
        title="Design system"
        description="Glassmorphism clair, lumineux, premium. Tous les composants de BâtiCore, re-thémés et accessibles (contraste AA)."
      />

      <Section id="colors" title="Couleurs" description="Badges et pastilles : fond de la couleur à 14 % + texte foncé, jamais d'aplat saturé.">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-8">
          {COLORS.map((c) => (
            <Card key={c.name} className="p-3">
              <div className={`h-14 rounded-[12px] ${c.cls} shadow-inner`} />
              <p className="mt-2 text-sm font-semibold">{c.name}</p>
              <p className="font-mono text-xs text-ink-2">{c.hex}</p>
            </Card>
          ))}
        </div>
        <div className="mt-4 flex flex-wrap gap-2">
          <Badge tone="neutral" dot>Prospect</Badge>
          <Badge tone="primary" dot>En cours</Badge>
          <Badge tone="accent" dot>Préparation</Badge>
          <Badge tone="success" dot>Signé</Badge>
          <Badge tone="warning" dot>Levée de réserves</Badge>
          <Badge tone="danger" dot>Non conforme</Badge>
          <Badge tone="success"><CheckCircle2 /> Conforme</Badge>
          <Badge tone="warning"><AlertTriangle /> Expire bientôt</Badge>
        </div>
      </Section>

      <Section id="type" title="Typographie" description="Titres Plus Jakarta Sans 600/700 · Corps Inter 400/500 · Chiffres tabular-nums.">
        <Card className="space-y-3 p-6">
          {TYPE_SCALE.map((s) => (
            <div key={s} className="flex items-baseline gap-4">
              <span className="w-12 shrink-0 font-mono text-xs text-ink-3-aa">{s}px</span>
              <span className={s >= 20 ? "font-display font-semibold" : ""} style={{ fontSize: s, lineHeight: 1.25 }}>
                {s >= 20 ? "Situation de travaux n°4" : "Retenue de garantie libérée à J+1 an de la réception."}
              </span>
            </div>
          ))}
          <Separator />
          <p className="num text-[40px] font-semibold leading-none">{formatEUR(1284560)}</p>
        </Card>
      </Section>

      <Section id="surfaces" title="Surfaces vitrées" description="--glass-bg 0.55 · --glass-bg-strong 0.72 · blur 20px · saturate 160 % · reflet inset.">
        <div className="grid gap-4 md:grid-cols-3">
          <Card interactive className="p-6">
            <p className="font-semibold">Carte standard</p>
            <p className="text-sm text-ink-2">Survolez : élévation −2 px, ombre diffuse (200 ms).</p>
          </Card>
          <Card strong className="p-6">
            <p className="font-semibold">Verre renforcé</p>
            <p className="text-sm text-ink-2">Sidebar, topbar, modales et menus.</p>
          </Card>
          <div className="rounded-[20px] border border-white/70 bg-white/30 p-6 backdrop-blur-sm">
            <p className="font-semibold">Zone imbriquée</p>
            <p className="text-sm text-ink-2">Sous-blocs à l&apos;intérieur d&apos;une carte.</p>
          </div>
        </div>
      </Section>

      <Section id="kpi" title="Cartes KPI" description="Pastille vitrée, count-up, variation vs période précédente, sparkline.">
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <KpiCard label="CA facturé du mois" value={612480} format="eurCompact" icon={Receipt} delta={0.116} trend={[4, 6, 5, 7, 6, 8, 7, 9]} />
          <KpiCard label="Trésorerie J+30" value={384200} format="eurCompact" icon={Wallet} tone="accent" delta={-0.088} trend={[9, 8, 8.5, 7.5, 7, 6.8, 6.4, 6]} />
          <KpiCard label="Chantiers actifs" value={31} icon={Building2} tone="success" delta={0.069} trend={[26, 27, 28, 28, 29, 30, 31]} />
          <KpiCard label="Retards de paiement" value={186920} format="eurCompact" icon={AlertTriangle} tone="danger" invertDelta delta={0.31} trend={[2, 3, 3, 4, 5, 6, 7]} />
        </div>
      </Section>

      <div className="grid gap-4 lg:grid-cols-2">
        <Section id="gauge" title="Jauges de marge" description="Rouge < 8 %, orange 8–15 %, vert > 15 %.">
          <Card className="flex flex-wrap items-center justify-around gap-6 p-6">
            <MarginGauge margin={0.052} />
            <MarginGauge margin={0.124} />
            <MarginGauge margin={0.214} />
          </Card>
        </Section>
        <Section id="dual" title="Avancement chantier" description="Physique vs budget consommé — l'écart saute aux yeux.">
          <Card className="grid gap-6 p-6 sm:grid-cols-2">
            <DualProgress physical={0.58} budget={0.71} />
            <DualProgress physical={0.76} budget={0.69} />
          </Card>
        </Section>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Section id="timeline" title="Timeline d'activité">
          <Card className="p-6">
            <ActivityTimeline
              items={[
                { id: "a", actor: "Karim Benali", action: "a publié le rapport du jour (3 photos).", time: "il y a 12 min", icon: HardHat, tone: "accent" },
                { id: "b", actor: "Claire Lemoine", action: "a signé le devis D-2026-0311 V2.", time: "il y a 1 h", icon: FileSignature, tone: "success" },
                { id: "c", actor: "Julien Ferrand", action: "a affecté la mini-pelle 5T au chantier Jean-Moulin.", time: "hier", icon: Truck, tone: "primary" },
              ]}
            />
          </Card>
        </Section>
        <Section id="misc" title="Progression, avatars, sparkline">
          <Card className="space-y-5 p-6">
            <Progress value={72} label="Exemple" />
            <Progress value={45} tone="accent" label="Exemple accent" />
            <Progress value={91} tone="success" label="Exemple succès" />
            <div className="flex items-center -space-x-2">
              {["Philippe Arnaud", "Julien Ferrand", "Karim Benali", "Sandrine Morel", "Lucas Giraud", "Nadia Rossi"].map((n) => (
                <Avatar key={n} name={n} />
              ))}
            </div>
            <Sparkline data={[3, 5, 4, 7, 6, 9, 8, 11, 10, 13]} width={260} height={48} />
          </Card>
        </Section>
      </div>

      <Section id="interactive" title="Composants interactifs" description="Boutons, champs, sélecteurs, onglets, modales, drawers, toasts, menus.">
        <InteractiveShowcase />
      </Section>

      <Section id="table" title="Tableau">
        <Card className="overflow-hidden">
          <Table>
            <THead>
              <TR>
                <TH>Chantier</TH>
                <TH>Client</TH>
                <TH>Statut</TH>
                <TH className="text-right">Montant marché</TH>
              </TR>
            </THead>
            <TBody>
              {[
                ["Résidence Les Oliviers", "Var Habitat", "En cours", "primary", 2_340_000],
                ["Villa Lemoine", "Claire Lemoine", "Réception", "accent", 186_400],
                ["Groupe scolaire Jean-Moulin", "Commune de Hyères", "En cours", "primary", 1_120_000],
                ["VRD ZA Les Playes", "Six-Fours Aménagement", "Levée de réserves", "warning", 412_800],
              ].map(([n, c, s, t, m]) => (
                <TR key={n as string}>
                  <TD className="font-medium">{n}</TD>
                  <TD className="text-ink-2">{c}</TD>
                  <TD>
                    <Badge tone={t as "primary"} dot>{s}</Badge>
                  </TD>
                  <TD className="num text-right">{formatEUR(m as number)}</TD>
                </TR>
              ))}
            </TBody>
          </Table>
        </Card>
      </Section>

      <div className="grid gap-4 lg:grid-cols-2">
        <Section id="skeleton" title="Chargement">
          <Card className="space-y-3 p-6">
            <div className="flex items-center gap-3">
              <Skeleton className="size-10 rounded-full" />
              <div className="flex-1 space-y-2">
                <Skeleton className="h-3 w-2/3" />
                <Skeleton className="h-3 w-1/3" />
              </div>
            </div>
            <Skeleton className="h-24" />
          </Card>
        </Section>
        <Section id="empty" title="Empty state">
          <Card>
            <EmptyState illustration="documents" title="Aucun document" description="Glissez-déposez vos plans, CCTP ou PV ici." />
          </Card>
        </Section>
      </div>

      <Card className="p-6">
        <CardHeader className="p-0 pb-3">
          <div>
            <CardTitle>Règles UX</CardTitle>
            <CardDescription>Appliquées dans toute l&apos;application</CardDescription>
          </div>
        </CardHeader>
        <CardContent className="grid gap-2 p-0 text-sm text-ink sm:grid-cols-2">
          {[
            "Contraste AA sur verre (texte tertiaire assombri à #66768C)",
            "Focus visible 2 px bleu primaire, navigation clavier complète",
            "Cibles tactiles ≥ 48 px sur mobile, actions en bas (thumb zone)",
            "Mode plein soleil : verre opaque + contraste renforcé",
            "Micro-interactions ≤ 250 ms, prefers-reduced-motion respecté",
            "Design 100 % clair (pas de mode sombre en v1)",
          ].map((r) => (
            <p key={r} className="flex items-start gap-2">
              <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-success" aria-hidden /> {r}
            </p>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
