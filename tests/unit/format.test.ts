import { describe, expect, it } from "vitest";
import { formatEUR, formatEURCompact, formatPercent, initials, variation } from "@/lib/utils";
import { marginTone } from "@/components/kpi/margin-gauge";

const clean = (s: string) => s.replace(/ /g, " ");

describe("formatage", () => {
  it("montants en euros à la française", () => {
    expect(clean(formatEUR(1234567))).toBe("1 234 567 €");
    expect(clean(formatEUR(48360.5, { cents: true }))).toBe("48 360,50 €");
  });
  it("montants compacts", () => {
    expect(clean(formatEURCompact(4_870_000))).toBe("4,9 M€");
    expect(clean(formatEURCompact(384_200))).toBe("384,2 k€");
    expect(clean(formatEURCompact(950))).toBe("950 €");
  });
  it("pourcentages", () => {
    expect(clean(formatPercent(0.168))).toBe("16,8 %");
  });
  it("variation relative", () => {
    expect(variation(110, 100)).toBeCloseTo(0.1);
    expect(variation(5, 0)).toBeNull();
  });
  it("initiales", () => {
    expect(initials("Jean-Pierre Martin")).toBe("JP");
    expect(initials("Karim Benali")).toBe("KB");
  });
});

describe("seuils de marge (jauge)", () => {
  it.each([
    [0.05, "danger"],
    [0.079, "danger"],
    [0.08, "warning"],
    [0.15, "warning"],
    [0.151, "success"],
  ])("%s → %s", (m, tone) => {
    expect(marginTone(m)).toBe(tone);
  });
});
