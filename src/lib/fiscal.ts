import type { Centimes } from "./money";
import type { PaymentMethod } from "./types";

/** Standard and reduced TVA rates (Code des taxes sur le chiffre d'affaires, art. 21 and 23). */
export const VAT_RATES = [19, 9, 0] as const;

export const PAYMENT_LABELS: Record<PaymentMethod, string> = {
  cash: "Espèces",
  cheque: "Chèque",
  transfer: "Virement bancaire",
  card: "Carte CIB",
  edahabia: "Carte Edahabia",
  other: "Autre",
};

export interface StampBracket {
  upTo: Centimes;
  perHundred: number;
}

/**
 * Droit de timbre on cash receipts, Code du timbre art. 100-I as rewritten by
 * the 2025 finance law: one rate for the whole amount, chosen by the bracket the
 * amount falls in, charged per started block of 100 DA, never below 5 DA.
 * Electronic payments are exempt (art. 258 quinquies).
 */
export const STAMP_EXEMPT_UP_TO: Centimes = 300_00;
export const STAMP_MINIMUM: Centimes = 5_00;
export const STAMP_BRACKETS: readonly StampBracket[] = [
  { upTo: 30_000_00, perHundred: 1 },
  { upTo: 100_000_00, perHundred: 1.5 },
  { upTo: Number.POSITIVE_INFINITY, perHundred: 2 },
];

export function stampDuty(paid: Centimes, method: PaymentMethod): Centimes {
  if (method !== "cash" || paid <= STAMP_EXEMPT_UP_TO) return 0;
  const bracket = STAMP_BRACKETS.find((b) => paid <= b.upTo) ?? STAMP_BRACKETS.at(-1)!;
  const blocks = Math.ceil(paid / 100_00);
  return Math.max(STAMP_MINIMUM, Math.round(blocks * bracket.perHundred * 100));
}
