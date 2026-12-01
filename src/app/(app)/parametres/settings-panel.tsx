"use client";
import { Database, Monitor, PanelLeftClose, Sun } from "lucide-react";
import { usePreferences } from "@/components/layout/preferences-provider";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { toast } from "@/components/ui/toaster";
import { PERIODS, type Period } from "@/lib/preferences/shared";

interface Account {
  fullName: string;
  email: string;
  role: string;
  company: string;
  mode: "supabase" | "demo";
  scope?: string;
}

function Row({ icon: Icon, title, description, control }: { icon: typeof Sun; title: string; description: string; control: React.ReactNode }) {
  return (
    <div className="flex items-center gap-4 rounded-[14px] border border-white/70 bg-white/45 p-4">
      <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-[12px] bg-primary/[0.12] text-primary-dark">
        <Icon className="size-5" aria-hidden />
      </span>
      <div className="min-w-0 flex-1">
        <p className="text-sm font-semibold text-ink">{title}</p>
        <p className="text-xs text-ink-2">{description}</p>
      </div>
      {control}
    </div>
  );
}

export function SettingsPanel({ account }: { account: Account }) {
  const { sunMode, setSunMode, sidebarCollapsed, setSidebarCollapsed, period, setPeriod } = usePreferences();
  return (
    <div className="grid gap-4 lg:grid-cols-[1fr_380px]">
      <Card>
        <CardHeader>
          <div>
            <CardTitle>Affichage</CardTitle>
            <CardDescription>Ces préférences sont mémorisées sur cet appareil.</CardDescription>
          </div>
        </CardHeader>
        <CardContent className="space-y-3">
          <Row
            icon={Sun}
            title="Mode plein soleil"
            description="Verre plus opaque et contraste renforcé pour l'usage en extérieur."
            control={
              <Switch
                checked={sunMode}
                aria-label="Mode plein soleil"
                onCheckedChange={(v) => {
                  setSunMode(v);
                  toast.success(v ? "Mode plein soleil activé" : "Mode plein soleil désactivé");
                }}
              />
            }
          />
          <Row
            icon={PanelLeftClose}
            title="Barre latérale repliée"
            description="N'afficher que les icônes de navigation sur ordinateur."
            control={<Switch checked={sidebarCollapsed} aria-label="Barre latérale repliée" onCheckedChange={setSidebarCollapsed} />}
          />
          <Row
            icon={Monitor}
            title="Période par défaut"
            description="Période utilisée par les indicateurs du tableau de bord."
            control={
              <Select value={period} onValueChange={(v) => setPeriod(v as Period)}>
                <SelectTrigger className="w-44" aria-label="Période par défaut">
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
            }
          />
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle>Compte</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center gap-3">
            <Avatar name={account.fullName} size={52} />
            <div className="min-w-0">
              <p className="truncate font-semibold text-ink">{account.fullName}</p>
              <p className="truncate text-sm text-ink-2">{account.email}</p>
            </div>
          </div>
          <dl className="mt-5 space-y-3 text-sm">
            <div className="flex justify-between gap-3">
              <dt className="text-ink-2">Rôle</dt>
              <dd className="font-medium text-ink">{account.role}</dd>
            </div>
            {account.scope && (
              <div className="flex justify-between gap-3">
                <dt className="text-ink-2">Périmètre</dt>
                <dd className="text-right font-medium text-ink">{account.scope}</dd>
              </div>
            )}
            <div className="flex justify-between gap-3">
              <dt className="text-ink-2">Entreprise</dt>
              <dd className="font-medium text-ink">{account.company}</dd>
            </div>
            <div className="flex items-center justify-between gap-3">
              <dt className="flex items-center gap-1.5 text-ink-2">
                <Database className="size-3.5" aria-hidden /> Backend
              </dt>
              <dd>
                <Badge tone={account.mode === "supabase" ? "success" : "accent"} dot>
                  {account.mode === "supabase" ? "Supabase" : "Mode démo"}
                </Badge>
              </dd>
            </div>
          </dl>
        </CardContent>
      </Card>
    </div>
  );
}
