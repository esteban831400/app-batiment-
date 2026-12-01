import type { Metadata } from "next";
import { ModuleRoadmap } from "@/components/layout/module-roadmap";
import { requireUser } from "@/lib/auth/session";
import { navItem } from "@/lib/nav/navigation";

const item = navItem("planning");
export const metadata: Metadata = { title: item.label };

export default async function Page() {
  await requireUser("planning");
  return <ModuleRoadmap item={item} />;
}
