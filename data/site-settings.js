/* ============================================================
   わたしいろ ― サイトの設定（月額プラン・プレミアム鑑定・公開モード）
   ※ このファイルは管理画面（admin.html）から書き換えられます。
     手で直すときは、" " の中と数字だけを変えてください。

   ■ 料金は「わたしいろプレミアム（月額）」ひとつだけです。
     プレミアム鑑定はすべて、会員期間中なら追加料金なしで何度でも読めます。

   ■ mode（プレミアム機能の一括ON/OFF）
     "hidden" … プレミアム機能を一切表示しない（無料の診断だけのサイト）
     "free"   … プレミアム鑑定も含めて、すべて無料で読める（課金を始める前の期間）
     "paid"   … プレミアム会員だけが読める（決済サービスとサーバーの準備ができてから）

   ■ environment
     "preview"    … 試作・確認用。#demo を付けると、会員版をデモで確認できる
     "production" … 本番。#demo を付けても何も変わらない（会員かどうかはサーバーが確認）

   ■ 各プレミアム機能の status
     "public" 公開 ／ "hidden" 非公開 ／ "draft" 準備中（非公開）
     ※ ready: false（まだ完成していないもの）は、"public" にしても表示されません
   ============================================================ */
var WATASHIIRO_SETTINGS = {
  siteName: "わたしいろ",
  tagline: "数字と色で、本当の自分に出会う。",
  siteUrl: "",
  /* お問い合わせ先（メールアドレスやフォームのURL）。空のときは表示しません */
  contact: "",

  mode: "free",
  environment: "preview",

  /* 運営者用デモ（environment が "preview" のときだけ使えます）
     ページのアドレスの最後に #demo を付けると、「通常版」と「プレミアム会員版」を
     切りかえて確認できます。実際のお支払いは発生しません。 */
  demoEnabled: true,

  /* 月額プラン（料金はここだけ） */
  plan: {
    id: "premium-monthly",
    title: "わたしいろプレミアム",
    price: 480,
    campaignPrice: null,
    campaignStart: "",
    campaignEnd: "",
    interval: "month",
    status: "public",
    ready: true,
    points: ["何度でも占い放題", "追加料金なし", "毎月更新される運勢", "いつでも解約手続き可能"]
  },

  /* 運営者が確認する「わたしいろ独自の解釈」
     monthlyTopics … 年の運勢の「恋愛・結婚」「お金・仕事」の文章を、月の運勢にも使うこと */
  reviews: { monthlyTopics: false },

  /* プレミアム会員が使える機能（料金は持ちません） */
  menus: [
    {
      id: "kaisei-premium",
      title: "あの人の名字になったら？ 詳細鑑定",
      catchCopy: "名字が変わったあとの、未来のあなたを読み解きます",
      status: "public", ready: true, page: "kaisei.html",
      contents: [
        "名字が変わったあとのあなた", "新しい名字とあなたの本質の相性", "新しい名字で花ひらく魅力", "仕事と働き方の変化",
        "恋愛運・金運の流れ", "旧姓と新姓、それぞれの魅力", "結婚や新生活のタイミング", "未来のあなたを彩るカラー", "未来のあなたへのメッセージ"
      ]
    },
    {
      id: "aisho",
      title: "好きな人との相性徹底鑑定",
      catchCopy: "ふたりの本質の数字と色から、惹かれ合う理由やすれ違いやすいポイントまで読み解きます",
      status: "draft", ready: true, needsReview: "compat", page: "aisho.html",
      contents: [
        "ふたりの基本的な相性", "惹かれ合う理由", "おたがいの価値観のちがい", "愛情表現のちがい", "すれ違いやすいポイント",
        "けんかしたときの仲直りのヒント", "お相手との距離の縮め方", "長くいい関係を築くために", "ふたりの今年の恋愛運"
      ]
    },
    {
      id: "fufu-aisho",
      title: "ふたりの結婚後の相性",
      catchCopy: "ふたりの名前と生年月日から、結婚の前とあと、そしてこれからの9年を読み解きます",
      status: "draft", ready: true, needsReview: "compat", page: "fufu.html",
      contents: [
        "今のふたりの相性", "結婚後のふたりの相性", "結婚の前とあとで変わるところ", "結婚しても変わらない本質", "夫婦としての役割と価値観",
        "家庭生活で大切にしたいこと", "おたがいを支え合えるポイント", "ふたりの9年間のバイオリズム", "結婚や新生活を考えるタイミング"
      ]
    },
    {
      id: "biorhythm-9",
      title: "人生の9年間のバイオリズム詳細鑑定",
      catchCopy: "9年ごとにめぐる人生の流れを、1年ずつ・1か月ずつくわしく読み解きます",
      status: "public", ready: true, page: "fortune.html",
      contents: [
        "あなたの9年サイクルの今", "これからの9年、1年ずつ（恋愛・仕事・健康）", "恋愛運・金運の9年", "9年の中の「ここぞ」の年",
        "月ごとの運勢", "あなたの本質と、9年の流れのつきあい方", "これからのあなたへのメッセージ"
      ]
    },
    {
      id: "monthly",
      title: "今月のわたし",
      catchCopy: "日付に合わせて自動で更新。今日・今月・来月の流れと、運気カレンダー",
      status: "public", ready: true, page: "monthly.html",
      contents: ["今日のわたし", "今月のわたし", "今月の恋愛運", "今月の仕事運・金運", "来月の運勢", "運気カレンダー"]
    },
    {
      id: "pair-bio",
      title: "ふたりのバイオリズム比較",
      catchCopy: "ふたりの9年の流れを重ねて見る鑑定",
      status: "draft", ready: false, page: "",
      contents: []
    },
    {
      id: "favorites",
      title: "お気に入りの人の登録",
      catchCopy: "大切な人の生年月日を登録して、すぐに占えます（ご本人の同意のうえで保存）",
      status: "public", ready: true, page: "mypage.html#favorites", tool: true,
      contents: []
    },
    {
      id: "history",
      title: "鑑定履歴の保存",
      catchCopy: "読んだプレミアム鑑定を、あとから見返せます（同意のうえで保存）",
      status: "public", ready: true, page: "mypage.html#history", tool: true,
      contents: []
    }
  ],

  /* アクセス解析（名前・生年月日・診断結果は送りません） */
  analytics: { enabled: false, provider: "", measurementId: "" },

  /* 決済と会員（決済会社は未定。サーバーができたら設定します） */
  payment: { provider: "", checkoutApiUrl: "", memberApiUrl: "", portalApiUrl: "" }
};
if (typeof module !== "undefined" && module.exports) { module.exports = WATASHIIRO_SETTINGS; }
