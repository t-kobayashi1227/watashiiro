/**
 * 管理画面専用のログイン（src/lib/admin/login.ts）の入力チェックと、
 * Supabase からのエラーの伝え方を確かめる。Supabase への接続は偽物に置きかえる。
 * テスト環境（vitest, environment: "node"）には window がないため、最小限の window を用意する。
 */
import { beforeEach, describe, expect, it, vi } from "vitest";

const state = {
  configured: true,
  error: null as { status?: number } | null,
  calls: [] as { email: string; password: string }[],
  signedOut: 0,
  resetCalls: [] as { email: string; redirectTo: string }[],
  resetError: null as { status?: number } | null,
  user: null as { id: string } | null,
  updateCalls: [] as { password: string }[],
  updateError: null as { status?: number } | null,
  signUpCalls: [] as { email: string; password: string; redirectTo: string }[],
  signUpError: null as { status?: number } | null,
  /** identities が無ければ「すでに登録ずみ」を表す。session があれば、登録と同時にログインずみ */
  signUpResult: { identities: 1, session: false } as { identities: number; session: boolean },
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
            resetPasswordForEmail: async (email: string, options: { redirectTo: string }) => {
              state.resetCalls.push({ email, redirectTo: options.redirectTo });
              return { error: state.resetError };
            },
            getUser: async () => ({ data: { user: state.user } }),
            updateUser: async ({ password }: { password: string }) => {
              state.updateCalls.push({ password });
              return { error: state.updateError };
            },
            signUp: async ({ email, password, options }: { email: string; password: string; options: { emailRedirectTo: string } }) => {
              state.signUpCalls.push({ email, password, redirectTo: options.emailRedirectTo });
              if (state.signUpError) return { data: { user: null, session: null }, error: state.signUpError };
              const identities = Array.from({ length: state.signUpResult.identities });
              return {
                data: {
                  user: { id: "new-user", identities },
                  session: state.signUpResult.session ? { access_token: "token" } : null,
                },
                error: null,
              };
            },
          },
        }
      : null,
}));

const { confirmAdminPasswordReset, hasPasswordResetSession, sendAdminPasswordReset, signInAdmin, signOutAdmin, signUpAdmin } = await import(
  "@/lib/admin/login"
);

