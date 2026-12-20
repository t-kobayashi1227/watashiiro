/* ============================================================
   わたしいろ ― 鑑定内容の出し分け（無料／将来の有料）
   画面はこのファイルを通してだけデータを受け取ります。
   こうしておくと、将来「無料の概要」と「有料の詳細」を
   分けるときに、このファイルだけを直せば済みます。
   ============================================================ */
(function (global) {
  "use strict";

  var CONFIG = global.WATASHIIRO_CONFIG || {};
  var DATA = global.WATASHIIRO_DATA || [];

  /* A/B/C の意味（資料/numerology-rules.md より） */
  var POSITIONS = {
    A: { key: "A", name: "姓名数", label: "周りから見たあなた", short: "周りから見たあなた",
         layer: "顕在意識", layerNote: "自分で気づいている意識",
         desc: "人に見せている自分や、社会の中でのあなた。「こう見られたい」という気持ちもここに表れます。", tier: "上段" },
    B: { key: "B", name: "イニシャル数", label: "無意識にあらわれる、あなたの考え方", short: "あなたの考え方",
         layer: "潜在意識", layerNote: "ふだんは意識していない心",
         desc: "知らず知らずのうちに身についた、ものごとの受けとめ方や考え方。", tier: "中段" },
    C: { key: "C", name: "バースデーカラーナンバー", label: "生まれ持った、あなたの本質", short: "あなたの本質",
         layer: "深層意識", layerNote: "心のいちばん奥",
         desc: "生年月日から導く、あなたの本心と本質。名前が変わっても、ずっと変わりません。", tier: "下段" }
  };

  function find(number) {
    for (var i = 0; i < DATA.length; i++) if (DATA[i].number === number) return DATA[i];
    return null;
  }

  function isConfirmed(d) { return d && d.status === "confirmed"; }

  /* 無料で表示してよい内容だけを返す。
     paidDetail（有料の詳細）はここでは絶対に返さない。 */
  function getFree(number) {
    var d = find(number);
    if (!d) return null;
    var visible = isConfirmed(d) || CONFIG.showDraftContent;
    var x = (global.WATASHIIRO_DETAILS || {})[number] || {};
    function v(val) { return visible && val ? val : null; }
    function list(val) { return visible && val && val.length ? val.slice() : null; }
    return {
      number: d.number,
      color: d.color,
      hex: d.hex,
      status: d.status,
      isDraft: !isConfirmed(d),
      type: v(x.type || d.type),
      strength: v(d.strength),
      caution: v(d.caution),
      summary: v(d.freeSummary),
      /* 教材 p12–25 の詳しい説明（data/number-details.js） */
      message: v(x.message),
      plus: list(x.plus),
      minus: list(x.minus),
      good: list(x.good),
      weak: list(x.weak),
      meaning: v(x.meaning),
      essence: v(x.essence),
      work: v(x.work),
      aroma: v(x.aroma),
      stone: v(x.stone),
      /* 適職：教材の職業一覧（data/number-details.js）があれば表示。
         以前のデータは「確認済み」のときだけ表示（サイト仕様） */
      careers: x.careers && x.careers.length ? x.careers.slice()
             : (isConfirmed(d) && d.careers && d.careers.length ? d.careers.slice() : null)
    };
  }

  /* 色ごとの説明（data/color-details.js） */
  function getColor(name) {
    var c = (global.WATASHIIRO_COLORS || {})[name];
    if (!c) return null;
    return { name: name, tendencies: c.tendencies.slice(), feelUp: c.feelUp, feelDown: c.feelDown, actUp: c.actUp, actDown: c.actDown };
  }

  function listAll() {
    return DATA.map(function (d) { return getFree(d.number); });
  }

  /* 色ごとにまとめる（色図鑑用） */
  function listByColor() {
    var groups = [];
    var byName = {};
    DATA.forEach(function (d) {
      if (!byName[d.color]) {
        byName[d.color] = { color: d.color, hex: d.hex, numbers: [] };
        groups.push(byName[d.color]);
      }
      byName[d.color].numbers.push(getFree(d.number));
    });
    return groups;
  }

  /* 将来の有料詳細。
     ・有料の文章はこのサイトのファイルには入れず、サーバーに置きます。
     ・決済が確認できたときだけ、サーバーが詳細を返す仕組みにします。
     ・今は準備していないので、常に「利用できない」を返します。 */
  function getPaid(numbers) {
    if (!CONFIG.paidEnabled || !CONFIG.paidApiUrl) {
      return Promise.resolve({ available: false });
    }
    /* 例（将来の実装イメージ。サーバー側で決済確認をしてから返す）：
       return fetch(CONFIG.paidApiUrl, {
         method: "POST",
         headers: { "Content-Type": "application/json" },
         credentials: "include",
         body: JSON.stringify({ numbers: numbers })   // 名前・生年月日は送らない
       }).then(function (r) { return r.json(); });
    */
    return Promise.resolve({ available: false });
  }

  /* バイオリズム（年・月・日の運勢）の文章 */
  var BIO = global.WATASHIIRO_BIORHYTHM || [];
  function getBio(number) {
    var d = null;
    for (var i = 0; i < BIO.length; i++) if (BIO[i].number === number) d = BIO[i];
    if (!d) return null;
    var visible = isConfirmed(d) || CONFIG.showDraftContent;
    /* バイオリズムの色は教材の色ではなく、流れを表すデザイン上の色
       （上昇＝いちごミルク／下降＝スポンジ／中庸＝クリーム） */
    var hex = d.flow.indexOf("上昇") === 0 ? "#F3CFC9" : d.flow.indexOf("中庸") === 0 ? "#F6EBD8" : "#E8D6BA";
    return {
      number: d.number, keyword: d.keyword, flow: d.flow, season: d.season,
      hex: hex, rising: d.flow.indexOf("上昇") === 0,
      isDraft: !isConfirmed(d),
      catch: visible ? d.catch : null,
      summary: visible ? d.summary : null,
      love: visible ? d.love : null,
      loveShort: visible ? d.loveShort : null,
      moneyShort: visible ? d.moneyShort : null,
      work: visible ? d.work : null,
      health: visible ? d.health : null
    };
  }

  global.WatashiiroContent = {
    getColor: getColor,
    colorTips: global.WATASHIIRO_COLOR_TIPS || "",
    getBio: getBio,
    bioIntro: global.WATASHIIRO_BIORHYTHM_INTRO || {},
    POSITIONS: POSITIONS,
    getFree: getFree,
    listAll: listAll,
    listByColor: listByColor,
    getPaid: getPaid
  };
})(window);
