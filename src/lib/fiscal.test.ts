import { describe, expect, it } from "vitest";
import { stampDuty } from "./fiscal";
import { toCentimes } from "./money";

describe("stampDuty", () => {
  it.each([
    [300, 0],
    [450, 5],
    [10_000, 100],
    [30_000, 300],
    [50_000, 750],
    [100_000, 1_500],
    [100_100, 2_002],
    [250_000, 5_000],
    [20_050, 201],
  ])("cash payment of %d DA costs %d DA", (paid, duty) => {
    expect(stampDuty(toCentimes(paid), "cash")).toBe(toCentimes(duty));
  });

  it("charges a started block of 100 DA in full", () => {
    expect(stampDuty(toCentimes(30_000.5), "cash")).toBe(toCentimes(301 * 1.5));
  });

  it("exempts electronic and bank payments", () => {
    for (const method of ["transfer", "cheque", "card", "edahabia"] as const) {
      expect(stampDuty(toCentimes(50_000), method)).toBe(0);
    }
  });
});
