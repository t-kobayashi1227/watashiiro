/* 月額プラン・会員・「今月のわたし」のチェック
   実行：node tests/run-member-tests.js */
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
var MP = require(path.join(__dirname, "..", "js", "premium", "monthly-premium.js"));
var esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"']/g, ""); };
var bad = [], count = 0;
function check(ok, msg) { if (!ok) bad.push(msg); }

/* 1. 教材の例題（月・日のバイオリズム）が、今月のわたしの計算と一致する */
check(N.calcMonthBio(2013, 2, 7) === 6, "月の例題 2013年2月 C=7 → 6");
check(N.calcDayBio(2013, 3, 15, 7) === 22, "日の例題 2013年3月15日 C=7 → 22");

/* 2. いろいろな誕生日・日付で、文章が欠けない／カレンダーの数字が計算と一致する */
[2025, 2026, 2027].forEach(function (y) { for (var m = 1; m <= 12; m++) [1, 15, 28].forEach(function (d) {
  [{ year: 1970, month: 1, day: 1 }, { year: 1992, month: 8, day: 3 }, { year: 2001, month: 11, day: 29 }, { year: 1985, month: 2, day: 22 }].forEach(function (b) {
    [true, false].forEach(function (topics) {
      var r = MP.build({ birth: b, today: { y: y, m: m, d: d }, showTopics: topics }, { content: window.WatashiiroContent, numerology: N, esc: esc });
      count++;
      var all = r.teaser + r.sections.map(function (s) { return s.title + s.html; }).join("");
      check(r.sections.length === (topics ? 5 : 3), "章の数 " + [y, m, d, topics]);
      check(!/undefined|null|NaN|\[object/.test(all), "欠け " + [y, m, d]);
      check(!/教材|資料/.test(all), "制作用語 " + [y, m, d]);
      check(topics || !/class="ip"/.test(all), "確認前の独自解釈が出ている " + [y, m, d]);
      var C = N.calcC(b.year, b.month, b.day);
      check(r.monthNo === N.calcMonthBio(y, m, C), "今月の数字 " + [y, m]);
      var last = new Date(y, m, 0).getDate(), days = all.match(/class="cal-day/g) || [];
      check(days.length === last, "カレンダーの日数 " + [y, m]);
      var re = /data-d="(\d+)" data-n="(\d+)"/g, mm;
      while ((mm = re.exec(all))) check(Number(mm[2]) === N.calcDayBio(y, m, Number(mm[1]), C), "カレンダーの数字 " + [y, m, mm[1]]);
    });
  });
}); });

/* 3. 次回請求日（月末の扱い）と、本番で #demo が効かないこと */
function shopWith(settings, hash) {
  delete require.cache[require.resolve(path.join(__dirname, "..", "js", "shop.js"))];
  var store = {};
  global.location = { search: "", hash: hash || "" };
  global.sessionStorage = { getItem: function (k) { return store[k] || null; }, setItem: function (k, v) { store[k] = String(v); }, removeItem: function (k) { delete store[k]; } };
  global.WATASHIIRO_SETTINGS = settings;
  require(path.join(__dirname, "..", "js", "shop.js"));
  return global.WatashiiroShop;
}
var base = JSON.parse(JSON.stringify(require(path.join(__dirname, "..", "data", "site-settings.js"))));
var S1 = shopWith(base);
check(S1.addMonth("2026-01-31") === "2026-02-28", "1/31 の次回請求日");
check(S1.addMonth("2028-01-31") === "2028-02-29", "うるう年");
check(S1.addMonth("2026-12-18") === "2027-01-18", "年をまたぐ");
check(S1.yen(S1.priceOf().now) === "480円", "月額料金");

var prod = JSON.parse(JSON.stringify(base)); prod.mode = "paid"; prod.environment = "production";
var S2 = shopWith(prod, "#demo");
check(S2.mode() === "paid", "本番で #demo がデモにならない");
check(S2.canRead("kaisei-premium") === false, "本番で #demo だけでは読めない");
check(S2.canJoin() === false, "決済の準備前は申し込めない");

var prev = JSON.parse(JSON.stringify(base)); prev.mode = "paid";
var S3 = shopWith(prev, "#demo");
check(S3.mode() === "demo" && S3.canRead("kaisei-premium") === false, "デモの通常版では読めない");
S3.subscribe();
check(S3.canRead("kaisei-premium") === true && S3.member().status === "active", "デモで申し込むと読める");
S3.cancel();
check(S3.member().status === "canceled" && S3.canRead("kaisei-premium") === true, "解約後も期間内は読める");
check(S3.canRead("pair-bio") === false, "未完成の機能は読めない");

/* 4. 一回払いの料金が残っていない */
var txt = JSON.stringify(base);
check(!/"price":\s*(500|780|980)/.test(txt) && !/"type":\s*"once"/.test(txt), "一回払いの料金が残っている");

console.log("今月のわたし：" + count + "通りを確認しました。");
if (bad.length) { console.log("✘ 問題：" + bad.slice(0, 12).join(" / ")); process.exit(1); }
console.log("✔ すべて合格");
