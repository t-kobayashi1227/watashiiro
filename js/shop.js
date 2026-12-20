/* ============================================================
   わたしいろ ― 月額プラン・会員・プレミアム鑑定の出し分け
   設定は data/site-settings.js（管理画面で変更）から読み込みます。

   ■ 本番で有料販売するときの考え方（大切）
     このファイルは「画面の出し分け」と「会員の申し込みの入口」だけを担当します。
     本番では、プレミアム鑑定の文章をブラウザに配らず、
     サーバーが会員かどうかを確認してから鑑定文を返す仕組みにします。
     （画面で隠すだけでは、詳しい人には中身が見えてしまうため）
     → 設計メモ_有料化.md を参照
   ============================================================ */
(function (global) {
  "use strict";
  var S = global.WATASHIIRO_SETTINGS || { mode: "hidden", menus: [] };
  var PLAN = S.plan || { title: "わたしいろプレミアム", price: 480, status: "draft", ready: false };

  /* ---------- 運営者用デモ ----------
     アドレスの最後に #demo（または ?demo=1）で ON、#nodemo（?demo=0）で OFF。
     本番（environment: "production"）では、#demo を付けても何も起きません。
     保存するのは「デモ中かどうか」と「デモの会員状態」だけで、個人情報は保存しません。 */
  var DEMO_KEY = "watashiiro-demo", DEMO_MEMBER = "watashiiro-demo-member";
  function demoAllowed() { return !!S.demoEnabled && S.environment !== "production"; }
  function isDemo() {
    if (!demoAllowed()) return false;
    try {
      var q = global.location.search, h = global.location.hash;
      if (/(?:^|[?&])demo=0(?:&|$)/.test(q) || h === "#nodemo") { global.sessionStorage.removeItem(DEMO_KEY); global.sessionStorage.removeItem(DEMO_MEMBER); return false; }
      if (/(?:^|[?&])demo=1(?:&|$)/.test(q) || h === "#demo") { global.sessionStorage.setItem(DEMO_KEY, "1"); return true; }
      return global.sessionStorage.getItem(DEMO_KEY) === "1";
    } catch (e) {
      try { return /(?:^|[?&])demo=1(?:&|$)/.test(global.location.search) || global.location.hash === "#demo"; } catch (e2) { return false; }
    }
  }
  function endDemo() {
    try { global.sessionStorage.removeItem(DEMO_KEY); global.sessionStorage.removeItem(DEMO_MEMBER); } catch (e) {}
    global.location.reload();
  }

  /* 画面上のモード：hidden / free / paid / demo */
  function mode() {
    if (isDemo()) return "demo";
    return S.mode === "free" || S.mode === "paid" ? S.mode : "hidden";
  }

  /* ---------- 日付 ---------- */
  function ymd(d) { return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); }
  function todayStr() { return ymd(new Date()); }
  function parseYmd(s) { var p = /^(\d{4})-(\d{2})-(\d{2})/.exec(s || ""); return p ? new Date(+p[1], +p[2] - 1, +p[3]) : null; }
  /* 1か月後の同じ日（その月にない日は月末） */
  function addMonth(s) {
    var d = parseYmd(s) || new Date(), y = d.getFullYear(), m = d.getMonth() + 1, day = d.getDate();
    var last = new Date(y, m + 1, 0).getDate();
    return ymd(new Date(y, m, Math.min(day, last)));
  }
  function dayBefore(s) { var d = parseYmd(s); d.setDate(d.getDate() - 1); return ymd(d); }
  function jpDate(s) { var d = parseYmd(s); return d ? d.getFullYear() + "年" + (d.getMonth() + 1) + "月" + d.getDate() + "日" : ""; }

  /* ---------- 料金 ---------- */
  function priceOf(item) {
    item = item || PLAN;
    var t = todayStr();
    var inCampaign = item.campaignPrice != null && item.campaignPrice !== "" &&
      (!item.campaignStart || item.campaignStart <= t) && (!item.campaignEnd || t <= item.campaignEnd);
    return { price: Number(item.price), now: inCampaign ? Number(item.campaignPrice) : Number(item.price), campaign: inCampaign };
  }
  function yen(n) { return Number(n).toLocaleString("ja-JP") + "円"; }
  function plan() { return PLAN; }
  function planOpen() { return PLAN.status === "public" && PLAN.ready === true; }

  /* ---------- プレミアム機能の公開 ---------- */
  /* 独自解釈を使う機能は、運営者がすべて確認済みにするまで一般公開しない */
  function reviewed(item) {
    if (!item || !item.needsReview) return true;
    if (item.needsReview === "compat") {
      var P = global.WATASHIIRO_COMPAT;
      if (!P) return false;
      return Object.keys(P).every(function (k) { return P[k].reviewed === true; });
    }
    return false;
  }
  function isOpen(item) { return !!item && item.status === "public" && item.ready === true && reviewed(item); }
  /* 運営者デモでは、完成済みなら非公開でも表示して確認できる */
  function isVisible(item) { return !!item && (mode() === "demo" ? item.ready === true : isOpen(item)); }
  function isPreviewOnly(item) { return isVisible(item) && !isOpen(item); }
  function menu(id) {
    for (var i = 0; i < (S.menus || []).length; i++) if (S.menus[i].id === id) return S.menus[i];
    return null;
  }
  function openMenus() { return (S.menus || []).filter(isVisible); }
  /* 運営者が確認したかどうか（独自解釈を含む部分） */
  function reviewOk(key) { return !!(S.reviews && S.reviews[key]); }
  function showReviewPart(key) { return reviewOk(key) || mode() === "demo"; }

  /* ---------- 会員の状態 ----------
     status: "guest"（未ログイン） / "registered"（会員登録のみ） / "active"（プレミアム会員）
             "past_due"（お支払いエラー） / "canceled"（解約手続き済み・期間内） / "expired"（期間終了）
     本番：サーバー（payment.memberApiUrl）が返す状態だけを使います。ブラウザの記録は信用しません。 */
  var serverMember = null;
  function demoMember() {
    try { var v = JSON.parse(global.sessionStorage.getItem(DEMO_MEMBER) || "null"); if (v) return v; } catch (e) {}
    return { status: "guest" };
  }
  function setDemoMember(v) { try { global.sessionStorage.setItem(DEMO_MEMBER, JSON.stringify(v)); } catch (e) {} }
  function member() {
    var m = mode();
    var v = m === "demo" ? demoMember() : m === "paid" ? (serverMember || { status: "guest" }) : { status: "guest" };
    /* 解約後、期間が終わっていたら終了扱い */
    if (v.status === "canceled" && v.accessUntil && v.accessUntil < todayStr()) v = { status: "expired", loggedIn: true };
    return v;
  }
  function hasPremium() {
    var v = member();
    return v.status === "active" || v.status === "canceled" || (v.status === "past_due" && PLAN.accessWhilePastDue !== false);
  }
  function loggedIn() { var s = member().status; return s !== "guest"; }

  /* 本番：サーバーから会員状態を読み込む（ページを開いたときに1回） */
  var memberReady = (function () {
    if (mode() !== "paid" || !S.payment || !S.payment.memberApiUrl || !global.fetch) return Promise.resolve();
    return global.fetch(S.payment.memberApiUrl, { credentials: "include" })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (v) { serverMember = v; })
      .catch(function () { serverMember = null; });
  })();
  function whenReady(fn) { memberReady.then(fn, fn); }

  /* 鑑定を読めるかどうか */
  function canRead(id) {
    var m = mode(), item = menu(id);
    if (!isVisible(item)) return false;
    if (m === "free") return true;
    if (m === "demo" || m === "paid") return hasPremium();
    return false;
  }
  function canJoin() {
    var m = mode();
    if (!planOpen()) return false;
    if (m === "demo") return true;
    return m === "paid" && !!(S.payment && S.payment.checkoutApiUrl);
  }

  /* ---------- 申し込み・解約（デモではお金は動きません） ---------- */
  function subscribe(onDone) {
    var m = mode(), t = todayStr();
    if (m === "demo") {
      setDemoMember({ status: "active", since: t, nextBilling: addMonth(t), price: priceOf().now });
      if (onDone) onDone({ demo: true });
      return;
    }
    if (m === "paid" && S.payment && S.payment.checkoutApiUrl) {
      /* 本番：サーバーに申し込み手続きを依頼し、決済会社のお支払い画面へ移動します（決済会社はStripe以外も可）。
         会員になったかどうかは、決済会社からの通知をサーバーが確かめてから決まります。 */
      global.fetch(S.payment.checkoutApiUrl, { method: "POST", credentials: "include", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ plan: PLAN.id }) })
        .then(function (r) { return r.json(); }).then(function (res) { if (res && res.url) global.location.href = res.url; });
    }
  }
  function cancel() {
    if (mode() === "demo") {
      var v = demoMember();
      if (v.status === "active" || v.status === "past_due") setDemoMember({ status: "canceled", since: v.since, accessUntil: dayBefore(v.nextBilling), price: v.price });
      return;
    }
    if (S.payment && S.payment.portalApiUrl) global.location.href = S.payment.portalApiUrl;
  }
  function resume() {
    if (mode() !== "demo") return;
    var v = demoMember();
    if (v.status === "canceled") setDemoMember({ status: "active", since: v.since, nextBilling: addMonth(v.accessUntil), price: v.price });
  }
  function fixPayment() {
    if (mode() === "demo") { var v = demoMember(); if (v.status === "past_due") { v.status = "active"; setDemoMember(v); } return; }
    if (S.payment && S.payment.portalApiUrl) global.location.href = S.payment.portalApiUrl;
  }
  /* デモの状態切りかえ（運営者用の確認） */
  function setDemoState(st) {
    var t = todayStr(), nb = addMonth(t);
    var map = {
      guest: { status: "guest" },
      registered: { status: "registered" },
      active: { status: "active", since: t, nextBilling: nb, price: priceOf().now },
      past_due: { status: "past_due", since: t, nextBilling: t, price: priceOf().now, failedAt: t },
      canceled: { status: "canceled", since: t, accessUntil: dayBefore(nb), price: priceOf().now }
    };
    setDemoMember(map[st] || map.guest);
  }
  function demoLogin() { if (mode() === "demo" && member().status === "guest") setDemoMember({ status: "registered" }); }
  function logout() { if (mode() === "demo") setDemoMember({ status: "guest" }); }

  global.WatashiiroShop = {
    settings: S, mode: mode, isDemo: isDemo, endDemo: endDemo, demoAllowed: demoAllowed,
    priceOf: priceOf, yen: yen, plan: plan, planOpen: planOpen, todayStr: todayStr, addMonth: addMonth, jpDate: jpDate,
    menu: menu, openMenus: openMenus, isOpen: isOpen, isVisible: isVisible, isPreviewOnly: isPreviewOnly, reviewed: reviewed,
    reviewOk: reviewOk, showReviewPart: showReviewPart,
    member: member, hasPremium: hasPremium, loggedIn: loggedIn, whenReady: whenReady,
    canRead: canRead, canJoin: canJoin, subscribe: subscribe, cancel: cancel, resume: resume, fixPayment: fixPayment,
    setDemoState: setDemoState, demoLogin: demoLogin, logout: logout
  };
})(window);

/* ============================================================
   アクセス解析の受け口
   ・送るのは「どのページを見たか」「どの診断を使ったか」などの回数だけ
   ・名前、生年月日、診断結果の数字は絶対に送らない
   ・解析サービスを決めたら data/site-settings.js の analytics を設定し、
     下の send の中に接続処理を追加します
   ============================================================ */
(function (global) {
  "use strict";
  var ALLOWED = { page: 1, menuId: 1, step: 1, mode: 1 };
  function track(name, props) {
    var S = global.WATASHIIRO_SETTINGS || {};
    if (!S.analytics || !S.analytics.enabled || !S.analytics.provider) return;
    var safe = {};
    Object.keys(props || {}).forEach(function (k) { if (ALLOWED[k]) safe[k] = String(props[k]).slice(0, 40); });
    send(name, safe);
  }
  function send(name, safe) { /* 例：解析サービスの送信関数をここで呼ぶ */ }
  global.WatashiiroAnalytics = { track: track };
})(window);
