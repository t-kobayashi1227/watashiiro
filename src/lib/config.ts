/**
 * わたしいろ ― サイトの固定設定
 * 元データ：js/config.js
 *
 * 元のdata/site-settings.js（会員システム側の設定ファイル）はフェーズ1の対象外のため、
 * ここでは固定値を直書きする。
 */
export const siteConfig = {
  siteName: "わたしいろ",
  tagline: "数字と色で、本当の自分に出会う。",
  siteUrl: "",
  /** 鑑定文はすべて確認済み。確認前の文章を追加したときだけ意味を持つ */
  showDraftContent: false,
  /**
   * 元データ：data/site-settings.js（reviews.monthlyTopics）
   * 年の運勢の「恋愛・結婚」「お金・仕事」の文章を月の運勢にも使うのは、わたしいろ独自の解釈。
   * 運営者が確認するまでは一般公開しない（デフォルトfalse）。
   */
  showMonthlyTopics: false,
};
