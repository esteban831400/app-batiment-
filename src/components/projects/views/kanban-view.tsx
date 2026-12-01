"use client";
import { useState, useTransition } from "react";
import Link from "next/link";
import { DndContext, DragOverlay, PointerSensor, KeyboardSensor, useDraggable, useDroppable, useSensor, useSensors, type DragEndEvent } from "@dnd-kit/core";
import { GripVertical } from "lucide-react";
import { toast } from "@/components/ui/toaster";
import type { ProjectListItem } from "@/lib/data/projects";
import { PROJECT_STATUS, type ProjectStatus } from "@/lib/domain/enums";
import { cn, formatEURCompact } from "@/lib/utils";
import { updateProjectStatus } from "@/app/(app)/chantiers/actions";
import { HEALTH_HEX } from "../badges";

function KanbanCard({ p, canEdit, showFinancials, overlay }: { p: ProjectListItem; canEdit: boolean; showFinancials: boolean; overlay?: boolean }) {
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({ id: p.id, disabled: !canEdit });
  return (
    <div
      ref={overlay ? undefined : setNodeRef}
      className={cn(
        "glass rounded-[14px] p-3 text-sm transition-shadow",
        isDragging && !overlay && "opacity-40",
        overlay && "rotate-2 shadow-[0_20px_50px_rgba(31,56,88,0.2)]",
      )}
    >
      <div className="flex items-start gap-2">
        {canEdit && (
          <button
            {...(overlay ? {} : listeners)}
            {...(overlay ? {} : attributes)}
            className="-ml-1 mt-0.5 cursor-grab touch-none rounded p-0.5 text-ink-3 hover:text-ink-2 active:cursor-grabbing"
            aria-label={`Déplacer ${p.name}`}
          >
            <GripVertical className="size-4" />
          </button>
        )}
        <div className="min-w-0 flex-1">
          <Link href={`/chantiers/${p.id}`} className="line-clamp-2 font-semibold leading-snug text-ink hover:text-primary">
            {p.name}
          </Link>
          <p className="mt-0.5 truncate text-xs text-ink-2">{p.clientName} · {p.city}</p>
          <div className="mt-2 flex items-center justify-between gap-2 text-xs">
            <span className="flex items-center gap-1.5 text-ink-2">
              {showFinancials && <span className="size-2 rounded-full" style={{ background: HEALTH_HEX[p.health] }} aria-label={`Santé ${p.health}`} />}
              {Math.round(p.physicalProgress * 100)} %
            </span>
            <span className="num font-semibold text-ink">{formatEURCompact(p.revisedAmount)}</span>
          </div>
        </div>
      </div>
    </div>
  );
}

function Column({ status, children, count, total }: { status: ProjectStatus; children: React.ReactNode; count: number; total: number }) {
  const { setNodeRef, isOver } = useDroppable({ id: status });
  return (
    <section
      ref={setNodeRef}
      aria-label={PROJECT_STATUS.label[status]}
      className={cn("flex w-[272px] shrink-0 flex-col rounded-[18px] border border-white/60 bg-white/30 p-2 transition-colors", isOver && "border-primary/40 bg-primary/[0.06]")}
    >
      <header className="flex items-center justify-between px-2 pb-2 pt-1">
        <h3 className="text-sm font-semibold text-ink">{PROJECT_STATUS.label[status]}</h3>
        <span className="num rounded-full bg-white/80 px-2 text-xs font-semibold text-ink-2">{count}</span>
      </header>
      <p className="num px-2 pb-2 text-xs text-ink-3-aa">{formatEURCompact(total)}</p>
      <div className="flex min-h-24 flex-1 flex-col gap-2">{children}</div>
    </section>
  );
}

export function KanbanView({
  items,
  canEdit,
  showFinancials,
  onChange,
}: {
  items: ProjectListItem[];
  canEdit: boolean;
  showFinancials: boolean;
  onChange: (id: string, status: ProjectStatus) => void;
}) {
  const [active, setActive] = useState<ProjectListItem | null>(null);
  const [, startTransition] = useTransition();
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 6 } }), useSensor(KeyboardSensor));

  const onDragEnd = (e: DragEndEvent) => {
    setActive(null);
    const to = e.over?.id as ProjectStatus | undefined;
    const p = items.find((x) => x.id === e.active.id);
    if (!p || !to || to === p.status) return;
    const from = p.status;
    onChange(p.id, to);
    startTransition(async () => {
      const res = await updateProjectStatus({ id: p.id, status: to });
      if (res.ok) toast.success("Statut mis à jour", { description: `${p.name} → ${PROJECT_STATUS.label[to]}` });
      else {
        onChange(p.id, from);
        toast.error("Modification refusée", { description: res.error });
      }
    });
  };

  return (
    <DndContext sensors={sensors} onDragStart={(e) => setActive(items.find((x) => x.id === e.active.id) ?? null)} onDragEnd={onDragEnd} onDragCancel={() => setActive(null)}>
      {!canEdit && <p className="mb-2 text-xs text-ink-2">Lecture seule : le déplacement entre phases est réservé au dirigeant et aux conducteurs.</p>}
      <div className="-mx-3 flex gap-3 overflow-x-auto px-3 pb-4">
        {PROJECT_STATUS.values.map((s) => {
          const col = items.filter((p) => p.status === s);
          return (
            <Column key={s} status={s} count={col.length} total={col.reduce((a, p) => a + p.revisedAmount, 0)}>
              {col.map((p) => (
                <KanbanCard key={p.id} p={p} canEdit={canEdit} showFinancials={showFinancials} />
              ))}
            </Column>
          );
        })}
      </div>
      <DragOverlay>{active ? <KanbanCard p={active} canEdit={canEdit} showFinancials={showFinancials} overlay /> : null}</DragOverlay>
    </DndContext>
  );
}
