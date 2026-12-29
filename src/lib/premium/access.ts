/**
 * プレミアム鑑定を返してよいかの判断（サーバー専用）。
 * ブラウザから送られてきた「会員です」「デモです」は、ここでは一切信用しない。
 */
import "server-only";
import { compatReviewed } from "@/data/compat-profiles";
import { memberConfig } from "@/lib/member/config";
import { loadMembership } from "@/lib/member/membership";
import { grantsPremium } from "@/lib/member/shop";
import { createServerSupabase } from "@/lib/supabase/server";

/**
 * 全文を返してよいか。
 * ・"free"（無料公開中）：全員に返す
 * ・"paid"（会員限定）：クッキーのログイン情報から、データベースの会員状態を確かめて決める
 * ・それ以外：返さない
 * 会員状態を確かめられなかったときは例外を投げる（会員を「未加入」と取りちがえないため）。
 */
export async function canReadPremium(): Promise<boolean> {
  if (memberConfig.mode === "free") return true;
  if (memberConfig.mode !== "paid") return false;
  return grantsPremium(await loadMembership(await createServerSupabase()));
}

/**
 * 運営者の確認がすんでいない相性鑑定（aisho・fufu-aisho）を返してよいか。
 * 開発サーバー（npm run dev）か、環境変数 WATASHIIRO_SHOW_DRAFTS=1 を付けたサーバーだけ。
 * environment が "production" なら、環境変数があっても返さない。
 */
export function canServeDraft(): boolean {
  if (compatReviewed()) return true;
  if (memberConfig.environment === "production" || !memberConfig.demoEnabled) return false;
  return process.env.NODE_ENV === "development" || process.env.WATASHIIRO_SHOW_DRAFTS === "1";
}
