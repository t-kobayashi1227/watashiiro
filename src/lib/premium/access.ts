/**
 * プレミアム鑑定を返してよいかの判断（サーバー専用）。
 * ブラウザから送られてきた「会員です」「デモです」は、ここでは一切信用しない。
 */
import "server-only";
import { compatReviewed } from "@/data/compat-profiles";
import { memberConfig } from "@/lib/member/config";

/**
 * 全文を返してよいか。
 * 今は課金前の無料公開中なので、mode が "free" なら全員に返す。
 * 課金を始めるときは、ここで request のログイン情報から会員かどうかを確認する
 * （設計メモ_有料化.md 3-3）。それまでは有料の保護にはならない。
 */
export async function canReadPremium(request: Request): Promise<boolean> {
  void request;
  return memberConfig.mode === "free";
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
