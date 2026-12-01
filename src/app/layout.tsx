import type { Metadata, Viewport } from "next";
import { cookies } from "next/headers";
import "./globals.css";
import { AnimatedBackground } from "@/components/brand/animated-background";
import { Toaster } from "@/components/ui/toaster";
import { PREF_COOKIES } from "@/lib/preferences/shared";

export const metadata: Metadata = {
  title: { default: "BâtiCore — Pilotage BTP 360°", template: "%s · BâtiCore" },
  description: "Gestion complète d'entreprise du BTP : chantiers, devis, situations, planning, équipes, sous-traitants, QSE.",
  applicationName: "BâtiCore",
  icons: { icon: "/icon.svg" },
};

export const viewport: Viewport = {
  themeColor: "#F4F8FF",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const sun = (await cookies()).get(PREF_COOKIES.sun)?.value === "1";
  return (
    <html lang="fr" data-sun={sun ? "on" : "off"}>
      <body>
        <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-lg focus:bg-white focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:shadow-lg">
          Aller au contenu
        </a>
        <AnimatedBackground />
        {children}
        <Toaster />
      </body>
    </html>
  );
}
