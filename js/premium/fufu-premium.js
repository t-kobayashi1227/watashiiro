/* ============================================================
   わたしいろ ― プレミアム鑑定「ふたりの結婚後の相性鑑定」の文章づくり
   ・ふたりの名前（A・B）と生年月日（C）、結婚後に名字が変わる人の新しいA・Bを使います
   ・事実：タイプ・長所・短所、2つの数字の関係、バイオリズム、名前の知られ方（教材 p8）
   ・独自解釈：data/compat-profiles.js の interp（ip() で印）
   ・名字が変わっても、運気の流れ（生年月日から出すバイオリズム）は変わりません
   ・相性のパーセントや点数、「改姓で運が上がる」などのルールは作りません

   使い方：WatashiiroFufuPremium.build(input, deps)
     input = { me: {surname, given, birth}, partner: {surname, given, birth}, changer: "me"|"partner", thisYear }
   ============================================================ */
(function (global) {
  "use strict";

  var TITLES = [
    "今のふたりの相性",
    "結婚後のふたりの相性",
    "結婚の前とあとで変わるところ",
    "結婚しても変わらない本質",
    "夫婦としての役割と価値観",
    "家庭生活で大切にしたいこと",
    "おたがいを支え合えるポイント",
    "ふたりの9年間のバイオリズム",
    "結婚や新生活を考えるタイミング"
  ];
  var LIFE = { 1: "新しい形でのスタートに向いた年", 6: "結婚や家族にまつわる節目を迎えやすい年", 8: "婚約や結婚など、お祝いごとが集まりやすい年" };

  function build(input, deps) {
    var C = deps.content, N = deps.numerology, esc = deps.esc, P = deps.pair, PR = deps.profiles, ip = P.ip;
    function person(x) {
      return { a: N.calcA(x.surname, x.given), b: N.calcB(x.surname, x.given), c: N.calcC(x.birth.year, x.birth.month, x.birth.day) };
    }
    var me = person(input.me), pa = person(input.partner);
    var meChanges = input.changer === "me";
    var ch = meChanges ? input.me : input.partner, other = meChanges ? input.partner : input.me;
    var chWho = meChanges ? "あなた" : "お相手", otherWho = meChanges ? "お相手" : "あなた";
    var chBefore = meChanges ? me : pa;
    var newA = N.calcA(other.surname, ch.given), newB = N.calcB(other.surname, ch.given);
    var F = function (n) { return C.getFree(n); };
    var mC = F(me.c), pC = F(pa.c), mA = F(me.a), pA = F(pa.a);
    var mi = PR[me.c].interp, pi = PR[pa.c].interp;
    var afterMeA = meChanges ? F(newA) : mA, afterPaA = meChanges ? pA : F(newA);

    function chip(label, f) { return '<span class="ev-chip"><b>' + label + "</b>" + f.number + "・" + esc(f.color) + "</span>"; }
    function relText(r, a, b, who) {
      if (r === "same") return who + "は同じ数字（" + a.number + "・" + a.color + "）です。";
      if (r === "color") return who + "は、数字はちがいますが同じ" + a.color + "。感情や行動のパターンが共通しています。";
      if (r === "master") return P.masterFact(a, b);
      return who + "は、「" + a.type + "」と「" + b.type + "」。ちがうタイプの組み合わせです。";
    }
    var S = [], teaser;

    /* 01 今のふたりの相性 */
    (function () {
      var rc = P.relation(mC, pC), ra = P.relation(mA, pA);
      teaser = relText(rc, mC, pC, "ふたりの本質");
      var h = '<p class="ev">' + chip("あなたの本質", mC) + chip("お相手の本質", pC) + "</p>";
      h += "<p>" + esc(teaser) + ip(rc === "diff" ? "ちがう魅力を持つからこそ、補い合える関係です。" : "心の奥のほうで、通じ合いやすいふたりです。") + "</p>";
      h += "<p>" + P.tempoPair(mi, pi) + "</p>";
      h += '<p class="mini-h">周りから見たふたり（今の名前）</p><p class="ev">' + chip("あなた", mA) + chip("お相手", pA) + "</p><p>" + esc(relText(ra, mA, pA, "周りから見たふたり")) + "</p>";
      S.push(h);
    })();

    /* 02 結婚後のふたりの相性（名字が変わる人の新しい「周りから見た自分」） */
    (function () {
      var nA = F(newA), oA = F(meChanges ? pa.a : me.a), chC = F(chBefore.c);
      var r1 = P.relation(nA, oA), r2 = P.relation(nA, chC);
      var h = '<p class="ev">' + chip(chWho + "の新しい名前", nA) + chip(otherWho, oA) + "</p>";
      h += "<p>結婚後、" + esc(chWho) + "は「" + esc(other.surname + " " + ch.given) + "」に。周りから見た" + esc(chWho) + "は「" + esc(nA.type) + "」（" + nA.number + "・" + esc(nA.color) + "）になります。</p>";
      h += "<p>" + esc(relText(r1, nA, oA, "周りから見たふたり")) +
        ip(r1 === "same" || r1 === "color" ? "周りからも、雰囲気の似たふたりとして見られやすくなりそうです。" : "周りからは、それぞれの個性が引き立つふたりとして見られそうです。") + "</p>";
      h += "<p>また、" + esc(chWho) + "の新しい名前と本質の関係は、" +
        (r2 === "same" ? "同じ数字。" + ip("新しい名字では、本来の自分がそのまま伝わりやすくなりそうです。")
          : r2 === "color" ? "同じ色。" + ip("内側と外側の雰囲気が近く、なじみやすい組み合わせです。")
          : r2 === "master" ? "11・22を通じたつながりのある組み合わせ。" + ip("本質の一部が、名前を通して表に出やすくなりそうです。")
          : "ちがうタイプ。" + ip("場面によって、内側と外側のちがう魅力を使い分けられる組み合わせです。")) + "</p>";
      S.push(h);
    })();

    /* 03 結婚の前とあとで変わるところ */
    (function () {
      var bA = F(chBefore.a), bB = F(chBefore.b), aA = F(newA), aB = F(newB);
      var h = '<p class="ev">' + chip("周りから見た" + chWho, bA).replace("</span>", " → " + aA.number + "・" + esc(aA.color) + "</span>") +
        chip(chWho + "の考え方", bB).replace("</span>", " → " + aB.number + "・" + esc(aB.color) + "</span>") + "</p>";
      h += aA.number === bA.number ? "<p>周りから見た" + esc(chWho) + "は、名字が変わっても「" + esc(aA.type) + "」のまま。これまでの印象を、そのまま新しい生活へ引き継げます。</p>"
        : "<p>周りから見た" + esc(chWho) + "は、「" + esc(bA.type) + "」から「" + esc(aA.type) + "」へ。" + (aA.plus || []).slice(0, 2).map(function (t) { return "「" + esc(t) + "」"; }).join("") + "といった面が表れやすくなりそうです。</p>";
      h += aB.number === bB.number ? "<p>考え方（イニシャル数）は変わりません。</p>"
        : "<p>考え方（イニシャル数）は、「" + esc(bB.type) + "」から「" + esc(aB.type) + "」へ。</p>";
      h += '<p class="note-soft">生年月日から出す運気の流れ（バイオリズム）は、名字が変わっても変わりません。</p>';
      S.push(h);
    })();

    /* 04 結婚しても変わらない本質 */
    S.push('<div class="vs"><div class="vs-col"><p class="vs-label">あなたの本質</p><p class="vs-type">' + esc(mC.type) + '</p><p class="vs-tag">' + mC.number + "・" + esc(mC.color) + '</p><ul class="dots">' +
      (mC.good || []).slice(0, 2).map(function (t) { return "<li>" + esc(t) + "</li>"; }).join("") + '</ul></div><div class="vs-col"><p class="vs-label">お相手の本質</p><p class="vs-type">' + esc(pC.type) + '</p><p class="vs-tag">' + pC.number + "・" + esc(pC.color) + '</p><ul class="dots">' +
      (pC.good || []).slice(0, 2).map(function (t) { return "<li>" + esc(t) + "</li>"; }).join("") + "</ul></div></div>" +
      "<p>本質は生年月日から出すので、どちらの名字になっても変わりません。" + ip("この2つの本質が、ふたりの暮らしの土台になっていきます。") + "</p>");

    /* 05 夫婦としての役割と価値観 */
    S.push("<p>" + ip("家庭では、あなたは" + esc(mi.home) + "役、お相手は" + esc(pi.home) + "役になりやすいでしょう。") + "</p>" +
      "<p>" + ip("あなたが大切にしたいのは" + esc(mi.values) + "、お相手は" + esc(pi.values) + "。") +
      ip(mi.focus === pi.focus ? "目指す方向が近いので、ふたりで決めごとをするときも足並みをそろえやすいでしょう。" : "大切にしたいものがちがうからこそ、役割を分け合いやすいふたりです。") + "</p>" +
      "<p>" + P.focusPair(mi, pi) + "</p>");

    /* 06 家庭生活で大切にしたいこと */
    S.push("<p>" + ip("あなたにとっては「" + esc(mi.need) + "」、お相手にとっては「" + esc(pi.need) + "」が、心地よい暮らしのカギ。") + "</p>" +
      "<p>" + ip(mi.tempo === pi.tempo ? "暮らしのペースが近いので、毎日のリズムを合わせやすいでしょう。" : "暮らしのペースにはちがいがあるので、ひとりの時間とふたりの時間、それぞれの決まりごとを話し合っておくと安心です。") + "</p>");

    /* 07 おたがいを支え合えるポイント */
    S.push("<p>" + ip("お相手の「" + esc((pC.weak || [])[0] || "") + "」ところは、あなたが" + esc(mi.support) + "で支えられます。") + "</p>" +
      "<p>" + ip("あなたの「" + esc((mC.weak || [])[0] || "") + "」ところは、お相手が" + esc(pi.support) + "で支えてくれるでしょう。") + "</p>");

    /* 08 ふたりの9年間のバイオリズム（事実） */
    (function () {
      var Y = input.thisYear, rows = [], both = [];
      for (var y = Y; y < Y + 9; y++) {
        var a = N.calcYearBio(y, input.me.birth.month, input.me.birth.day), b = N.calcYearBio(y, input.partner.birth.month, input.partner.birth.day);
        var ab = C.getBio(a), bb = C.getBio(b), up = ab.flow.indexOf("上昇") === 0 && bb.flow.indexOf("上昇") === 0;
        if (up) both.push(y);
        rows.push('<li class="' + (up ? "is-both" : "") + '"><span class="tl-y">' + y + '年</span><span class="pr-col"><small>あなた</small>' + a + "「" + esc(ab.keyword) + '」</span><span class="pr-col"><small>お相手</small>' + b + "「" + esc(bb.keyword) + "」</span></li>");
      }
      S.push("<p>9年ごとにめぐる、ふたりそれぞれの流れです。ふたりとも上向きの年に印をつけました。</p>" +
        '<ol class="pair-tl">' + rows.join("") + "</ol>" +
        (both.length ? "<p>" + ip(both.join("年、") + "年は、ふたりそろって上向きの年。一緒に新しいことを始めるのにぴったりです。") + "</p>" : "<p>" + ip("ふたりの上り坂がずれている9年間。どちらかがひと休みの年は、もう一方が支える番です。") + "</p>"));
    })();

    /* 09 結婚や新生活を考えるタイミング（事実：バイオリズムの恋愛・結婚） */
    (function () {
      var Y = input.thisYear, items = [];
      for (var y = Y; y < Y + 9; y++) {
        var a = N.calcYearBio(y, input.me.birth.month, input.me.birth.day), b = N.calcYearBio(y, input.partner.birth.month, input.partner.birth.day);
        var la = LIFE[a], lb = LIFE[b];
        if (!la && !lb) continue;
        items.push("<li" + (la && lb ? ' class="is-both"' : "") + '><span class="tl-y">' + y + "年</span><span>" +
          (la ? "あなた：" + esc(la) : "") + (la && lb ? "<br>" : "") + (lb ? "お相手：" + esc(lb) : "") + "</span></li>");
      }
      S.push("<p>9年周期の中で、結婚や新しい暮らしと相性のよい流れの年をまとめました。</p>" +
        (items.length ? '<ol class="pair-tl pair-tl--life">' + items.join("") + "</ol>" : "<p>この9年間には該当する年がありません。気持ちが整ったときが、ふたりのタイミングです。</p>") +
        '<p class="note-soft">タイミングは目安です。ふたりの気持ちと暮らしの事情を、いちばん大切にしてくださいね。</p>');
    })();

    return { teaser: teaser, sections: S.map(function (html, i) { return { no: i + 1, title: TITLES[i], html: html }; }) };
  }

  var api = { build: build, TITLES: TITLES };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else global.WatashiiroFufuPremium = api;
})(typeof window !== "undefined" ? window : this);
