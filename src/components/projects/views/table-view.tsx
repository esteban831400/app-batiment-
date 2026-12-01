"use client";
import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowDown, ArrowUp, ArrowUpDown } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Table, TBody, TD, TH, THead, TR } from "@/components/ui/table";
import { Tooltip } from "@/components/ui/tooltip";
import { DualProgress } from "@/components/kpi/dual-progress";
import type { ProjectListItem } from "@/lib/data/projects";
import { marginTone } from "@/components/kpi/margin-gauge";
import { PROJECT_STATUS } from "@/lib/domain/enums";
import { fmtDate } from "@/lib/format";
import { cn, formatEURCompact, formatPercent } from "@/lib/utils";
import { HealthBadge, StatusBadge } from "../badges";

type SortKey = "code" | "name" | "status" | "manager" | "progress" | "margin" | "amount" | "end";

const MARGIN_TEXT = { danger: "text-danger-dark", warning: "text-warning-dark", success: "text-success-dark" } as const;

export function TableView({ items, showFinancials }: { items: ProjectListItem[]; showFinancials: boolean }) {
  const router = useRouter();
  const [sort, setSort] = useState<{ key: SortKey; dir: 1 | -1 }>({ key: "code", dir: 1 });
  const sorted = useMemo(() => {
    const val = (p: ProjectListItem): string | number => {
      switch (sort.key) {
        case "code": return p.code;
        case "name": return p.name;
        case "status": return PROJECT_STATUS.values.indexOf(p.status);
        case "manager": return p.managerName;
        case "progress": return p.physicalProgress;
        case "margin": return p.projectedMargin;
        case "amount": return p.revisedAmount;
        case "end": return p.forecastEndDate ?? "9999";
      }
    };
    return [...items].sort((a, b) => {
      const va = val(a);
      const vb = val(b);
      return (va < vb ? -1 : va > vb ? 1 : 0) * sort.dir;
    });
  }, [items, sort]);

  const Th = ({ k, children, className }: { k: SortKey; children: React.ReactNode; className?: string }) => {
    const active = sort.key === k;
    const Icon = !active ? ArrowUpDown : sort.dir === 1 ? ArrowUp : ArrowDown;
    return (
      <TH className={className} aria-sort={active ? (sort.dir === 1 ? "ascending" : "descending") : "none"}>
        <button className="inline-flex items-center gap-1 uppercase hover:text-ink" onClick={() => setSort((s) => ({ key: k, dir: s.key === k ? (-s.dir as 1 | -1) : 1 }))}>
          {children}
          <Icon className={cn("size-3", !active && "opacity-40")} aria-hidden />
        </button>
      </TH>
    );
  };

  return (
    <Card className="overflow-hidden">
      <Table>
        <THead>
          <TR className="hover:bg-transparent">
            <Th k="name">Chantier</Th>
            <Th k="status">Statut</Th>
            <Th k="manager" className="hidden 2xl:table-cell">Conducteur</Th>
            <Th k="progress" className="min-w-48">{showFinancials ? "Avancement / budget" : "Avancement"}</Th>
            {showFinancials && <Th k="margin">Marge proj.</Th>}
            {showFinancials && <TH>Santé</TH>}
            <Th k="amount" className="text-right">Montant</Th>
            <Th k="end" className="hidden lg:table-cell">Fin prévue</Th>
          </TR>
        </THead>
        <TBody>
          {sorted.map((p) => {
            const tone = marginTone(p.projectedMargin);
            const started = p.physicalProgress > 0 || p.budgetConsumed > 0;
            return (
              <TR key={p.id} className="cursor-pointer" onClick={() => router.push(`/chantiers/${p.id}`)}>
                <TD className="max-w-[300px]">
                  <Link href={`/chantiers/${p.id}`} className="block truncate font-semibold text-ink hover:text-primary" onClick={(e) => e.stopPropagation()}>
                    {p.name}
                  </Link>
                  <span className="block truncate text-xs text-ink-2">
                    <span className="num">{p.code}</span> · {p.clientName} · {p.city}
                  </span>
                </TD>
                <TD><StatusBadge status={p.status} /></TD>
                <TD className="hidden text-ink-2 2xl:table-cell">{p.managerName}</TD>
                <TD>
                  {showFinancials && started ? (
                    <DualProgress physical={p.physicalProgress} budget={p.budgetConsumed} compact />
                  ) : (
                    <div className="flex items-center gap-2">
                      <div className="h-2 flex-1 overflow-hidden rounded-full bg-ink/[0.07]">
                        <div className="bg-gradient-primary h-full rounded-full" style={{ width: `${p.physicalProgress * 100}%` }} />
                      </div>
                      <span className="num w-9 text-right text-xs font-semibold">{Math.round(p.physicalProgress * 100)} %</span>
                    </div>
                  )}
                </TD>
                {showFinancials && (
                  <TD className={cn("num font-semibold", started ? MARGIN_TEXT[tone] : "text-ink-3-aa")}>{started ? formatPercent(p.projectedMargin) : "—"}</TD>
                )}
                {showFinancials && (
                  <TD>
                    <Tooltip content={p.healthReasons[0] ?? "Aucun signal d'alerte"}>
                      <span><HealthBadge health={p.health} /></span>
                    </Tooltip>
                  </TD>
                )}
                <TD className="num text-right font-medium">{formatEURCompact(p.revisedAmount)}</TD>
                <TD className={cn("hidden lg:table-cell", p.delayDays > 5 && "font-semibold text-danger-dark")}>
                  {fmtDate(p.forecastEndDate ?? p.plannedEndDate)}
                  {p.delayDays > 0 && <span className="block text-xs">+{p.delayDays} j</span>}
                </TD>
              </TR>
            );
          })}
        </TBody>
      </Table>
    </Card>
  );
}
