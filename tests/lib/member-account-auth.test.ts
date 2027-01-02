/**
 * 会員のログイン・会員登録・パスワード再設定（src/lib/member/member-data.ts の signInMember など）の
 * 入力チェックと、Supabase からのエラーの伝え方を確かめる。Supabase への接続は偽物に置きかえる。
 * テスト環境（vitest, environment: "node"）には window・crypto がないことがあるため、最小限のものを用意する。
 * 形は tests/lib/admin-login.test.ts に合わせている。
 */
import { beforeEach, describe, expect, it, vi } from "vitest";

const state = {
  configured: true,
  signInError: null as { status?: number } | null,
  signInCalls: [] as { email: string; password: string }[],
  resetCalls: [] as { email: string; redirectTo: string }[],
  resetError: null as { status?: number } | null,
  signUpCalls: [] as { email: string; password: string }[],
  signUpError: null as { status?: number } | null,
  /** identities が無ければ「すでに登録ずみ」を表す。session があれば、登録と同時にログインずみ */
  signUpResult: { identities: 1, session: false } as { identities: number; session: boolean },
  signedOutLocal: 0,
};

vi.mock("@/lib/supabase/client", () => ({
  getBrowserSupabase: () =>
    state.configured
      ? {
          auth: {
            signInWithPassword: async ({ email, password }: { email: string; password: string }) => {
              state.signInCalls.push({ email, password });
              return { error: state.signInError };
            },
            resetPasswordForEmail: async (email: string, options: { redirectTo: string }) => {
              state.resetCalls.push({ email, redirectTo: options.redirectTo });
              return { error: state.resetError };
            },
            signUp: async ({ email, password }: { email: string; password: string }) => {
              state.signUpCalls.push({ email, password });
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
            signOut: async () => {
              state.signedOutLocal += 1;
              return { error: null };
            },
            getUser: async () => ({ data: { user: null } }),
            onAuthStateChange: () => ({ data: { subscription: { unsubscribe: () => undefined } } }),
          },
        }
      : null,
}));

const { signInMember, signUpMember, sendMemberPasswordReset } = await import("@/lib/member/member-data");

beforeEach(() => {
  state.configured = true;
  state.signInError = null;
  state.signInCalls = [];
  state.resetCalls = [];
  state.resetError = null;
  state.signUpCalls = [];
  state.signUpError = null;
  state.signUpResult = { identities: 1, session: false };
  state.signedOutLocal = 0;
  (globalThis as unknown as { window: unknown }).window = globalThis;
  (globalThis.window as unknown as { location: { origin: string } }).location = { origin: "https://example.com" };
});

describe("signInMember", () => {
  it("メールアドレスの形が違えば、Supabase を呼ばない", async () => {
    const res = await signInMember("おかしい", "pw12345");
    expect(res).toEqual({ ok: false, message: "メールアドレスの形を確認してください。" });
    expect(state.signInCalls).toEqual([]);
  });

  it("パスワードが空なら、Supabase を呼ばない", async () => {
    const res = await signInMember("a@example.com", "");
    expect(res).toEqual({ ok: false, message: "パスワードを入力してください。" });
    expect(state.signInCalls).toEqual([]);
  });

  it("前後の空白を取り除いてから渡す", async () => {
    await signInMember("  a@example.com  ", "pw12345");
    expect(state.signInCalls).toEqual([{ email: "a@example.com", password: "pw12345" }]);
  });

  it("正しければ ok を返す", async () => {
    expect(await signInMember("a@example.com", "pw12345")).toEqual({ ok: true });
  });

  it("メールアドレスかパスワードが違うときは、どちらが違うか教えない", async () => {
    state.signInError = { status: 400 };
    expect(await signInMember("a@example.com", "wrong")).toEqual({ ok: false, message: "メールアドレスまたはパスワードが違います。" });
  });

  it("試行が続いたときは、時間をおくよう伝える", async () => {
    state.signInError = { status: 429 };
    const res = await signInMember("a@example.com", "pw12345");
    expect(res.ok).toBe(false);
    expect((res as { message: string }).message).toContain("時間をおいて");
  });

  it("Supabase が未設定なら、準備中と伝える", async () => {
    state.configured = false;
    expect(await signInMember("a@example.com", "pw12345")).toEqual({ ok: false, message: "ログイン機能は、ただいま準備中です。" });
  });
});

describe("signUpMember", () => {
  it("メールアドレスの形が違えば、Supabase を呼ばない", async () => {
    const res = await signUpMember("おかしい");
    expect(res).toEqual({ ok: false, message: "メールアドレスの形を確認してください。" });
    expect(state.signUpCalls).toEqual([]);
  });

  it("本人も使わない捨てパスワードで signUp し、続けてパスワード設定メールを送る", async () => {
    const res = await signUpMember("a@example.com");
    expect(res).toEqual({ ok: true });
    expect(state.signUpCalls).toHaveLength(1);
    expect(state.signUpCalls[0].email).toBe("a@example.com");
    expect(state.signUpCalls[0].password.length).toBeGreaterThanOrEqual(32);
    expect(state.resetCalls).toEqual([
      {
        email: "a@example.com",
        redirectTo: "https://example.com/auth/callback?next=%2Fauth%2Freset-password%3Fnext%3D%252Fmypage",
      },
    ]);
  });

  it("メール確認が不要な設定で signUp 時点でログインしても、すぐにログアウトする", async () => {
    state.signUpResult = { identities: 1, session: true };
    await signUpMember("a@example.com");
    expect(state.signedOutLocal).toBe(1);
  });

  it("メール確認が必要な設定なら、signUp の時点ではログインしていないので、ログアウトも呼ばない", async () => {
    state.signUpResult = { identities: 1, session: false };
    await signUpMember("a@example.com");
    expect(state.signedOutLocal).toBe(0);
  });

  it("すでに登録ずみのメールアドレスなら、そう伝える（identities が空のとき）", async () => {
    state.signUpResult = { identities: 0, session: false };
    const res = await signUpMember("a@example.com");
    expect(res.ok).toBe(false);
    expect((res as { message: string }).message).toContain("すでに登録されています");
    expect(state.resetCalls).toEqual([]);
  });

  it("試行が続いたときは、時間をおくよう伝える", async () => {
    state.signUpError = { status: 429 };
    const res = await signUpMember("a@example.com");
    expect(res.ok).toBe(false);
    expect((res as { message: string }).message).toContain("時間をおいて");
  });

  it("Supabase が未設定なら、準備中と伝える", async () => {
    state.configured = false;
    expect(await signUpMember("a@example.com")).toEqual({ ok: false, message: "ログイン機能は、ただいま準備中です。" });
  });
});

describe("sendMemberPasswordReset", () => {
  it("メールアドレスの形が違えば、Supabase を呼ばない", async () => {
    const res = await sendMemberPasswordReset("おかしい");
    expect(res).toEqual({ ok: false, message: "メールアドレスの形を確認してください。" });
    expect(state.resetCalls).toEqual([]);
  });

  it("/auth/callback 経由で /auth/reset-password (next=/mypage) に戻るリンクを指定する", async () => {
    await sendMemberPasswordReset("a@example.com");
    expect(state.resetCalls).toEqual([
      {
        email: "a@example.com",
        redirectTo: "https://example.com/auth/callback?next=%2Fauth%2Freset-password%3Fnext%3D%252Fmypage",
      },
    ]);
  });

  it("正しければ ok を返す", async () => {
    expect(await sendMemberPasswordReset("a@example.com")).toEqual({ ok: true });
  });

  it("試行が続いたときは、時間をおくよう伝える", async () => {
    state.resetError = { status: 429 };
    const res = await sendMemberPasswordReset("a@example.com");
    expect(res.ok).toBe(false);
    expect((res as { message: string }).message).toContain("時間をおいて");
  });
});
