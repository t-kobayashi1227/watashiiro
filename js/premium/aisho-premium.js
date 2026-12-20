/* ============================================================
   わたしいろ ― プレミアム鑑定「好きな人との相性鑑定」の文章づくり
   ・ふたりの本質（バースデーカラーナンバー）をもとに、事実と独自解釈を組み合わせます
   ・事実：タイプ、長所、かげの面、色の表、2つの数字の関係、バイオリズム
   ・独自解釈：data/compat-profiles.js の interp（ip() で印をつけています）
   ・「あなた」と「お相手」を入れ替えると、それぞれの視点の文章になります
   ・相性のパーセントや点数は出しません

   使い方：WatashiiroAishoPremium.build(input, deps)
     input = { me: {birth}, partner: {birth}, thisYear }
     deps  = { content, numerology, esc, pair: WatashiiroPair, profiles: WATASHIIRO_COMPAT }
   ============================================================ */
(function (global) {
  "use strict";

  var TITLES = [
    "ふたりの基本的な相性",
    "惹かれ合う理由",
    "おたがいの価値観のちがい",
    "愛情表現のちがい",
    "すれ違いやすいポイント",
    "けんかしたときの仲直りのヒント",
    "お相手との距離の縮め方",
    "長くいい関係を築くために",
    "ふたりの今年の恋愛運"
  ];

  function build(input, deps) {
    var C = deps.content, N = deps.numerology, esc = deps.esc, P = deps.pair, PR = deps.profiles, ip = P.ip;
    var mc = N.calcC(input.me.birth.year, input.me.birth.month, input.me.birth.day);
    var pc = N.calcC(input.partner.birth.year, input.partner.birth.month, input.partner.birth.day);
    var m = C.getFree(mc), p = C.getFree(pc), mi = PR[mc].interp, pi = PR[pc].interp;
    var rel = P.relation(m, p);

    function chip(label, f) { return '<span class="ev-chip"><b>' + label + "</b>" + f.number + "・" + esc(f.color) + "</span>"; }
    function q(list, n) { return (list || []).slice(0, n).map(function (t) { return "「" + esc(t) + "」"; }).join(""); }
    var S = [], teaser;

    /* 01 ふたりの基本的な相性 */
    (function () {
      var h = '<p class="ev">' + chip("あなたの本質", m) + chip("お相手の本質", p) + "</p>";
      var fact;
      if (rel === "same") fact = "ふたりは同じ本質（" + m.number + "・" + m.color + "）を持つ組み合わせです。";
      else if (rel === "color") fact = "数字はちがいますが、ふたりとも同じ" + m.color + "を持つ組み合わせ。同じ色の数字は、感情や行動のパターンが共通しています。";
      else if (rel === "master") fact = P.masterFact(m, p);
      else fact = "あなたは「" + m.type + "」、お相手は「" + p.type + "」。それぞれちがう魅力を持つふたりです。";
      teaser = fact;
      h += "<p>" + esc(fact) +
        ip(rel === "same" ? "考え方や感じ方が近く、言葉にしなくても通じ合える場面が多そうです。"
          : rel === "color" ? "気持ちの動き方が似ているので、共感し合いやすい関係です。"
          : rel === "master" ? "相手の中に自分と通じるものを感じやすく、自然と引き合う組み合わせです。"
          : "自分にないものを相手が持っているので、おたがいを補い合える関係です。") + "</p>";
      h += "<p>" + P.tempoPair(mi, pi) + P.focusPair(mi, pi) + "</p>";
      S.push(h);
    })();

    /* 02 惹かれ合う理由 */
    S.push("<p>" + ip("あなたは、お相手の" + esc(pi.charm) + "に惹かれやすく、お相手は、あなたの" + esc(mi.charm) + "に心ひかれやすいでしょう。") + "</p>" +
      '<div class="vs"><div class="vs-col"><p class="vs-label">お相手の長所</p><ul class="dots">' + (p.good || []).slice(0, 3).map(function (t) { return "<li>" + esc(t) + "</li>"; }).join("") + "</ul></div>" +
      '<div class="vs-col"><p class="vs-label">あなたの長所</p><ul class="dots">' + (m.good || []).slice(0, 3).map(function (t) { return "<li>" + esc(t) + "</li>"; }).join("") + "</ul></div></div>" +
      "<p>" + ip(mi.focus === pi.focus ? "大切にしたいものが近いからこそ、一緒にいて心地よく感じられるのかもしれません。"
        : "自分にない魅力を持っているからこそ、相手がまぶしく見えるのでしょう。") + "</p>");

    /* 03 おたがいの価値観のちがい */
    S.push("<p>" + ip("あなたが大切にしているのは、" + esc(mi.values) + "。お相手が大切にしているのは、" + esc(pi.values) + "。") + "</p>" +
      "<p>" + ip(mi.values === pi.values || mi.focus === pi.focus ? "向いている方向が近いので、価値観でぶつかることは少なめ。ただ、近いからこそ「わかってくれているはず」と言葉が減りがちなので、ときどき気持ちを確かめ合いましょう。"
        : "大切にしているものがちがうのは、ふたりの関係の広がりでもあります。相手の大切なものを否定せず、「そういう見方もあるんだ」と受けとめてみて。") + "</p>" +
      '<p class="mini-h">色から見た、ふたりの感情のパターン</p><ul class="kw kw--plain"><li>あなた：' + esc((C.getColor(m.color) || {}).feelUp ? C.getColor(m.color).feelUp.join("・") : "") +
      "</li><li>お相手：" + esc((C.getColor(p.color) || {}).feelUp ? C.getColor(p.color).feelUp.join("・") : "") + "</li></ul>");

    /* 04 愛情表現のちがい */
    S.push('<div class="vs"><div class="vs-col"><p class="vs-label">あなた</p><p>' + ip(esc(mi.love)) + "</p></div>" +
      '<div class="vs-col"><p class="vs-label">お相手</p><p>' + ip(esc(pi.love)) + "</p></div></div>" +
      "<p>" + ip(mi.love === pi.love ? "愛情の伝え方が似ているので、気持ちが伝わりやすいふたりです。"
        : "愛情の伝え方はちがっても、どちらも相手を大切に思う気持ちの表れ。相手のやり方を「これがこの人の愛情なんだ」と受けとめられると、すれ違いがぐっと減ります。") + "</p>");

    /* 05 すれ違いやすいポイント */
    S.push("<p>" + ip("すれ違いが起きやすいのは、あなたが" + esc(mi.clash) + "。そして、お相手が" + esc(pi.clash) + "です。") + "</p>" +
      '<p class="mini-h">疲れているときに出やすい面</p><div class="vs"><div class="vs-col"><p class="vs-label">あなた</p><ul class="kw kw--minus">' +
      (m.minus || []).slice(0, 3).map(function (t) { return "<li>" + esc(t) + "</li>"; }).join("") + '</ul></div><div class="vs-col"><p class="vs-label">お相手</p><ul class="kw kw--minus">' +
      (p.minus || []).slice(0, 3).map(function (t) { return "<li>" + esc(t) + "</li>"; }).join("") + "</ul></div></div>" +
      "<p>" + ip("こうした面は、どちらかが悪いのではなく、疲れや不安のサイン。気づいたら、責めるより「大丈夫？」と声をかけてみてください。") + "</p>");

    /* 06 けんかしたときの仲直りのヒント */
    S.push("<p>お相手は、" + ip(esc(pi.reconcile)) + "</p>" +
      "<p>" + ip("あなた自身は、" + esc(mi.need) + "で気持ちが落ち着きやすいタイプ。してほしいことを、責める言葉ではなく「お願い」として伝えてみると、ふたりとも楽になれます。") + "</p>");

    /* 07 お相手との距離の縮め方 */
    S.push("<p>" + ip(esc(pi.approach)) + "</p>" +
      "<p>" + ip("お相手がいちばん求めているのは、" + esc(pi.need) + "。それを満たしてあげられる存在になると、特別な人として心に残りやすくなります。") + "</p>" +
      "<p>あなたらしさを伝えるなら、" + q(m.plus, 2) + "という持ち味を、自然体で見せていきましょう。</p>");

    /* 08 長くいい関係を築くために */
    S.push("<p>" + ip("あなたにできるのは、" + esc(mi.support) + "。お相手にできるのは、" + esc(pi.support) + "。おたがいの得意なことで、支え合える関係です。") + "</p>" +
      "<p>" + ip("あなたにとっての「" + esc(mi.need) + "」、お相手にとっての「" + esc(pi.need) + "」。この2つを大切にし合えると、関係はゆっくり深まっていきます。") + "</p>" +
      "<p>自分らしさを見失いそうなときは、あなたの本質の色「" + esc(m.color) + "」を身近にとり入れてみてください。</p>");

    /* 09 ふたりの今年の恋愛運（バイオリズム：事実） */
    (function () {
      var Y = input.thisYear;
      var mn = N.calcYearBio(Y, input.me.birth.month, input.me.birth.day), pn = N.calcYearBio(Y, input.partner.birth.month, input.partner.birth.day);
      var mb = C.getBio(mn), pb = C.getBio(pn);
      var mu = mb.flow.indexOf("上昇") === 0, pu = pb.flow.indexOf("上昇") === 0;
      var h = '<div class="vs"><div class="vs-col"><p class="vs-label">あなたの' + Y + '年</p><p class="vs-type">「' + esc(mb.keyword) + "」</p><p>" + esc(mb.loveShort) + "</p></div>" +
        '<div class="vs-col"><p class="vs-label">お相手の' + Y + '年</p><p class="vs-type">「' + esc(pb.keyword) + "」</p><p>" + esc(pb.loveShort) + "</p></div></div>";
      h += "<p>" + ip(mu && pu ? "ふたりとも流れが上向きの年。一緒に新しいことを始めたり、関係を一歩進めたりするのにぴったりです。"
        : !mu && !pu ? "ふたりとも、ペースを整えたい年。無理に進めず、ゆっくり関係を育てていきましょう。"
        : (mu ? "あなた" : "お相手") + "の流れが上向き、" + (mu ? "お相手" : "あなた") + "はペースを整えたい年。上向きのほうが、相手をそっと支えてあげると、ふたりの関係も安定します。") + "</p>";
      h += '<p class="note-soft">恋愛の流れは目安です。ふたりの気持ちをいちばん大切にしてくださいね。</p>';
      S.push(h);
    })();

    return { teaser: teaser, sections: S.map(function (html, i) { return { no: i + 1, title: TITLES[i], html: html }; }) };
  }

  var api = { build: build, TITLES: TITLES };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else global.WatashiiroAishoPremium = api;
})(typeof window !== "undefined" ? window : this);
