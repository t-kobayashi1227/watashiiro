/* ============================================================
   わたしいろ ― 画面の動きの設定
   ※ 料金・メニュー・有料のON/OFFは data/site-settings.js（管理画面で変更）にあります。
   ============================================================ */
var WATASHIIRO_CONFIG = (function () {
  var S = (typeof WATASHIIRO_SETTINGS !== "undefined") ? WATASHIIRO_SETTINGS : {};
  return {
    siteName: S.siteName || "わたしいろ",
    tagline: S.tagline || "数字と色で、本当の自分に出会う。",
    siteUrl: S.siteUrl || "",
    /* 鑑定文はすべて確認済み。確認前の文章を追加したときだけ意味を持ちます */
    showDraftContent: false,
    /* 画面上部のお知らせは出さない */
    showPrototypeNotice: false
  };
})();
