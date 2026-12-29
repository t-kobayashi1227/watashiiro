/**
 * 新規登録・ログイン・パスワードの再設定と変更（メールアドレス＋パスワード）。
 * パスワードは Supabase に渡すだけで、わたしいろのテーブル・ログ・端末の中には残さない。
 * 登録の有無を他人に知られないよう、未登録・登録ずみを言い分けない。
 */
import type { SupabaseClient } from "@supabase/supabase-js";

type Auth = Pick<SupabaseClient["auth"], "signUp" | "signInWithPassword" | "resetPasswordForEmail" | "updateUser" | "signOut">;
type AuthFailure = { code?: string; status?: number };
export type AuthResult = { ok: true } | { ok: false; message: string };

export const PASSWORD_MIN = 8;
/** Supabase が受け付ける長さの上限（バイト） */
const PASSWORD_MAX_BYTES = 72;
export const PASSWORD_PAGE = "/mypage/password";

const fail = (message: string): AuthResult => ({ ok: false, message });
const LATER = "時間をおいて、もう一度お試しください。";

function emailProblem(address: string): string | null {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(address) && address.length <= 254 ? null : "メールアドレスの形を確認してください。";
}

export function passwordProblem(password: string): string | null {
  if (password.length < PASSWORD_MIN) return `パスワードは${PASSWORD_MIN}文字以上にしてください。`;
  if (new TextEncoder().encode(password).length > PASSWORD_MAX_BYTES) return "パスワードが長すぎます。半角72文字以内にしてください。";
  return null;
}

function commonMessage(error: AuthFailure, fallback: string): string {
  if (error.status === 429) return `手続きが続いたため、少し${LATER}`;
  if (error.code === "weak_password") return "このパスワードは使えません。もっと長くするか、英字・数字・記号を組み合わせてください。";
  if (error.code === "same_password") return "今と同じパスワードです。別のパスワードを入れてください。";
  return `${fallback}${LATER}`;
}

export async function signUp(auth: Auth, email: string, password: string, origin: string): Promise<AuthResult> {
  const address = email.trim();
  const problem = emailProblem(address) ?? passwordProblem(password);
  if (problem) return fail(problem);
  const { error } = await auth.signUp({ email: address, password, options: { emailRedirectTo: `${origin}/auth/callback?next=/mypage` } });
  /* 登録ずみのアドレスでも、画面の案内は変えない */
  if (!error || error.code === "user_already_exists" || error.code === "email_exists") return { ok: true };
  return fail(commonMessage(error, "登録の手続きができませんでした。"));
}

export async function signIn(auth: Auth, email: string, password: string): Promise<AuthResult> {
  const address = email.trim();
  const problem = emailProblem(address) ?? (password === "" ? "パスワードを入れてください。" : null);
  if (problem) return fail(problem);
  const { error } = await auth.signInWithPassword({ email: address, password });
  if (!error) return { ok: true };
  if (error.code === "invalid_credentials") return fail("メールアドレスかパスワードが違います。");
  if (error.code === "email_not_confirmed") return fail("メールアドレスの確認がまだです。登録したときに届いたメールのリンクをひらいてください。");
  return fail(commonMessage(error, "ログインできませんでした。"));
}

export async function requestPasswordReset(auth: Auth, email: string, origin: string): Promise<AuthResult> {
  const address = email.trim();
  const problem = emailProblem(address);
  if (problem) return fail(problem);
  const { error } = await auth.resetPasswordForEmail(address, { redirectTo: `${origin}/auth/callback?next=${PASSWORD_PAGE}` });
  return error ? fail(commonMessage(error, "メールを送れませんでした。")) : { ok: true };
}

/** 新しいパスワードにして、ほかの端末のログインを切る（今の端末はログインしたまま） */
export async function setNewPassword(auth: Auth, password: string): Promise<AuthResult> {
  const problem = passwordProblem(password);
  if (problem) return fail(problem);
  const { error } = await auth.updateUser({ password });
  if (error) {
    if (error.code === "reauthentication_needed" || error.status === 401 || error.status === 403) {
      return fail("本人の確認が必要です。マイページの「パスワードを忘れた方」から、もう一度お手続きください。");
    }
    return fail(commonMessage(error, "パスワードを変更できませんでした。"));
  }
  /* 変更はもう終わっているので、ここが失敗しても成功として扱う */
  await auth.signOut({ scope: "others" }).catch(() => undefined);
  return { ok: true };
}

/** ログイン中の変更。席を離れたすきに変えられないよう、今のパスワードを確かめてから変える */
export async function changePassword(auth: Auth, email: string, current: string, next: string): Promise<AuthResult> {
  const problem = current === "" ? "今のパスワードを入れてください。" : passwordProblem(next);
  if (problem) return fail(problem);
  const { error } = await auth.signInWithPassword({ email, password: current });
  if (error) return fail(error.code === "invalid_credentials" ? "今のパスワードが違います。" : commonMessage(error, "パスワードを変更できませんでした。"));
  return setNewPassword(auth, next);
}
