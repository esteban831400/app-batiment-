"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";
import { env, isSupabaseConfigured } from "@/lib/env";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { DEMO_PASSWORD, DEMO_USERS } from "@/lib/auth/demo-users";
import { isRole } from "@/lib/auth/roles";
import { SESSION_COOKIE, SESSION_MAX_AGE, signSession } from "@/lib/auth/token";

export interface LoginState {
  error?: string;
}

const credentialsSchema = z.object({
  email: z.string().trim().email("Adresse e-mail invalide"),
  password: z.string().min(6, "Mot de passe trop court"),
});

async function openDemoSession(userId: string) {
  const user = DEMO_USERS.find((u) => u.id === userId);
  if (!user) return false;
  const token = await signSession({ sub: user.id, role: user.role, name: user.fullName, email: user.email }, env.demoSecret);
  const store = await cookies();
  store.set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_MAX_AGE,
  });
  return true;
}

export async function loginWithPassword(_: LoginState, formData: FormData): Promise<LoginState> {
  const parsed = credentialsSchema.safeParse({ email: formData.get("email"), password: formData.get("password") });
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Identifiants invalides" };
  const { email, password } = parsed.data;

  if (isSupabaseConfigured) {
    const supabase = await createSupabaseServerClient();
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) return { error: "E-mail ou mot de passe incorrect" };
  } else {
    const user = DEMO_USERS.find((u) => u.email === email.toLowerCase());
    if (!user || password !== DEMO_PASSWORD) return { error: "E-mail ou mot de passe incorrect" };
    await openDemoSession(user.id);
  }
  redirect("/dashboard");
}

export async function loginAsRole(role: string) {
  if (!isRole(role)) return;
  const user = DEMO_USERS.find((u) => u.role === role);
  if (!user) return;
  if (isSupabaseConfigured) {
    const supabase = await createSupabaseServerClient();
    const { error } = await supabase.auth.signInWithPassword({ email: user.email, password: DEMO_PASSWORD });
    if (error) redirect("/login?error=demo");
  } else {
    await openDemoSession(user.id);
  }
  redirect("/dashboard");
}

export async function logout() {
  if (isSupabaseConfigured) {
    const supabase = await createSupabaseServerClient();
    await supabase.auth.signOut();
  }
  const store = await cookies();
  store.delete(SESSION_COOKIE);
  redirect("/login");
}
