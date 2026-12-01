import { NextResponse, type NextRequest } from "next/server";
import { env, isSupabaseConfigured } from "@/lib/env";
import { updateSupabaseSession } from "@/lib/supabase/middleware";
import { SESSION_COOKIE, verifySession } from "@/lib/auth/token";
import { canAccess, moduleFromPath } from "@/lib/auth/permissions";
import { isRole } from "@/lib/auth/roles";

const PUBLIC_PATHS = ["/login"];

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const isPublic = PUBLIC_PATHS.some((p) => pathname === p || pathname.startsWith(p + "/"));

  let response = NextResponse.next({ request });
  let role: string | null = null;

  if (isSupabaseConfigured) {
    const res = await updateSupabaseSession(request);
    response = res.response;
    role = res.user ? res.role : null;
  } else {
    const session = await verifySession(request.cookies.get(SESSION_COOKIE)?.value, env.demoSecret);
    role = session?.role ?? null;
  }

  if (!role || !isRole(role)) {
    if (isPublic) return response;
    const url = request.nextUrl.clone();
    url.pathname = "/login";
    url.search = pathname !== "/" ? `?next=${encodeURIComponent(pathname)}` : "";
    return NextResponse.redirect(url);
  }

  if (isPublic || pathname === "/") {
    const url = request.nextUrl.clone();
    url.pathname = "/dashboard";
    url.search = "";
    return NextResponse.redirect(url);
  }

  const mod = moduleFromPath(pathname);
  if (mod && !canAccess(role, mod)) {
    const url = request.nextUrl.clone();
    url.pathname = "/dashboard";
    url.search = `?denied=${mod}`;
    return NextResponse.redirect(url);
  }

  return response;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|icon.svg|manifest.webmanifest|.*\\.(?:svg|png|jpg|jpeg|webp|woff2?|mjs)$).*)"],
};
