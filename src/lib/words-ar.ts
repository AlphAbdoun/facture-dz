const ONES = ["", "واحد", "اثنان", "ثلاثة", "أربعة", "خمسة", "ستة", "سبعة", "ثمانية", "تسعة"];
const TEENS = [
  "عشرة", "أحد عشر", "اثنا عشر", "ثلاثة عشر", "أربعة عشر", "خمسة عشر",
  "ستة عشر", "سبعة عشر", "ثمانية عشر", "تسعة عشر",
];
const TENS = ["", "", "عشرون", "ثلاثون", "أربعون", "خمسون", "ستون", "سبعون", "ثمانون", "تسعون"];
const HUNDREDS = [
  "", "مائة", "مائتان", "ثلاثمائة", "أربعمائة", "خمسمائة",
  "ستمائة", "سبعمائة", "ثمانمائة", "تسعمائة",
];

function below100(n: number): string {
  if (n < 10) return ONES[n]!;
  if (n < 20) return TEENS[n - 10]!;
  const unit = n % 10;
  const ten = TENS[Math.floor(n / 10)]!;
  return unit === 0 ? ten : `${ONES[unit]} و${ten}`;
}

function below1000(n: number): string {
  const hundreds = Math.floor(n / 100);
  const rest = n % 100;
  if (hundreds === 0) return below100(rest);
  if (rest === 0) return HUNDREDS[hundreds]!;
  return `${HUNDREDS[hundreds]} و${below100(rest)}`;
}

interface ScaleForms {
  one: string;
  two: string;
  few: string;
  many: string;
}

const SCALES: [number, ScaleForms][] = [
  [1_000_000_000, { one: "مليار", two: "ملياران", few: "مليارات", many: "مليارا" }],
  [1_000_000, { one: "مليون", two: "مليونان", few: "ملايين", many: "مليونا" }],
  [1_000, { one: "ألف", two: "ألفان", few: "آلاف", many: "ألفا" }],
];

/** Count + counted noun, following the agreement rules for 1, 2, 3-10 and 11-99. */
function counted(count: number, forms: ScaleForms): string {
  if (count === 1) return forms.one;
  if (count === 2) return forms.two;
  const lastTwo = count % 100;
  const noun = lastTwo >= 3 && lastTwo <= 10 ? forms.few : lastTwo >= 11 ? forms.many : forms.one;
  return `${below1000(count)} ${noun}`;
}

export function integerToArabic(value: number): string {
  if (!Number.isInteger(value) || value < 0) throw new RangeError("Expected a non-negative integer");
  if (value === 0) return "صفر";

  const parts: string[] = [];
  let rest = value;
  for (const [size, forms] of SCALES) {
    const count = Math.floor(rest / size);
    if (count > 0) {
      parts.push(counted(count, forms));
      rest %= size;
    }
  }
  if (rest > 0) parts.push(below1000(rest));
  return parts.join(" و");
}

function dinarPhrase(dinars: number): string {
  if (dinars === 1) return "دينار جزائري واحد";
  if (dinars === 2) return "ديناران جزائريان";
  const lastTwo = dinars % 100;
  const words = integerToArabic(dinars);
  if (lastTwo >= 3 && lastTwo <= 10) return `${words} دنانير جزائرية`;
  if (lastTwo >= 11) return `${words} دينارا جزائريا`;
  return `${words} دينار جزائري`;
}

/** "اثنا عشر ألفا وخمسمائة دينار جزائري وخمسون سنتيما" */
export function amountToArabic(centimes: number): string {
  const dinars = Math.floor(centimes / 100);
  const cents = centimes % 100;
  let text = dinarPhrase(dinars);
  if (cents > 0) {
    const noun = cents >= 3 && cents <= 10 ? "سنتيمات" : cents >= 11 ? "سنتيما" : "سنتيم";
    text += cents === 1 ? " وسنتيم واحد" : cents === 2 ? " وسنتيمان" : ` و${integerToArabic(cents)} ${noun}`;
  }
  return text;
}
