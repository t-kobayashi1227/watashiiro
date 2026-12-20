/* ============================================================
   わたしいろ ― 数字と色のデータ（ここを書き換えると文章が変わります）
   元データ：資料/numerology-data.json

   ■ 各項目の意味
     number      数字（1〜9、11、22）
     color       色の名前（教材の色名）
     hex         画面に表示する色（暫定のデザイン値）
     type        タイプ名（教材で確認できたものだけ）
     strength    強み
     caution     注意点
     freeSummary 無料で見せる基本性格の文章（未確認なら null）
     paidDetail  将来の有料詳細（※公開サイトには入れない。下の説明参照）
     careers     適職（status が "confirmed" のときだけ画面に表示）
     status      "draft"＝確認前（画面に「確認中」と表示）／"confirmed"＝教材と照合済み
     source      出典メモ

   ■ 文章を確定させるとき
     教材と照合できたら status を "confirmed" に変えてください。
     null の項目は「準備中」と表示されます。文章を創作して埋めないでください。

   ■ 書き換えの注意
     文字は必ず "（ダブルクォーテーション）で囲み、
     項目の最後以外は ,（カンマ）を付けます。
     書き換えたら tests/test.html を開いて確認してください。
   ============================================================ */
var WATASHIIRO_DATA = [
  {
    "number": 1,
    "color": "レッド",
    "hex": "#C94C45",
    "strength": "情熱・行動力",
    "caution": "焦りや頑固さ",
    "status": "confirmed",
    "source": "教材の色・感情思考行動表および確認できた個別ページ",
    "freeSummary": null,
    "paidDetail": null,
    "careers": null
  },
  {
    "number": 2,
    "color": "ブルー",
    "hex": "#3568A0",
    "strength": "穏やかさ・誠実さ",
    "caution": "抱え込みやすさ",
    "status": "confirmed",
    "source": "教材の色・感情思考行動表および確認できた個別ページ",
    "freeSummary": null,
    "paidDetail": null,
    "careers": null
  },
  {
    "number": 3,
    "color": "オレンジ",
    "hex": "#E98248",
    "strength": "喜び・社交性",
    "caution": "依存や執着",
    "status": "confirmed",
    "source": "教材の色・感情思考行動表および確認できた個別ページ",
    "freeSummary": null,
    "paidDetail": null,
    "careers": null
  },
  {
    "number": 4,
    "color": "インディゴ",
    "hex": "#39436B",
    "strength": "洞察力・直感",
    "caution": "難しく考えすぎること",
    "status": "confirmed",
    "source": "教材の色・感情思考行動表および確認できた個別ページ",
    "freeSummary": null,
    "paidDetail": null,
    "careers": null
  },
  {
    "number": 5,
    "color": "イエロー",
    "hex": "#E3BC37",
    "strength": "好奇心・自由",
    "caution": "考えすぎや不安",
    "status": "confirmed",
    "source": "教材の色・感情思考行動表および確認できた個別ページ",
    "freeSummary": null,
    "paidDetail": null,
    "careers": null,
    "type": "アクティブで大胆な冒険家"
  },
  {
    "number": 6,
    "color": "ピンク",
    "hex": "#D986A0",
    "strength": "共感・思いやり",
    "caution": "自分を後回しにすること",
    "status": "confirmed",
    "source": "教材の色・感情思考行動表および確認できた個別ページ",
    "freeSummary": null,
    "paidDetail": null,
    "careers": null
  },
  {
    "number": 7,
    "color": "パープル",
    "hex": "#765484",
    "strength": "独創性・独立心",
    "caution": "孤立や頑固さ",
    "status": "confirmed",
    "source": "教材の色・感情思考行動表および確認できた個別ページ",
    "freeSummary": null,
    "paidDetail": null,
    "careers": null
  },
  {
    "number": 8,
    "color": "ゴールド",
    "hex": "#C79537",
    "strength": "目標達成・自信",
    "caution": "自己主張の強さ",
    "status": "confirmed",
    "source": "教材の色・感情思考行動表および確認できた個別ページ",
    "freeSummary": null,
    "paidDetail": null,
    "careers": null
  },
  {
    "number": 9,
    "color": "ブラック",
    "hex": "#333137",
    "strength": "包容力・公平さ",
    "caution": "気分の波",
    "status": "confirmed",
    "source": "教材の色・感情思考行動表および確認できた個別ページ",
    "freeSummary": null,
    "paidDetail": null,
    "careers": null
  },
  {
    "number": 11,
    "color": "レッド",
    "hex": "#C94C45",
    "strength": "鋭い直感・豊かな感性",
    "caution": "無理をしすぎること",
    "status": "confirmed",
    "source": "教材の色・感情思考行動表および確認できた個別ページ",
    "freeSummary": "豊かな感性と直感を生かして、新しいアイデアを形にするタイプ。",
    "paidDetail": null,
    "careers": [
      "映像制作",
      "アーティスト",
      "起業家",
      "企業コンサルタント",
      "占い師",
      "心理学者"
    ],
    "type": "並外れた感性を持つ神秘的なタイプ"
  },
  {
    "number": 22,
    "color": "ブルー",
    "hex": "#3568A0",
    "strength": "実行力・大きな発想",
    "caution": "心配や頑固さ",
    "status": "confirmed",
    "source": "教材の色・感情思考行動表および確認できた個別ページ",
    "freeSummary": "大きな理想を持ち、計画と粘り強い行動で形にしていくタイプ。",
    "paidDetail": null,
    "careers": [
      "建築",
      "土木",
      "インテリアデザイン",
      "不動産",
      "製造業"
    ],
    "type": "憧れや夢を実現させるタイプ"
  }
];
if (typeof module !== "undefined" && module.exports) { module.exports = WATASHIIRO_DATA; }
