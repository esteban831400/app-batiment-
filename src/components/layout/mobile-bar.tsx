"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { canAccess } from "@/lib/auth/permissions";
import type { Role } from "@/lib/auth/roles";
import { NAVIGATION } from "@/lib/nav/navigation";
import { cn } from "@/lib/utils";

/** Barre d'actions en bas d'écran (thumb zone), boutons ≥ 48 px — mobile uniquement. */
export function MobileBar({ role }: { role: Role }) {
  const pathname = usePathname();
  const items = NAVIGATION.filter((n) => canAccess(role, n.key) && n.key !== "parametres").slice(0, 4);
  return (
    <nav
      aria-label="Navigation rapide"
      className="glass-strong !bg-white/85 fixed inset-x-3 bottom-3 z-30 flex h-[68px] items-stretch justify-around rounded-[22px] px-1 pb-[env(safe-area-inset-bottom)] lg:hidden"
    >
      {items.map((it) => {
        const Icon = it.icon;
        const active = pathname.startsWith(it.href);
        return (
          <Link
            key={it.key}
            href={it.href}
            aria-current={active ? "page" : undefined}
            className={cn(
              "flex min-h-12 min-w-16 flex-1 flex-col items-center justify-center gap-1 rounded-[16px] text-[11px] font-medium transition-colors",
              active ? "text-primary-dark" : "text-ink-2",
            )}
          >
            <span className={cn("flex h-8 w-12 items-center justify-center rounded-full transition-colors", active && "bg-primary/[0.12]")}>
              <Icon className="size-5" aria-hidden />
            </span>
            <span className="max-w-full truncate px-1">{it.label.split(" ")[0]}</span>
          </Link>
        );
      })}
    </nav>
  );
}
