/* 「今月のわたし」（monthly.html）
   今日の日付から、今日・今月・来月の流れと運気カレンダーを出します（毎日・毎月自動で更新）。 */
(function () {
  "use strict";
  var N = window.Numerology, C = window.WatashiiroContent, UI = window.WatashiiroUI, SHOP = window.WatashiiroShop;
  var esc = UI.esc, MENU_ID = "monthly";
  var SAMPLE = { year: 1992, month: 8, day: 3 };

  function todayObj() { var d = new Date(); return { y: d.getFullYear(), m: d.getMonth() + 1, d: d.getDate() }; }
  function flowMark(b) { return b.flow.indexOf("上昇") === 0 ? "↗" : b.flow.indexOf("中庸") === 0 ? "→" : "↘"; }
  function dayCard(b, label) {
    return '<div class="bio-head"><span class="bio-drop bio-drop--lg" style="background-color:' + b.hex + '">' + b.number + "</span>" +
      '<div><p class="bio-label">' + esc(label) + '</p><p class="bio-keyword">「' + esc(b.keyword) + "」の日</p>" +
      '<p class="bio-meta"><span class="flow"><span aria-hidden="true">' + flowMark(b) + "</span>" + esc(b.flow) + "</span></p></div></div>" +
      (b.catch ? UI.chara(b.number, "<p>" + esc(b.catch) + "</p>", { small: true }) : "");
  }
  function build(birth) {
    return window.WatashiiroMonthlyPremium.build(
      { birth: birth, today: todayObj(), showTopics: SHOP.showReviewPart("monthlyTopics") },
      { content: C, numerology: N, esc: esc });
  }

  /* カレンダーの日付をタップしたとき（お試し表示にも効くよう、まとめて受ける） */
  document.addEventListener("click", function (e) {
    var btn = e.target.closest && e.target.closest(".cal-day");
    if (!btn) return;
    var cal = btn.closest(".cal"), box = cal.querySelector(".cal-detail");
    Array.prototype.forEach.call(cal.querySelectorAll(".cal-day"), function (x) { x.setAttribute("aria-pressed", x === btn ? "true" : "false"); });
    var b = C.getBio(Number(btn.getAttribute("data-n")));
    box.innerHTML = '<p class="cal-dh"><span class="bio-drop" style="background-color:' + b.hex + '">' + b.number + "</span><b>" +
      btn.getAttribute("data-m") + "月" + btn.getAttribute("data-d") + "日　「" + esc(b.keyword) + "」の日</b></p>" +
      "<p>" + esc(b.catch || "") + "</p>";
  });

  function init() {
    var form = document.getElementById("monthly-form");
    if (!form) return;
    var gate = document.getElementById("monthly-gate");
    if (SHOP.mode() === "hidden" || !SHOP.isVisible(SHOP.menu(MENU_ID))) {
      gate.innerHTML = '<p class="paper empty-note">このページは、ただいま準備中です。</p>';
      form.hidden = true; return;
    }
    var errorBox = document.getElementById("form-errors");
    var result = document.getElementById("result"), layer = document.getElementById("result-layer");
    UI.fillBirthSelects(form);

    var meBtn = document.getElementById("use-me"), ST = window.WatashiiroStore;
    var saved = ST && ST.hasConsent() ? ST.me() : null;
    if (saved && meBtn) {
      meBtn.hidden = false;
      meBtn.addEventListener("click", function () {
        form.year.value = saved.year; form.month.value = saved.month; form.day.value = saved.day;
        if (form.requestSubmit) form.requestSubmit(); else form.dispatchEvent(new Event("submit", { cancelable: true }));
      });
    }

    function show(on) { result.hidden = !on; layer.hidden = !on; if (on && window.WatashiiroCake) window.WatashiiroCake.redraw(); }

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var me = null;
      try { me = N.parseBirth(form.year.value, form.month.value, form.day.value); }
      catch (err) { show(false); UI.showErrors(errorBox, [err.message]); return; }
      UI.showErrors(errorBox, []);
      render(me);
    });

    function render(me) {
      var t = todayObj(), bcn = N.calcC(me.year, me.month, me.day);
      var dn = N.calcDayBio(t.y, t.m, t.d, bcn), db = C.getBio(dn);
      var prem = build(me);
      var html = '<div class="section-head"><p class="kicker">MY MONTH</p><h2 id="result-title" tabindex="-1">' + t.m + "月" + t.d + "日の、わたし</h2>" +
        '<p class="result-who">' + me.year + "年" + me.month + "月" + me.day + "日生まれの方</p></div>";

      /* 無料：今日の基本運勢 */
      html += '<section class="sub-sec"><h3 class="sub-title">今日のわたし</h3><div class="paper bio-card">' +
        dayCard(db, t.m + "月" + t.d + "日の日バイオリズム数") + (db.summary ? '<p class="bio-summary">' + esc(db.summary) + "</p>" : "") + "</div></section>";

      var premHtml = window.WatashiiroPaywall.area(MENU_ID, prem);
      html += '<div class="teaser"><p class="teaser-h">今月と来月の流れ、そして毎日のカレンダー</p>' +
        '<p class="teaser-free">' + esc(prem.teaser) + "</p></div>" + premHtml;
      html += '<p class="note-soft" style="text-align:center">このページは、日付に合わせて毎日・毎月自動で更新されます。</p>' +
        '<p class="disclaimer">占いは自己理解・娯楽の参考です。将来の出来事を決めつけるものではありません。</p>';
      result.innerHTML = html;
      show(true);
      window.WatashiiroPaywall.wire(MENU_ID, {
        sample: function () {
          var p = build(SAMPLE);
          return { prem: p, note: "架空の人物（" + SAMPLE.year + "年" + SAMPLE.month + "月" + SAMPLE.day + "日生まれ）の例です。今月の流れをお見せします。", count: 1 };
        },
        onUnlocked: function () { render(me); }
      });
      var title = document.getElementById("result-title");
      title.focus(); title.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
})();
