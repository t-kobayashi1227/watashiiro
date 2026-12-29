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
/* Codespaces などの中継を通ったときに付くヘッダー */
const PUBLIC = "https://example-3000.app.github.dev";
const FORWARDED = { "x-forwarded-host": "example-3000.app.github.dev", "x-forwarded-proto": "https" };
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
    expect((await callback(new Request(`${ORIGIN}/auth/callback`))).headers.get("location")).toBe(`${ORIGIN}/mypage?login=failed#account`);
    state.exchangeError = new Error("expired");
    expect((await callback(new Request(`${ORIGIN}/auth/callback?code=old`))).headers.get("location")).toBe(`${ORIGIN}/mypage?login=failed#account`);
  });
});

describe("パスワードの再設定のリンク", () => {
  const link = `${ORIGIN}/auth/callback?code=abc&next=/mypage/password`;
  it("正しければ設定画面へ、だめなら再設定のやり直しへ", async () => {
    expect((await callback(new Request(link))).headers.get("location")).toBe(`${ORIGIN}/mypage/password`);
    state.exchangeError = new Error("expired");
    expect((await callback(new Request(link))).headers.get("location")).toBe(`${ORIGIN}/mypage?login=reset-failed#account`);
  });
});

describe("中継（Codespaces など）を通ったとき", () => {
  const cb = (headers: Record<string, string>, query = "?code=abc&next=/mypage") => callback(new Request(`${ORIGIN}/auth/callback${query}`, { headers }));

  it("localhost ではなく、ブラウザで開いているアドレスへ戻す", async () => {
    expect((await cb(FORWARDED)).headers.get("location")).toBe(`${PUBLIC}/mypage`);
    expect((await cb(FORWARDED, "")).headers.get("location")).toBe(`${PUBLIC}/mypage?login=failed#account`);
    expect((await cb(FORWARDED, "?code=abc&next=//evil.example")).headers.get("location")).toBe(`${PUBLIC}/mypage`);
  });

  it("おかしな形の転送ヘッダーは使わない", async () => {
    for (const host of ["evil.example/path", "a@evil.example", "a b", ""]) {
      expect((await cb({ "x-forwarded-host": host })).headers.get("location")).toBe(`${ORIGIN}/mypage`);
    }
    expect((await cb({ ...FORWARDED, "x-forwarded-proto": "javascript" })).headers.get("location")).toBe(`${ORIGIN}/mypage`);
  });

  it("退会は、同じサイトからなら受け付け、ほかのサイトからは断る", async () => {
    state.user = { id: "u1" };
    for (const origin of ["https://evil.example", "null", "https://other-3000.app.github.dev"]) {
      expect((await del({ ...FORWARDED, origin })).status).toBe(403);
    }
    expect(state.deleted).toEqual([]);
    expect((await del({ ...FORWARDED, origin: PUBLIC })).status).toBe(200);
    expect((await del({ ...FORWARDED, origin: ORIGIN })).status).toBe(200);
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
