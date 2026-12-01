import type { Metadata } from "next";
import { ModuleRoadmap } from "@/components/layout/module-roadmap";
import { requireUser } from "@/lib/auth/session";
import { navItem } from "@/lib/nav/navigation";

const item = navItem("automatisations");
export const metadata: Metadata = { title: item.label };

export default async function Page() {
  await requireUser("automatisations");
  return <ModuleRoadmap item={item} />;
}
