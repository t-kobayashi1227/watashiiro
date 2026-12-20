import { describe, expect, it } from "vitest";
import { numerologyData } from "@/data/numerology-data";
import { numberDetails } from "@/data/number-details";
import { colorDetails } from "@/data/color-details";

describe("データ：numerology-data", () => {
  it("数字 1〜9・11・22 がそろっている", () => {
    expect(numerologyData.map((d) => d.number).join(",")).toBe("1,2,3,4,5,6,7,8,9,11,22");
  });

  it("すべての数字に色名と色コードがある", () => {
    const bad = numerologyData.filter((d) => !d.color || !/^#[0-9A-Fa-f]{6}$/.test(d.hex));
    expect(bad).toEqual([]);
  });

  it("status は draft か confirmed", () => {
    const bad = numerologyData.filter((d) => d.status !== "draft" && d.status !== "confirmed");
    expect(bad).toEqual([]);
  });
});

describe("データ：number-details", () => {
  it("くわしい説明が 1〜9・11・22 そろっている", () => {
    const keys = Object.keys(numberDetails)
      .map(Number)
      .sort((a, b) => a - b);
    expect(keys.join(",")).toBe("1,2,3,4,5,6,7,8,9,11,22");
  });

  it("くわしい説明の全項目が入っている", () => {
    const bad = Object.entries(numberDetails).filter(([, d]) => {
      return !(
        d.type &&
        d.message &&
        d.plus.length &&
        d.minus.length &&
        d.good.length === 5 &&
        d.weak.length === 5 &&
        d.meaning &&
        d.essence &&
        d.work &&
        d.careers.length &&
        d.aroma &&
        d.stone
      );
    });
    expect(bad.map(([k]) => k)).toEqual([]);
  });
});

describe("データ：color-details", () => {
  it("色の説明がすべての色にある", () => {
    const missing = numerologyData.filter((d) => !colorDetails[d.color]).map((d) => d.color);
    expect(missing).toEqual([]);
  });
});
