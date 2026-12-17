import { stampDuty } from "./fiscal";
import type { Centimes } from "./money";
import type { Line, PaymentMethod, TaxRegime } from "./types";

export interface LineTotals {
  gross: Centimes;
  discount: Centimes;
  net: Centimes;
}

export interface VatGroup {
  rate: number;
  base: Centimes;
  amount: Centimes;
}

export interface Totals {
  gross: Centimes;
  discount: Centimes;
  net: Centimes;
  vat: VatGroup[];
  vatTotal: Centimes;
  ttc: Centimes;
  stamp: Centimes;
  payable: Centimes;
}

export function lineTotals(line: Line): LineTotals {
  const gross = Math.round(line.quantity * line.unitPrice);
  const discount = Math.round((gross * clampPct(line.discountPct)) / 100);
  return { gross, discount, net: gross - discount };
}

const clampPct = (value: number): number => Math.min(100, Math.max(0, value || 0));

/** VAT is computed once per rate on the summed base, which is how it is declared. */
export function computeTotals(
  lines: readonly Line[],
  method: PaymentMethod,
  regime: TaxRegime,
): Totals {
  let gross = 0;
  let discount = 0;
  const bases = new Map<number, Centimes>();

  for (const line of lines) {
    const t = lineTotals(line);
    gross += t.gross;
    discount += t.discount;
    const rate = regime === "ifu" ? 0 : line.vatRate;
    bases.set(rate, (bases.get(rate) ?? 0) + t.net);
  }

  const vat: VatGroup[] = [...bases.entries()]
    .filter(([rate]) => rate > 0)
    .sort(([a], [b]) => b - a)
    .map(([rate, base]) => ({ rate, base, amount: Math.round((base * rate) / 100) }));

  const net = gross - discount;
  const vatTotal = vat.reduce((sum, g) => sum + g.amount, 0);
  const ttc = net + vatTotal;
  const stamp = stampDuty(ttc, method);
  return { gross, discount, net, vat, vatTotal, ttc, stamp, payable: ttc + stamp };
}
