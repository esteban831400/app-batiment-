import { Sidebar } from "@/components/layout/sidebar";
import { Topbar } from "@/components/layout/topbar";
import { MobileBar } from "@/components/layout/mobile-bar";
import { CommandPaletteProvider } from "@/components/layout/command-palette";
import { PreferencesProvider } from "@/components/layout/preferences-provider";
import { TooltipProvider } from "@/components/ui/tooltip";
import type { ShellUser } from "@/components/layout/types";
import { requireUser } from "@/lib/auth/session";
import { ROLE_LABELS } from "@/lib/auth/roles";
import { getPreferences } from "@/lib/preferences/server";
import { getCurrentWeather } from "@/lib/weather/open-meteo";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const [user, prefs, weather] = await Promise.all([requireUser(), getPreferences(), getCurrentWeather()]);
  const shellUser: ShellUser = {
    fullName: user.fullName,
    email: user.email,
    role: user.role,
    roleLabel: ROLE_LABELS[user.role],
    title: user.title,
    scopeLabel: user.scopeLabel,
    companyName: user.companyName,
    mode: user.mode,
  };

  return (
    <PreferencesProvider initial={prefs}>
      <TooltipProvider>
        <CommandPaletteProvider role={user.role}>
          <div className="flex min-h-dvh">
            <Sidebar role={user.role} companyName={user.companyName} />
            <div className="flex min-w-0 flex-1 flex-col">
              <Topbar
                user={shellUser}
                weather={weather && { temperature: weather.temperature, windKmh: weather.windKmh, label: weather.label, kind: weather.kind, place: weather.place }}
              />
              <main id="main" className="mx-auto w-full max-w-[1600px] flex-1 px-3 pb-28 pt-6 sm:px-5 lg:px-6 lg:pb-10">
                {children}
              </main>
            </div>
          </div>
          <MobileBar role={user.role} />
        </CommandPaletteProvider>
      </TooltipProvider>
    </PreferencesProvider>
  );
}
