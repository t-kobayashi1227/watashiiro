/**
 * ログイン・新規登録用のメールを頼む。どちらもメールのリンクで行う（パスワードなし）。
 * ・login：登録ずみの人にだけ送る（ここから新しい会員は作られない）
 * ・signup：会員登録（無料）をする。登録ずみのアドレスなら、そのままログイン用のメールになる
 */
import type { SupabaseClient } from "@supabase/supabase-js";

export type LoginMode = "login" | "signup";
export type LinkResult = { ok: true } | { ok: false; message: string };

export async function requestLoginLink(auth: Pick<SupabaseClient["auth"], "signInWithOtp">, mode: LoginMode, email: string, origin: string): Promise<LinkResult> {
  const address = email.trim();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(address) || address.length > 254) {
    return { ok: false, message: "メールアドレスの形を確認してください。" };
  }
  const { error } = await auth.signInWithOtp({
    email: address,
    options: { emailRedirectTo: `${origin}/auth/callback?next=/mypage`, shouldCreateUser: mode === "signup" },
  });
  if (!error) return { ok: true };
  /* 未登録のアドレス。登録の有無を他人に知られないよう、画面では送れたときと同じ案内を出す */
  if (mode === "login" && error.code === "otp_disabled") return { ok: true };
  if (error.status === 429) return { ok: false, message: "メールの送信が続いたため、少し時間をおいてからお試しください。" };
  return { ok: false, message: "メールを送れませんでした。時間をおいて、もう一度お試しください。" };
}
