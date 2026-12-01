import { describe, expect, it } from "vitest";
import { computeCompliance } from "@/lib/domain/compliance";

const today = new Date("2026-12-01T00:00:00Z");
const valid = (kind: "urssaf" | "kbis" | "decennale" | "rc_pro" | "liste_etrangers", expiresAt: string) => ({ kind, expiresAt });
const full = [
  valid("urssaf", "2027-04-01"),
  valid("kbis", "2027-01-20"),
  valid("decennale", "2027-12-31"),
  valid("rc_pro", "2027-12-31"),
  valid("liste_etrangers", "2027-03-01"),
];

describe("conformité sous-traitant", () => {
  it("tous les documents valides → conforme", () => {
    const r = computeCompliance(full, today);
    expect(r.status).toBe("conforme");
    expect(r.blocked).toBe(false);
  });
  it("URSSAF expirée → non conforme et bloqué", () => {
    const r = computeCompliance([valid("urssaf", "2026-11-20"), ...full.slice(1)], today);
    expect(r.status).toBe("non_conforme");
    expect(r.blocked).toBe(true);
    expect(r.documents.find((d) => d.kind === "urssaf")?.daysLeft).toBe(-11);
  });
  it("document expirant sous 30 jours → expire bientôt", () => {
    const r = computeCompliance([valid("urssaf", "2026-12-20"), ...full.slice(1)], today);
    expect(r.status).toBe("expire_bientot");
    expect(r.blocked).toBe(false);
  });
  it("document manquant → non conforme", () => {
    expect(computeCompliance(full.slice(0, 4), today).status).toBe("non_conforme");
  });
  it("le document le plus récent fait foi", () => {
    const r = computeCompliance([valid("urssaf", "2026-10-01"), ...full], today);
    expect(r.status).toBe("conforme");
  });
});
