/* 相性鑑定・結婚後の相性鑑定の文章チェック
   実行：node tests/run-pair-tests.js
   ・1〜9、11、22 のすべての組み合わせ（121通り）で、欠けや「undefined」がないか
   ・「あなた」と「お相手」を入れ替えると、ちがう文章になるか
   ・％や点数が出ていないか */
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
var PAIR = require(path.join(__dirname, "..", "js", "premium", "pair-common.js"));
var PROF = require(path.join(__dirname, "..", "data", "compat-profiles.js"));
var AI = require(path.join(__dirname, "..", "js", "premium", "aisho-premium.js"));
var FU = require(path.join(__dirname, "..", "js", "premium", "fufu-premium.js"));
var esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"']/g, ""); };
var deps = { content: window.WatashiiroContent, numerology: N, esc: esc, pair: PAIR, profiles: PROF };

/* 本質（C）が 1〜9・11・22 になる生年月日を1つずつ探す */
var BIRTH = {};
for (var y = 1980; y < 2000 && Object.keys(BIRTH).length < 11; y++) for (var m = 1; m <= 12; m++) for (var d = 1; d <= 28; d++) {
  var c = N.calcC(y, m, d); if (!BIRTH[c]) BIRTH[c] = { year: y, month: m, day: d };
}
var NUMS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 11, 22], bad = [], n = 0, swapSame = 0;
function check(label, r, count) {
  var all = r.teaser + r.sections.map(function (s) { return s.title + s.html; }).join("");
  if (r.sections.length !== count) bad.push(label + " 章の数");
  if (/undefined|null|NaN|\[object/.test(all)) bad.push(label + " 欠け");
  if (/[0-9]+\s*[%％]|点数|相性度/.test(all)) bad.push(label + " ％や点数");
  if (/教材|資料/.test(all)) bad.push(label + " 制作用語");
  r.sections.forEach(function (s) { if (!s.html.replace(/<[^>]+>/g, "").trim()) bad.push(label + " 空の章" + s.no); });
  return all;
}
NUMS.forEach(function (a) { NUMS.forEach(function (b) {
  var r1 = AI.build({ me: { birth: BIRTH[a] }, partner: { birth: BIRTH[b] }, thisYear: 2026 }, deps);
  var r2 = AI.build({ me: { birth: BIRTH[b] }, partner: { birth: BIRTH[a] }, thisYear: 2026 }, deps);
  var t1 = check("相性 " + a + "×" + b, r1, 9), t2 = check("相性 " + b + "×" + a, r2, 9);
  if (a !== b && t1 === t2) swapSame++;
  var f = FU.build({ me: { surname: "SATO", given: "HANA", birth: BIRTH[a] }, partner: { surname: "TANAKA", given: "RYO", birth: BIRTH[b] }, changer: "me", thisYear: 2026 }, deps);
  check("結婚後 " + a + "×" + b, f, 9);
  var g = FU.build({ me: { surname: "SATO", given: "HANA", birth: BIRTH[a] }, partner: { surname: "TANAKA", given: "RYO", birth: BIRTH[b] }, changer: "partner", thisYear: 2026 }, deps);
  check("結婚後(相手が改姓) " + a + "×" + b, g, 9);
  n++;
}); });
console.log("相性鑑定・結婚後の相性鑑定：" + n + "通り（立場の入れ替え・改姓する人の入れ替えを含む）を確認しました。");
console.log("立場を入れ替えても同じ文章になった組み合わせ：" + swapSame + "通り（0が理想）");
if (bad.length || swapSame) { console.log("✘ 問題：" + bad.slice(0, 12).join(" / ")); process.exit(1); }
console.log("✔ すべて合格");
