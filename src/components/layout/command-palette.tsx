"use client";
import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Command } from "cmdk";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import { Building2, FileText, HardHat, LogOut, Palette, Plus, Search, Sun, UserRound, type LucideIcon } from "lucide-react";
import type { SearchEntry, SearchKind } from "@/lib/search/types";
import { getSearchIndex } from "@/app/(app)/search-actions";
import { canAccess } from "@/lib/auth/permissions";
import type { Role } from "@/lib/auth/roles";
import { NAVIGATION } from "@/lib/nav/navigation";
import { DialogOverlay } from "@/components/ui/dialog";
import { usePreferences } from "./preferences-provider";
import { logout } from "@/app/(auth)/login/actions";

const KIND_META: Record<SearchKind, { label: string; icon: LucideIcon; module: Parameters<typeof canAccess>[1] }> = {
  chantier: { label: "Chantiers", icon: Building2, module: "chantiers" },
  client: { label: "Clients", icon: UserRound, module: "commercial" },
  facture: { label: "Factures", icon: FileText, module: "facturation" },
  salarie: { label: "Salariés", icon: HardHat, module: "equipes" },
};

const PaletteCtx = createContext<{ open: () => void } | null>(null);
export function useCommandPalette() {
  const v = useContext(PaletteCtx);
  if (!v) throw new Error("useCommandPalette hors provider");
  return v;
}

const itemCls =
  "flex cursor-pointer select-none items-center gap-3 rounded-[12px] px-3 py-2.5 text-sm text-ink outline-none data-[selected=true]:bg-primary/10 [&_svg]:size-4 [&_svg]:text-ink-2";
const groupCls = "[&_[cmdk-group-heading]]:px-3 [&_[cmdk-group-heading]]:pb-1 [&_[cmdk-group-heading]]:pt-3 [&_[cmdk-group-heading]]:text-[11px] [&_[cmdk-group-heading]]:font-semibold [&_[cmdk-group-heading]]:uppercase [&_[cmdk-group-heading]]:tracking-wider [&_[cmdk-group-heading]]:text-ink-3-aa";

export function CommandPaletteProvider({ role, children }: { role: Role; children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  const [index, setIndex] = useState<SearchEntry[] | null>(null);
  const router = useRouter();

  useEffect(() => {
    if (!open || index) return;
    getSearchIndex()
      .then(setIndex)
      .catch(() => setIndex([]));
  }, [open, index]);
  const { sunMode, setSunMode } = usePreferences();

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key.toLowerCase() === "k" && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        setOpen((o) => !o);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const run = useCallback(
    (fn: () => void) => {
      setOpen(false);
      fn();
    },
    [],
  );

  const nav = NAVIGATION.filter((n) => canAccess(role, n.key));
  const entries = (index ?? []).filter((e) => canAccess(role, KIND_META[e.kind].module));
  const kinds = (Object.keys(KIND_META) as SearchKind[]).filter((k) => entries.some((e) => e.kind === k));

  return (
    <PaletteCtx.Provider value={{ open: () => setOpen(true) }}>
      {children}
      <DialogPrimitive.Root open={open} onOpenChange={setOpen}>
        <DialogPrimitive.Portal>
          <DialogOverlay />
          <DialogPrimitive.Content
            className="glass-strong fixed left-1/2 top-[12vh] z-50 w-[calc(100vw-2rem)] max-w-xl -translate-x-1/2 overflow-hidden rounded-[22px] data-[state=open]:animate-[pop-in_200ms_ease-out]"
            aria-describedby={undefined}
          >
            <DialogPrimitive.Title className="sr-only">Recherche et actions rapides</DialogPrimitive.Title>
            <Command label="Recherche globale" loop>
              <div className="flex items-center gap-3 border-b border-ink/[0.07] px-4">
                <Search className="size-5 text-ink-2" aria-hidden />
                <Command.Input
                  autoFocus
                  placeholder="Rechercher un chantier, client, facture, salarié…"
                  className="h-14 flex-1 bg-transparent text-base text-ink outline-none placeholder:text-ink-3 focus-visible:outline-none"
                />
                <kbd className="rounded-md border border-ink/10 bg-white/70 px-1.5 py-0.5 text-[11px] font-medium text-ink-2">Échap</kbd>
              </div>
              <Command.List className="max-h-[60vh] overflow-y-auto p-2">
                {index === null && <Command.Loading><p className="px-3 py-3 text-sm text-ink-2">Chargement de l&apos;index…</p></Command.Loading>}
                <Command.Empty className="px-3 py-10 text-center text-sm text-ink-2">Aucun résultat.</Command.Empty>

                {kinds.map((k) => {
                  const meta = KIND_META[k];
                  const Icon = meta.icon;
                  return (
                    <Command.Group key={k} heading={meta.label} className={groupCls}>
                      {entries
                        .filter((e) => e.kind === k)
                        .map((e) => (
                          <Command.Item key={e.id} value={`${e.title} ${e.subtitle}`} onSelect={() => run(() => router.push(e.href))} className={itemCls}>
                            <Icon aria-hidden />
                            <span className="min-w-0 flex-1">
                              <span className="block truncate font-medium">{e.title}</span>
                              <span className="block truncate text-xs text-ink-2">{e.subtitle}</span>
                            </span>
                          </Command.Item>
                        ))}
                    </Command.Group>
                  );
                })}

                <Command.Group heading="Actions rapides" className={groupCls}>
                  {canAccess(role, "commercial") && (
                    <Command.Item value="nouveau devis" onSelect={() => run(() => router.push("/commercial?new=quote"))} className={itemCls}>
                      <Plus aria-hidden /> Nouveau devis
                    </Command.Item>
                  )}
                  {canAccess(role, "chantiers") && role !== "client" && (
                    <Command.Item value="nouveau chantier" onSelect={() => run(() => router.push("/chantiers?new=1"))} className={itemCls}>
                      <Plus aria-hidden /> Nouveau chantier
                    </Command.Item>
                  )}
                  <Command.Item value="mode plein soleil" onSelect={() => run(() => setSunMode(!sunMode))} className={itemCls}>
                    <Sun aria-hidden /> {sunMode ? "Désactiver" : "Activer"} le mode plein soleil
                  </Command.Item>
                  <Command.Item value="design system" onSelect={() => run(() => router.push("/design-system"))} className={itemCls}>
                    <Palette aria-hidden /> Ouvrir le design system
                  </Command.Item>
                  <Command.Item value="se déconnecter" onSelect={() => run(() => void logout())} className={itemCls}>
                    <LogOut aria-hidden /> Se déconnecter
                  </Command.Item>
                </Command.Group>

                <Command.Group heading="Aller à" className={groupCls}>
                  {nav.map((n) => {
                    const Icon = n.icon;
                    return (
                      <Command.Item key={n.key} value={`aller ${n.label}`} onSelect={() => run(() => router.push(n.href))} className={itemCls}>
                        <Icon aria-hidden /> {n.label}
                      </Command.Item>
                    );
                  })}
                </Command.Group>
              </Command.List>
            </Command>
          </DialogPrimitive.Content>
        </DialogPrimitive.Portal>
      </DialogPrimitive.Root>
    </PaletteCtx.Provider>
  );
}
