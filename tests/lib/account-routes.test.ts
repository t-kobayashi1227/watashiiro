import { beforeEach, describe, expect, it, vi } from "vitest";
import { safeNextPath } from "@/lib/member/safe-next";

/* Supabase への接続は偽物に置きかえる（本物のデータベースには触らない） */
const state = {
  configured: true,
  user: null as { id: string } | null,
  exchangeError: null as Error | null,
  adminAvailable: true,
  deleted: [] as string[],
};

vi.mock("@/lib/supabase/server", () => ({
  createServerSupabase: async () =>
    state.configured
      ? {
          auth: {
            getUser: async () => ({ data: { user: state.user }, error: null }),
            exchangeCodeForSession: async () => ({ error: state.exchangeError }),
            signOut: async () => ({ error: null }),
          },
        }
      : null,
}));
vi.mock("@/lib/supabase/admin", () => ({
  createAdminSupabase: () =>
    state.adminAvailable
      ? {
          auth: {
            admin: {
              deleteUser: async (id: string) => {
                state.deleted.push(id);
                return { error: null };
              },
            },
          },
        }
      : null,
}));

const { POST: deleteAccount } = await import("@/app/api/account/delete/route");
const { GET: callback } = await import("@/app/auth/callback/route");

const ORIGIN = "http://localhost:3000";
const del = (headers: Record<string, string> = { origin: ORIGIN }) => deleteAccount(new Request(`${ORIGIN}/api/account/delete`, { method: "POST", headers, body: "{}" }));

beforeEach(() => {
  state.configured = true;
  state.user = null;
  state.exchangeError = null;
  state.adminAvailable = true;
  state.deleted = [];
});

describe("ログイン後に戻るページ", () => {
  it("サイトの中のページだけを許し、外のサイトへは飛ばさない", () => {
    expect(safeNextPath("/mypage")).toBe("/mypage");
    expect(safeNextPath("/monthly?x=1")).toBe("/monthly?x=1");
    for (const bad of [null, "", "https://evil.example", "//evil.example", "/\\evil.example", "mypage", "/a\nb"]) {
      expect(safeNextPath(bad)).toBe("/mypage");
    }
  });
});

describe("GET /auth/callback", () => {
  it("リンクの code が正しければ、マイページへ戻す", async () => {
    const res = await callback(new Request(`${ORIGIN}/auth/callback?code=abc&next=/mypage`));
    expect(res.status).toBe(307);
    expect(res.headers.get("location")).toBe(`${ORIGIN}/mypage`);
  });

  it("next に外のサイトを入れられても、サイトの中へ戻す", async () => {
    const res = await callback(new Request(`${ORIGIN}/auth/callback?code=abc&next=//evil.example`));
    expect(res.headers.get("location")).toBe(`${ORIGIN}/mypage`);
  });

  it("code がない・期限切れのときは、失敗の印を付けてマイページへ", async () => {
    expect((await callback(new Request(`${ORIGIN}/auth/callback`))).headers.get("location")).toBe(`${ORIGIN}/mypage?login=failed`);
    state.exchangeError = new Error("expired");
    expect((await callback(new Request(`${ORIGIN}/auth/callback?code=old`))).headers.get("location")).toBe(`${ORIGIN}/mypage?login=failed`);
  });
});

describe("POST /api/account/delete（退会）", () => {
  it("ほかのサイトからの送信は断る", async () => {
    state.user = { id: "u1" };
    expect((await del({ origin: "https://evil.example" })).status).toBe(403);
    expect((await del({})).status).toBe(403);
    expect(state.deleted).toEqual([]);
  });

  it("ログインしていなければ断る", async () => {
    expect((await del()).status).toBe(401);
    expect(state.deleted).toEqual([]);
  });

  it("Supabase や Secret key が未設定なら、準備中として断る", async () => {
    state.configured = false;
    expect((await del()).status).toBe(503);
    state.configured = true;
    state.user = { id: "u1" };
    state.adminAvailable = false;
    expect((await del()).status).toBe(503);
    expect(state.deleted).toEqual([]);
  });

  it("ログイン中の本人だけを削除する（ブラウザから送られた id は使わない）", async () => {
    state.user = { id: "u1" };
    const res = await deleteAccount(new Request(`${ORIGIN}/api/account/delete`, { method: "POST", headers: { origin: ORIGIN }, body: JSON.stringify({ id: "someone-else" }) }));
    expect(res.status).toBe(200);
    expect(state.deleted).toEqual(["u1"]);
  });
});
