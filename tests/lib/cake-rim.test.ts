import { existsSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { buildParade, buildRim, rimY } from "@/lib/cake-rim";

describe("ケーキのふちの配置", () => {
  it("同じ大きさなら毎回同じ形になる", () => {
    expect(buildRim(1280, 300)).toEqual(buildRim(1280, 300));
  });

  it("右（奥）へ向かって上がる", () => {
    expect(rimY(1280, 1280, 300)).toBeLessThan(rimY(0, 1280, 300));
  });

  it.each([320, 390, 768, 1280, 1920])("幅%ipxの端から端までホイップがならぶ", (w) => {
    const { rosettes, candles } = buildRim(w, 200);
    expect(candles).toHaveLength(3);
    expect(Math.min(...rosettes.map((b) => b.x))).toBeLessThanOrEqual(0);
    expect(Math.max(...rosettes.map((b) => b.x + b.w))).toBeGreaterThanOrEqual(w);
  });
});

describe("動物の列", () => {
  it.each([[390, 4], [559, 4], [560, 6], [759, 6], [760, 12], [1920, 12]])("幅%ipxでは%i匹", (w, n) => {
    expect(buildParade(w, 250)).toHaveLength(n);
  });

  it.each([320, 600, 1280, 1920])("幅%ipxで画面からはみ出さない", (w) => {
    for (const a of buildParade(w, 250)) {
      expect(a.left).toBeGreaterThanOrEqual(0);
      expect(a.left + a.width).toBeLessThanOrEqual(w);
    }
  });

  it("画像ファイルがすべてある", () => {
    for (const a of buildParade(1280, 300)) {
      expect(existsSync(path.resolve(__dirname, `../../public/img/chara/${a.id}.webp`)), a.id).toBe(true);
    }
  });
});
