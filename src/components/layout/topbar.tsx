"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import {
  Bell,
  CalendarDays,
  Cloud,
  CloudFog,
  CloudLightning,
  CloudRain,
  CloudSnow,
  LogOut,
  Menu,
  Palette,
  Search,
  Settings,
  Sun,
  SunMedium,
  Wind,
} from "lucide-react";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { SheetContent } from "@/components/ui/dialog";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Logo } from "@/components/brand/logo";
import { getNotifications, type NotificationItem } from "@/app/(app)/notification-actions";
import { PERIODS, type Period } from "@/lib/preferences/shared";
import { cn } from "@/lib/utils";
import { logout } from "@/app/(auth)/login/actions";
import { useCommandPalette } from "./command-palette";
import { usePreferences } from "./preferences-provider";
import { NavLinks } from "./sidebar";
import type { ShellUser } from "./types";

export interface WeatherProps {
  temperature: number;
  windKmh: number;
  label: string;
  kind: "sun" | "cloud" | "rain" | "storm" | "snow" | "fog";
  place: string;
}

const WEATHER_ICON = { sun: SunMedium, cloud: Cloud, rain: CloudRain, storm: CloudLightning, snow: CloudSnow, fog: CloudFog } as const;

function WeatherChip({ weather }: { weather: WeatherProps | null }) {
  if (!weather) {
    return (
      <span className="hidden items-center gap-2 rounded-[12px] px-2 text-sm text-ink-2 xl:inline-flex" title="Météo indisponible">
        <Cloud className="size-4" aria-hidden /> Météo indisponible
      </span>
    );
  }
  const Icon = WEATHER_ICON[weather.kind];
  const windy = weather.windKmh > 60;
  return (
    <span
      className="hidden items-center gap-2 rounded-[12px] border border-white/70 bg-white/50 px-3 py-1.5 text-sm xl:inline-flex"
      title={`${weather.label} · vent ${weather.windKmh} km/h`}
    >
      <Icon className={cn("size-4", weather.kind === "sun" ? "text-accent" : "text-primary")} aria-hidden />
      <span className="num font-semibold text-ink">{weather.temperature}°</span>
      <span className="text-ink-2">{weather.place}</span>
      {windy && (
        <Badge tone="warning" className="ml-1">
          <Wind /> {weather.windKmh} km/h
        </Badge>
      )}
    </span>
  );
}

const NOTIF_DOT = { danger: "bg-danger", warning: "bg-warning", primary: "bg-primary", success: "bg-success" } as const;

