import { beforeEach, describe, expect, it, vi } from "vitest";
import { memberFromRow, todayInJapan } from "@/lib/member/membership";

/* Supabase への接続は偽物に置きかえる（本物のデータベースには触らない） */
const state = {
  configured: true,
  user: null as { id: string } | null,
  authError: null as { name: string; status?: number } | null,
  row: null as Record<string, unknown> | null,
  dbError: null as Error | null,
  asked: [] as unknown[],
};
vi.mock("@/lib/supabase/server", () => ({
  createServerSupabase: async () =>
    state.configured
      ? {
          auth: { getUser: async () => ({ data: { user: state.user }, error: state.authError }) },
          from: (table: string) => ({
            select: (cols: string) => ({
              eq: (col: string, id: string) => {
                state.asked.push([table, cols, col, id]);
                return { maybeSingle: async () => ({ data: state.row, error: state.dbError }) };
              },
            }),
          }),
        }
      : null,
}));
const { GET } = await import("@/app/api/me/route");
const me = async () => {
  const res = await GET();
  return { code: res.status, cache: res.headers.get("cache-control"), body: await res.json() };
};
const row = (status: string, access_until: string | null = null) => ({ status, since: null, next_billing: null, access_until });

beforeEach(() => {
  Object.assign(state, { configured: true, user: null, authError: null, row: null, dbError: null, asked: [] });
  vi.spyOn(console, "error").mockImplementation(() => undefined);
});

describe("会員状態の読みとり", () => {
  it("解約済みは、最終日までは canceled、翌日から expired", () => {
    expect(memberFromRow(row("canceled", "2027-01-28"), "2027-01-28").status).toBe("canceled");
    expect(memberFromRow(row("canceled", "2027-01-28"), "2027-01-29").status).toBe("expired");
    expect(memberFromRow(row("canceled"), "2027-01-01").status).toBe("expired");
  });
  it("行がない・知らない状態は、プレミアム会員として扱わない", () => {
    expect(memberFromRow(null, "2027-01-01")).toEqual({ status: "registered" });
    expect(memberFromRow(row("vip"), "2027-01-01")).toEqual({ status: "registered" });
  });
  it("日付は日本時間で数える", () => {
    expect(todayInJapan(new Date("2026-12-31T14:59:00Z"))).toBe("2026-12-31");
    expect(todayInJapan(new Date("2026-12-31T15:00:00Z"))).toBe("2027-01-01");
  });
});

describe("GET /api/me", () => {
  it("未設定・未ログイン・ログイン切れは guest", async () => {
    state.configured = false;
    expect((await me()).body).toEqual({ status: "guest" });
    state.configured = true;
    expect((await me()).body).toEqual({ status: "guest" });
    state.authError = { name: "AuthSessionMissingError", status: 400 };
    expect((await me()).body).toEqual({ status: "guest" });
    expect(state.asked).toEqual([]);
  });

  it("本人の行だけを読み、キャッシュさせない", async () => {
    state.user = { id: "u1" };
    state.row = { status: "active", since: "2026-12-29", next_billing: "2027-01-29", access_until: null };
    const res = await me();
    expect(res.body).toEqual({ status: "active", since: "2026-12-29", nextBilling: "2027-01-29" });
    expect(res.cache).toContain("no-store");
    expect(state.asked).toEqual([["members", "status, since, next_billing, access_until", "id", "u1"]]);
  });

  it("確かめられなかったときは、guest ではなくエラーを返す", async () => {
    state.authError = { name: "AuthRetryableFetchError", status: 0 };
    expect((await me()).code).toBe(503);
    state.authError = { name: "AuthApiError", status: 429 };
    expect((await me()).code).toBe(503);
    state.authError = null;
    state.user = { id: "u1" };
    state.dbError = new Error("db down");
    expect((await me()).code).toBe(503);
  });
});
