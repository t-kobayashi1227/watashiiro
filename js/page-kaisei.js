/* ============================================================
   「もし、あの人の名字になったら？」ページ（kaisei.html）
   ・無料：2つの名前の三角形、変わった数字／変わらない数字、かんたんな説明、鑑定の一部
   ・プレミアム：js/premium/kaisei-premium.js が組み立てる比較鑑定
   ・有料／無料の切り替えは data/site-settings.js の mode（管理画面で変更）
   ・名前や生年月日は、この画面の中だけで使い、保存・送信しません
   ============================================================ */
(function () {
  "use strict";
  var N = window.Numerology, C = window.WatashiiroContent, UI = window.WatashiiroUI;
  var SHOP = window.WatashiiroShop, AN = window.WatashiiroAnalytics, PREM = window.WatashiiroKaiseiPremium;
  var esc = UI.esc;
  var MENU_ID = "kaisei-premium";

  /* 鑑定サンプル用の架空の人物 */
  var SAMPLE = { given: "HANA", before: "SATO", after: "TANAKA", birth: { year: 1995, month: 4, day: 12 } };

  function compute(v) {
    var c = N.calcC(v.birth.year, v.birth.month, v.birth.day);
    return {
      given: v.given, before: v.before, after: v.after, birth: v.birth, thisYear: new Date().getFullYear(),
      bA: N.calcA(v.before, v.given), bB: N.calcB(v.before, v.given),
      aA: N.calcA(v.after, v.given), aB: N.calcB(v.after, v.given), C: c
    };
  }
  function premiumOf(input) { return PREM.build(input, { content: C, numerology: N, esc: esc }); }

  /* ---------- 無料部分 ---------- */
  function triangles(x) {
    function tri(label, name, A, B) {
      var items = { A: C.getFree(A), B: C.getFree(B), C: C.getFree(x.C) };
      return '<figure class="tri-fig"><figcaption>' + label + "</figcaption>" + UI.triangleSVG(items) +
        '<p class="tri-name">' + esc(name) + "</p>" +
        '<ul class="tri-legend">' + ["A", "B", "C"].map(function (k) {
          return "<li><b>" + k + "</b>" + items[k].number + " " + esc(items[k].color) + "</li>";
        }).join("") + "</ul></figure>";
    }
    return '<div class="tri-compare">' + tri("今の名字", x.before + " " + x.given, x.bA, x.bB) +
      '<div class="tri-arrow" aria-hidden="true">→</div>' + tri("新しい名字", x.after + " " + x.given, x.aA, x.aB) + "</div>";
  }

  function changeChips(x) {
    var P = C.POSITIONS, changed = [], kept = [];
    [["A", x.bA, x.aA], ["B", x.bB, x.aB]].forEach(function (r) {
      var t = '<li><b>' + esc(P[r[0]].short) + "</b>" + r[1] + (r[1] !== r[2] ? " → " + r[2] : "") + "</li>";
      (r[1] !== r[2] ? changed : kept).push(t);
    });
    kept.push("<li><b>" + esc(P.C.short) + "</b>" + x.C + "</li>");
    return '<div class="chg">' +
      (changed.length ? '<div><p class="chg-h">変わった数字</p><ul class="chg-list chg-list--on">' + changed.join("") + "</ul></div>" : "") +
      '<div><p class="chg-h">変わらない数字</p><ul class="chg-list">' + kept.join("") + "</ul></div></div>";
  }

  function brief(x) {
    var P = C.POSITIONS, h = "";
    [["A", x.bA, x.aA], ["B", x.bB, x.aB]].forEach(function (r) {
      var b = C.getFree(r[1]), a = C.getFree(r[2]);
      h += '<section class="paper brief"><p class="pos-tag"><span class="pos-tag__key">' + r[0] + "</span>" + esc(P[r[0]].name) + "</p>" +
        "<h3>" + esc(P[r[0]].label) + "</h3>" +
        (r[1] === r[2] ?
          "<p>名字が変わっても「" + esc(a.type) + "」（" + a.number + "・" + esc(a.color) + "）のまま。今のあなたらしさが、そのまま続きます。</p>" :
          "<p>「" + esc(b.type) + "」（" + b.number + "・" + esc(b.color) + "）から、「" + esc(a.type) + "」（" + a.number + "・" + esc(a.color) + "）へ。" +
          (a.plus ? "新しい名字では、" + a.plus.slice(0, 2).map(function (t) { return "「" + esc(t) + "」"; }).join("") + "といった面が表れやすくなりそうです。" : "") + "</p>") +
        "</section>";
    });
    return h;
  }

  function teaserBlock(x, prem) {
    var bA = C.getFree(x.bA), aA = C.getFree(x.aA);
    var lead = bA.color !== aA.color ? "あなたの名前に、新しい色が加わりました。" : "新しい名字でも、あなたの名前の色は変わりません。";
    return '<div class="teaser"><p class="teaser-h">' + esc(lead) + "</p>" +
      "<p>これまでのあなたが大切にしてきた「" + esc(bA.type) + "」の魅力に、" +
      (bA.number !== aA.number ? "新しい名字が持つ「" + esc(aA.type) + "」の個性が重なります。" : "新しい名字でも、同じ個性が寄りそいます。") + "</p>" +
      "<p>そして、あなたの生まれ持った本質と新しい名字の組み合わせから見えてきたのは……</p>" +
      '<p class="teaser-free">' + esc(prem.teaser) + "</p></div>";
  }

  /* ---------- ページの動き ---------- */
  function init() {
    var form = document.getElementById("kaisei-form");
    if (!form) return;
    var errorBox = document.getElementById("form-errors");
    var result = document.getElementById("result");
    var layer = document.getElementById("result-layer");
    var preview = document.getElementById("name-preview");
    UI.fillBirthSelects(form);
    AN.track("page_view", { page: "kaisei", mode: SHOP.mode() });

    function norm(v) { v = String(v || ""); if (v.normalize) v = v.normalize("NFKC"); return v.trim().toUpperCase(); }
    function updatePreview() {
      var g = norm(form.given.value), b = norm(form.before.value), a = norm(form.after.value);
      if (!(g || b || a)) { preview.textContent = "ここに入力した表記が表示されます"; preview.classList.add("is-empty"); return; }
      preview.classList.remove("is-empty");
      preview.textContent = (b || "＿＿") + " " + (g || "＿＿") + " → " + (a || "＿＿") + " " + (g || "＿＿");
    }
    ["given", "before", "after"].forEach(function (k) { form[k].addEventListener("input", updatePreview); });
    updatePreview();

    function show(on) { result.hidden = !on; layer.hidden = !on; if (on && window.WatashiiroCake) window.WatashiiroCake.redraw(); }

    var current = null;

    function render() {
      var x = current, prem = premiumOf(x);
      var html = '<div class="section-head"><p class="kicker">TWO NAMES</p><h2 id="result-title" tabindex="-1">ふたつの名前の、あなた</h2>' +
        '<p class="result-who">' + esc(x.before + " " + x.given) + " と " + esc(x.after + " " + x.given) + "</p></div>";
      html += triangles(x) + changeChips(x);
      html += '<h3 class="sub-title">名字が変わると、こう変わる</h3>' + brief(x);
      html += teaserBlock(x, prem);
      html += window.WatashiiroPaywall.area(MENU_ID, prem);
      html += '<div class="result-actions"><button type="button" class="btn btn--ghost" id="again-btn">別の名字でも占ってみる</button></div>' +
        '<p class="note-soft">どちらの数字がよい・悪いということはありません。それぞれの数字に、それぞれの魅力があります。</p>' +
        '<p class="disclaimer">占いは自分を知るきっかけや楽しみとしてお使いください。名字が変わることで運命が決まるわけではありません。名前のことは、ご自身やご家族の気持ちを大切にしてくださいね。</p>';
      result.innerHTML = html;
      show(true);
      wire();
    }

    function wire() {
      var again = document.getElementById("again-btn");
      if (again) again.addEventListener("click", function () { window.scrollTo({ top: 0, behavior: "smooth" }); form.after.focus(); });
      window.WatashiiroPaywall.wire(MENU_ID, {
        sample: function () {
          return { prem: premiumOf(compute(SAMPLE)), note: "架空の人物（" + SAMPLE.before + " " + SAMPLE.given + " → " + SAMPLE.after + " " + SAMPLE.given +
            "、" + SAMPLE.birth.year + "年" + SAMPLE.birth.month + "月" + SAMPLE.birth.day + "日生まれ）の鑑定例です。最初の2章をお見せします。" };
        },
        onUnlocked: render
      });
    }

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var errors = [], v = {};
      [["before", "今の名字"], ["after", "比べたい名字"], ["given", "名前"]].forEach(function (f) {
        try { v[f[0]] = N.normalizeName(form[f[0]].value, f[1]); form[f[0]].setAttribute("aria-invalid", "false"); }
        catch (err) { errors.push(err.message); form[f[0]].setAttribute("aria-invalid", "true"); }
      });
      try { v.birth = N.parseBirth(form.year.value, form.month.value, form.day.value); }
      catch (err) { errors.push(err.message); }
      if (!form.confirm.checked) errors.push("ローマ字の表記がパスポートと同じか確認し、チェックを入れてください。");
      if (errors.length) { show(false); UI.showErrors(errorBox, errors); return; }
      UI.showErrors(errorBox, []);
      current = compute(v);
      AN.track("diagnosis_complete", { page: "kaisei" });
      render();
      var t = document.getElementById("result-title"); t.focus(); t.scrollIntoView({ behavior: "smooth", block: "start" });
    });
    form.addEventListener("reset", function () { setTimeout(function () { updatePreview(); show(false); UI.showErrors(errorBox, []); }, 0); });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
