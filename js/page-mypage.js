/* マイページ（mypage.html）
   ・会員情報（月額料金・次回請求日・自動更新・解約・お支払いエラー）
   ・お気に入りの人／鑑定履歴（ご本人が同意したときだけ、この端末に保存。いつでも削除できます）
   本番では、会員情報はサーバーから読み込み、解約やお支払い方法の変更は決済会社の画面で行います。 */
(function () {
  "use strict";
  var SHOP = window.WatashiiroShop, ST = window.WatashiiroStore, UI = window.WatashiiroUI, N = window.Numerology, C = window.WatashiiroContent;
  var PW = function () { return window.WatashiiroPaywall; };
  var esc = UI.esc;

  function row(dt, dd) { return "<div><dt>" + dt + "</dt><dd>" + dd + "</dd></div>"; }

  function memberCard() {
    var m = SHOP.mode(), v = SHOP.member(), plan = SHOP.plan(), price = SHOP.yen(v.price || SHOP.priceOf().now);
    var h = '<section class="paper prem-frame my-card" aria-labelledby="h-member">' + PW().crown + '<h2 id="h-member">会員情報</h2>';
    if (m === "free") {
      return h + "<p>プレミアム会員の受付は、ただいま準備中です。いまは、すべての鑑定を無料でお楽しみいただけます。</p></section>";
    }
    if (m === "hidden") return h + "<p>ただいま準備中です。</p></section>";
    if (v.status === "guest") {
      return h + "<p>ログインすると、会員情報の確認や、プレミアム会員のお申し込みができます。</p>" +
        (m === "demo" ? '<p class="demo-badge">デモ：実際のログインは行いません</p><button type="button" class="btn btn--primary btn--block" data-act="login">デモでログインする</button>'
          : '<p class="note-soft">会員登録・ログインは、ただいま準備中です。</p>') + "</section>";
    }
    var dl = '<dl class="co-dl">' + row("プラン", esc(plan.title));
    if (v.status === "registered" || v.status === "expired") {
      h += "<p>" + (v.status === "expired" ? "プレミアム会員の期間が終了しました。" : "プレミアム会員ではありません。") + "</p>" +
        '<p class="pw-lead">月額<b>' + SHOP.yen(SHOP.priceOf().now) + "</b>で、すべてのプレミアム鑑定が楽しめます。</p>" +
        (SHOP.canJoin() ? '<button type="button" class="btn btn--primary btn--block" data-act="join">プレミアム鑑定を楽しむ</button>' : '<p class="pw-note">お申し込みの受付は、ただいま準備中です</p>') +
        '<div class="checkout my-checkout" hidden></div>';
    } else if (v.status === "active") {
      h += '<p class="my-state">プレミアム会員です</p>' + dl +
        row("月額料金", price + "（税込）") + row("会員になった日", esc(SHOP.jpDate(v.since))) +
        row("次回請求日", esc(SHOP.jpDate(v.nextBilling))) + row("自動更新", "あり（毎月）") + "</dl>" +
        '<div class="my-cancel"><button type="button" class="btn btn--ghost btn--block" data-act="cancel-ask">解約手続き</button></div>';
    } else if (v.status === "past_due") {
      h += '<p class="pw-state pw-state--warn">お支払いを確認できませんでした。お手数ですが、お支払い方法をご確認・更新してください。</p>' + dl +
        row("月額料金", price + "（税込）") + row("お支払い予定日", esc(SHOP.jpDate(v.nextBilling))) + row("自動更新", "あり（毎月）") + "</dl>" +
        '<p class="note-soft">お支払い方法を更新すると、自動でもう一度お支払いの手続きが行われます。確認できるまでの間も、プレミアム鑑定はご利用いただけます。</p>' +
        '<button type="button" class="btn btn--primary btn--block" data-act="fix">お支払い方法を更新する</button>' +
        '<div class="my-cancel"><button type="button" class="btn btn--ghost btn--block" data-act="cancel-ask">解約手続き</button></div>';
    } else if (v.status === "canceled") {
      h += '<p class="my-state">解約手続き済みです</p>' + dl +
        row("ご利用いただける期間", esc(SHOP.jpDate(v.accessUntil)) + "まで") + row("自動更新", "停止しています（これ以上お支払いは発生しません）") + "</dl>" +
        (m === "demo" ? '<button type="button" class="btn btn--ghost btn--block" data-act="resume">解約を取り消して、続ける</button>' : "");
    }
    if (m === "demo") h += '<p class="demo-badge">デモ表示：実際のお支払い・解約は行われません</p><button type="button" class="link-btn" data-act="logout">ログアウト（デモ）</button>';
    return h + "</section>";
  }

  function cancelConfirm() {
    var v = SHOP.member(), until = v.nextBilling ? SHOP.jpDate(dayBefore(v.nextBilling)) : "";
    return '<div class="paper co-card"><h3>解約手続き</h3>' +
      "<p>解約すると、次回から自動更新されず、お支払いは発生しません。</p>" +
      '<dl class="co-dl">' + row("ご利用いただける期間", esc(until) + "まで") + row("それ以降", "無料の診断・図鑑・今日の基本運勢は、これまでどおりご利用いただけます") + "</dl>" +
      (ST && ST.hasConsent() ? '<p class="note-soft">お気に入りの人・鑑定履歴は消えません。消したいときは、このページの下の「保存したデータの削除」から削除できます。</p>' : "") +
      '<div class="btn-row"><button type="button" class="btn btn--primary" data-act="cancel-do">解約する</button><button type="button" class="btn btn--ghost" data-act="cancel-back">やめる</button></div></div>';
  }
  function dayBefore(s) {
    var p = s.split("-"), d = new Date(+p[0], +p[1] - 1, +p[2]); d.setDate(d.getDate() - 1);
    return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
  }

  function consentBox(what) {
    return '<div class="consent">' +
      "<p>" + what + "を使うには、保存についての同意が必要です。</p>" +
      '<ul class="dots"><li>保存するもの：お気に入りの人のニックネームと生年月日、読んだ鑑定の入力内容（名前・生年月日）と日付</li>' +
      "<li>保存する場所：いまは、お使いのこの端末（ブラウザ）の中だけです。わたしいろのサーバーには送りません</li>" +
      "<li>いつでも、このページから削除できます。同意をやめると、保存したものはすべて消えます</li>" +
      "<li>お相手の生年月日を登録するときは、できるだけご本人の了承を得てください</li></ul>" +
      '<label class="agree"><input type="checkbox" class="consent-check"> 上の内容に同意して、保存を使う</label>' +
      '<button type="button" class="btn btn--primary btn--block" data-act="consent" disabled>同意して使う</button></div>';
  }

  function locked(title) {
    return '<p class="note-soft">「' + esc(title) + "」は、プレミアム会員の機能です。</p>" +
      (SHOP.canJoin() ? '<a class="btn btn--ghost btn--block" href="premium.html#plan">プレミアムについて見る</a>' : "");
  }

  function favSection() {
    var menu = SHOP.menu("favorites");
    var h = '<section class="paper my-card" id="favorites" aria-labelledby="h-fav"><h2 id="h-fav">お気に入りの人</h2>';
    if (!SHOP.isVisible(menu)) return "";
    if (!SHOP.canRead("favorites")) return h + locked(menu.title) + "</section>";
    if (!ST || !ST.available) return h + '<p class="note-soft">このブラウザでは保存が使えません。</p></section>';
    if (!ST.hasConsent()) return h + consentBox("お気に入りの人の登録") + "</section>";
    var list = ST.favorites();
    h += list.length ? '<ul class="fav-list">' + list.map(function (p) {
      var c = N.calcC(p.year, p.month, p.day), f = C.getFree(c);
      return '<li class="fav">' + UI.numBadge(f, "num-badge--sm") + '<div class="fav-body"><b>' + esc(p.nickname || "（なまえなし）") + (p.self ? '<span class="fav-self">わたし</span>' : "") + "</b>" +
        "<small>" + p.year + "年" + p.month + "月" + p.day + "日生まれ・" + esc(f.color) + "</small>" +
        '<div class="fav-acts"><button type="button" class="link-btn" data-act="fav-month" data-id="' + p.id + '">今月の運勢</button>' +
        (p.self ? "" : '<button type="button" class="link-btn" data-act="fav-aisho" data-id="' + p.id + '">相性を占う</button>') +
        '<button type="button" class="link-btn link-btn--del" data-act="fav-del" data-id="' + p.id + '">削除</button></div></div></li>';
    }).join("") + "</ul>" : '<p class="note-soft">まだ登録されていません。</p>';
    h += '<details class="fold"><summary>お気に入りの人を追加する</summary><div class="fold__body"><form id="fav-form" class="fav-form" novalidate>' +
      '<label>ニックネーム<input type="text" name="nickname" maxlength="20" autocomplete="off" placeholder="例：はなちゃん"></label>' +
      '<fieldset class="field"><legend>生年月日</legend><div class="date-grid">' +
      '<label><span class="visually-hidden">年</span><select name="year"></select></label><label><span class="visually-hidden">月</span><select name="month"></select></label><label><span class="visually-hidden">日</span><select name="day"></select></label></div></fieldset>' +
      '<label class="agree"><input type="checkbox" name="self"> これは自分（「今月のわたし」などで使います）</label>' +
      '<div id="fav-err" class="error-box" role="alert" hidden></div><button type="submit" class="btn btn--primary btn--block">登録する</button></form></div></details>';
    return h + "</section>";
  }

  function histSection() {
    var menu = SHOP.menu("history");
    if (!SHOP.isVisible(menu)) return "";
    var h = '<section class="paper my-card" id="history" aria-labelledby="h-hist"><h2 id="h-hist">鑑定履歴</h2>';
    if (!SHOP.canRead("history")) return h + locked(menu.title) + "</section>";
    if (!ST || !ST.available) return h + '<p class="note-soft">このブラウザでは保存が使えません。</p></section>';
    if (!ST.hasConsent()) return h + consentBox("鑑定履歴の保存") + "</section>";
    var list = ST.history();
    h += '<p class="note-soft">読んだプレミアム鑑定が、自動でここに残ります（最大50件）。</p>';
    h += list.length ? '<ul class="hist-list">' + list.map(function (x) {
      return '<li class="hist"><div><small>' + esc(SHOP.jpDate(x.date)) + "</small><b>" + esc(x.title) + "</b><small>" + esc(x.label) + "</small></div>" +
        '<div class="fav-acts"><button type="button" class="link-btn" data-act="hist-open" data-id="' + x.id + '">もう一度ひらく</button>' +
        '<button type="button" class="link-btn link-btn--del" data-act="hist-del" data-id="' + x.id + '">削除</button></div></li>';
    }).join("") + "</ul>" + '<button type="button" class="link-btn link-btn--del" data-act="hist-clear">履歴をすべて削除</button>' : '<p class="note-soft">まだ履歴はありません。</p>';
    return h + "</section>";
  }

  function dataSection() {
    if (!ST || !ST.hasConsent()) return "";
    return '<section class="paper my-card" aria-labelledby="h-data"><h2 id="h-data">保存したデータの削除</h2>' +
      "<p>この端末に保存した、お気に入りの人と鑑定履歴をすべて削除し、保存への同意をやめます。</p>" +
      '<div class="del-zone"><button type="button" class="btn btn--ghost btn--block" data-act="wipe-ask">すべて削除する</button></div></section>';
  }

  function render() {
    var box = document.getElementById("mypage");
    if (!box) return;
    if (SHOP.mode() === "hidden") { box.innerHTML = '<p class="paper empty-note">ただいま準備中です。</p>'; return; }
    box.innerHTML = memberCard() + favSection() + histSection() + dataSection();
    var ff = document.getElementById("fav-form");
    if (ff) {
      UI.fillBirthSelects(ff);
      ff.addEventListener("submit", function (e) {
        e.preventDefault();
        var err = document.getElementById("fav-err");
        try { var b = N.parseBirth(ff.year.value, ff.month.value, ff.day.value); }
        catch (x) { UI.showErrors(err, [x.message]); return; }
        ST.addFavorite({ nickname: ff.nickname.value.trim(), year: b.year, month: b.month, day: b.day, self: ff.self.checked });
        render(); document.getElementById("favorites").scrollIntoView({ block: "start" });
      });
    }
    Array.prototype.forEach.call(box.querySelectorAll(".consent-check"), function (c) {
      c.addEventListener("change", function () { c.closest(".consent").querySelector('[data-act="consent"]').disabled = !c.checked; });
    });
  }

  function findFav(id) { return ST.favorites().filter(function (x) { return x.id === id; })[0]; }

  document.addEventListener("click", function (e) {
    var b = e.target.closest && e.target.closest("[data-act]");
    if (!b || !document.getElementById("mypage") || !document.getElementById("mypage").contains(b)) return;
    var act = b.getAttribute("data-act"), id = b.getAttribute("data-id");
    var done = function () { if (window.WatashiiroLayout) window.WatashiiroLayout.refreshDemo(); render(); };
    if (act === "login") { SHOP.demoLogin(); done(); }
    else if (act === "logout") { SHOP.logout(); done(); }
    else if (act === "join") { PW().openCheckout(b.parentNode.querySelector(".my-checkout"), done, b); }
    else if (act === "cancel-ask") { b.parentNode.innerHTML = cancelConfirm(); }
    else if (act === "cancel-back") { render(); }
    else if (act === "cancel-do") { SHOP.cancel(); done(); }
    else if (act === "resume") { SHOP.resume(); done(); }
    else if (act === "fix") { SHOP.fixPayment(); done(); }
    else if (act === "consent") { ST.setConsent(true); render(); }
    else if (act === "fav-del") { ST.removeFavorite(id); render(); }
    else if (act === "fav-month") { var p = findFav(id); ST.openWith("monthly.html", { year: p.year, month: p.month, day: p.day }); }
    else if (act === "fav-aisho") {
      var q = findFav(id), m = ST.me(), inp = { pyear: q.year, pmonth: q.month, pday: q.day };
      if (m) { inp.year = m.year; inp.month = m.month; inp.day = m.day; }
      ST.openWith("aisho.html", inp);
    }
    else if (act === "hist-open") { var x = ST.history().filter(function (h) { return h.id === id; })[0]; if (x && x.page) ST.openWith(x.page, x.input); }
    else if (act === "hist-del") { ST.removeHistory(id); render(); }
    else if (act === "hist-clear") { ST.clearHistory(); render(); }
    else if (act === "wipe-ask") {
      b.parentNode.innerHTML = '<p class="pw-state pw-state--warn">お気に入りの人と鑑定履歴がすべて消え、元に戻せません。</p>' +
        '<div class="btn-row"><button type="button" class="btn btn--primary" data-act="wipe-do">削除する</button><button type="button" class="btn btn--ghost" data-act="cancel-back">やめる</button></div>';
    }
    else if (act === "wipe-do") { ST.setConsent(false); render(); }
  });

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", render); else render();
})();
