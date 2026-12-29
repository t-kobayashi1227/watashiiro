import { describe, expect, it, vi } from "vitest";
import { requestLoginLink, type LoginMode } from "@/lib/member/login-link";

function ask(mode: LoginMode, error: { code?: string; status?: number } | null = null, email = " a@example.com ") {
  const signInWithOtp = vi.fn(async () => ({ data: {}, error }));
  const auth = { signInWithOtp } as unknown as Parameters<typeof requestLoginLink>[0];
  return requestLoginLink(auth, mode, email, "https://site.example").then((res) => ({ res, signInWithOtp }));
}

describe("ログイン・新規登録のメール", () => {
  it.each([["login", false], ["signup", true]] as const)("%s は、新しい会員を作るか＝%s", async (mode, create) => {
    const { res, signInWithOtp } = await ask(mode);
    expect(res).toEqual({ ok: true });
    expect(signInWithOtp).toHaveBeenCalledExactlyOnceWith({
      email: "a@example.com",
      options: { emailRedirectTo: "https://site.example/auth/callback?next=/mypage", shouldCreateUser: create },
    });
  });

  it("未登録のアドレスでログインしても、登録の有無が分かる返事をしない", async () => {
    expect((await ask("login", { code: "otp_disabled", status: 422 })).res).toEqual((await ask("login")).res);
  });

  it("新規登録の失敗・送りすぎ・その他の失敗は、送れなかったと伝える", async () => {
    expect((await ask("signup", { code: "otp_disabled", status: 422 })).res.ok).toBe(false);
    expect((await ask("login", { status: 429 })).res).toMatchObject({ ok: false, message: expect.stringContaining("時間をおいて") });
    expect((await ask("login", { status: 500 })).res.ok).toBe(false);
  });

  it("メールアドレスの形がおかしければ、送らない", async () => {
    const { res, signInWithOtp } = await ask("signup", null, "abc");
    expect(res.ok).toBe(false);
    expect(signInWithOtp).not.toHaveBeenCalled();
  });
});
