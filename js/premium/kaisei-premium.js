/* ============================================================
   わたしいろ ― プレミアム鑑定「あの人の名字になったら？」の文章づくり
   ・2つの名前と生年月日から出た数字（A・B・C）の「組み合わせ」で文章を変えます
   ・使うのは、確認済みの数字ごとの説明・色の説明・バイオリズムの説明だけ
     （根拠のない相性スコアや計算は作っていません）
   ・本番で有料販売するときは、このファイルをサーバー側で動かし、
     プレミアム会員にだけ結果を返します（ブラウザに配らない）

   使い方：WatashiiroKaiseiPremium.build(input, deps)
     input = { given, before, after, bA, bB, aA, aB, C, birth: {year, month, day}, thisYear }
     deps  = { content: WatashiiroContent, numerology: Numerology, esc: 文字のエスケープ }
   ============================================================ */
(function (global) {
  "use strict";

  var TITLES = [
    "名字が変わったあとのあなた",
    "新しい名字とあなたの本質の相性",
    "新しい名字で花ひらく魅力",
    "仕事と働き方の変化",
    "恋愛運・金運の流れ",
    "旧姓と新姓、それぞれの魅力",
    "結婚や新生活のタイミング",
    "未来のあなたを彩るカラー",
    "未来のあなたへのメッセージ"
  ];

  /* 9年周期の「恋愛・結婚」の流れを、新生活のヒントとして短く（バイオリズムの説明より） */
  var LIFE_HINT = {
    1: "ふたりの関係を新しい形でスタートさせるのに向いた年",
    2: "支え合いながら、関係をゆっくり育てる年",
    3: "人とのつながりや、新しい出会いが広がる年",
    4: "大きな決断は急がず、暮らしを整えたい年",
    5: "ふたりの関係に変化が生まれやすい年",
    6: "結婚や家族にまつわる節目を迎えやすい年",
    7: "お互いのひとりの時間を大切にしたい年",
    8: "婚約や結婚など、お祝いごとが集まりやすい年",
    9: "これまでをふり返り、関係を見つめ直す年",
    11: "気持ちを素直に伝え合いたい、ゆれやすい年",
    22: "変化が大きく、ふたりで向き合う力が試される年"
  };
  var HEART = { 1: true, 6: true, 8: true };

  function build(input, deps) {
    var C = deps.content, N = deps.numerology, esc = deps.esc;
    var F = function (n) { return C.getFree(n); };
    var bA = F(input.bA), bB = F(input.bB), aA = F(input.aA), aB = F(input.aB), cc = F(input.C);
    var nameBefore = input.before + " " + input.given, nameAfter = input.after + " " + input.given;

    function q(list, n) { return (list || []).slice(0, n).map(function (t) { return "「" + esc(t) + "」"; }).join(""); }
    function tag(f) { return f.number + "・" + esc(f.color); }
    function chip(label, from, to) {
      return '<span class="ev-chip"><b>' + esc(label) + "</b>" + (from ? tag(from) + " → " : "") + tag(to) + "</span>";
    }
    function list(arr) { return '<ul class="dots">' + arr.map(function (t) { return "<li>" + esc(t) + "</li>"; }).join("") + "</ul>"; }
    function minus(a, b) { return (a || []).filter(function (x) { return (b || []).indexOf(x) < 0; }); }
    function uniq(a) { return a.filter(function (x, i) { return a.indexOf(x) === i; }); }

    /* 本質（C）と、ある数字の関係（資料にある事実だけで判断） */
    function relation(x) {
      if (x.number === cc.number) return "same";
      if (x.color === cc.color) return "color";
      var m = { 11: [1, 2], 22: [4, 2] };
      if ((m[cc.number] && m[cc.number].indexOf(x.number) >= 0) || (m[x.number] && m[x.number].indexOf(cc.number) >= 0)) return "master";
      return "diff";
    }
    function masterSentence(x) {
      var big = cc.number === 11 || cc.number === 22 ? cc : x, small = big === cc ? x : cc;
      var parts = big.number === 11 ? "1と2" : "4と2";
      return big.number + "は、" + parts + "の性質をあわせ持つ特別な数字。" +
        (big === cc ? "あなたの本質（" + big.number + "）の中にある「" + small.number + "」の性質" : "本質の「" + small.number + "」と共通する性質") +
        "が、名前を通して表に出やすい組み合わせです。";
    }

    var S = [];

    /* 01 名字が変わったあとのあなた */
    (function () {
      var h = '<p class="ev">' + chip("周りから見たあなた", bA, aA) + chip("あなたの考え方", bB, aB) + "</p>";
      if (aA.number !== bA.number) {
        h += "<p>" + esc(input.after) + "の名字になると、周りから見たあなたは「" + esc(aA.type) + "」へ。" +
          "これまで周りに伝わりやすかった" + q(bA.plus, 2) + "という印象に、" + q(aA.plus, 3) + "といった新しい印象が重なっていきそうです。</p>";
        h += '<p class="mini-h">新しい名字で伝わりやすくなる長所</p>' + list((aA.good || []).slice(0, 3));
      } else {
        h += "<p>周りから見たあなたは、名字が変わっても「" + esc(aA.type) + "」のまま（" + tag(aA) + "）。" +
          "これまで築いてきた" + q(aA.plus, 2) + "という印象を、そのまま新しい名字に引き継げる組み合わせです。</p>";
      }
      if (aB.number !== bB.number) {
        h += "<p>無意識にあらわれる考え方も、「" + esc(bB.type) + "」から「" + esc(aB.type) + "」へ。" +
          "ものごとを受けとめるときに、" + q(aB.plus, 2) + "という見方が自然と出てくるかもしれません。</p>";
      } else {
        h += "<p>考え方（イニシャル数）は変わらず「" + esc(aB.type) + "」。名字が変わっても、ものごとの受けとめ方の軸は同じです。</p>";
      }
      S.push(h);
    })();

    /* 02 新しい名字とあなたの本質の相性 */
    var teaser = "";
    (function () {
      var rA = relation(aA), rB = relation(aB), rBefore = relation(bA);
      var h = '<p class="ev">' + chip("あなたの本質", null, cc) + chip("新しい名字の、周りから見たあなた", null, aA) + "</p>";
      var first;
      if (rA === "same") {
        first = "新しい名字の「周りから見たあなた」は、あなたの本質と同じ" + aA.number + "。心の奥の自分と、周りに見せる自分が重なる組み合わせです。";
        h += "<p>" + esc(first) + "無理に自分を飾らなくても、本来の「" + esc(cc.type) + "」の魅力がまっすぐ伝わりやすいでしょう。</p>";
      } else if (rA === "color") {
        first = "数字はちがいますが、新しい名字の「周りから見たあなた」は、本質と同じ" + cc.color + "を持つ組み合わせです。";
        h += "<p>" + esc(first) + "同じ色の数字は、感情や行動のパターンが共通しています。内側と外側の雰囲気が近く、なじみやすい関係といえそうです。</p>";
      } else if (rA === "master") {
        first = masterSentence(aA);
        h += "<p>" + esc(first) + "</p>";
      } else {
        first = "あなたの本質は「" + cc.type + "」、新しい名字の周りから見たあなたは「" + aA.type + "」。ちがう魅力を2つ持つ組み合わせです。";
        h += "<p>あなたの本質は「" + esc(cc.type) + "」、新しい名字の周りから見たあなたは「" + esc(aA.type) + "」。" +
          "内側には" + q(cc.plus, 2) + "、外側には" + q(aA.plus, 2) + "。ちがう魅力を2つ持つ組み合わせです。" +
          "場面によって、どちらの自分も引き出せるのが強みになりそうです。</p>";
      }
      teaser = first;
      /* 改姓前との比べ */
      if (aA.number !== bA.number) {
        var was = { same: "本質と同じ数字", color: "本質と同じ色", master: "本質と特別なつながりのある数字", diff: "本質とはちがうタイプ" };
        if (rBefore !== rA) h += "<p>ちなみに、今の名字では周りから見たあなたが「" + was[rBefore] + "」でした。名字が変わることで、本質との関係も「" + was[rA] + "」へと変わります。</p>";
        else if (rA === "diff") h += "<p>今の名字のときも、周りから見たあなたは本質とはちがうタイプでした。新しい名字でも、内側と外側にちがう魅力を持つ形は変わらず、その組み合わせが新しくなります。</p>";
        else h += "<p>今の名字のときも、周りから見たあなたは「" + was[rBefore] + "」でした。本質との近さは、名字が変わってもそのまま続きます。</p>";
      }
      /* 考え方（B）と本質 */
      if (rB === "same") h += "<p>さらに、新しい名字の考え方（イニシャル数）も本質と同じ" + aB.number + "。考え方と本心がそろうので、迷ったときも自分の気持ちに沿って選びやすくなりそうです。</p>";
      else if (rB === "color") h += "<p>新しい名字の考え方（イニシャル数）も、本質と同じ" + esc(cc.color) + "。感情のパターンが共通する、落ち着いた組み合わせです。</p>";
      else if (rB === "master") h += "<p>考え方（イニシャル数）との関係では、" + esc(masterSentence(aB)) + "</p>";
      /* 意識したいポイント */
      var shared = (cc.minus || []).filter(function (x) { return (aA.minus || []).indexOf(x) >= 0; });
      h += '<p class="mini-h">意識したいポイント</p><p>' +
        (shared.length ? "本質にも新しい名字にも" + q(shared, 2) + "という面があるので、疲れているときは少し気にかけてみてください。" :
          "がんばりすぎて自分らしさを見失いそうなときは、本質の色「" + esc(cc.color) + "」を身近にとり入れてみて。生まれ持った自分を思い出させてくれます。") + "</p>";
      S.push(h);
    })();

    /* 03 新しい名字で花ひらく魅力 */
    (function () {
      var before = uniq([].concat(bA.good || [], bB.good || [])), mine = cc.good || [];
      var gained = uniq(minus(minus([].concat(aA.good || [], aB.good || []), before), mine));
      var h = "";
      if (gained.length) {
        h += "<p>今の名字では表に出にくかった魅力が、新しい名字では引き出されやすくなります。</p>" +
          '<p class="mini-h">新しく加わる魅力</p>' + list(gained.slice(0, 5));
        var newPlus = minus([].concat(aA.plus || [], aB.plus || []), [].concat(bA.plus || [], bB.plus || []));
        if (newPlus.length) h += "<p>キーワードでいうと、" + q(newPlus, 3) + "。新しい環境で、ぜひ意識して使ってみてください。</p>";
      } else {
        h += "<p>名字が変わっても、あなたの長所はそのまま続きます。新しい環境でも、" + q(aA.good, 2) + "という魅力をそのまま生かせる組み合わせです。</p>";
      }
      h += "<p>そして、どの名字になっても変わらないのが、本質の「" + esc(cc.type) + "」の魅力。" + q(cc.good, 2) + "は、ずっとあなたの土台です。</p>";
      S.push(h);
    })();

    /* 04 仕事と働き方の変化 */
    (function () {
      var h = '<p class="ev">' + chip("周りから見たあなた", bA, aA) + "</p>";
      if (aA.number !== bA.number) {
        h += "<p>仕事の場面では、周りから「" + esc(aA.type) + "」として見られやすくなります。" + esc(firstSentence(aA.work)) + "</p>";
      } else {
        h += "<p>仕事での見られ方は、名字が変わっても同じ「" + esc(aA.type) + "」。" + esc(firstSentence(aA.work)) + "</p>";
      }
      var newJobs = minus(uniq([].concat(aA.careers || [], aB.careers || [])), uniq([].concat(bA.careers || [], bB.careers || [])));
      if (newJobs.length) h += '<p class="mini-h">新しい名字で広がる、仕事の例</p><ul class="kw kw--job">' + newJobs.slice(0, 8).map(function (t) { return "<li>" + esc(t) + "</li>"; }).join("") + "</ul>";
      h += '<p class="mini-h">本質から見た、ずっと変わらない適性</p><ul class="kw kw--plain">' + (cc.careers || []).map(function (t) { return "<li>" + esc(t) + "</li>"; }).join("") + "</ul>";
      S.push(h);
    })();

    /* 05 恋愛運・金運の流れ（生年月日から読むので、名字が変わっても変わらない） */
    (function () {
      var h = "<p>恋愛運と金運（お金・仕事）の流れは、生年月日から読む9年周期のバイオリズムで見ます。名字が変わっても、この流れは変わりません。新しい名字で迎える9年間の目安にしてください。</p>";
      if (input.birth && input.birth.month) h += (deps.pair || global.WatashiiroPair).loveMoneyTable(input.birth, input.thisYear, deps);
      S.push(h);
    })();

    /* 06 旧姓と新姓、それぞれの魅力 */
    (function () {
      function col(label, name, f) {
        return '<div class="vs-col"><p class="vs-label">' + esc(label) + "</p><p class=\"vs-name\">" + esc(name) + "</p>" +
          '<p class="vs-type">' + esc(f.type) + "</p><p class=\"vs-tag\">" + tag(f) + "</p>" +
          '<ul class="kw kw--plus">' + (f.plus || []).slice(0, 3).map(function (t) { return "<li>" + esc(t) + "</li>"; }).join("") + "</ul></div>";
      }
      var h = '<div class="vs">' + col("今の名字（旧姓）", nameBefore, bA) + col("新しい名字", nameAfter, aA) + "</div>";
      h += '<p class="mini-h">仕事で旧姓を使い続けるなら</p><p>数秘では、周りによく知られている名前ほど、その数字の性質が強く表れると考えます。' +
        (aA.number !== bA.number ?
          "職場で旧姓を使い続けるなら、仕事の場面では旧姓の「" + esc(bA.type) + "」の魅力が、プライベートでは新しい名字の「" + esc(aA.type) + "」の魅力が表れやすくなりそうです。見せたい自分に合わせて、名前を選ぶのもひとつの方法です。" :
          "どちらの名字も「周りから見たあなた」は同じ数字なので、旧姓を使い続けても、新しい名字にしても、周りに伝わる印象は変わりません。使いやすいほうを選んで大丈夫です。") + "</p>";
      S.push(h);
    })();

    /* 06 結婚や新生活のタイミング（9年周期のバイオリズム） */
    (function () {
      var h = "";
      if (input.birth && input.birth.month) {
        var Y = input.thisYear, rows = [];
        for (var y = Y; y < Y + 9; y++) {
          var n = N.calcYearBio(y, input.birth.month, input.birth.day), b = C.getBio(n);
          rows.push('<li class="' + (HEART[n] ? "is-heart" : "") + '"><span class="tl-y">' + y + '年</span><span class="tl-n">' + n + "</span>" +
            '<span class="tl-t"><b>' + esc(b.keyword) + "</b>" + esc(LIFE_HINT[n]) + "</span></li>");
        }
        h += "<p>9年ごとにめぐる人生の流れから、これからの新生活のヒントを読み解きました。♡の年は、結婚や新しい暮らしのスタートと相性のよい流れです。</p>" +
          '<ol class="timeline">' + rows.join("") + "</ol>" +
          '<p class="note-soft">年ごとのくわしい流れは「運勢・バイオリズム」でも見られます。タイミングは目安として、ふたりの気持ちをいちばん大切にしてくださいね。</p>';
      }
      S.push(h);
    })();

    /* 07 未来のあなたを彩るカラー */
    (function () {
      var h = '<div class="swatches">' + [["新しい名字の色", aA], ["考え方の色", aB], ["本質の色", cc]].map(function (x) {
        return '<div class="sw-item"><span class="sw-dot" style="background:' + x[1].hex + '"></span><b>' + esc(x[1].color) + "</b><small>" + esc(x[0]) + "</small></div>";
      }).join("") + "</div>";
      h += "<p>" + esc(aA.message) + "</p>";
      h += '<p class="mini-h">とり入れ方</p><p>' + esc(C.colorTips) + "</p>" +
        '<dl class="lucky"><div><dt>ラッキーアロマ</dt><dd>' + esc(aA.aroma) + "</dd></div><div><dt>パワーストーン</dt><dd>" + esc(aA.stone) + "</dd></div></dl>";
      if (aA.color !== cc.color) h += "<p>自分らしさを思い出したいときは、本質の色「" + esc(cc.color) + "」も。新しい色と本質の色、ふたつを気分で使い分けてみてください。</p>";
      S.push(h);
    })();

    /* 08 未来のあなたへのメッセージ */
    (function () {
      var bio = input.birth && input.birth.month ? C.getBio(N.calcYearBio(input.thisYear, input.birth.month, input.birth.day)) : null;
      var h = '<div class="letter"><p>' + esc(input.given) + "さんへ</p>" +
        "<p>生まれ持った「" + esc(cc.type) + "」の本質は、名字が変わっても、ずっとあなたの真ん中にあります。" +
        q(cc.plus, 2) + "――それが、あなたらしさの根っこです。</p>" +
        (aA.number !== bA.number ?
          "<p>そこに、新しい名字の「" + esc(aA.type) + "」が重なります。" + q(aA.plus, 1) + "という新しい魅力が、これからのあなたを、もっと自由に彩ってくれるはず。</p>" :
          "<p>新しい名字でも、周りから見たあなたは「" + esc(aA.type) + "」のまま。これまで大切にしてきた魅力を、そのまま新しい暮らしへ連れていけます。</p>") +
        (bio ? "<p>" + input.thisYear + "年のあなたは「" + esc(bio.keyword) + "」の流れの中。" + esc(bio.catch || "") + "。あせらず、あなたのペースで。</p>" : "") +
        "<p>名前が変わっても、変わらなくても、あなたはあなた。新しい色も、これまでの色も、どちらもあなたの大切な一部です。</p></div>";
      S.push(h);
    })();

    return {
      teaser: teaser,
      sections: S.map(function (html, i) { return { no: i + 1, title: TITLES[i], html: html }; })
    };
  }

  function firstSentence(t) { t = String(t || ""); var i = t.indexOf("。"); return i >= 0 ? t.slice(0, i + 1) : t; }

  var api = { build: build, TITLES: TITLES, LIFE_HINT: LIFE_HINT };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else global.WatashiiroKaiseiPremium = api;
})(typeof window !== "undefined" ? window : this);
