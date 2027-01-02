"use client";

/**
 * 管理画面（/admin）専用のログイン（メールアドレス＋パスワード）。
 * 会員（/mypage）のログインとは別の入り口だが、同じ Supabase の仕組み（メールアドレス＋パスワード）を
 * 使うので、ログイン後の状態（クッキー）はサーバー側からも同じように見える。
 * 会員側は src/lib/member/member-data.ts（signInMember など）にある。
 * 実際に管理画面を見られるかどうかは、ここでは判定しない。/api/admin/stats（サーバー）が
 * ADMIN_EMAILS と照らし合わせて決める。
 */
import { getBrowserSupabase } from "@/lib/supabase/client";
export { hasPasswordResetSession, confirmPasswordReset as confirmAdminPasswordReset } from "@/lib/auth/password-reset";

export async function signInAdmin(email: string, password: string): Promise<{ ok: true } | { ok: false; message: string }> {
  const sb = getBrowserSupabase();
  if (!sb) return { ok: false, message: "ログイン機能は、ただいま準備中です。" };
  const address = email.trim();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(address) || address.length > 254) {
    return { ok: false, message: "メールアドレスの形を確認してください。" };
  }
  if (password === "") return { ok: false, message: "パスワードを入力してください。" };

  const { error } = await sb.auth.signInWithPassword({ email: address, password });
  if (error) {
    if (error.status === 429) return { ok: false, message: "ログインの試行が続いたため、少し時間をおいてからお試しください。" };
    return { ok: false, message: "メールアドレスまたはパスワードが違います。" };
  }
  return { ok: true };
}

/**
 * 管理者アカウントを新しく作る（メールアドレス＋パスワード）。
 * これだけでは管理画面は見られない。ADMIN_EMAILS に入っているメールアドレスだけが見られる
 * （サーバー側・/api/admin/stats の判定）。
 * メール確認が必要なプロジェクト設定なら、確認してもらうまでログインできない（confirmed: false）。
 * 確認が不要な設定なら、登録と同時にログイン済みになる（confirmed: true）。
 */
export async function signUpAdmin(email: string, password: string): Promise<{ ok: true; confirmed: boolean } | { ok: false; message: string }> {
  const sb = getBrowserSupabase();
  if (!sb) return { ok: false, message: "ログイン機能は、ただいま準備中です。" };
  const address = email.trim();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(address) || address.length > 254) {
    return { ok: false, message: "メールアドレスの形を確認してください。" };
  }
  if (password.length < 8) return { ok: false, message: "パスワードは8文字以上にしてください。" };

  const { data, error } = await sb.auth.signUp({
    email: address,
    password,
    options: { emailRedirectTo: `${window.location.origin}/auth/callback?next=${encodeURIComponent("/admin")}` },
  });
  if (error) {
    if (error.status === 429) return { ok: false, message: "試行が続いたため、少し時間をおいてからお試しください。" };
    return { ok: false, message: "登録できませんでした。時間をおいて、もう一度お試しください。" };
  }
  /* すでに登録ずみのメールアドレスのとき、Supabase はエラーにせず「identities が空」のユーザーを返す
     （登録ずみかどうかを外から分からなくするため）。ここで、こちらだけに分かるよう伝える */
  if (data.user && data.user.identities?.length === 0) {
    return { ok: false, message: "このメールアドレスは、すでに登録されています。ログインするか、パスワードをお忘れの場合は再設定してください。" };
  }
  return { ok: true, confirmed: data.session !== null };
}

export async function signOutAdmin(): Promise<void> {
  const sb = getBrowserSupabase();
  await sb?.auth.signOut().catch(() => undefined);
}

/**
 * パスワードの再設定メールを送る（まだパスワードを設定していないときも、忘れたときも同じ）。
 * メールのリンクは /auth/callback を経て /auth/reset-password に戻ってくる。
 * 存在しないメールアドレスでも、Supabase は同じ「送った」という返事をする（誰が会員か分からないようにするため）。
 */
export async function sendAdminPasswordReset(email: string): Promise<{ ok: true } | { ok: false; message: string }> {
  const sb = getBrowserSupabase();
  if (!sb) return { ok: false, message: "ログイン機能は、ただいま準備中です。" };
  const address = email.trim();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(address) || address.length > 254) {
    return { ok: false, message: "メールアドレスの形を確認してください。" };
  }
  const { error } = await sb.auth.resetPasswordForEmail(address, {
    redirectTo: `${window.location.origin}/auth/callback?next=${encodeURIComponent("/auth/reset-password")}`,
  });
  if (error) {
    if (error.status === 429) return { ok: false, message: "送信が続いたため、少し時間をおいてからお試しください。" };
    return { ok: false, message: "メールを送れませんでした。時間をおいて、もう一度お試しください。" };
  }
  return { ok: true };
}
