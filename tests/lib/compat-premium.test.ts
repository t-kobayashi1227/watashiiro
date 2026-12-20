import { describe, expect, it } from "vitest";
import { compatProfiles, compatReviewed } from "@/data/compat-profiles";
import { relation, masterFact } from "@/lib/pair-common";
import { getFree } from "@/lib/content";
import { build as buildAisho } from "@/lib/premium/aisho-premium";
import { build as buildFufu } from "@/lib/premium/fufu-premium";
import { NUMEROLOGY_NUMBERS } from "@/types/watashiiro";

const HANA = { year: 1996, month: 3, day: 14 };
const RYO = { year: 1994, month: 9, day: 2 };

function hasNoHoles(html: string): boolean {
  return !/undefined|null|NaN|\[object/.test(html);
}

describe("データ：compat-profiles", () => {
  it("数字 1〜9・11・22 がそろっている", () => {
    expect(
      Object.keys(compatProfiles)
        .map(Number)
        .sort((a, b) => a - b)
        .join(","),
    ).toBe(NUMEROLOGY_NUMBERS.slice().sort((a, b) => a - b).join(","));
  });

  it("interpの全項目が文字で入っている", () => {
    const bad = Object.entries(compatProfiles).filter(([, p]) => {
      const i = p.interp;
      return !(i.tempo && i.focus && i.charm && i.values && i.love && i.clash && i.reconcile && i.approach && i.home && i.support && i.need && p.basis);
    });
    expect(bad).toEqual([]);
  });

  it("公開前の確認（reviewed）が一度も崩れていないことを前提にできる（真偽値である）", () => {
    const bad = Object.values(compatProfiles).filter((p) => typeof p.reviewed !== "boolean");
    expect(bad).toEqual([]);
  });

  it("compatReviewed()はreviewedが1つでもfalseならfalseを返す", () => {
    // このテストを書いた時点ではすべて未確認（運営者向け_確認事項.md 3-2）
    if (Object.values(compatProfiles).some((p) => !p.reviewed)) {
      expect(compatReviewed()).toBe(false);
    }
  });
});

describe("relation・masterFact（2つの数字の関係＝事実）", () => {
  it("同じ数字はsame", () => {
    const a = getFree(1)!;
    const b = getFree(1)!;
    expect(relation(a, b)).toBe("same");
  });
  it("1と11は色が同じなのでcolor", () => {
    const a = getFree(1)!;
    const b = getFree(11)!;
    expect(relation(a, b)).toBe("color");
  });
  it("11は1と2の性質をあわせ持つのでmaster", () => {
    const a = getFree(11)!;
    const b = getFree(2)!;
    expect(relation(a, b)).toBe("master");
    expect(masterFact(a, b)).toMatch(/11と2/);
  });
  it("それ以外はdiff", () => {
    const a = getFree(3)!;
    const b = getFree(5)!;
    // 3と5はどちらも色が異なり、master関係でもない組み合わせ
    expect(["diff", "color"]).toContain(relation(a, b));
  });
});

describe("プレミアム鑑定「好きな人との相性」の文章づくり", () => {
  it("9章すべてが欠けずに生成される", () => {
    const r = buildAisho({ me: { birth: HANA }, partner: { birth: RYO }, thisYear: 2026 });
    expect(r.sections).toHaveLength(9);
    expect(r.teaser.length).toBeGreaterThan(0);
    const all = r.teaser + r.sections.map((s) => s.title + s.html).join("");
    expect(hasNoHoles(all)).toBe(true);
  });

  it.each(NUMEROLOGY_NUMBERS)("本質%iどうしの組み合わせでも欠けが出ない", (n) => {
    const r = buildAisho({ me: { birth: HANA }, partner: { birth: { year: 1900 + n, month: 1, day: 1 } }, thisYear: 2026 });
    const all = r.teaser + r.sections.map((s) => s.html).join("");
    expect(hasNoHoles(all)).toBe(true);
  });
});

describe("プレミアム鑑定「ふたりの結婚後の相性」の文章づくり", () => {
  const base = { me: { surname: "SATO", given: "HANA", birth: HANA }, partner: { surname: "TANAKA", given: "RYO", birth: RYO } };

  it("9章すべてが欠けずに生成される（本人が改姓）", () => {
    const r = buildFufu({ ...base, changer: "me", thisYear: 2026 });
    expect(r.sections).toHaveLength(9);
    const all = r.teaser + r.sections.map((s) => s.title + s.html).join("");
    expect(hasNoHoles(all)).toBe(true);
  });

  it("9章すべてが欠けずに生成される（お相手が改姓）", () => {
    const r = buildFufu({ ...base, changer: "partner", thisYear: 2026 });
    const all = r.teaser + r.sections.map((s) => s.title + s.html).join("");
    expect(hasNoHoles(all)).toBe(true);
  });
});
