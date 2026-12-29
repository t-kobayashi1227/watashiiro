/**
 * Secret key を使う、管理者用の Supabase クライアント（サーバー専用）。
 * RLS を通らないので、使うのは「退会（ログイン情報の削除）」のように、
 * サーバーで本人確認をすませた処理だけにする。鍵がなければ null。
 */
import "server-only";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { supabaseUrl } from "./env";

export function createAdminSupabase(): SupabaseClient | null {
  const secret = process.env.SUPABASE_SECRET_KEY ?? "";
  if (!supabaseUrl || !secret) return null;
  return createClient(supabaseUrl, secret, { auth: { persistSession: false, autoRefreshToken: false } });
}
