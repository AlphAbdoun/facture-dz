/** Amounts are stored as integer centimes to avoid floating point drift. */
export type Centimes = number;

export const toCentimes = (dinars: number): Centimes => Math.round(dinars * 100);

export const toDinars = (centimes: Centimes): number => centimes / 100;

export function parseAmount(input: string): Centimes | null {
  const cleaned = input.replace(/[\s\u00a0\u202f]/g, "").replace(/DA$/i, "").replace(",", ".");
  if (!/^-?\d+(\.\d{0,2})?$/.test(cleaned)) return null;
  return toCentimes(Number(cleaned));
}

const formatter = new Intl.NumberFormat("fr-FR", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

export function formatDA(centimes: Centimes, withUnit = true): string {
  const text = formatter.format(toDinars(centimes)).replace(/\u202f|\u00a0/g, " ");
  return withUnit ? `${text} DA` : text;
}

export function formatQuantity(quantity: number): string {
  return new Intl.NumberFormat("fr-FR", { maximumFractionDigits: 3 })
    .format(quantity)
    .replace(/\u202f|\u00a0/g, " ");
}
