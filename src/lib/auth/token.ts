/**
 * Jeton de session signé HMAC-SHA256 (Web Crypto) — utilisé en mode démo, compatible
 * runtime Edge (middleware) et Node (server components).
 */
import { isRole, type Role } from "./roles";

export const SESSION_COOKIE = "bc_session";
export const SESSION_MAX_AGE = 60 * 60 * 24 * 7; // 7 jours

export interface SessionPayload {
  sub: string;
  role: Role;
  name: string;
  email: string;
  exp: number; // epoch secondes
}

const enc = new TextEncoder();

function b64url(bytes: Uint8Array) {
  let s = "";
  for (const b of bytes) s += String.fromCharCode(b);
  return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function fromB64url(s: string) {
  const pad = s.length % 4 === 0 ? "" : "=".repeat(4 - (s.length % 4));
  const bin = atob(s.replace(/-/g, "+").replace(/_/g, "/") + pad);
  return Uint8Array.from(bin, (c) => c.charCodeAt(0));
}

async function hmac(secret: string, data: string) {
  const key = await crypto.subtle.importKey("raw", enc.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  return new Uint8Array(await crypto.subtle.sign("HMAC", key, enc.encode(data)));
}

function timingSafeEqual(a: Uint8Array, b: Uint8Array) {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a[i]! ^ b[i]!;
  return diff === 0;
}

export async function signSession(payload: Omit<SessionPayload, "exp">, secret: string, now = Date.now()) {
  const full: SessionPayload = { ...payload, exp: Math.floor(now / 1000) + SESSION_MAX_AGE };
  const body = b64url(enc.encode(JSON.stringify(full)));
  const sig = b64url(await hmac(secret, body));
  return `${body}.${sig}`;
}

export async function verifySession(token: string | undefined, secret: string, now = Date.now()): Promise<SessionPayload | null> {
  if (!token) return null;
  const [body, sig] = token.split(".");
  if (!body || !sig) return null;
  try {
    const expected = await hmac(secret, body);
    if (!timingSafeEqual(expected, fromB64url(sig))) return null;
    const payload = JSON.parse(new TextDecoder().decode(fromB64url(body))) as Partial<SessionPayload>;
    if (!payload.sub || !isRole(payload.role) || typeof payload.exp !== "number") return null;
    if (payload.exp * 1000 < now) return null;
    return payload as SessionPayload;
  } catch {
    return null;
  }
}
