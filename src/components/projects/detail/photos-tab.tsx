"use client";
import { useMemo, useState } from "react";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import { ChevronLeft, ChevronRight, Columns2, MapPin, MessageSquarePlus } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { EmptyState } from "@/components/ui/empty-state";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "@/components/ui/toaster";
import { PHOTO_TAG, type PhotoTag } from "@/lib/domain/enums";
import { fmtDateTime, fmtMonth } from "@/lib/format";
import { cn } from "@/lib/utils";
import { PhotoPlaceholder } from "../photo-placeholder";

export interface PhotoItem {
  id: string; seed: number; tag: PhotoTag; caption: string; takenAt: string; lotId: string | null; author: string; lat: number | null; lng: number | null;
  annotations: { x: number; y: number; text: string }[] | null; pairId: string | null; sharedWithClient: boolean;
}

const ALL = "__all__";

function BeforeAfter({ before, after }: { before: PhotoItem; after: PhotoItem }) {
  const [pos, setPos] = useState(50);
  return (
    <div className="space-y-3">
      <div className="relative aspect-[4/3] w-full overflow-hidden rounded-[16px]">
        <PhotoPlaceholder seed={after.seed} tag={after.tag} className="absolute inset-0" label={`Après : ${after.caption}`} />
        <div className="absolute inset-0" style={{ clipPath: `inset(0 ${100 - pos}% 0 0)` }}>
          <PhotoPlaceholder seed={before.seed} tag={before.tag} className="absolute inset-0 grayscale-[35%]" label={`Avant : ${before.caption}`} />
        </div>
        <div className="absolute inset-y-0 w-0.5 bg-white shadow" style={{ left: `${pos}%` }} />
        <Badge className="absolute left-3 top-3 bg-white/85">Avant</Badge>
        <Badge className="absolute right-3 top-3 bg-white/85" tone="success">Après</Badge>
      </div>
      <input type="range" min={0} max={100} value={pos} onChange={(e) => setPos(Number(e.target.value))} className="w-full accent-[#2F7BF6]" aria-label="Curseur avant / après" />
    </div>
  );
}

