/* ============================================================
   わたしいろ ― ふたりの鑑定・恋愛運/金運の表で使う共通部品
   ・relation … 2つの数字の関係（資料にある事実だけで判定）
   ・ip()     … 「わたしいろ独自の解釈」の文章に印をつける
                （画面ではふつうに表示。運営者デモで印を表示して確認できる）
   ・loveMoneyTable … 9年間の恋愛運・金運（バイオリズムの文章から）
   ============================================================ */
(function (global) {
  "use strict";

  /* 2つの数字の関係（事実）
     same   … 同じ数字
     color  … 同じ色（色の表で 1と11、2と22 は同じ感情・思考パターン）
     master … 11は1と2、22は4と2の性質をあわせ持つ（数字の意味より）
     diff   … それ以外 */
  function relation(a, b) {
    if (a.number === b.number) return "same";
    if (a.color === b.color) return "color";
    var m = { 11: [1, 2], 22: [4, 2] };
    if ((m[a.number] && m[a.number].indexOf(b.number) >= 0) || (m[b.number] && m[b.number].indexOf(a.number) >= 0)) return "master";
    return "diff";
  }
  function masterFact(a, b) {
    var big = a.number === 11 || a.number === 22 ? a : b, small = big === a ? b : a;
    return big.number + "は" + (big.number === 11 ? "1と2" : "4と2") + "の性質をあわせ持つ特別な数字なので、" + big.number + "と" + small.number + "には共通する性質があります。";
  }

  function ip(text) { return '<span class="ip">' + text + "</span>"; }

  var FOCUS = { goal: "目標や夢", people: "人とのつながり", fun: "楽しさや新しさ", stable: "安定した毎日", inner: "心の内側の世界" };

  /* ペースの組み合わせ（独自解釈） */
  function tempoPair(me, pa) {
    var a = me.tempo, b = pa.tempo;
    if (a === b) {
      return ip(a === "fast" ? "ふたりとも行動がすばやく、勢いのある関係になりやすいでしょう。思いつきで決めすぎないようにだけ気をつけて。"
        : a === "steady" ? "ふたりともじっくり進むタイプ。落ち着いた、ぶれにくい関係を築きやすいでしょう。"
        : "ふたりともマイペース。お互いの時間を大切にできる、心地よい距離感をつくりやすいでしょう。");
    }
    if (a === "mypace" || b === "mypace") {
      var who = a === "mypace" ? "あなた" : "お相手";
      return ip(who + "はマイペース派。ペースを無理に合わせず、それぞれの時間を大切にすると長続きします。");
    }
    var fast = a === "fast" ? "あなた" : "お相手", slow = a === "fast" ? "お相手" : "あなた";
    return ip(fast + "はすばやく、" + slow + "はじっくり。テンポのちがいを知っておくと、急かしたり待たせたりのすれ違いを防げます。");
  }
  /* 大切にする方向の組み合わせ（独自解釈） */
  function focusPair(me, pa) {
    if (me.focus === pa.focus) return ip("大切にしたいものの方向が近く、同じゴールを目指しやすいふたりです。");
    return ip("あなたは" + FOCUS[me.focus] + "、お相手は" + FOCUS[pa.focus] + "に目が向きやすいふたり。おたがいの視野を広げ合える組み合わせです。");
  }

  /* 9年間の恋愛運・金運（バイオリズムの文章から。事実） */
  function loveMoneyTable(birth, startYear, deps, opts) {
    var C = deps.content, N = deps.numerology, esc = deps.esc;
    var rows = [];
    for (var y = startYear; y < startYear + 9; y++) {
      var n = N.calcYearBio(y, birth.month, birth.day), b = C.getBio(n);
      var up = b.flow.indexOf("上昇") === 0 ? "↗" : b.flow.indexOf("中庸") === 0 ? "→" : "↘";
      rows.push('<li><p class="lm-y"><b>' + y + "年</b>" + (n === 11 || n === 22 ? n + "（" + N.cyclePosition(n) + "の年）" : n) + "「" + esc(b.keyword) + '」<span class="lm-flow" aria-label="' + esc(b.flow) + '">' + up + "</span></p>" +
        '<p class="lm-row"><span class="lm-tag lm-tag--love">恋愛・結婚</span>' + esc(b.loveShort) + "</p>" +
        '<p class="lm-row"><span class="lm-tag lm-tag--money">お金・仕事</span>' + esc(b.moneyShort) + "</p></li>");
    }
    return '<ol class="lm">' + rows.join("") + "</ol>" + (opts && opts.note ? '<p class="note-soft">' + esc(opts.note) + "</p>" : "");
  }

  var api = { relation: relation, masterFact: masterFact, ip: ip, tempoPair: tempoPair, focusPair: focusPair, loveMoneyTable: loveMoneyTable, FOCUS: FOCUS };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else global.WatashiiroPair = api;
})(typeof window !== "undefined" ? window : this);
