"use client";

/**
 * パスワード再設定メールのリンクから戻ってきたあとの処理（/auth/reset-password）。
 * 管理者（/admin）でも会員（/mypage）でも、この先は同じ Supabase の仕組みを使うので共通化している。
 * どちらの入り口から来たかは、ここでは区別しない（呼び出し側が next で戻り先を決める）。
 */
import { getBrowserSupabase } from "@/lib/supabase/client";

/** /auth/reset-password を開いた人に、再設定用のログイン（クッキー）が残っているか確かめる */
export async function hasPasswordResetSession(): Promise<boolean> {
  const sb = getBrowserSupabase();
  if (!sb) return false;
  const { data } = await sb.auth.getUser();
  return data.user !== null;
}

/** 新しいパスワードを決める（/auth/reset-password から呼ぶ） */
export async function confirmPasswordReset(password: string): Promise<{ ok: true } | { ok: false; message: string }> {
  const sb = getBrowserSupabase();
  if (!sb) return { ok: false, message: "ログイン機能は、ただいま準備中です。" };
  if (password.length < 8) return { ok: false, message: "パスワードは8文字以上にしてください。" };

  const { error } = await sb.auth.updateUser({ password });
  if (error) {
    if (error.status === 429) return { ok: false, message: "試行が続いたため、少し時間をおいてからお試しください。" };
    return { ok: false, message: "パスワードを変更できませんでした。もう一度リンクを送りなおしてください。" };
  }
  return { ok: true };
}
