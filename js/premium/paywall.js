/* ============================================================
   わたしいろ ― 「この続きを読む」の共通部品（すべてのプレミアム鑑定で使う）
   ・料金は月額プラン（わたしいろプレミアム）だけ。鑑定ごとの購入はありません。
   ・モード（すべて無料／会員限定／デモ）と会員の状態に合わせて、
     鑑定の本文か「プレミアム会員のご案内」を出します。
   ============================================================ */
(function (global) {
  "use strict";
  function SHOP() { return global.WatashiiroShop; }
  function esc(s) { return global.WatashiiroUI.esc(s); }
  var CROWN = '<svg class="pw-crown" viewBox="0 0 40 28" aria-hidden="true"><path d="M5 23 L3 8 L13 15 L20 3 L27 15 L37 8 L35 23 Z" fill="#F6E7C8" stroke="#8C7A72" stroke-width="1.6" stroke-linejoin="round"/><circle cx="20" cy="3" r="2.4" fill="#E9908D" stroke="#8C7A72" stroke-width="1.2"/><path d="M7 23 H33" stroke="#8C7A72" stroke-width="1.6"/></svg>';

  function sectionsHtml(prem) {
    return '<div class="prem-sections">' + prem.sections.map(function (s) {
      return '<section class="paper prem-sec"><p class="prem-no">' + String(s.no).padStart(2, "0") + "</p>" +
        "<h4>" + esc(s.title) + "</h4>" + s.html + "</section>";
    }).join("") + "</div>";
  }

  /* 月額料金・自動更新・次回請求日・解約方法・解約後の利用期間（どの画面でも同じ説明） */
  function termsHtml() {
    var shop = SHOP(), p = shop.priceOf(), t = shop.todayStr();
    return '<dl class="co-dl pw-terms">' +
      "<div><dt>月額料金</dt><dd>" + (p.campaign ? "<s>" + shop.yen(p.price) + "</s> " : "") + shop.yen(p.now) + "（税込）" + (p.campaign ? "　キャンペーン価格" : "") + "</dd></div>" +
      "<div><dt>更新</dt><dd>毎月自動で更新されます</dd></div>" +
      "<div><dt>次回請求日</dt><dd>今日お申し込みの場合、" + shop.jpDate(shop.addMonth(t)) + "（以後、毎月同じ日）</dd></div>" +
      "<div><dt>解約方法</dt><dd>マイページの「解約手続き」から、いつでもできます</dd></div>" +
      "<div><dt>解約後</dt><dd>次回請求日の前日まで、プレミアム鑑定をご利用いただけます</dd></div></dl>";
  }

  function statusNote() {
    var shop = SHOP(), v = shop.member();
    if (v.status === "canceled") return '<p class="pw-state">解約手続き済みです。' + esc(shop.jpDate(v.accessUntil)) + "までご利用いただけます。</p>";
    if (v.status === "past_due") return '<p class="pw-state pw-state--warn">お支払いを確認できませんでした。<a href="mypage.html">マイページ</a>でお支払い方法をご確認ください。</p>';
    return "";
  }

  /* 鑑定の本文 または プレミアム会員のご案内 */
  function area(menuId, prem) {
    var shop = SHOP(), m = shop.mode(), menu = shop.menu(menuId);
    if (m === "hidden" || !shop.isVisible(menu)) return "";
    var demoNote = shop.isPreviewOnly(menu) ? '<p class="demo-badge demo-badge--warn">運営者の確認前のため、一般には表示されていません</p>' : "";
    var ipSwitch = m === "demo" ? '<label class="ip-switch"><input type="checkbox" class="ip-toggle"> わたしいろ独自の解釈の部分に色をつける</label>' : "";
    var box = '<div class="prem-area" data-menu="' + esc(menuId) + '">';
    if (shop.canRead(menuId)) {
      return box + '<div class="prem-head">' + CROWN + '<p class="kicker">PREMIUM</p><h3>プレミアム鑑定<br>「' + esc(menu.title) + "」</h3>" +
        (m === "free" ? '<p class="prem-free">現在、無料で公開しています</p>' : "") +
        (m === "demo" ? '<p class="demo-badge">デモ表示：プレミアム会員として表示しています</p>' : "") +
        statusNote() + demoNote + ipSwitch + "</div>" + sectionsHtml(prem) + "</div>";
    }
    var p = shop.priceOf(), canJoin = shop.canJoin(), v = shop.member();
    var stopped = v.status === "past_due";
    return box + '<div class="paywall">' +
      (m === "demo" ? '<p class="demo-badge">運営者用デモ：通常版（プレミアム会員ではない人）の表示</p>' : "") +
      (demoNote ? '<div class="pw-pre">' + demoNote + "</div>" : "") +
      '<div class="pw-blur" aria-hidden="true"><span></span><span></span><span></span><span></span><span></span></div>' +
      '<div class="pw-body">' + CROWN +
      '<p class="pw-title">もっと深く、わたしを知りたい。</p>' +
      '<p class="pw-sub">わたしのことも、あの人のことも、<br>ふたりのこれからも。</p>' +
      '<p class="pw-lead">月額<b>' + shop.yen(p.now) + "</b>で、<br>すべてのプレミアム鑑定が楽しめます。</p>" +
      '<ul class="pw-points">' + (shop.plan().points || []).map(function (t) { return "<li>" + esc(t) + "</li>"; }).join("") + "</ul>" +
      (menu.contents && menu.contents.length ? '<details class="fold pw-what"><summary>「' + esc(menu.title) + "」でわかること</summary><div class=\"fold__body\"><ul class=\"pw-list\">" +
        menu.contents.map(function (t) { return "<li>" + esc(t) + "</li>"; }).join("") + "</ul></div></details>" : "") +
      (stopped ? statusNote() :
        canJoin ? '<button type="button" class="btn btn--primary btn--block pw-buy">プレミアム鑑定を楽しむ</button>' :
        '<p class="pw-note">プレミアム会員の受付は、ただいま準備中です</p>') +
      '<p class="pw-fine">' + shop.yen(p.now) + "（税込）／月・毎月自動更新。解約はマイページからいつでもでき、解約後も次回請求日の前日までご利用いただけます。" +
      '<a href="premium.html#plan">くわしく見る</a></p>' +
      '<details class="fold sample"><summary>鑑定のお試しを見る</summary><div class="fold__body sample-box"></div></details>' +
      '</div></div><div class="checkout" hidden></div></div>';
  }

  function checkoutHtml() {
    var shop = SHOP(), demo = shop.mode() === "demo";
    return '<div class="paper co-card prem-frame" role="region" aria-label="お申し込み内容の確認">' +
      (demo ? '<p class="demo-badge">これはデモ画面です。実際のお支払いは発生しません。</p>' : "") +
      CROWN + "<h3>" + esc(shop.plan().title) + "<br>お申し込み内容の確認</h3>" + termsHtml() +
      '<p class="note-soft">会員期間中は、すべてのプレミアム鑑定を追加料金なしで、何度でもご利用いただけます。</p>' +
      '<label class="agree"><input type="checkbox" class="co-agree"> 上の内容（毎月の自動更新を含む）を確認しました</label>' +
      '<div class="btn-row"><button type="button" class="btn btn--primary co-ok" disabled>' + (demo ? "デモで申し込む" : "お支払い画面へ進む") + "</button>" +
      '<button type="button" class="btn btn--ghost co-cancel">やめる</button></div></div>';
  }

  /* 申し込み画面を開く（どのページからでも使える） */
  function openCheckout(container, onJoined, backEl) {
    var shop = SHOP(), AN = global.WatashiiroAnalytics;
    AN.track("subscribe_click", { mode: shop.mode() });
    container.innerHTML = checkoutHtml(); container.hidden = false; if (backEl) backEl.hidden = true;
    container.scrollIntoView({ behavior: "smooth", block: "start" });
    var ok = container.querySelector(".co-ok"), agree = container.querySelector(".co-agree");
    agree.addEventListener("change", function () { ok.disabled = !agree.checked; });
    container.querySelector(".co-cancel").addEventListener("click", function () { container.hidden = true; if (backEl) backEl.hidden = false; });
    ok.addEventListener("click", function () {
      shop.subscribe(function () {
        AN.track("subscribe_complete", { mode: shop.mode() });
        if (global.WatashiiroLayout && global.WatashiiroLayout.refreshDemo) global.WatashiiroLayout.refreshDemo();
        if (onJoined) onJoined();
      });
    });
  }

  /* 画面に入れたあとで呼ぶ。sample() はお試し用の {note, prem, count} を返す関数 */
  function wire(menuId, opts) {
    opts = opts || {};
    var root = document.querySelector('.prem-area[data-menu="' + menuId + '"]');
    if (!root) return;
    var shop = SHOP(), AN = global.WatashiiroAnalytics;
    var tg = root.querySelector(".ip-toggle");
    if (tg) tg.addEventListener("change", function () { document.body.classList.toggle("show-ip", tg.checked); });
    var pw = root.querySelector(".paywall");
    if (!pw) {
      /* 読める状態：同意があれば鑑定履歴に残す（この端末の中だけ） */
      if (global.WatashiiroStore) global.WatashiiroStore.recordReading(menuId);
      return;
    }
    AN.track("paywall_view", { menuId: menuId, mode: shop.mode() });
    var sample = root.querySelector(".sample");
    sample.addEventListener("toggle", function () {
      var box = root.querySelector(".sample-box");
      if (sample.open && !box.innerHTML && opts.sample) {
        var s = opts.sample();
        box.innerHTML = '<p class="note-soft">' + esc(s.note) + "</p>" + sectionsHtml({ sections: s.prem.sections.slice(0, s.count || 2) });
      }
    });
    var buy = root.querySelector(".pw-buy");
    if (!buy) return;
    buy.addEventListener("click", function () {
      openCheckout(root.querySelector(".checkout"), function () {
        if (opts.onUnlocked) opts.onUnlocked();
        var head = document.querySelector('.prem-area[data-menu="' + menuId + '"] .prem-head');
        if (head) { head.insertAdjacentHTML("afterbegin", '<p class="thanks">プレミアム会員へようこそ' + (shop.mode() === "demo" ? "（デモ）" : "") + "</p>"); head.scrollIntoView({ behavior: "smooth", block: "start" }); }
      }, pw);
    });
  }

  global.WatashiiroPaywall = { area: area, wire: wire, sectionsHtml: sectionsHtml, termsHtml: termsHtml, openCheckout: openCheckout, crown: CROWN };
})(window);
