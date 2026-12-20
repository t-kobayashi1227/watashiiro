/* ============================================================
   わたしいろ ― プレミアム鑑定「人生の9年間のバイオリズム詳細鑑定」の文章づくり
   ・使うのは確認済みのバイオリズムの説明と、数字ごとの説明だけ
   ・生年月日から出る「9年サイクルの位置」と「本質（C）」の組み合わせで文章を変えます
   ・本番で会員限定にするときは、サーバー側で動かしてプレミアム会員にだけ返します

   使い方：WatashiiroBioPremium.build(input, deps)
     input = { birth: {year, month, day}, startYear, C }
     deps  = { content: WatashiiroContent, numerology: Numerology, esc }
   ============================================================ */
(function (global) {
  "use strict";

  var TITLES = [
    "あなたの9年サイクルの今",
    "これからの9年、1年ずつ",
    "恋愛運・金運の9年",
    "9年の中の「ここぞ」の年",
    "月ごとの運勢",
    "あなたの本質と、9年の流れのつきあい方",
    "これからのあなたへのメッセージ"
  ];

  /* テーマごとに、どの数字の年が当てはまるか（各年の説明の内容から） */
  var THEMES = [
    { title: "新しいことを始めるなら", nums: [1, 5], note: "種まきの「始まり」の年や、フットワーク軽く動ける「成長」の年。" },
    { title: "恋愛・結婚が動きやすい年", nums: [1, 3, 6, 8], note: "新しい形のスタート、出会いの広がり、結婚や家族の節目、お祝いごとが集まりやすい年。" },
    { title: "仕事で攻めやすい年", nums: [1, 5, 8], note: "独立や新しい企画、新しい分野への挑戦、成果が形になりやすい年。" },
    { title: "仕事は守りと準備の年", nums: [2, 4, 7, 9, 11, 22], note: "成果を急がず、支える・続ける・学ぶ・見直すことに力を注ぎたい年。" },
    { title: "心とからだをいたわりたい年", nums: [2, 4, 5, 7, 9, 11, 22], note: "ストレスや疲れがたまりやすいと言われる年。休む時間を意識して。" }
  ];

  function build(input, deps) {
    var C = deps.content, N = deps.numerology, esc = deps.esc;
    var b = input.birth, Y = input.startYear, cc = C.getFree(input.C);
    function yb(y) { var n = N.calcYearBio(y, b.month, b.day); return { y: y, n: n, pos: N.cyclePosition(n), bio: C.getBio(n) }; }
    var years = []; for (var y = Y; y < Y + 9; y++) years.push(yb(y));
    var now = years[0];
    var start = Y - (now.pos - 1), nextStart = start + 9;
    var harvest = start + 7 >= Y ? start + 7 : start + 16;
    var S = [];

    function mark(n) { return n === 11 || n === 22 ? n + "（" + N.cyclePosition(n) + "の年）" : String(n); }

    /* 01 あなたの9年サイクルの今 */
    var teaser = Y + "年のあなたは、" + start + "年に始まった9年サイクルの" + now.pos + "年目。「" + now.bio.keyword + "」の季節にいます。";
    (function () {
      var stage = now.pos <= 3 ? "前半（種をまき、芽を育てる時期）" : now.pos <= 6 ? "中盤（根を張り、花を咲かせる時期）" : "終盤（実りを受けとり、次へ備える時期）";
      var h = "<p>" + esc(teaser) + "今は9年の" + stage + "にあたります。</p>";
      h += '<div class="cycle-bar" aria-hidden="true">' + [1, 2, 3, 4, 5, 6, 7, 8, 9].map(function (i) {
        return '<span class="' + (i === now.pos ? "is-now" : i < now.pos ? "is-past" : "") + '">' + i + "</span>";
      }).join("") + "</div>";
      h += '<ul class="facts"><li><b>今のサイクルの始まり</b>' + start + "年（始まり）</li>" +
        "<li><b>いちばんの実りの年</b>" + harvest + "年（達成）</li>" +
        "<li><b>次のサイクルの始まり</b>" + nextStart + "年</li></ul>";
      h += "<p>9年の流れはひと続き。前の年の過ごし方が、次の年へつながっていきます。今の季節を知っておくと、がんばりどきと休みどきを上手に選べます。</p>";
      S.push(h);
    })();

    /* 02 これからの9年、1年ずつ */
    (function () {
      var h = "<p>" + Y + "年から9年間の流れを、1年ずつくわしく。年をタップすると開きます。</p>";
      h += years.map(function (r, i) {
        var bio = r.bio;
        var body = '<p class="yr-meta">' + esc(bio.flow) + "・" + esc(bio.season) + "</p>" +
          "<p>" + esc(bio.summary) + "</p>" +
          '<p class="mini-h">恋愛・結婚</p><p>' + esc(bio.love) + "</p>" +
          '<p class="mini-h">仕事・お金</p><p>' + esc(bio.work) + "</p>" +
          '<p class="mini-h">健康・その他</p><p>' + esc(bio.health) + "</p>";
        return '<details class="fold yr"' + (i === 0 ? " open" : "") + "><summary>" + r.y + "年　" + mark(r.n) + "「" + esc(bio.keyword) + "」</summary>" +
          '<div class="fold__body">' + body + "</div></details>";
      }).join("");
      h += '<p class="note-soft">健康についての内容は、心とからだをいたわるためのヒントです。気になる不調があるときは、医療機関にご相談ください。</p>';
      S.push(h);
    })();

    /* 03 恋愛運・金運の9年（バイオリズムの「恋愛・結婚」「お金・仕事」より） */
    S.push("<p>9年間の恋愛運と金運（お金・仕事）を、ひと目でわかる一覧にしました。↗は上向き、↘はペースを整える年、→は中くらいの流れです。</p>" +
      (deps.pair || global.WatashiiroPair).loveMoneyTable(b, Y, deps));

    /* 04 9年の中の「ここぞ」の年 */
    (function () {
      var h = THEMES.map(function (t) {
        var hit = years.filter(function (r) { return t.nums.indexOf(r.n) >= 0; });
        if (!hit.length) return "";
        return '<div class="theme"><p class="mini-h">' + esc(t.title) + "</p>" +
          '<ul class="kw kw--plus">' + hit.map(function (r) { return "<li>" + r.y + "年「" + esc(r.bio.keyword) + "」</li>"; }).join("") + "</ul>" +
          '<p class="theme-note">' + esc(t.note) + "</p></div>";
      }).join("");
      S.push(h + '<p class="note-soft">流れは目安です。どの年も、あなたの選び方しだいで大切な一年になります。</p>');
    })();

    /* 04 月ごとの運勢（はじめの年） */
    (function () {
      var h = "<p>" + Y + "年の12か月の流れです。</p>";
      for (var m = 1; m <= 12; m++) {
        var n = N.calcMonthBio(Y, m, input.C), bio = C.getBio(n);
        h += '<details class="fold"><summary>' + m + "月　" + mark(n) + "「" + esc(bio.keyword) + "」</summary>" +
          '<div class="fold__body"><p class="yr-meta">' + esc(bio.catch) + "</p><p>" + esc(bio.summary) + "</p></div></details>";
      }
      S.push(h);
    })();

    /* 05 あなたの本質と、9年の流れのつきあい方 */
    (function () {
      var bio = now.bio, rising = bio.flow.indexOf("上昇") === 0, neutral = bio.flow.indexOf("中庸") === 0;
      var h = '<p class="ev"><span class="ev-chip"><b>あなたの本質</b>' + cc.number + "・" + esc(cc.color) + '</span><span class="ev-chip"><b>' + Y + "年</b>" + mark(now.n) + "「" + esc(bio.keyword) + "」</span></p>";
      h += "<p>あなたの本質は「" + esc(cc.type) + "」。" + (cc.plus || []).slice(0, 2).map(function (t) { return "「" + esc(t) + "」"; }).join("") + "があなたの持ち味です。</p>";
      if (rising) h += "<p>" + Y + "年は流れが上向きの「" + esc(bio.keyword) + "」の年。持ち味をのびのびと発揮しやすい時期です。とくに「" + esc((cc.good || [])[0] || "") + "」という長所を、思いきり生かしてみてください。</p>";
      else if (neutral) h += "<p>" + Y + "年は、人との関係に光が当たる「" + esc(bio.keyword) + "」の年。あなたの「" + esc((cc.good || [])[0] || "") + "」という長所が、身近な人との関係の中で生きてきそうです。</p>";
      else h += "<p>" + Y + "年は、ペースを整える「" + esc(bio.keyword) + "」の年。がんばりすぎず、次の上り坂に備えたい時期です。気持ちが沈みがちなときは、本質の色「" + esc(cc.color) + "」をとり入れて、自分らしさを思い出してください。</p>";
      h += '<p class="mini-h">気をつけたいところ</p><p>' + (rising ? "勢いにのってがんばりすぎたときは" : "流れがゆるやかな年は") + "、本質の" + (cc.minus || []).slice(0, 2).map(function (t) { return "「" + esc(t) + "」"; }).join("") + "という面が出やすくなることも。気づいたら、少し肩の力を抜いてみてください。</p>";
      S.push(h);
    })();

    /* 06 これからのあなたへのメッセージ */
    (function () {
      var best = years.filter(function (r) { return r.n === 8; })[0], first = years.filter(function (r) { return r.n === 1; })[0];
      var h = '<div class="letter"><p>あなたへ</p>' +
        "<p>今のあなたは、9年サイクルの" + now.pos + "年目。「" + esc(now.bio.keyword) + "」の季節を歩いています。" + esc(now.bio.catch) + "。</p>" +
        (best ? "<p>" + best.y + "年には、これまでの積み重ねが実りやすい「達成」の年がめぐってきます。</p>" : "") +
        (first ? "<p>" + first.y + "年は、新しい9年が始まる「始まり」の年。どんな種をまきたいか、少しずつ思い描いておきましょう。</p>" : "") +
        "<p>生まれ持った「" + esc(cc.type) + "」のあなたらしさは、どの季節にもずっとあなたの真ん中にあります。上り坂も、ひと休みの時期も、どちらもあなたの大切な9年の一部です。</p></div>";
      S.push(h);
    })();

    return { teaser: teaser, sections: S.map(function (html, i) { return { no: i + 1, title: TITLES[i], html: html }; }) };
  }

  var api = { build: build, TITLES: TITLES, THEMES: THEMES };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else global.WatashiiroBioPremium = api;
})(typeof window !== "undefined" ? window : this);