beforeEach(() => {
  state.configured = true;
  state.error = null;
  state.calls = [];
  state.signedOut = 0;
  state.resetCalls = [];
  state.resetError = null;
  state.user = null;
  state.updateCalls = [];
  state.updateError = null;
  state.signUpCalls = [];
  state.signUpError = null;
  state.signUpResult = { identities: 1, session: false };
  (globalThis as unknown as { window: unknown }).window = globalThis;
  (globalThis.window as unknown as { location: { origin: string } }).location = { origin: "https://example.com" };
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

describe("sendAdminPasswordReset", () => {
  it("メールアドレスの形が違えば、Supabase を呼ばない", async () => {
    const res = await sendAdminPasswordReset("おかしい");
    expect(res).toEqual({ ok: false, message: "メールアドレスの形を確認してください。" });
    expect(state.resetCalls).toEqual([]);
  });

  it("/auth/callback 経由で /auth/reset-password に戻るリンクを指定する", async () => {
    await sendAdminPasswordReset("a@example.com");
    expect(state.resetCalls).toEqual([
      { email: "a@example.com", redirectTo: "https://example.com/auth/callback?next=%2Fauth%2Freset-password" },
    ]);
  });

  it("正しければ ok を返す", async () => {
    expect(await sendAdminPasswordReset("a@example.com")).toEqual({ ok: true });
  });

  it("試行が続いたときは、時間をおくよう伝える", async () => {
    state.resetError = { status: 429 };
    const res = await sendAdminPasswordReset("a@example.com");
    expect(res.ok).toBe(false);
    expect((res as { message: string }).message).toContain("時間をおいて");
  });

  it("Supabase が未設定なら、準備中と伝える", async () => {
    state.configured = false;
    expect(await sendAdminPasswordReset("a@example.com")).toEqual({ ok: false, message: "ログイン機能は、ただいま準備中です。" });
  });
});

describe("hasPasswordResetSession", () => {
  it("ログインが残っていれば true", async () => {
    state.user = { id: "u1" };
    expect(await hasPasswordResetSession()).toBe(true);
  });

  it("残っていなければ false", async () => {
    expect(await hasPasswordResetSession()).toBe(false);
  });

  it("Supabase が未設定なら false", async () => {
    state.configured = false;
    expect(await hasPasswordResetSession()).toBe(false);
  });
});

describe("confirmAdminPasswordReset", () => {
  it("短すぎるパスワードは、Supabase を呼ばずに断る", async () => {
    const res = await confirmAdminPasswordReset("short");
    expect(res).toEqual({ ok: false, message: "パスワードは8文字以上にしてください。" });
    expect(state.updateCalls).toEqual([]);
  });

  it("正しければ ok を返す", async () => {
    expect(await confirmAdminPasswordReset("pw123456")).toEqual({ ok: true });
    expect(state.updateCalls).toEqual([{ password: "pw123456" }]);
  });

  it("失敗したら、リンクを送りなおすよう伝える", async () => {
    state.updateError = { status: 401 };
    const res = await confirmAdminPasswordReset("pw123456");
    expect(res).toEqual({ ok: false, message: "パスワードを変更できませんでした。もう一度リンクを送りなおしてください。" });
  });

  it("試行が続いたときは、時間をおくよう伝える", async () => {
    state.updateError = { status: 429 };
    const res = await confirmAdminPasswordReset("pw123456");
    expect(res.ok).toBe(false);
    expect((res as { message: string }).message).toContain("時間をおいて");
  });

  it("Supabase が未設定なら、準備中と伝える", async () => {
    state.configured = false;
    expect(await confirmAdminPasswordReset("pw123456")).toEqual({ ok: false, message: "ログイン機能は、ただいま準備中です。" });
  });
});

describe("signUpAdmin", () => {
  it("メールアドレスの形が違えば、Supabase を呼ばない", async () => {
    const res = await signUpAdmin("おかしい", "pw123456");
    expect(res).toEqual({ ok: false, message: "メールアドレスの形を確認してください。" });
    expect(state.signUpCalls).toEqual([]);
  });

  it("短すぎるパスワードは、Supabase を呼ばずに断る", async () => {
    const res = await signUpAdmin("a@example.com", "short");
    expect(res).toEqual({ ok: false, message: "パスワードは8文字以上にしてください。" });
    expect(state.signUpCalls).toEqual([]);
  });

  it("/auth/callback 経由で /admin に戻るリンクを指定する", async () => {
    await signUpAdmin("a@example.com", "pw123456");
    expect(state.signUpCalls).toEqual([{ email: "a@example.com", password: "pw123456", redirectTo: "https://example.com/auth/callback?next=%2Fadmin" }]);
  });

  it("メール確認が要らない設定なら、登録と同時にログインずみ（confirmed: true）になる", async () => {
    state.signUpResult = { identities: 1, session: true };
    expect(await signUpAdmin("a@example.com", "pw123456")).toEqual({ ok: true, confirmed: true });
  });

  it("メール確認が要る設定なら、まだログインしていない（confirmed: false）", async () => {
    state.signUpResult = { identities: 1, session: false };
    expect(await signUpAdmin("a@example.com", "pw123456")).toEqual({ ok: true, confirmed: false });
  });

  it("すでに登録ずみのメールアドレスなら、そう伝える（identities が空のとき）", async () => {
    state.signUpResult = { identities: 0, session: false };
    const res = await signUpAdmin("a@example.com", "pw123456");
    expect(res.ok).toBe(false);
    expect((res as { message: string }).message).toContain("すでに登録されています");
  });

  it("試行が続いたときは、時間をおくよう伝える", async () => {
    state.signUpError = { status: 429 };
    const res = await signUpAdmin("a@example.com", "pw123456");
    expect(res.ok).toBe(false);
    expect((res as { message: string }).message).toContain("時間をおいて");
  });

  it("Supabase が未設定なら、準備中と伝える", async () => {
    state.configured = false;
    expect(await signUpAdmin("a@example.com", "pw123456")).toEqual({ ok: false, message: "ログイン機能は、ただいま準備中です。" });
  });
});
