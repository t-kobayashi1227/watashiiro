/* プレミアム鑑定「あの人の名字になったら？」の文章チェック
   実行：node tests/run-premium-tests.js
   すべての数字の組み合わせで、文章が欠けたり「undefined」が出たりしないかを確認します。 */
var path = require("path");
global.window = global;
global.WATASHIIRO_DATA = require(path.join(__dirname, "..", "data", "numerology-data.js"));
global.WATASHIIRO_DETAILS = require(path.join(__dirname, "..", "data", "number-details.js"));
var col = require(path.join(__dirname, "..", "data", "color-details.js"));
global.WATASHIIRO_COLORS = col.colors; global.WATASHIIRO_COLOR_TIPS = col.tips;
var bio = require(path.join(__dirname, "..", "data", "biorhythm-data.js"));
global.WATASHIIRO_BIORHYTHM = bio.items; global.WATASHIIRO_BIORHYTHM_INTRO = bio.intro;
global.WATASHIIRO_CONFIG = { showDraftContent: false };
require(path.join(__dirname, "..", "js", "content.js"));
var N = require(path.join(__dirname, "..", "js", "numerology.js"));
var P = require(path.join(__dirname, "..", "js", "premium", "kaisei-premium.js"));
var PAIR = require(path.join(__dirname, "..", "js", "premium", "pair-common.js"));
var esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"']/g, ""); };

var NUMS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 11, 22], count = 0, bad = [], texts = {};
NUMS.forEach(function (bA) { NUMS.forEach(function (aA) { NUMS.forEach(function (c) {
  var input = { given: "HANA", before: "SATO", after: "TANAKA", bA: bA, bB: 2, aA: aA, aB: aA === bA ? 2 : 8, C: c,
                birth: { year: 1995, month: 4, day: 12 }, thisYear: 2026 };
  var r = P.build(input, { content: window.WatashiiroContent, numerology: N, esc: esc, pair: PAIR });
  count++;
  var all = r.teaser + r.sections.map(function (s) { return s.title + s.html; }).join("");
  if (r.sections.length !== 9) bad.push("章の数 " + [bA, aA, c]);
  if (/undefined|null|NaN|\[object/.test(all)) bad.push("欠け " + [bA, aA, c]);
  if (/教材|資料/.test(all)) bad.push("制作用語 " + [bA, aA, c]);
  r.sections.forEach(function (s) { if (!s.html.replace(/<[^>]+>/g, "").trim()) bad.push("空の章 " + s.no + " " + [bA, aA, c]); });
  texts[r.sections[1].html] = 1;
}); }); });
var unique = Object.keys(texts).length;
console.log(count + "通りの組み合わせを確認しました。「本質との相性」の文章は " + unique + " 種類。");
if (bad.length) { console.log("✘ 問題：" + bad.slice(0, 10).join(" / ")); process.exit(1); }
console.log("✔ すべて合格");

/* ---------- 人生の9年間のバイオリズム詳細鑑定 ---------- */
var BP = require(path.join(__dirname, "..", "js", "premium", "biorhythm-premium.js"));
var bcount = 0, bbad = [];
for (var m = 1; m <= 12; m++) for (var d = 1; d <= 28; d += 3) for (var sy = 2024; sy <= 2034; sy += 2) {
  var birth = { year: 1990, month: m, day: d };
  var r = BP.build({ birth: birth, startYear: sy, C: N.calcC(1990, m, d) }, { content: window.WatashiiroContent, numerology: N, esc: esc, pair: PAIR });
  bcount++;
  var all = r.teaser + r.sections.map(function (s) { return s.title + s.html; }).join("");
  if (r.sections.length !== 7) bbad.push("章の数 " + [m, d, sy]);
  if (/undefined|null|NaN|\[object/.test(all)) bbad.push("欠け " + [m, d, sy]);
  if (/教材|資料/.test(all)) bbad.push("制作用語 " + [m, d, sy]);
  if ((all.match(/class="fold yr"/g) || []).length !== 9) bbad.push("9年分ない " + [m, d, sy]);
}
console.log("バイオリズム詳細鑑定：" + bcount + "通りを確認しました。");
if (bbad.length) { console.log("✘ 問題：" + bbad.slice(0, 10).join(" / ")); process.exit(1); }
console.log("✔ すべて合格");
