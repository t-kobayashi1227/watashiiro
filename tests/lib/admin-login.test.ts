/**
 * 管理画面専用のログイン（src/lib/admin/login.ts）の入力チェックと、
 * Supabase からのエラーの伝え方を確かめる。Supabase への接続は偽物に置きかえる。
 */
import { beforeEach, describe, expect, it, vi } from "vitest";

const state = {
  configured: true,
  error: null as { status?: number } | null,
  calls: [] as { email: string; password: string }[],
  signedOut: 0,
};

vi.mock("@/lib/supabase/client", () => ({
  getBrowserSupabase: () =>
    state.configured
      ? {
          auth: {
            signInWithPassword: async ({ email, password }: { email: string; password: string }) => {
              state.calls.push({ email, password });
              return { error: state.error };
            },
            signOut: async () => {
              state.signedOut += 1;
              return { error: null };
            },
          },
        }
      : null,
}));

const { signInAdmin, signOutAdmin } = await import("@/lib/admin/login");

beforeEach(() => {
  state.configured = true;
  state.error = null;
  state.calls = [];
  state.signedOut = 0;
});

describe("signInAdmin", () => {
  it("メールアドレスの形が違えば、Supabase を呼ばない", async () => {
    const res = await signInAdmin("おかしい", "pw12345");
    expect(res).toEqual({ ok: false, message: "メールアドレスの形を確認してください。" });
    expect(state.calls).toEqual([]);
  });

  it("パスワードが空なら、Supabase を呼ばない", async () => {
    const res = await signInAdmin("a@example.com", "");
    expect(res).toEqual({ ok: false, message: "パスワードを入力してください。" });
    expect(state.calls).toEqual([]);
  });

  it("前後の空白を取り除いてから渡す", async () => {
    await signInAdmin("  a@example.com  ", "pw12345");
    expect(state.calls).toEqual([{ email: "a@example.com", password: "pw12345" }]);
  });

  it("正しければ ok を返す", async () => {
    expect(await signInAdmin("a@example.com", "pw12345")).toEqual({ ok: true });
  });

  it("メールアドレスかパスワードが違うときは、どちらが違うか教えない", async () => {
    state.error = { status: 400 };
    expect(await signInAdmin("a@example.com", "wrong")).toEqual({ ok: false, message: "メールアドレスまたはパスワードが違います。" });
  });

  it("試行が続いたときは、時間をおくよう伝える", async () => {
    state.error = { status: 429 };
    const res = await signInAdmin("a@example.com", "pw12345");
    expect(res.ok).toBe(false);
    expect((res as { message: string }).message).toContain("時間をおいて");
  });

  it("Supabase が未設定なら、準備中と伝える", async () => {
    state.configured = false;
    const res = await signInAdmin("a@example.com", "pw12345");
    expect(res).toEqual({ ok: false, message: "ログイン機能は、ただいま準備中です。" });
  });
});

describe("signOutAdmin", () => {
  it("ログアウトを呼ぶ", async () => {
    await signOutAdmin();
    expect(state.signedOut).toBe(1);
  });

  it("Supabase が未設定でもエラーにならない", async () => {
    state.configured = false;
    await expect(signOutAdmin()).resolves.toBeUndefined();
  });
});
