import { describe, expect, it } from "vitest";
import { signSession, verifySession, SESSION_MAX_AGE } from "@/lib/auth/token";

const SECRET = "test-secret-with-enough-entropy-1234567890";
const payload = { sub: "00000000-0000-4000-8000-000000000001", role: "dirigeant" as const, name: "Philippe Arnaud", email: "dirigeant@batisud.demo" };

describe("jeton de session démo (HMAC-SHA256)", () => {
  it("signe puis vérifie un jeton valide", async () => {
    const token = await signSession(payload, SECRET);
    const out = await verifySession(token, SECRET);
    expect(out?.sub).toBe(payload.sub);
    expect(out?.role).toBe("dirigeant");
  });

  it("rejette un jeton signé avec un autre secret", async () => {
    const token = await signSession(payload, SECRET);
    expect(await verifySession(token, "autre-secret")).toBeNull();
  });

  it("rejette un jeton dont le contenu a été altéré (élévation de rôle)", async () => {
    const token = await signSession({ ...payload, role: "ouvrier" }, SECRET);
    const [body, sig] = token.split(".");
    const forged = JSON.parse(Buffer.from(body!, "base64url").toString());
    forged.role = "dirigeant";
    const forgedBody = Buffer.from(JSON.stringify(forged)).toString("base64url");
    expect(await verifySession(`${forgedBody}.${sig}`, SECRET)).toBeNull();
  });

  it("rejette un jeton expiré", async () => {
    const issuedAt = Date.now() - (SESSION_MAX_AGE + 60) * 1000;
    const token = await signSession(payload, SECRET, issuedAt);
    expect(await verifySession(token, SECRET)).toBeNull();
  });

  it("rejette les valeurs malformées", async () => {
    expect(await verifySession(undefined, SECRET)).toBeNull();
    expect(await verifySession("abc", SECRET)).toBeNull();
    expect(await verifySession("a.b.c", SECRET)).toBeNull();
  });
});
