import type { Doc, DocKind, NumberingSettings } from "./types";

export function formatNumber(prefix: string, year: number, seq: number, padding: number): string {
  return `${prefix}-${year}-${String(seq).padStart(padding, "0")}`;
}

/**
 * Next number in the yearly series for a kind. Numbers are never reused, so a
 * cancelled document keeps its number and the series stays continuous.
 */
export function nextNumber(
  docs: readonly Doc[],
  kind: DocKind,
  issueDate: string,
  settings: NumberingSettings,
): string {
  const year = Number(issueDate.slice(0, 4));
  const prefix = kind === "invoice" ? settings.invoicePrefix : settings.quotePrefix;
  const pattern = new RegExp(`^${escapeRegExp(prefix)}-${year}-(\\d+)$`);
  const highest = docs
    .filter((d) => d.kind === kind && d.number)
    .map((d) => pattern.exec(d.number)?.[1])
    .filter((m): m is string => m !== undefined)
    .reduce((max, m) => Math.max(max, Number(m)), 0);
  return formatNumber(prefix, year, highest + 1, settings.padding);
}

const escapeRegExp = (s: string): string => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
