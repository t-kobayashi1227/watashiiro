import { describe, expect, it } from "vitest";
import {
  NumerologyError,
  LETTER_VALUES,
  reduce,
  calcA,
  calcB,
  calcC,
  calcYearBio,
  calcMonthBio,
  calcDayBio,
  calcSocialBio,
  cyclePosition,
} from "@/lib/numerology";
import { testCases } from "../fixtures/test-cases";

describe("教材の例・追加テスト", () => {
  for (const c of [...testCases.sourceExamples, ...testCases.additionalTests]) {
    if ("expectedError" in c && c.expectedError) {
      it(`${c.birth} はエラー`, () => {
        expect(() => calcC(c.birth)).toThrow(NumerologyError);
      });
      continue;
    }
    if ("surname" in c) {
      if (c.expected.A !== undefined) {
        it(`${c.surname} ${c.given} の A`, () => {
          expect(calcA(c.surname, c.given)).toBe(c.expected.A);
        });
      }
      if (c.expected.B !== undefined) {
        it(`${c.surname} ${c.given} の B`, () => {
          expect(calcB(c.surname, c.given)).toBe(c.expected.B);
        });
      }
    } else if ("birth" in c && c.expected) {
      it(`${c.birth} の C`, () => {
        expect(calcC(c.birth)).toBe(c.expected!.C);
      });
    }
  }
});

describe("縮約", () => {
  for (const c of testCases.reduction) {
    it(`${c.input} → ${c.expected}`, () => {
      expect(reduce(c.input)).toBe(c.expected);
    });
  }
});

describe("バイオリズム（追加資料 p17–18）", () => {
  for (const c of testCases.biorhythm) {
    it(c.label, () => {
      const run = () => {
        if (c.type === "year") return calcYearBio(c.year, c.birthMonth, c.birthDay);
        if (c.type === "month") return calcMonthBio(c.year, c.month, c.bcn);
        if (c.type === "day") return calcDayBio(c.year, c.month, c.day, c.bcn);
        if (c.type === "social") return calcSocialBio(c.year);
        if (c.type === "bcn") return calcC(c.birth!);
        throw new Error("unknown type");
      };
      if (c.expectedError) {
        expect(run).toThrow(NumerologyError);
      } else {
        expect(run()).toBe(c.expected);
      }
    });
  }

  it("9年で一巡する（2024〜2032年、1月1日生まれ）", () => {
    const seq: number[] = [];
    for (let y = 2024; y <= 2032; y++) {
      seq.push(cyclePosition(calcYearBio(y, 1, 1)));
    }
    expect(seq.join(",")).toBe("1,2,3,4,5,6,7,8,9");
  });
});

describe("仕様の確認", () => {
  it("大文字小文字は同一扱い（horiguchi miho）", () => {
    expect(calcA("horiguchi", "miho") + "/" + calcB("Horiguchi", "Miho")).toBe("5/9");
  });

  it("全角英字も英字として扱う（ＭＩＨＯ）", () => {
    expect(calcA("ＨＯＲＩＧＵＣＨＩ", "ＭＩＨＯ")).toBe(5);
  });

  const nameErrorCases: [string, string, string][] = [
    ["", "MIHO", "姓が空欄"],
    ["HORIGUCHI", "", "名が空欄"],
    ["HORI GUCHI", "MIHO", "空白入り"],
    ["ほりぐち", "MIHO", "かな"],
    ["O'NEIL", "MIHO", "記号入り"],
    ["HORI1", "MIHO", "数字入り"],
  ];
  for (const [surname, given, label] of nameErrorCases) {
    it(`${label}はエラー`, () => {
      expect(() => calcA(surname, given)).toThrow(NumerologyError);
    });
  }

  const birthErrorCases: [string, string, string, string][] = [
    ["1975", "", "6", "月が空欄"],
    ["1990", "4", "31", "4月31日"],
    ["1990", "13", "1", "13月"],
    ["1990", "2", "30", "2月30日"],
  ];
  for (const [y, m, d, label] of birthErrorCases) {
    it(`${label}はエラー`, () => {
      expect(() => calcC(y, m, d)).toThrow(NumerologyError);
    });
  }

  it("年・月・日を別々に渡しても同じ（1975/10/6 → 11）", () => {
    expect(calcC("1975", "10", "6")).toBe(11);
  });

  it("カリオストロ表に26文字すべてがある", () => {
    expect(Object.keys(LETTER_VALUES).length).toBe(26);
  });
});
