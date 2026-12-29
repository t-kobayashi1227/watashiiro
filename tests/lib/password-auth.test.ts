import { beforeEach, describe, expect, it, vi } from "vitest";
import * as pw from "@/lib/member/password-auth";

/* Supabase への接続は偽物に置きかえる（本物のアカウントには触らない） */
type Err = { code?: string; status?: number } | null;
const errors: Record<string, Err> = {};
const call = (name: string) => vi.fn(async () => ({ data: {}, error: errors[name] ?? null }));
const fake = { signUp: call("signUp"), signInWithPassword: call("signIn"), resetPasswordForEmail: call("reset"), updateUser: call("update"), signOut: call("signOut") };
const auth = fake as unknown as Parameters<typeof pw.signIn>[0];
const SITE = "https://site.example";
const GOOD = "correct-horse";
const text = (r: pw.AuthResult) => (r.ok ? "" : r.message);

beforeEach(() => {
  Object.keys(errors).forEach((k) => delete errors[k]);
  vi.clearAllMocks();
});

describe("新規登録", () => {
  it("確認メールの戻り先を付けて登録する", async () => {
    expect(await pw.signUp(auth, " a@example.com ", GOOD, SITE)).toEqual({ ok: true });
    expect(fake.signUp).toHaveBeenCalledExactlyOnceWith({ email: "a@example.com", password: GOOD, options: { emailRedirectTo: `${SITE}/auth/callback?next=/mypage` } });
  });
  it("形のおかしいアドレス・短い／長すぎるパスワードは送らない", async () => {
    for (const [mail, pass] of [["abc", GOOD], ["a@example.com", "1234567"], ["a@example.com", "あ".repeat(25)]]) {
      expect((await pw.signUp(auth, mail, pass, SITE)).ok).toBe(false);
    }
    expect(fake.signUp).not.toHaveBeenCalled();
    expect(pw.passwordProblem("12345678")).toBeNull();
    expect(pw.passwordProblem("あ".repeat(24))).toBeNull();
  });
  it("登録ずみのアドレスでも、返事を変えない", async () => {
    errors.signUp = { code: "user_already_exists", status: 422 };
    expect(await pw.signUp(auth, "a@example.com", GOOD, SITE)).toEqual({ ok: true });
  });
  it("弱いパスワード・送りすぎを伝える", async () => {
    errors.signUp = { code: "weak_password", status: 422 };
    expect(text(await pw.signUp(auth, "a@example.com", GOOD, SITE))).toContain("使えません");
    errors.signUp = { status: 429 };
    expect(text(await pw.signUp(auth, "a@example.com", GOOD, SITE))).toContain("時間をおいて");
  });
});

describe("ログイン", () => {
  it("どちらが違うかは言わない", async () => {
    expect(await pw.signIn(auth, "a@example.com", GOOD)).toEqual({ ok: true });
    errors.signIn = { code: "invalid_credentials", status: 400 };
    expect(text(await pw.signIn(auth, "a@example.com", GOOD))).toBe("メールアドレスかパスワードが違います。");
  });
  it("メールの確認がまだなら、その案内をする", async () => {
    errors.signIn = { code: "email_not_confirmed", status: 400 };
    expect(text(await pw.signIn(auth, "a@example.com", GOOD))).toContain("確認がまだ");
  });
});

describe("再設定と変更", () => {
  it("再設定のメールは、設定画面へ戻るリンクにする", async () => {
    expect(await pw.requestPasswordReset(auth, "a@example.com", SITE)).toEqual({ ok: true });
    expect(fake.resetPasswordForEmail).toHaveBeenCalledExactlyOnceWith("a@example.com", { redirectTo: `${SITE}/auth/callback?next=/mypage/password` });
  });
  it("設定できたら、ほかの端末のログインを切る", async () => {
    expect(await pw.setNewPassword(auth, GOOD)).toEqual({ ok: true });
    expect(fake.signOut).toHaveBeenCalledExactlyOnceWith({ scope: "others" });
  });
  it("設定に失敗したら、ログインは切らない", async () => {
    errors.update = { code: "same_password", status: 422 };
    expect(text(await pw.setNewPassword(auth, GOOD))).toContain("同じパスワード");
    expect(fake.signOut).not.toHaveBeenCalled();
  });
  it("変更は、今のパスワードが合っているときだけ", async () => {
    errors.signIn = { code: "invalid_credentials", status: 400 };
    expect(text(await pw.changePassword(auth, "a@example.com", "wrong", GOOD))).toBe("今のパスワードが違います。");
    expect(fake.updateUser).not.toHaveBeenCalled();
    errors.signIn = null;
    expect(await pw.changePassword(auth, "a@example.com", "old-password", GOOD)).toEqual({ ok: true });
    expect(fake.updateUser).toHaveBeenCalledExactlyOnceWith({ password: GOOD });
  });
});
