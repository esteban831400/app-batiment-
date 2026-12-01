import { describe, expect, it } from "vitest";
import { can, canAccess, MODULE_ACCESS, moduleFromPath } from "@/lib/auth/permissions";
import { ROLES, isExternal, isRole } from "@/lib/auth/roles";

describe("matrice d'accès aux modules", () => {
  it("le dirigeant accède à tous les modules", () => {
    for (const mod of Object.keys(MODULE_ACCESS) as (keyof typeof MODULE_ACCESS)[]) {
      expect(canAccess("dirigeant", mod)).toBe(true);
    }
  });

  it("un client n'accède ni au commercial, ni aux automatisations, ni aux équipes", () => {
    expect(canAccess("client", "commercial")).toBe(false);
    expect(canAccess("client", "automatisations")).toBe(false);
    expect(canAccess("client", "equipes")).toBe(false);
    expect(canAccess("client", "chantiers")).toBe(true);
  });

  it("un sous-traitant voit son planning et ses documents mais pas la facturation", () => {
    expect(canAccess("sous_traitant", "planning")).toBe(true);
    expect(canAccess("sous_traitant", "documents")).toBe(true);
    expect(canAccess("sous_traitant", "facturation")).toBe(false);
  });

  it("tous les rôles ont accès au tableau de bord et aux paramètres", () => {
    for (const r of ROLES) {
      expect(canAccess(r, "dashboard")).toBe(true);
      expect(canAccess(r, "parametres")).toBe(true);
    }
  });

  it("actions sensibles", () => {
    expect(can("admin_compta", "invoice.issue")).toBe(true);
    expect(can("conducteur", "invoice.issue")).toBe(false);
    expect(can("ouvrier", "time.punch")).toBe(true);
    expect(can("ouvrier", "time.validate")).toBe(false);
    expect(can("dirigeant", "settings.company")).toBe(true);
  });
});

describe("moduleFromPath", () => {
  it.each([
    ["/", "dashboard"],
    ["/chantiers", "chantiers"],
    ["/chantiers/abc/budget", "chantiers"],
    ["/sous-traitants", "sous-traitants"],
    ["/design-system", null],
  ])("%s → %s", (path, expected) => {
    expect(moduleFromPath(path)).toBe(expected);
  });
});

describe("rôles", () => {
  it("isRole valide uniquement les codes connus", () => {
    expect(isRole("chef_chantier")).toBe(true);
    expect(isRole("admin")).toBe(false);
    expect(isRole(undefined)).toBe(false);
  });
  it("client et sous-traitant sont externes", () => {
    expect(isExternal("client")).toBe(true);
    expect(isExternal("sous_traitant")).toBe(true);
    expect(isExternal("conducteur")).toBe(false);
  });
});
