import { describe, expect, it } from "vitest";
import { emptyData } from "./defaults";
import { nextNumber } from "./numbering";
import type { Doc } from "./types";

const doc = (kind: Doc["kind"], number: string): Doc =>
  ({ kind, number }) as Doc;

describe("nextNumber", () => {
  const settings = emptyData().numbering;

  it("starts each year at 1", () => {
    expect(nextNumber([], "invoice", "2026-03-01", settings)).toBe("FAC-2026-0001");
  });

  it("continues after the highest number, cancelled ones included", () => {
    const docs = [
      doc("invoice", "FAC-2026-0001"),
      doc("invoice", "FAC-2026-0007"),
      doc("invoice", "FAC-2025-0042"),
      doc("quote", "DEV-2026-0003"),
    ];
    expect(nextNumber(docs, "invoice", "2026-12-17", settings)).toBe("FAC-2026-0008");
    expect(nextNumber(docs, "quote", "2026-12-17", settings)).toBe("DEV-2026-0004");
    expect(nextNumber(docs, "invoice", "2027-01-02", settings)).toBe("FAC-2027-0001");
  });
});
