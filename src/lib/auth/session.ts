import "server-only";
import { cache } from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { env, isSupabaseConfigured } from "@/lib/env";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { findDemoUser } from "./demo-users";
import { isRole, type Role } from "./roles";
import { SESSION_COOKIE, verifySession } from "./token";
import { canAccess, type ModuleKey } from "./permissions";

export interface CurrentUser {
  id: string;
  email: string;
  fullName: string;
  role: Role;
  title: string;
  scopeLabel?: string;
  companyName: string;
  mode: "supabase" | "demo";
}

const COMPANY_NAME = "Batisud Construction";

export const getCurrentUser = cache(async (): Promise<CurrentUser | null> => {
  if (isSupabaseConfigured) {
    const supabase = await createSupabaseServerClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return null;
    const role = user.app_metadata?.role;
    if (!isRole(role)) return null;
    const { data: profile } = await supabase
      .from("users")
      .select("full_name, title, companies(name)")
      .eq("id", user.id)
      .maybeSingle<{ full_name: string; title: string | null; companies: { name: string } | null }>();
    return {
      id: user.id,
      email: user.email ?? "",
      fullName: profile?.full_name ?? user.email ?? "Utilisateur",
      role,
      title: profile?.title ?? "",
      companyName: profile?.companies?.name ?? COMPANY_NAME,
      mode: "supabase",
    };
  }

  const store = await cookies();
  const payload = await verifySession(store.get(SESSION_COOKIE)?.value, env.demoSecret);
  if (!payload) return null;
  const demo = findDemoUser(payload.sub);
  return {
    id: payload.sub,
    email: payload.email,
    fullName: payload.name,
    role: payload.role,
    title: demo?.title ?? "",
    scopeLabel: demo?.scopeLabel,
    companyName: COMPANY_NAME,
    mode: "demo",
  };
});

/** À appeler en tête de chaque page protégée. */
export async function requireUser(module?: ModuleKey) {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  if (module && !canAccess(user.role, module)) redirect("/dashboard?denied=" + module);
  return user;
}
