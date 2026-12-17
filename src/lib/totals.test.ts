import { describe, expect, it } from "vitest";
import { computeTotals, lineTotals } from "./totals";
import type { Line } from "./types";

const line = (over: Partial<Line>): Line => ({
  id: "l",
  description: "x",
  quantity: 1,
  unit: "u",
  unitPrice: 0,
  discountPct: 0,
  vatRate: 19,
  ...over,
});

describe("totals", () => {
  it("applies line discounts and groups VAT by rate", () => {
    const lines = [
      line({ quantity: 2, unitPrice: 10_000_00, discountPct: 10 }),
      line({ quantity: 3, unitPrice: 1_000_00, vatRate: 9 }),
      line({ quantity: 1, unitPrice: 500_00, vatRate: 0 }),
    ];
    const t = computeTotals(lines, "transfer", "real");
    expect(t.gross).toBe(23_500_00);
    expect(t.discount).toBe(2_000_00);
    expect(t.net).toBe(21_500_00);
    expect(t.vat).toEqual([
      { rate: 19, base: 18_000_00, amount: 3_420_00 },
      { rate: 9, base: 3_000_00, amount: 270_00 },
    ]);
    expect(t.ttc).toBe(25_190_00);
    expect(t.stamp).toBe(0);
    expect(t.payable).toBe(25_190_00);
  });

  it("adds the stamp duty on cash payments", () => {
    const t = computeTotals([line({ unitPrice: 42_016_81 })], "cash", "real");
    expect(t.ttc).toBe(50_000_00);
    expect(t.stamp).toBe(750_00);
    expect(t.payable).toBe(50_750_00);
  });

  it("charges no VAT under the IFU regime", () => {
    const t = computeTotals([line({ unitPrice: 1_000_00 })], "transfer", "ifu");
    expect(t.vat).toEqual([]);
    expect(t.ttc).toBe(1_000_00);
  });

  it("rounds fractional quantities to the centime", () => {
    expect(lineTotals(line({ quantity: 1.333, unitPrice: 2_500_00 })).net).toBe(3_332_50);
  });
});