export function PhotosTab({ photos, lots }: { photos: PhotoItem[]; lots: { id: string; code: string; name: string }[] }) {
  const [tag, setTag] = useState(ALL);
  const [lot, setLot] = useState(ALL);
  const [month, setMonth] = useState(ALL);
  const [index, setIndex] = useState<number | null>(null);
  const [compare, setCompare] = useState<[PhotoItem, PhotoItem] | null>(null);
  const [notes, setNotes] = useState<Record<string, { x: number; y: number; text: string }[]>>({});

  const months = useMemo(() => [...new Set(photos.map((p) => p.takenAt.slice(0, 7)))].sort().reverse(), [photos]);
  const filtered = photos.filter((p) => (tag === ALL || p.tag === tag) && (lot === ALL || p.lotId === lot) && (month === ALL || p.takenAt.startsWith(month)));
  const pairs = photos.filter((p) => p.tag === "avant" && p.pairId).map((b) => [b, photos.find((x) => x.id === b.pairId)] as const).filter((x): x is readonly [PhotoItem, PhotoItem] => Boolean(x[1]));
  const current = index != null ? filtered[index] : null;

  if (photos.length === 0) return <Card><EmptyState illustration="site" title="Aucune photo" description="Les photos prises depuis le mobile sont horodatées et géolocalisées automatiquement." /></Card>;

  const sel = (value: string, set: (v: string) => void, label: string, options: { value: string; label: string }[]) => (
    <Select value={value} onValueChange={set}>
      <SelectTrigger className="h-9 w-auto min-w-40" aria-label={label}><SelectValue /></SelectTrigger>
      <SelectContent>
        <SelectItem value={ALL}>{label} : tous</SelectItem>
        {options.map((o) => <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>)}
      </SelectContent>
    </Select>
  );

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        {sel(tag, setTag, "Type", PHOTO_TAG.values.map((v) => ({ value: v, label: PHOTO_TAG.label[v] })))}
        {sel(lot, setLot, "Lot", lots.map((l) => ({ value: l.id, label: `${l.code} · ${l.name}` })))}
        {sel(month, setMonth, "Mois", months.map((m) => ({ value: m, label: fmtMonth(m) })))}
        <span className="text-sm text-ink-2"><span className="num font-semibold text-ink">{filtered.length}</span> photo(s)</span>
        {pairs.length > 0 && (
          <Button variant="glass" size="sm" className="ml-auto" onClick={() => setCompare([pairs[0]![0], pairs[0]![1]])}>
            <Columns2 /> Comparer avant / après
          </Button>
        )}
      </div>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6">
        {filtered.slice(0, 120).map((p, i) => (
          <button key={p.id} onClick={() => setIndex(i)} className="glass glass-hover group overflow-hidden rounded-[16px] text-left">
            <PhotoPlaceholder seed={p.seed} tag={p.tag} label={p.caption} className="aspect-[4/3] w-full" />
            <div className="p-2.5">
              <p className="truncate text-xs font-medium text-ink">{p.caption}</p>
              <p className="truncate text-[11px] text-ink-2">{fmtDateTime(p.takenAt)}</p>
            </div>
          </button>
        ))}
      </div>
      {filtered.length > 120 && <p className="text-center text-sm text-ink-2">120 premières photos affichées — affinez avec les filtres.</p>}

      <DialogPrimitive.Root open={current != null} onOpenChange={(o) => !o && setIndex(null)}>
        {current && (
          <DialogContent className="max-w-3xl">
            <DialogTitle>{current.caption}</DialogTitle>
            <DialogDescription>
              {fmtDateTime(current.takenAt)} · {current.author}
              {current.lat != null && <> · <MapPin className="inline size-3.5" aria-hidden /> {current.lat.toFixed(4)}, {current.lng?.toFixed(4)}</>}
            </DialogDescription>
            <div
              className="relative mt-4 aspect-[4/3] w-full cursor-crosshair overflow-hidden rounded-[16px]"
              onClick={(e) => {
                const r = e.currentTarget.getBoundingClientRect();
                const x = (e.clientX - r.left) / r.width;
                const y = (e.clientY - r.top) / r.height;
                setNotes((n) => ({ ...n, [current.id]: [...(n[current.id] ?? []), { x, y, text: `Note ${(n[current.id]?.length ?? 0) + 1}` }] }));
                toast.success("Annotation ajoutée");
              }}
            >
              <PhotoPlaceholder seed={current.seed} tag={current.tag} className="absolute inset-0" />
              {[...(current.annotations ?? []), ...(notes[current.id] ?? [])].map((a, i) => (
                <span key={i} className="absolute -translate-x-1/2 -translate-y-1/2" style={{ left: `${a.x * 100}%`, top: `${a.y * 100}%` }}>
                  <span className="flex size-7 items-center justify-center rounded-full border-2 border-white bg-danger text-xs font-bold text-white shadow-lg">{i + 1}</span>
                  <span className="absolute left-8 top-0 whitespace-nowrap rounded-md bg-ink/85 px-2 py-0.5 text-xs text-white">{a.text}</span>
                </span>
              ))}
            </div>
            <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
              <div className="flex gap-2">
                <Badge tone={PHOTO_TAG.tone[current.tag]}>{PHOTO_TAG.label[current.tag]}</Badge>
                {current.sharedWithClient && <Badge tone="primary">Partagée au client</Badge>}
                <span className="flex items-center gap-1 text-xs text-ink-2"><MessageSquarePlus className="size-3.5" aria-hidden /> Cliquez sur la photo pour annoter</span>
              </div>
              <div className="flex gap-2">
                <Button variant="glass" size="icon-sm" aria-label="Photo précédente" disabled={index === 0} onClick={() => setIndex((i) => (i ?? 1) - 1)}><ChevronLeft /></Button>
                <Button variant="glass" size="icon-sm" aria-label="Photo suivante" disabled={index === filtered.length - 1} onClick={() => setIndex((i) => (i ?? 0) + 1)}><ChevronRight /></Button>
              </div>
            </div>
          </DialogContent>
        )}
      </DialogPrimitive.Root>

      <DialogPrimitive.Root open={compare != null} onOpenChange={(o) => !o && setCompare(null)}>
        {compare && (
          <DialogContent className="max-w-3xl">
            <DialogTitle>Avant / après</DialogTitle>
            <DialogDescription>{compare[0].caption} → {compare[1].caption}</DialogDescription>
            <div className="mt-4"><BeforeAfter before={compare[0]} after={compare[1]} /></div>
            {pairs.length > 1 && (
              <div className="mt-3 flex flex-wrap gap-2">
                {pairs.map(([b, a]) => (
                  <button key={b.id} onClick={() => setCompare([b, a])} className={cn("rounded-full border px-3 py-1 text-xs", compare[0].id === b.id ? "border-primary bg-primary/10 text-primary-dark" : "border-ink/10")}>
                    {fmtMonth(b.takenAt)} → {fmtMonth(a.takenAt)}
                  </button>
                ))}
              </div>
            )}
          </DialogContent>
        )}
      </DialogPrimitive.Root>
    </div>
  );
}
