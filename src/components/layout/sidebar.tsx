"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import { ChevronsLeft, ChevronsRight } from "lucide-react";
import { Logo } from "@/components/brand/logo";
import { Tooltip } from "@/components/ui/tooltip";
import { canAccess } from "@/lib/auth/permissions";
import type { Role } from "@/lib/auth/roles";
import { NAVIGATION, SECTION_LABELS, type NavItem } from "@/lib/nav/navigation";
import { cn } from "@/lib/utils";
import { usePreferences } from "./preferences-provider";

export function visibleNav(role: Role) {
  return NAVIGATION.filter((n) => canAccess(role, n.key));
}

function groupBySection(items: NavItem[]) {
  const groups = new Map<NavItem["section"], NavItem[]>();
  for (const it of items) groups.set(it.section, [...(groups.get(it.section) ?? []), it]);
  return [...groups.entries()];
}

export function NavLinks({ role, collapsed, onNavigate }: { role: Role; collapsed?: boolean; onNavigate?: () => void }) {
  const pathname = usePathname();
  return (
    <nav aria-label="Navigation principale" className="flex flex-col gap-4">
      {groupBySection(visibleNav(role)).map(([section, items]) => (
        <div key={section}>
          {!collapsed && <p className="mb-1.5 px-3 text-[11px] font-semibold uppercase tracking-wider text-ink-3-aa">{SECTION_LABELS[section]}</p>}
          <ul className="flex flex-col gap-0.5">
            {items.map((item) => {
              const active = pathname === item.href || pathname.startsWith(item.href + "/");
              const Icon = item.icon;
              return (
                <li key={item.key}>
                  <Tooltip content={item.label} side="right" disabled={!collapsed}>
                    <Link
                      href={item.href}
                      onClick={onNavigate}
                      aria-current={active ? "page" : undefined}
                      className={cn(
                        "group relative flex h-10 items-center gap-3 rounded-[12px] px-3 text-sm font-medium transition-colors duration-200",
                        collapsed && "justify-center px-0",
                        active ? "text-primary-dark" : "text-ink-2 hover:bg-white/60 hover:text-ink",
                      )}
                    >
                      {active && (
                        <motion.span
                          layoutId="nav-active"
                          className="absolute inset-0 rounded-[12px] border border-white/90 bg-white/85 shadow-[0_4px_14px_rgba(47,123,246,0.12)]"
                          transition={{ type: "spring", stiffness: 500, damping: 40 }}
                        />
                      )}
                      <Icon className={cn("relative size-[18px] shrink-0", active && "text-primary")} aria-hidden />
                      {!collapsed && <span className="relative truncate">{item.label}</span>}
                      {collapsed && <span className="sr-only">{item.label}</span>}
                    </Link>
                  </Tooltip>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </nav>
  );
}

export function Sidebar({ role, companyName }: { role: Role; companyName: string }) {
  const { sidebarCollapsed: collapsed, setSidebarCollapsed } = usePreferences();
  return (
    <aside
      className={cn(
        "glass-strong sticky top-3 z-30 m-3 mr-0 hidden h-[calc(100dvh-1.5rem)] shrink-0 flex-col rounded-[24px] transition-[width] duration-300 ease-out lg:flex",
        collapsed ? "w-[76px]" : "w-[260px]",
      )}
    >
      <div className={cn("flex h-16 items-center px-4", collapsed && "justify-center px-0")}>
        <Link href="/dashboard" aria-label="BâtiCore — accueil">
          <Logo collapsed={collapsed} />
        </Link>
      </div>
      {!collapsed && (
        <div className="mx-4 mb-3 rounded-[12px] border border-white/70 bg-white/50 px-3 py-2">
          <p className="text-[11px] font-medium text-ink-3-aa">Entreprise</p>
          <p className="truncate text-sm font-semibold text-ink">{companyName}</p>
        </div>
      )}
      <div className={cn("flex-1 overflow-y-auto px-3 pb-3", collapsed && "px-2")}>
        <NavLinks role={role} collapsed={collapsed} />
      </div>
      <div className="border-t border-white/70 p-3">
        <button
          type="button"
          onClick={() => setSidebarCollapsed(!collapsed)}
          className={cn(
            "flex h-10 w-full items-center gap-3 rounded-[12px] px-3 text-sm font-medium text-ink-2 transition-colors hover:bg-white/60 hover:text-ink",
            collapsed && "justify-center px-0",
          )}
          aria-label={collapsed ? "Déplier la barre latérale" : "Replier la barre latérale"}
        >
          {collapsed ? <ChevronsRight className="size-[18px]" /> : <ChevronsLeft className="size-[18px]" />}
          {!collapsed && "Replier"}
        </button>
      </div>
    </aside>
  );
}
