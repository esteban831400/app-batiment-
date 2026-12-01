import { CheckCircle2, Sparkles } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { PageHeader } from "@/components/layout/page-header";
import type { NavItem } from "@/lib/nav/navigation";

const ILLUSTRATION: Partial<Record<NavItem["key"], "site" | "documents" | "chart" | "inbox">> = {
  chantiers: "site",
  planning: "chart",
  documents: "documents",
  rapports: "chart",
  facturation: "documents",
};

/**
 * Écran d'un module dont la livraison est planifiée dans une phase ultérieure :
 * présente le périmètre fonctionnel au lieu d'une page vide.
 */
export function ModuleRoadmap({ item }: { item: NavItem }) {
  const Icon = item.icon;
  return (
    <>
      <PageHeader
        eyebrow={
          <Badge tone="primary" dot>
            Livraison phase {item.phase}
          </Badge>
        }
        title={
          <span className="flex items-center gap-3">
            <span className="inline-flex size-11 items-center justify-center rounded-[14px] bg-primary/[0.12] text-primary-dark">
              <Icon className="size-6" aria-hidden />
            </span>
            {item.label}
          </span>
        }
        description={item.summary}
      />
      <div className="grid gap-4 lg:grid-cols-[1.3fr_1fr]">
        <Card className="overflow-hidden">
          <EmptyState
            illustration={ILLUSTRATION[item.key] ?? "inbox"}
            title="Module en préparation"
            description={`Le socle (navigation, droits d'accès, design system) est prêt. Les écrans métier de ce module arrivent en phase ${item.phase} avec les données de démo Batisud.`}
          />
        </Card>
        <Card className="p-6">
          <h2 className="flex items-center gap-2 font-display text-base font-semibold">
            <Sparkles className="size-4 text-accent" aria-hidden /> Périmètre prévu
          </h2>
          <ul className="mt-4 space-y-3">
            {item.features.map((f) => (
              <li key={f} className="flex items-start gap-3 text-sm text-ink">
                <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-success" aria-hidden />
                {f}
              </li>
            ))}
          </ul>
        </Card>
      </div>
    </>
  );
}
