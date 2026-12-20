/* 運勢・バイオリズムページ（fortune.html）の動き
   計算は js/numerology.js、文章は data/biorhythm-data.js を使います。 */
(function () {
  "use strict";
  var N = window.Numerology, C = window.WatashiiroContent, UI = window.WatashiiroUI;
  var esc = UI.esc;
  var MENU_ID = "biorhythm-9";
  var SAMPLE = { year: 1992, month: 8, day: 3 };

  function flowMark(b) {
    var m = b.flow.indexOf("上昇") === 0 ? "↗" : b.flow.indexOf("中庸") === 0 ? "→" : "↘";
    return '<span class="flow"><span aria-hidden="true">' + m + "</span>" + esc(b.flow) + "</span>";
  }
  function bioDrop(b, size) {
    return '<span class="bio-drop ' + (size || "") + '" style="background-color:' + b.hex + '">' + b.number + "</span>";
  }
  function pending(t) { return t ? esc(t) : '<span class="pending">準備中です</span>'; }
  function masterNote(n) {
    return n === 11 ? '<p class="master-note">11は、9年の流れでは「2：支える」の年にあたる特別な数字です。</p>'
         : n === 22 ? '<p class="master-note">22は、9年の流れでは「4：忍耐」の年にあたる特別な数字です。</p>' : "";
  }

  function headCard(b, label) {
    return '<div class="bio-head">' + bioDrop(b, "bio-drop--lg") +
      '<div><p class="bio-label">' + esc(label) + "</p>" +
      '<p class="bio-keyword">「' + esc(b.keyword) + "」の時期</p>" +
      '<p class="bio-meta">' + flowMark(b) + '<span class="season">' + esc(b.season) + "</span></p>" +
      UI.draftBadge(b) + "</div></div>" +
      (b.catch ? UI.chara(b.number, '<p>' + esc(b.catch) + "</p>", { small: true }) : "");
  }

  function categories(b) {
    var cats = [
      ["全体の流れ", b.summary, "rosette"], ["恋愛・結婚", b.love, "berry"],
      ["仕事・お金", b.work, "slice"], ["健康・その他", b.health, "sponge"]
    ];
    return '<div class="cat-list">' + cats.map(function (c) {
      return '<section class="paper cat"><h4><svg class="cat-ico" viewBox="' +
        (c[2] === "rosette" ? "0 0 64 50" : c[2] === "berry" ? "0 0 60 66" : c[2] === "slice" ? "0 0 50 52" : "0 0 48 48") +
        '" aria-hidden="true"><use href="#' + c[2] + '"/></svg>' + c[0] + "</h4><p>" + pending(c[1]) + "</p></section>";
    }).join("") + "</div>" +
    '<p class="note-soft">健康についての内容は、心とからだをいたわるためのヒントです。気になる不調があるときは、医療機関にご相談ください。</p>';
  }


  /* ---------- 9年の流れのグラフ ----------
     高さは教材の区分（上昇・躍動／中庸・ニュートラル／下降・停滞）の3段階だけを表します。 */
  var COL = 72, CH = 214, LV = { up: 62, mid: 112, down: 162 };
  function levelOf(b) { return b.flow.indexOf("上昇") === 0 ? LV.up : b.flow.indexOf("中庸") === 0 ? LV.mid : LV.down; }

  function cycleChart(me, Y) {
    var pts = [];
    for (var i = 0; i < 9; i++) {
      var y = Y - 4 + i, n = N.calcYearBio(y, me.month, me.day), b = C.getBio(n);
      pts.push({ year: y, n: n, b: b, x: COL * i + COL / 2, y: levelOf(b) });
    }
    var W = COL * 9;
    /* なめらかな線（ホイップをしぼったような曲線） */
    var d = "M" + pts[0].x + " " + pts[0].y;
    for (i = 0; i < pts.length - 1; i++) {
      var p0 = pts[i - 1] || pts[i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] || p2;
      d += " C" + (p1.x + (p2.x - p0.x) / 6).toFixed(1) + " " + (p1.y + (p2.y - p0.y) / 6).toFixed(1) + " " +
           (p2.x - (p3.x - p1.x) / 6).toFixed(1) + " " + (p2.y - (p3.y - p1.y) / 6).toFixed(1) + " " + p2.x + " " + p2.y;
    }
    var svg = '<svg class="cycle-svg" viewBox="0 0 ' + W + " " + CH + '" width="' + W + '" height="' + CH + '" aria-hidden="true">' +
      '<rect x="0" y="36" width="' + W + '" height="52" fill="#FBEDEA" opacity=".7"/>' +
      '<rect x="0" y="88" width="' + W + '" height="48" fill="#FFF8F0"/>' +
      '<rect x="0" y="136" width="' + W + '" height="52" fill="#F3E6D2" opacity=".75"/>' +
      '<path d="' + d + '" fill="none" stroke="#D98C88" stroke-width="2.2" stroke-linecap="round" filter="url(#pencil)"/>' +
      '<path d="' + d + '" fill="none" stroke="#D98C88" stroke-width="1" opacity=".35" transform="translate(0 3)"/>';
    pts.forEach(function (p) {
      var now = p.year === Y, r = now ? 22 : 17;
      if (now) {
        svg += '<circle cx="' + p.x + '" cy="' + p.y + '" r="' + (r + 6) + '" fill="none" stroke="#C77F7B" stroke-width="1.2" stroke-dasharray="3 4"/>' +
               '<use href="#berry" x="' + (p.x - 13) + '" y="' + (p.y - r - 36) + '" width="26" height="29"/>';
      } else if (p.n === 8) {
        svg += '<path transform="translate(' + (p.x - 7) + " " + (p.y - r - 18) + ') scale(.58)" d="M12 1.5c.6 4.9 2.6 8.3 10.5 10.5-7.9 2.2-9.9 5.6-10.5 10.5-.6-4.9-2.6-8.3-10.5-10.5C9.4 9.8 11.4 6.4 12 1.5z" fill="#E3BC6A"/>';
      }
      svg += '<circle cx="' + p.x + '" cy="' + p.y + '" r="' + r + '" fill="' + p.b.hex + '"/>' +
        '<circle cx="' + p.x + '" cy="' + p.y + '" r="' + r + '" fill="none" stroke="#8C7A72" stroke-width="1" filter="url(#pencil)"/>' +
        '<circle cx="' + (p.x - r * .35) + '" cy="' + (p.y - r * .4) + '" r="' + (r * .32) + '" fill="#FFF" opacity=".45"/>' +
        '<text x="' + p.x + '" y="' + (p.y + (now ? 7 : 6)) + '" text-anchor="middle" font-size="' + (now ? 19 : 16) + '" font-weight="600" fill="#4F4440" font-family="Klee One, serif">' + p.n + "</text>";
    });
    svg += "</svg>";

    var labels = pts.map(function (p, i) {
      return '<button type="button" class="cy-btn" data-i="' + i + '" aria-pressed="' + (p.year === Y) + '" aria-label="' + p.year + "年：" + p.n + "「" + esc(p.b.keyword) + "」" + esc(p.b.flow) + '">' +
        '<span class="cy-y">' + p.year + '</span><span class="cy-k">' + esc(p.b.keyword) + "</span>" +
        (p.n === 11 || p.n === 22 ? '<span class="cy-m">' + N.cyclePosition(p.n) + "の年</span>" : "") + "</button>";
    }).join("");

    cycleChart.last = pts;
    return '<ul class="cy-legend" aria-label="グラフの見方">' +
        '<li><span class="sw sw--up"></span>上昇・躍動</li><li><span class="sw sw--mid"></span>中庸</li><li><span class="sw sw--down"></span>下降・停滞</li></ul>' +
      '<div class="cycle-scroll" tabindex="0" role="group" aria-label="9年の流れのグラフ。年を選ぶと説明が表示されます">' +
        '<div class="cycle-inner" style="width:' + W + 'px">' + svg + '<div class="cy-labels">' + labels + "</div></div></div>" +
      '<p class="cy-hint">左右にスクロールできます・年をタップすると説明が見られます</p>';
  }

  function showCycleDetail(i) {
    var pts = cycleChart.last, p = pts[i], box = document.getElementById("cycle-detail");
    Array.prototype.forEach.call(document.querySelectorAll(".cy-btn"), function (btn) {
      btn.setAttribute("aria-current", btn.getAttribute("data-i") === String(i) ? "true" : "false");
    });
    box.innerHTML = headCard(p.b, p.year + "年") + (p.b.summary ? '<p style="margin:12px 0 0">' + esc(p.b.summary) + "</p>" : "") + masterNote(p.n);
  }

  function init() {
    var form = document.getElementById("fortune-form");
    if (!form) return;
    var errorBox = document.getElementById("form-errors");
    var result = document.getElementById("result");
    var layer = document.getElementById("result-layer");
    var thisYear = new Date().getFullYear();

    UI.fillBirthSelects(form);
    var ty = form.querySelector("[name=targetYear]");
    var opts = [];
    for (var y = thisYear - 10; y <= thisYear + 10; y++) opts.push('<option value="' + y + '"' + (y === thisYear ? " selected" : "") + ">" + y + "年</option>");
    ty.innerHTML = opts.join("");

    function show(on) {
      result.hidden = !on; layer.hidden = !on;
      if (on && window.WatashiiroCake) window.WatashiiroCake.redraw();
    }

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var errors = [];
      var me = null;
      try { me = N.parseBirth(form.year.value, form.month.value, form.day.value); }
      catch (err) { errors.push(err.message); }
      if (errors.length) { show(false); UI.showErrors(errorBox, errors); return; }
      UI.showErrors(errorBox, []);
      render(me, Number(ty.value));
    });
    form.addEventListener("reset", function () { setTimeout(function () { show(false); UI.showErrors(errorBox, []); }, 0); });

    function render(me, Y) {
      var bcn = N.calcC(me.year, me.month, me.day);
      var yearNo = N.calcYearBio(Y, me.month, me.day);
      var yb = C.getBio(yearNo);
      var html = "";

      /* ① 年の運勢 */
      html += '<div class="section-head"><p class="kicker">YOUR YEAR</p><h2 id="result-title" tabindex="-1">あなたの' + Y + "年</h2>" +
        '<p class="result-who">' + me.year + "年" + me.month + "月" + me.day + "日生まれの方</p></div>";
      html += '<div class="paper bio-card">' + headCard(yb, Y + "年の年バイオリズム数") + masterNote(yearNo) +
        (yb.summary ? '<p class="bio-summary">' + esc(yb.summary) + "</p>" : "") + "</div>";
      var prem = window.WatashiiroBioPremium.build({ birth: me, startYear: Y, C: bcn }, { content: C, numerology: N, esc: esc });
      var premHtml = window.WatashiiroPaywall.area(MENU_ID, prem);
      if (premHtml) html += '<p class="jump-prem"><a href="#prem-anchor">この年の恋愛・仕事・健康と、月ごとの運勢は「プレミアム鑑定」で</a></p>';

      /* ② 9年の流れ（グラフ） */
      html += '<section class="sub-sec" aria-labelledby="h-cycle"><h3 id="h-cycle" class="sub-title">9年の流れ</h3>' +
        '<p class="note-soft" style="margin-top:0">' + esc(C.bioIntro.about || "") + "</p>" +
        cycleChart(me, Y) +
        '<div id="cycle-detail" class="paper bio-card cycle-detail" aria-live="polite"></div>' +
        '<p class="note-soft">' + esc(C.bioIntro.note || "") + "</p></section>";


      /* ④ 日の運勢 */
      var today = new Date();
      var dv = today.getFullYear() + "-" + String(today.getMonth() + 1).padStart(2, "0") + "-" + String(today.getDate()).padStart(2, "0");
      html += '<section class="sub-sec" aria-labelledby="h-day"><h3 id="h-day" class="sub-title">日の運勢</h3>' +
        '<label class="day-pick">調べたい日<input type="date" id="day-input" value="' + dv + '" min="1900-01-01" max="2100-12-31"></label>' +
        '<div id="day-result" aria-live="polite"></div></section>';

      /* ⑤ 世の中の流れ */
      var sn = N.calcSocialBio(Y), sb = C.getBio(sn);
      html += '<section class="sub-sec" aria-labelledby="h-social"><h3 id="h-social" class="sub-title">世の中の流れ（' + Y + "年）</h3>" +
        '<div class="paper bio-card">' + headCard(sb, "社会バイオリズム数") +
        '<p class="note-soft" style="margin-top:12px">' + Y + "年の世の中は「" + esc(sb.keyword) + "」の流れ。社会全体の空気を知るヒントとして、あなた自身の流れとあわせて見てみてください。</p></div></section>";

      /* ⑥ プレミアム鑑定（続きを読む） */
      if (premHtml) {
        html += '<div id="prem-anchor" class="teaser"><p class="teaser-h">あなたの9年は、どんな物語？</p>' +
          "<p>ここまでは、" + Y + "年のあらすじ。ここから先は、9年間を1年ずつ、恋愛・仕事・健康まで読み解きます。</p>" +
          '<p class="teaser-free">' + esc(prem.teaser) + "</p></div>" + premHtml;
      }

      html += '<div class="result-actions"><button type="button" class="btn btn--ghost" id="again-btn">別の年・別の日で調べる</button></div>' +
        '<p class="disclaimer">占いは自己理解・娯楽の参考です。将来の出来事を決めつけるものではありません。</p>';

      result.innerHTML = html;
      show(true);
      window.WatashiiroPaywall.wire(MENU_ID, {
        sample: function () {
          var p = window.WatashiiroBioPremium.build({ birth: SAMPLE, startYear: new Date().getFullYear(), C: N.calcC(SAMPLE.year, SAMPLE.month, SAMPLE.day) },
            { content: C, numerology: N, esc: esc });
          return { prem: p, note: "架空の人物（" + SAMPLE.year + "年" + SAMPLE.month + "月" + SAMPLE.day + "日生まれ）の鑑定例です。最初の章をお見せします。", count: 1 };
        },
        onUnlocked: function () { render(me, Y); }
      });

      /* グラフ：年ボタン・はじめは選んだ年を中央に */
      Array.prototype.forEach.call(document.querySelectorAll(".cy-btn"), function (btn) {
        btn.addEventListener("click", function () { showCycleDetail(Number(btn.getAttribute("data-i"))); });
      });
      showCycleDetail(4);
      var sc = document.querySelector(".cycle-scroll");
      if (sc) sc.scrollLeft = Math.max(0, COL * 4.5 - sc.clientWidth / 2);

      var dayInput = document.getElementById("day-input");
      function renderDay() {
        var box = document.getElementById("day-result");
        var p = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dayInput.value);
        if (!p) { box.innerHTML = '<p class="note-soft">日付を選んでください。</p>'; return; }
        try {
          var dn = N.calcDayBio(p[1], p[2], p[3], bcn), db = C.getBio(dn);
          box.innerHTML = '<div class="paper bio-card">' + headCard(db, Number(p[2]) + "月" + Number(p[3]) + "日の日バイオリズム数") +
            '<p style="margin:12px 0 0">' + pending(db.summary) + "</p>" + masterNote(dn) + "</div>";
        } catch (err) { box.innerHTML = '<p class="note-soft">' + esc(err.message) + "</p>"; }
      }
      dayInput.addEventListener("change", renderDay);
      renderDay();

      document.getElementById("again-btn").addEventListener("click", function () {
        window.scrollTo({ top: 0, behavior: "smooth" });
        form.year.focus();
      });
      var title = document.getElementById("result-title");
      title.focus();
      title.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
