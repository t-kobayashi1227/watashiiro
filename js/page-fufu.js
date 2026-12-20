/* ============================================================
   「ふたりの結婚後の相性鑑定」ページ（fufu.html）
   ・無料：ふたりの今の三角形、名字が変わる人の数字の変化
   ・プレミアム：js/premium/fufu-premium.js
   ・名前と生年月日は、この画面の中だけで使い、保存・送信しません
   ============================================================ */
(function () {
  "use strict";
  var N = window.Numerology, C = window.WatashiiroContent, UI = window.WatashiiroUI, SHOP = window.WatashiiroShop;
  var esc = UI.esc, MENU_ID = "fufu-aisho";
  var SAMPLE = { me: { surname: "SATO", given: "HANA", birth: { year: 1996, month: 3, day: 14 } },
                 partner: { surname: "TANAKA", given: "RYO", birth: { year: 1994, month: 9, day: 2 } }, changer: "me" };
  function deps() { return { content: C, numerology: N, esc: esc, pair: window.WatashiiroPair, profiles: window.WATASHIIRO_COMPAT }; }
  function build(x) { return window.WatashiiroFufuPremium.build({ me: x.me, partner: x.partner, changer: x.changer, thisYear: new Date().getFullYear() }, deps()); }

  function tri(label, x) {
    var items = { A: C.getFree(N.calcA(x.surname, x.given)), B: C.getFree(N.calcB(x.surname, x.given)), C: C.getFree(N.calcC(x.birth.year, x.birth.month, x.birth.day)) };
    return '<figure class="tri-fig"><figcaption>' + label + "</figcaption>" + UI.triangleSVG(items) +
      '<p class="tri-name">' + esc(x.surname + " " + x.given) + "</p>" +
      '<ul class="tri-legend">' + ["A", "B", "C"].map(function (k) { return "<li><b>" + k + "</b>" + items[k].number + " " + esc(items[k].color) + "</li>"; }).join("") + "</ul></figure>";
  }

  function init() {
    var form = document.getElementById("fufu-form");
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
      var x = cur, prem = build(x);
      var ch = x.changer === "me" ? x.me : x.partner, other = x.changer === "me" ? x.partner : x.me;
      var who = x.changer === "me" ? "あなた" : "お相手";
      var bA = C.getFree(N.calcA(ch.surname, ch.given)), aA = C.getFree(N.calcA(other.surname, ch.given));
      var bB = C.getFree(N.calcB(ch.surname, ch.given)), aB = C.getFree(N.calcB(other.surname, ch.given));
      var html = '<div class="section-head"><p class="kicker">AFTER MARRIAGE</p><h2 id="result-title" tabindex="-1">ふたりの、結婚後の相性</h2></div>';
      html += '<div class="tri-compare">' + tri("あなた", x.me) + '<div class="tri-arrow" aria-hidden="true">♡</div>' + tri("お相手", x.partner) + "</div>";
      html += '<h3 class="sub-title">結婚後の' + who + "の名前</h3>" +
        '<div class="chg"><div><p class="chg-h">' + esc(other.surname + " " + ch.given) + '</p><ul class="chg-list chg-list--on">' +
        "<li><b>周りから見た" + who + "</b>" + bA.number + (bA.number !== aA.number ? " → " + aA.number + "（" + esc(aA.color) + "）" : "（変わらない）") + "</li>" +
        "<li><b>" + who + "の考え方</b>" + bB.number + (bB.number !== aB.number ? " → " + aB.number + "（" + esc(aB.color) + "）" : "（変わらない）") + "</li>" +
        "</ul></div></div>";
      html += '<div class="teaser"><p class="teaser-h">ふたりの名前と生年月日から見えてきたのは……</p>' +
        '<p class="teaser-free">' + esc(prem.teaser) + "</p>" +
        "<p>結婚後のふたりの相性、夫婦としての役割、9年間のバイオリズムまで、ここから先で読み解きます。</p></div>";
      html += window.WatashiiroPaywall.area(MENU_ID, prem);
      html += '<div class="result-actions"><button type="button" class="btn btn--ghost" id="again-btn">入力をやり直す</button></div>' +
        '<p class="disclaimer">占いは、ふたりの未来を考えるきっかけや楽しみとしてお使いください。名字が変わることで運命が決まるわけではありません。</p>';
      result.innerHTML = html; show(true);
      document.getElementById("again-btn").addEventListener("click", function () { window.scrollTo({ top: 0, behavior: "smooth" }); });
      window.WatashiiroPaywall.wire(MENU_ID, {
        sample: function () { return { prem: build(SAMPLE), note: "架空のふたり（SATO HANA さんと TANAKA RYO さん）の鑑定例です。最初の2章をお見せします。" }; },
        onUnlocked: render
      });
    }

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var errors = [], v = { me: {}, partner: {} };
      [["surname", "me", "あなたの名字"], ["given", "me", "あなたの名前"], ["psurname", "partner", "お相手の名字"], ["pgiven", "partner", "お相手の名前"]].forEach(function (f) {
        try { v[f[1]][f[0].replace(/^p/, "")] = N.normalizeName(form[f[0]].value, f[2]); form[f[0]].setAttribute("aria-invalid", "false"); }
        catch (err) { errors.push(err.message); form[f[0]].setAttribute("aria-invalid", "true"); }
      });
      try { v.me.birth = N.parseBirth(form.year.value, form.month.value, form.day.value); } catch (err) { errors.push("あなたの" + err.message); }
      try { v.partner.birth = N.parseBirth(form.pyear.value, form.pmonth.value, form.pday.value); } catch (err) { errors.push("お相手の" + err.message); }
      if (!form.confirm.checked) errors.push("ローマ字の表記がパスポートと同じか確認し、チェックを入れてください。");
      if (errors.length) { show(false); UI.showErrors(errorBox, errors); return; }
      UI.showErrors(errorBox, []);
      v.changer = form.changer.value === "partner" ? "partner" : "me";
      cur = v;
      window.WatashiiroAnalytics.track("diagnosis_complete", { page: "fufu" });
      render();
      var t = document.getElementById("result-title"); t.focus(); t.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
})();
