"use client";

/**
 * 管理画面（/admin）専用のログイン（メールアドレス＋パスワード）。
 * 会員の「メールのリンクでログイン（パスワードなし）」とは別の入り口だが、
 * 同じ Supabase の仕組みを使うので、ログイン後の状態（クッキー）はサーバー側からも同じように見える。
 * 実際に管理画面を見られるかどうかは、ここでは判定しない。/api/admin/stats（サーバー）が
 * ADMIN_EMAILS と照らし合わせて決める。
 */
import { getBrowserSupabase } from "@/lib/supabase/client";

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

export async function signOutAdmin(): Promise<void> {
  const sb = getBrowserSupabase();
  await sb?.auth.signOut().catch(() => undefined);
}