function Notifications() {
  const [read, setRead] = useState<Set<string>>(new Set());
  const [items, setItems] = useState<NotificationItem[] | null>(null);
  useEffect(() => {
    getNotifications()
      .then(setItems)
      .catch(() => setItems([]));
  }, []);
  const list = items ?? [];
  const unread = list.filter((n) => !read.has(n.id)).length;
  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button variant="ghost" size="icon" aria-label={`Notifications (${unread} non lues)`} className="relative">
          <Bell className="!size-5" />
          {unread > 0 && (
            <span className="num absolute right-1.5 top-1.5 inline-flex min-w-[18px] items-center justify-center rounded-full bg-danger px-1 text-[10px] font-bold leading-[18px] text-white ring-2 ring-white">
              {unread}
            </span>
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-[min(380px,calc(100vw-1.5rem))] p-0">
        <div className="flex items-center justify-between border-b border-ink/[0.07] px-4 py-3">
          <p className="font-display text-sm font-semibold">Notifications</p>
          <button
            type="button"
            className="text-xs font-medium text-primary hover:underline"
            onClick={() => setRead(new Set(list.map((n) => n.id)))}
          >
            Tout marquer comme lu
          </button>
        </div>
        <ul className="max-h-96 overflow-y-auto p-1.5">
          {items === null && <li className="p-4 text-sm text-ink-2">Chargement…</li>}
          {items !== null && list.length === 0 && <li className="p-4 text-sm text-ink-2">Aucune notification — tout est sous contrôle.</li>}
          {list.map((n) => (
            <li key={n.id}>
              <Link
                href={n.href}
                onClick={() => setRead((s) => new Set(s).add(n.id))}
                className="flex gap-3 rounded-[12px] p-2.5 transition-colors hover:bg-white/70"
              >
                <span className={cn("mt-1.5 size-2 shrink-0 rounded-full", read.has(n.id) ? "bg-ink/15" : NOTIF_DOT[n.tone])} aria-hidden />
                <span className="min-w-0">
                  <span className={cn("block text-sm", read.has(n.id) ? "text-ink-2" : "font-semibold text-ink")}>{n.title}</span>
                  <span className="block text-xs text-ink-2">{n.body}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </PopoverContent>
    </Popover>
  );
}

function UserMenu({ user }: { user: ShellUser }) {
  const { sunMode, setSunMode } = usePreferences();
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button type="button" className="flex items-center gap-2.5 rounded-[14px] p-1 pr-2 transition-colors hover:bg-white/60" aria-label="Menu utilisateur">
          <Avatar name={user.fullName} size={36} />
          <span className="hidden text-left leading-tight md:block">
            <span className="block text-sm font-semibold text-ink">{user.fullName}</span>
            <span className="block text-xs text-ink-2">{user.roleLabel}</span>
          </span>
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent className="w-64">
        <DropdownMenuLabel>
          <span className="block text-sm font-semibold text-ink">{user.fullName}</span>
          <span className="block font-normal">{user.email}</span>
          {user.scopeLabel && <span className="mt-1 block font-normal text-primary-dark">{user.scopeLabel}</span>}
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem
          onSelect={(e) => {
            e.preventDefault();
            setSunMode(!sunMode);
          }}
        >
          <Sun /> Mode plein soleil
          <Switch checked={sunMode} className="ml-auto" tabIndex={-1} aria-hidden />
        </DropdownMenuItem>
        <DropdownMenuItem asChild>
          <Link href="/parametres">
            <Settings /> Paramètres
          </Link>
        </DropdownMenuItem>
        <DropdownMenuItem asChild>
          <Link href="/design-system">
            <Palette /> Design system
          </Link>
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem onSelect={() => void logout()} className="text-danger-dark [&_svg]:text-danger-dark">
          <LogOut /> Se déconnecter
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export function Topbar({ user, weather }: { user: ShellUser; weather: WeatherProps | null }) {
  const palette = useCommandPalette();
  const { period, setPeriod } = usePreferences();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="glass-strong sticky top-3 z-20 !bg-white/80 mx-3 mt-3 flex h-16 items-center gap-2 rounded-[20px] px-3 lg:ml-3 lg:px-4">
      <DialogPrimitive.Root open={mobileOpen} onOpenChange={setMobileOpen}>
        <DialogPrimitive.Trigger asChild>
          <Button variant="ghost" size="icon" className="lg:hidden" aria-label="Ouvrir le menu">
            <Menu className="!size-5" />
          </Button>
        </DialogPrimitive.Trigger>
        <SheetContent side="left" aria-describedby={undefined}>
          <DialogPrimitive.Title className="sr-only">Menu</DialogPrimitive.Title>
          <div className="flex h-16 items-center px-5">
            <Logo />
          </div>
          <div className="flex-1 overflow-y-auto px-3 pb-6">
            <NavLinks role={user.role} onNavigate={() => setMobileOpen(false)} />
          </div>
        </SheetContent>
      </DialogPrimitive.Root>

      <button
        type="button"
        onClick={palette.open}
        className="flex h-10 min-w-0 flex-1 items-center gap-2.5 rounded-[12px] border border-ink/[0.08] bg-white/55 px-3 text-sm text-ink-2 transition-colors hover:bg-white/80 md:max-w-md"
        aria-label="Rechercher (Ctrl+K)"
      >
        <Search className="size-4 shrink-0" aria-hidden />
        <span className="truncate">Rechercher…</span>
        <kbd className="ml-auto hidden rounded-md border border-ink/10 bg-white/80 px-1.5 py-0.5 text-[11px] font-medium sm:inline">⌘K</kbd>
      </button>

      <div className="ml-auto flex items-center gap-1.5 sm:gap-2">
        <WeatherChip weather={weather} />
        <div className="hidden md:block">
          <Select value={period} onValueChange={(v) => setPeriod(v as Period)}>
            <SelectTrigger className="h-10 w-[172px] bg-white/50" aria-label="Période">
              <CalendarDays className="size-4 text-ink-2" aria-hidden />
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {PERIODS.map((p) => (
                <SelectItem key={p.value} value={p.value}>
                  {p.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <Notifications />
        <UserMenu user={user} />
      </div>
    </header>
  );
}
