/**
 * わたしいろ ― 会員まわりの固定設定（試作）
 * 元データ：data/site-settings.js（会員システム側）
 *
 * 本番でサーバー・決済会社と連携するまでは、会員機能はすべて「運営者用デモ」
 * （URLに #demo を付けたときだけ）で試せる。通常の訪問者には今までどおり、
 * すべてのプレミアム鑑定を無料で表示する（mode: "free"）。
 * 詳細設計：設計メモ_有料化.md
 */
export const memberConfig = {
  /** "preview"：#demo が使える（今の段階） ／ "production"：#demo を付けても何も起きない */
  environment: "preview" as "preview" | "production",
  demoEnabled: true,
  /**
   * サイト全体の一括モード。
   * "free"：会員登録なしで全部読める ／ "paid"：プレミアム会員だけが全文を読める ／ "hidden"：会員機能を出さない
   * "paid" にするのは、決済・特定商取引法の表記などの準備と、運営者の承認がすんでから（設計メモ_有料化.md 5）。
   */
  mode: "free" as "hidden" | "free" | "paid",
  /** お支払いエラー中も、プレミアム鑑定を読めるようにするか */
  accessWhilePastDue: true,
  plan: {
    title: "わたしいろプレミアム",
    price: 480,
    points: ["何度でも占い放題", "追加料金なし", "毎月更新される運勢", "いつでも解約手続き可能"],
  },
};
