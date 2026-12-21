import { afterEach, describe, expect, it, vi } from "vitest";
import { POST } from "@/app/api/reading/[id]/route";
import { memberConfig } from "@/lib/member/config";
import { build as buildKaisei } from "@/lib/premium/kaisei-premium";
import { calcA, calcB, calcC } from "@/lib/numerology";
import type { NumerologyNumber } from "@/types/watashiiro";

const HANA = { year: 1996, month: 3, day: 14 };
const RYO = { year: 1994, month: 9, day: 2 };
const INPUTS = {
  "kaisei-premium": { given: "HANA", before: "SATO", after: "TANAKA", birth: HANA, thisYear: 2026 },
  "biorhythm-9": { birth: HANA, startYear: 2026 },
  monthly: { birth: HANA, today: { year: 2026, month: 12, day: 21 } },
  aisho: { me: HANA, partner: RYO, thisYear: 2026 },
  "fufu-aisho": { me: { surname: "SATO", given: "HANA", birth: HANA }, partner: { surname: "TANAKA", given: "RYO", birth: RYO }, changer: "me", thisYear: 2026 },
};
const DRAFTS = ["aisho", "fufu-aisho"] as const;
const OPEN = ["kaisei-premium", "biorhythm-9", "monthly"] as const;

function post(id: string, body: unknown) {
  const text = typeof body === "string" ? body : JSON.stringify(body);
  return POST(new Request(`http://localhost/api/reading/${id}`, { method: "POST", body: text }), { params: Promise.resolve({ id }) });
}

afterEach(() => {
  vi.unstubAllEnvs();
  memberConfig.mode = "free";
  memberConfig.environment = "preview";
});

describe("POST /api/reading/:id", () => {
  it.each(OPEN)("無料公開中は %s の全文を返す", async (id) => {
    const res = await post(id, { input: INPUTS[id] });
    expect(res.status).toBe(200);
    expect(res.headers.get("cache-control")).toBe("no-store");
    const json = await res.json();
    expect(json.teaser.length).toBeGreaterThan(0);
    expect(json.sections.length).toBeGreaterThan(0);
  });

  it("数字はサーバーで計算し、組み立てた文章をそのまま返す", async () => {
    const i = INPUTS["kaisei-premium"];
    const n = (v: number) => v as NumerologyNumber;
    const expected = buildKaisei({ ...i, bA: n(calcA("SATO", "HANA")), bB: n(calcB("SATO", "HANA")), aA: n(calcA("TANAKA", "HANA")), aB: n(calcB("TANAKA", "HANA")), C: n(calcC(1996, 3, 14)) });
    expect(await (await post("kaisei-premium", { input: { ...i, C: 99 } })).json()).toEqual({ teaser: expected.teaser, sections: expected.sections });
  });

  it("teaserOnly のときは本文を返さない", async () => {
    expect((await (await post("biorhythm-9", { input: INPUTS["biorhythm-9"], teaserOnly: true })).json()).sections).toBeNull();
  });

  it("無料公開中でなければ、会員を名乗っても本文を返さない", async () => {
    memberConfig.mode = "hidden";
    const json = await (await post("biorhythm-9", { input: INPUTS["biorhythm-9"], teaserOnly: false, status: "active", demo: true })).json();
    expect(json.sections).toBeNull();
  });

  it.each(DRAFTS)("確認前の %s は、許可のないサーバーでは返さない", async (id) => {
    const res = await post(id, { input: INPUTS[id] });
    expect(res.status).toBe(403);
    expect(Object.keys(await res.json())).toEqual(["error"]);
  });

  it.each(DRAFTS)("確認前の %s は、運営者が許可したサーバーでだけ返す", async (id) => {
    vi.stubEnv("WATASHIIRO_SHOW_DRAFTS", "1");
    expect((await (await post(id, { input: INPUTS[id] })).json()).sections).toHaveLength(9);
    memberConfig.environment = "production";
    expect((await post(id, { input: INPUTS[id] })).status).toBe(403);
  });

  it.each([
    ["JSONでない", "{"],
    ["空", "null"],
    ["存在しない日付", { input: { birth: { year: 2023, month: 2, day: 30 }, startYear: 2026 } }],
    ["範囲外の年", { input: { birth: HANA, startYear: 1e9 } }],
  ])("%s入力は400", async (_name, body) => {
    expect((await post("biorhythm-9", body)).status).toBe(400);
  });

  it("名前にHTMLを入れると400", async () => {
    expect((await post("kaisei-premium", { input: { ...INPUTS["kaisei-premium"], after: "<img src=x>" } })).status).toBe(400);
  });

  it("知らない鑑定は404、長すぎる入力は413", async () => {
    expect((await post("toString", { input: {} })).status).toBe(404);
    expect((await post("monthly", "x".repeat(5000))).status).toBe(413);
  });
});
