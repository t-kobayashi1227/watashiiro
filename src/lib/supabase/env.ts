/**
 * Supabase の接続先（.env.local に書く）。
 * NEXT_PUBLIC_ の2つはブラウザに出してよい値。SUPABASE_SECRET_KEY はサーバー専用（admin.ts だけで読む）。
 * 2つとも空なら、ログイン機能は出さず、今までどおり「この端末の中だけ」に保存する。
 */
export const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
export const supabasePublishableKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? "";

export function supabaseConfigured(): boolean {
  return supabaseUrl !== "" && supabasePublishableKey !== "";
}
