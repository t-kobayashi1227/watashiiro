/* ============================================================
   「好きな人との相性鑑定」ページ（aisho.html）
   ・無料：ふたりの本質の数字と色、ふたりの関係（事実）
   ・プレミアム：js/premium/aisho-premium.js
   ・生年月日は、この画面の中だけで使い、保存・送信しません
   ============================================================ */
(function () {
  "use strict";
  var N = window.Numerology, C = window.WatashiiroContent, UI = window.WatashiiroUI, SHOP = window.WatashiiroShop;
  var esc = UI.esc, MENU_ID = "aisho";
  var SAMPLE = { me: { year: 1996, month: 3, day: 14 }, partner: { year: 1994, month: 9, day: 2 } };
  function deps() { return { content: C, numerology: N, esc: esc, pair: window.WatashiiroPair, profiles: window.WATASHIIRO_COMPAT }; }
  function build(me, partner) { return window.WatashiiroAishoPremium.build({ me: { birth: me }, partner: { birth: partner }, thisYear: new Date().getFullYear() }, deps()); }

  function card(label, f) {
    return '<div class="pair-card paper"><p class="vs-label">' + label + "</p>" + UI.numBadge(f, "num-badge--lg") +
      '<p class="color-name" style="justify-content:center">' + '<span class="swatch" style="background:' + f.hex + '"></span>' + esc(f.color) + "</p>" +
      '<p class="vs-type">' + esc(f.type) + "</p></div>";
  }

  function init() {
    var form = document.getElementById("aisho-form");
    if (!form) return;
    if (SHOP.mode() === "hidden" || !SHOP.isVisible(SHOP.menu(MENU_ID))) {
      form.outerHTML = '<p class="paper empty-note">この鑑定は、ただいま準備中です。</p>';
      return;
    }
    var errorBox = document.getElementById("form-errors"), result = document.getElementById("result"), layer = document.getElementById("result-layer");
    UI.fillBirthSelects(form); UI.fillBirthSelects(form, "p");
    function show(on) { result.hidden = !on; layer.hidden = !on; if (on && window.WatashiiroCake) window.WatashiiroCake.redraw(); }

    var cur = null;
    function render() {
      var mc = N.calcC(cur.me.year, cur.me.month, cur.me.day), pc = N.calcC(cur.pa.year, cur.pa.month, cur.pa.day);
      var m = C.getFree(mc), p = C.getFree(pc), prem = build(cur.me, cur.pa);
      var html = '<div class="section-head"><p class="kicker">YOU &amp; ME</p><h2 id="result-title" tabindex="-1">ふたりの相性</h2></div>';
      html += '<div class="pair-cards">' + card("あなたの本質", m) + '<span class="pair-heart" aria-hidden="true">♡</span>' + card("お相手の本質", p) + "</div>";
      html += '<div class="teaser"><p class="teaser-h">ふたりの数字と色から見えてきたのは……</p>' +
        '<p class="teaser-free">' + esc(prem.teaser) + "</p>" +
        "<p>惹かれ合う理由、すれ違いやすいポイント、仲直りのヒントまで、ここから先で読み解きます。</p></div>";
      html += window.WatashiiroPaywall.area(MENU_ID, prem);
      html += '<div class="result-actions"><button type="button" class="btn btn--ghost" id="again-btn">別の人とも占ってみる</button></div>' +
        '<p class="disclaimer">占いは、ふたりの関係を考えるきっかけや楽しみとしてお使いください。相性のよし悪しを決めつけるものではありません。</p>';
      result.innerHTML = html; show(true);
      document.getElementById("again-btn").addEventListener("click", function () { window.scrollTo({ top: 0, behavior: "smooth" }); form.pyear.focus(); });
      window.WatashiiroPaywall.wire(MENU_ID, {
        sample: function () { return { prem: build(SAMPLE.me, SAMPLE.partner), note: "架空のふたり（1996年3月14日生まれ・1994年9月2日生まれ）の鑑定例です。最初の2章をお見せします。" }; },
        onUnlocked: render
      });
    }

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var errors = [], me, pa;
      try { me = N.parseBirth(form.year.value, form.month.value, form.day.value); } catch (err) { errors.push("あなたの" + err.message); }
      try { pa = N.parseBirth(form.pyear.value, form.pmonth.value, form.pday.value); } catch (err) { errors.push("お相手の" + err.message); }
      if (errors.length) { show(false); UI.showErrors(errorBox, errors); return; }
      UI.showErrors(errorBox, []);
      cur = { me: me, pa: pa };
      window.WatashiiroAnalytics.track("diagnosis_complete", { page: "aisho" });
      render();
      var t = document.getElementById("result-title"); t.focus(); t.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
})();
