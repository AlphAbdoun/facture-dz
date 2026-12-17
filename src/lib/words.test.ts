import { describe, expect, it } from "vitest";
import { amountToArabic, integerToArabic } from "./words-ar";
import { amountToFrench, integerToFrench } from "./words-fr";

describe("French", () => {
  it.each([
    [0, "zéro"],
    [1, "un"],
    [17, "dix-sept"],
    [21, "vingt et un"],
    [71, "soixante et onze"],
    [80, "quatre-vingts"],
    [81, "quatre-vingt-un"],
    [91, "quatre-vingt-onze"],
    [100, "cent"],
    [200, "deux cents"],
    [201, "deux cent un"],
    [1_000, "mille"],
    [1_980, "mille neuf cent quatre-vingts"],
    [80_000, "quatre-vingt mille"],
    [200_000, "deux cent mille"],
    [1_000_000, "un million"],
    [2_500_000, "deux millions cinq cent mille"],
    [3_000_000_000, "trois milliards"],
  ])("%d", (n, words) => {
    expect(integerToFrench(n)).toBe(words);
  });

  it("writes amounts with dinars and centimes", () => {
    expect(amountToFrench(12_500_50)).toBe(
      "Douze mille cinq cents dinars algériens et cinquante centimes",
    );
    expect(amountToFrench(100)).toBe("Un dinar algérien");
    expect(amountToFrench(2_000_000_00)).toBe("Deux millions de dinars algériens");
  });
});

describe("Arabic", () => {
  it.each([
    [1, "واحد"],
    [11, "أحد عشر"],
    [21, "واحد وعشرون"],
    [105, "مائة وخمسة"],
    [1_000, "ألف"],
    [2_000, "ألفان"],
    [3_000, "ثلاثة آلاف"],
    [12_500, "اثنا عشر ألفا وخمسمائة"],
    [100_000, "مائة ألف"],
    [2_000_000, "مليونان"],
    [5_000_000, "خمسة ملايين"],
  ])("%d", (n, words) => {
    expect(integerToArabic(n)).toBe(words);
  });

  it("agrees the currency noun with the number", () => {
    expect(amountToArabic(12_500_00)).toBe("اثنا عشر ألفا وخمسمائة دينار جزائري");
    expect(amountToArabic(5_00)).toBe("خمسة دنانير جزائرية");
    expect(amountToArabic(15_00)).toBe("خمسة عشر دينارا جزائريا");
    expect(amountToArabic(1_00)).toBe("دينار جزائري واحد");
    expect(amountToArabic(100_50)).toBe("مائة دينار جزائري وخمسون سنتيما");
  });
});
