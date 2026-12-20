/* わたしいろ ― 説明してくれる動物たち（運営者のオリジナルキャラクター）
   画像は img/chara/ にあります。
   数字ごとの担当は「見た目の案内役」として決めたもので、数秘術の鑑定ルールではありません。
   担当を入れかえたいときは、byNumber の右側（動物のid）を書きかえてください。 */
var WATASHIIRO_CHARA = {
  animals: {
    kuma: "くま", usagi: "うさぎ", neko: "ねこ", inu: "いぬ",
    panda: "パンダ", hamster: "ハムスター", hiyoko: "ひよこ", azarashi: "あざらし",
    tanuki: "たぬき", buta: "ぶた", penguin: "ぺんぎん", hitsuji: "ひつじ"
  },
  guide: "usagi",
  byNumber: {
    1: "kuma", 2: "azarashi", 3: "hamster", 4: "penguin", 5: "hiyoko", 6: "buta",
    7: "neko", 8: "inu", 9: "panda", 11: "hitsuji", 22: "tanuki"
  }
};
if (typeof module !== "undefined" && module.exports) { module.exports = WATASHIIRO_CHARA; }
