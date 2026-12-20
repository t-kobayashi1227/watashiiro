/* プレミアムのご案内ページ（premium.html）
   月額プラン「わたしいろプレミアム」ひとつだけ。鑑定ごとの料金はありません。 */
(function () {
  "use strict";
  var SHOP = window.WatashiiroShop, UI = window.WatashiiroUI, esc = UI.esc;
  var PW = function () { return window.WatashiiroPaywall; };
  var FREE = ["総合診断", "誕生日診断", "数字図鑑", "色図鑑", "今日の基本運勢", "基本的なバイオリズム", "名字が変わる前とあとの簡易比較", "各プレミアム鑑定の一部お試し"];

  function planCard() {
    var m = SHOP.mode(), p = SHOP.priceOf(), v = SHOP.member(), plan = SHOP.plan();
    var h = '<section class="paper prem-frame plan-card" id="plan" aria-labelledby="h-plan">' + PW().crown +
      '<p class="kicker">PREMIUM</p><h2 id="h-plan">' + esc(plan.title) + "</h2>" +
      (m === "demo" ? '<p class="demo-badge">運営者用デモ表示：実際のお支払いは発生しません</p>' : "");
    if (m === "free") {
      return h + '<p class="pw-lead">いまは、すべてのプレミアム鑑定を<br>無料で公開しています。</p>' +
        '<p class="note-soft">下の「プレミアム鑑定でできること」から、気になる鑑定をお楽しみください。</p></section>';
    }
    h += '<p class="pw-title">もっと深く、わたしを知りたい。</p>' +
      '<p class="pw-sub">わたしのことも、あの人のことも、<br>ふたりのこれからも。</p>' +
      '<p class="plan-price"><span>月額</span>' + (p.campaign ? "<s>" + SHOP.yen(p.price) + "</s>" : "") + "<b>" + SHOP.yen(p.now).replace("円", "") + "</b><span>円（税込）</span></p>" +
      '<p class="pw-lead">すべてのプレミアム鑑定が楽しめます。</p>' +
      '<ul class="pw-points">' + (plan.points || []).map(function (t) { return "<li>" + esc(t) + "</li>"; }).join("") + "</ul>";
    if (SHOP.hasPremium()) {
      h += '<p class="my-state">' + (v.status === "canceled" ? "解約手続き済み（" + esc(SHOP.jpDate(v.accessUntil)) + "までご利用いただけます）" : "プレミアム会員です") + "</p>" +
        '<a class="btn btn--ghost btn--block" href="mypage.html">マイページで会員情報を見る</a>';
    } else if (SHOP.canJoin()) {
      h += '<button type="button" class="btn btn--primary btn--block" id="join-btn">プレミアム鑑定を楽しむ</button><div class="checkout" id="join-co" hidden></div>';
    } else {
      h += '<p class="pw-note">お申し込みの受付は、ただいま準備中です</p>';
    }
    return h + '<h3 class="cc-h">お支払いと解約について</h3>' + PW().termsHtml() +
      '<p class="note-soft">お支払いを確認できなかったときは、マイページでお知らせします。お支払い方法を更新していただくと、自動でもう一度お支払いの手続きが行われます。</p></section>';
  }

  function featureCards() {
    var list = SHOP.openMenus();
    if (!list.length) return "";
    return '<div class="hand-head"><p class="kicker">FOR MEMBERS</p><h2>プレミアム会員でできること</h2>' +
      '<p class="lead">追加料金なしで、会員期間中は何度でも。</p></div><div class="mn-list">' +
      list.map(function (it) {
        return '<article class="paper mn-card' + (it.tool ? " mn-card--tool" : "") + '">' +
          (SHOP.isPreviewOnly(it) ? '<p class="demo-badge demo-badge--warn">運営者の確認前（一般には表示されません）</p>' : "") +
          "<h3>" + esc(it.title) + "</h3><p>" + esc(it.catchCopy || "") + "</p>" +
          (it.contents && it.contents.length ? '<ul class="pw-list">' + it.contents.map(function (t) { return "<li>" + esc(t) + "</li>"; }).join("") + "</ul>" : "") +
          (it.page ? '<a class="btn btn--ghost btn--block" href="' + esc(it.page) + '">' + (it.tool ? "マイページで使う" : "占ってみる") + "</a>" : "") +
          "</article>";
      }).join("") + '<p class="note-soft" style="text-align:center">これから追加されるプレミアム鑑定も、追加料金なしでお楽しみいただけます。</p></div>';
  }

  function freeList() {
    return '<section class="paper free-card" aria-labelledby="h-free"><h2 id="h-free">会員登録なしで、ずっと無料</h2>' +
      '<ul class="pw-points pw-points--plain">' + FREE.map(function (t) { return "<li>" + esc(t) + "</li>"; }).join("") + "</ul></section>";
  }

  function init() {
    var box = document.getElementById("menu-list");
    if (!box) return;
    if (SHOP.mode() === "hidden" || !SHOP.openMenus().length) {
      box.innerHTML = '<p class="paper empty-note">プレミアム鑑定は、ただいま準備中です。無料の診断をお楽しみください。</p>';
      return;
    }
    box.innerHTML = planCard() + featureCards() + freeList();
    var jb = document.getElementById("join-btn");
    if (jb) jb.addEventListener("click", function () {
      PW().openCheckout(document.getElementById("join-co"), function () {
        if (window.WatashiiroLayout) window.WatashiiroLayout.refreshDemo();
        init();
        var pc = document.getElementById("plan");
        pc.insertAdjacentHTML("afterbegin", '<p class="thanks">プレミアム会員へようこそ' + (SHOP.mode() === "demo" ? "（デモ）" : "") + "</p>");
        pc.scrollIntoView({ behavior: "smooth", block: "start" });
      }, jb);
    });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
})();
