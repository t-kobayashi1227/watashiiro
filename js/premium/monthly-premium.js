/* ============================================================
   わたしいろ ― プレミアム「今月のわたし」の鑑定文を組み立てる部品
   ・計算は教材の「月のバイオリズム」「日のバイオリズム」だけ（js/numerology.js）
   ・文章は data/biorhythm-data.js（教材 p48–62 をもとにした文章）
   ・「恋愛・結婚」「お金・仕事」の文章を月の運勢に使うのは、わたしいろ独自の解釈。
     運営者が確認するまで（settings.reviews.monthlyTopics）一般には出しません。
   ・ブラウザでもサーバー（Node.js）でも動くように、画面の操作はしません。
   ============================================================ */
(function (global) {
  "use strict";
  function ip(s) { return '<span class="ip">' + s + "</span>"; }
  function flowMark(b) { return b.flow.indexOf("上昇") === 0 ? "↗" : b.flow.indexOf("中庸") === 0 ? "→" : "↘"; }
  var WEEK = ["日", "月", "火", "水", "木", "金", "土"];

  function calendar(y, m, bcn, today, deps) {
    var N = deps.numerology, C = deps.content;
    var first = new Date(y, m - 1, 1).getDay(), last = new Date(y, m, 0).getDate();
    var h = '<div class="cal" data-ym="' + y + "-" + m + '"><div class="cal-week">' + WEEK.map(function (w, i) {
      return '<span class="' + (i === 0 ? "sun" : i === 6 ? "sat" : "") + '">' + w + "</span>";
    }).join("") + '</div><div class="cal-grid">';
    for (var i = 0; i < first; i++) h += '<span class="cal-empty" aria-hidden="true"></span>';
    for (var d = 1; d <= last; d++) {
      var n = N.calcDayBio(y, m, d, bcn), b = C.getBio(n);
      var isToday = today && today.y === y && today.m === m && today.d === d;
      h += '<button type="button" class="cal-day' + (isToday ? " is-today" : "") + '" data-y="' + y + '" data-m="' + m + '" data-d="' + d + '" data-n="' + n + '"' +
        ' aria-label="' + m + "月" + d + "日　日の数字" + n + "「" + b.keyword + "」" + (isToday ? "（今日）" : "") + '">' +
        '<span class="cal-d">' + d + '</span><span class="cal-n" style="background:' + b.hex + '">' + n + '</span><span class="cal-f" aria-hidden="true">' + flowMark(b) + "</span></button>";
    }
    h += '</div><p class="cal-legend"><span>↗ 上昇・躍動</span><span>→ 中庸</span><span>↘ 下降・停滞（ためる時期）</span></p>' +
      '<div class="cal-detail" aria-live="polite"><p class="note-soft">日付をタップすると、その日の流れが見られます。</p></div></div>';
    return h;
  }

  function build(input, deps) {
    var N = deps.numerology, C = deps.content, esc = deps.esc;
    var b = input.birth, t = input.today, bcn = N.calcC(b.year, b.month, b.day);
    var mNo = N.calcMonthBio(t.y, t.m, bcn), mb = C.getBio(mNo);
    var ny = t.m === 12 ? t.y + 1 : t.y, nm = t.m === 12 ? 1 : t.m + 1;
    var nNo = N.calcMonthBio(ny, nm, bcn), nb = C.getBio(nNo);
    var sections = [], no = 0;
    function add(title, html) { sections.push({ no: ++no, title: title, html: html }); }
    function head(bb, label) {
      return '<p class="mo-head"><span class="bio-drop" style="background-color:' + bb.hex + '">' + bb.number + "</span>" +
        "<span><small>" + esc(label) + "</small><b>「" + esc(bb.keyword) + "」の月</b><small>" + flowMark(bb) + " " + esc(bb.flow) + "・" + esc(bb.season) + "</small></span></p>";
    }

    add("今月のわたし（" + t.m + "月）",
      head(mb, t.y + "年" + t.m + "月の月バイオリズム数") +
      (mb.catch ? '<p class="mo-catch">' + esc(mb.catch) + "</p>" : "") +
      "<p>" + esc(mb.summary || "") + "</p>");

    if (input.showTopics) {
      add("今月の恋愛運",
        "<p>" + ip(esc(mb.love || "")) + "</p>" +
        '<p class="note-soft">「' + esc(mb.keyword) + "」の流れの恋愛・結婚の運勢を、今月にあてはめて読んでいます。</p>");
      add("今月の仕事運・金運",
        "<p>" + ip(esc(mb.work || "")) + "</p>" +
        '<p class="note-soft">仕事とお金は、ひとつの流れとして読み解いています。</p>');
    }

    add("来月の運勢（" + nm + "月）",
      head(nb, ny + "年" + nm + "月の月バイオリズム数") +
      (nb.catch ? '<p class="mo-catch">' + esc(nb.catch) + "</p>" : "") +
      "<p>" + esc(nb.summary || "") + "</p>");

    add("運気カレンダー（" + t.m + "月）",
      "<p>毎日の数字は、日のバイオリズムで出しています。上向きの日は動き出すのに、下向きの日は整えたりためたりするのに向いています。</p>" +
      calendar(t.y, t.m, bcn, t, deps));

    return {
      monthNo: mNo, nextNo: nNo, sections: sections,
      teaser: t.m + "月のあなたは「" + mb.keyword + "」の月。来月は「" + nb.keyword + "」の月へ。"
    };
  }

  var api = { build: build, calendar: calendar };
  global.WatashiiroMonthlyPremium = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
})(typeof window !== "undefined" ? window : globalThis);
