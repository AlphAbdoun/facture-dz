const UNITS = [
  "zéro", "un", "deux", "trois", "quatre", "cinq", "six", "sept", "huit", "neuf",
  "dix", "onze", "douze", "treize", "quatorze", "quinze", "seize",
  "dix-sept", "dix-huit", "dix-neuf",
];
const TENS = ["", "", "vingt", "trente", "quarante", "cinquante", "soixante", "soixante", "quatre-vingt", "quatre-vingt"];

function below100(n: number): string {
  if (n < 20) return UNITS[n]!;
  const ten = Math.floor(n / 10);
  let unit = n % 10;
  if (ten === 7 || ten === 9) unit += 10;
  const base = TENS[ten]!;
  if (unit === 0) return ten === 8 ? "quatre-vingts" : base;
  if ((unit === 1 || unit === 11) && ten !== 8 && ten !== 9) return `${base} et ${UNITS[unit]}`;
  return `${base}-${UNITS[unit]}`;
}

/** final: true when nothing follows, which decides "cents" and "quatre-vingts". */
function below1000(n: number, final: boolean): string {
  const hundreds = Math.floor(n / 100);
  const rest = n % 100;
  const parts: string[] = [];
  if (hundreds > 0) {
    const plural = hundreds > 1 && rest === 0 && final;
    parts.push(hundreds === 1 ? "cent" : `${UNITS[hundreds]} cent${plural ? "s" : ""}`);
  }
  if (rest > 0) {
    let words = below100(rest);
    if (!final && rest === 80) words = "quatre-vingt";
    parts.push(words);
  }
  return parts.join(" ");
}

const SCALES: [number, string, string][] = [
  [1_000_000_000, "milliard", "milliards"],
  [1_000_000, "million", "millions"],
];

export function integerToFrench(value: number): string {
  if (!Number.isInteger(value) || value < 0) throw new RangeError("Expected a non-negative integer");
  if (value === 0) return "zéro";

  const parts: string[] = [];
  let rest = value;
  for (const [size, one, many] of SCALES) {
    const count = Math.floor(rest / size);
    if (count > 0) {
      parts.push(`${integerToFrench(count)} ${count > 1 ? many : one}`);
      rest %= size;
    }
  }
  const thousands = Math.floor(rest / 1000);
  if (thousands > 0) {
    parts.push(thousands === 1 ? "mille" : `${below1000(thousands, false)} mille`);
    rest %= 1000;
  }
  if (rest > 0) parts.push(below1000(rest, true));
  return parts.join(" ");
}

/** "Douze mille cinq cents dinars algériens et cinquante centimes" */
export function amountToFrench(centimes: number): string {
  const dinars = Math.floor(centimes / 100);
  const cents = centimes % 100;
  const needsDe = dinars >= 1_000_000 && dinars % 1_000_000 === 0;
  let text = `${integerToFrench(dinars)} ${needsDe ? "de " : ""}dinar${dinars > 1 ? "s" : ""} algérien${dinars > 1 ? "s" : ""}`;
  if (cents > 0) text += ` et ${integerToFrench(cents)} centime${cents > 1 ? "s" : ""}`;
  return text.charAt(0).toUpperCase() + text.slice(1);
}
