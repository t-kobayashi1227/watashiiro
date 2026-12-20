/* ============================================================
   わたしいろ ― お気に入りの人・鑑定履歴（ご本人が同意したときだけ保存）
   ・同意がないあいだは、何も保存しません。
   ・今は「この端末（ブラウザ）の中」にだけ保存します。サーバーには送りません。
     本番では、会員アカウントにひもづけてサーバーに保存する予定です（設計メモ_有料化.md）。
   ・同意をやめると、保存していたものはすべて消えます。
   ============================================================ */
(function (global) {
  "use strict";
  var K = { consent: "watashiiro-consent", fav: "watashiiro-favorites", hist: "watashiiro-history", prefill: "watashiiro-prefill" };
  var LS = (function () { try { var t = "__w"; global.localStorage.setItem(t, t); global.localStorage.removeItem(t); return global.localStorage; } catch (e) { return null; } })();

  function read(k) { if (!LS) return []; try { return JSON.parse(LS.getItem(k) || "[]"); } catch (e) { return []; } }
  function write(k, v) { if (LS && hasConsent()) LS.setItem(k, JSON.stringify(v)); }
  function hasConsent() { return !!LS && LS.getItem(K.consent) === "1"; }
  function setConsent(on) {
    if (!LS) return false;
    if (on) { LS.setItem(K.consent, "1"); return true; }
    clearAll(); return true;
  }
  function clearAll() { if (!LS) return; [K.consent, K.fav, K.hist].forEach(function (k) { LS.removeItem(k); }); }
  function uid() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 6); }

  /* ---------- お気に入りの人 ---------- */
  function favorites() { return read(K.fav); }
  function addFavorite(p) {
    if (!hasConsent()) return null;
    var list = favorites();
    if (p.self) list.forEach(function (x) { x.self = false; });
    var item = { id: uid(), nickname: String(p.nickname || "").slice(0, 20), year: +p.year, month: +p.month, day: +p.day, self: !!p.self };
    list.push(item); write(K.fav, list.slice(-30)); return item;
  }
  function removeFavorite(id) { write(K.fav, favorites().filter(function (x) { return x.id !== id; })); }
  function me() { var l = favorites().filter(function (x) { return x.self; }); return l[0] || null; }

  /* ---------- 鑑定履歴 ---------- */
  function history() { return read(K.hist); }
  function removeHistory(id) { write(K.hist, history().filter(function (x) { return x.id !== id; })); }
  function clearHistory() { write(K.hist, []); }

  /* いま画面にある入力欄を読み取る（同意があるときだけ使う） */
  function formInput(form) {
    var out = {};
    Array.prototype.forEach.call(form.elements, function (el) {
      if (!el.name || el.type === "submit" || el.type === "button") return;
      if (el.type === "radio") { if (el.checked) out[el.name] = el.value; return; }
      if (el.type === "checkbox") { out[el.name] = el.checked; return; }
      out[el.name] = el.value;
    });
    return out;
  }
  function labelOf(inp) {
    function d(y, m, dd) { return y && m && dd ? y + "年" + m + "月" + dd + "日生まれ" : ""; }
    var a = d(inp.year, inp.month, inp.day), b = d(inp.pyear, inp.pmonth, inp.pday);
    return b ? a + " ＆ " + b : a;
  }
  function recordReading(menuId) {
    if (!hasConsent()) return;
    var shop = global.WatashiiroShop, menu = shop && shop.menu(menuId);
    var form = document.querySelector("main form");
    if (!menu || !form) return;
    var input = formInput(form), label = labelOf(input), today = shop.todayStr();
    var list = history().filter(function (x) { return !(x.menuId === menuId && x.label === label && x.date === today); });
    list.unshift({ id: uid(), date: today, menuId: menuId, title: menu.title, page: (menu.page || "").split("#")[0], label: label, input: input });
    write(K.hist, list.slice(0, 50));
  }

  /* ---------- もう一度ひらく（入力欄に入れて、そのまま占う） ---------- */
  function openWith(page, input) {
    try { global.sessionStorage.setItem(K.prefill, JSON.stringify({ page: page, input: input })); } catch (e) {}
    global.location.href = page;
  }
  function applyPrefill() {
    var raw; try { raw = global.sessionStorage.getItem(K.prefill); } catch (e) { return; }
    if (!raw) return;
    var v; try { v = JSON.parse(raw); } catch (e) { v = null; }
    var here = (global.location.pathname.split("/").pop() || "index.html");
    if (!v || v.page !== here) return;
    try { global.sessionStorage.removeItem(K.prefill); } catch (e) {}
    var form = document.querySelector("main form");
    if (!form) return;
    Object.keys(v.input || {}).forEach(function (k) {
      var els = form.querySelectorAll('[name="' + k + '"]');
      Array.prototype.forEach.call(els, function (el) {
        if (el.type === "radio") el.checked = el.value === v.input[k];
        else if (el.type === "checkbox") el.checked = !!v.input[k];
        else el.value = v.input[k];
      });
    });
    var complete = Array.prototype.every.call(form.querySelectorAll("[required]"), function (el) { return el.type === "checkbox" ? el.checked : !!el.value; });
    if (complete) { if (form.requestSubmit) form.requestSubmit(); else form.dispatchEvent(new Event("submit", { cancelable: true })); }
    else { var first = form.querySelector("[required]"); if (first) first.focus(); }
  }
  global.addEventListener("load", function () { setTimeout(applyPrefill, 0); });

  global.WatashiiroStore = {
    available: !!LS, hasConsent: hasConsent, setConsent: setConsent, clearAll: clearAll,
    favorites: favorites, addFavorite: addFavorite, removeFavorite: removeFavorite, me: me,
    history: history, removeHistory: removeHistory, clearHistory: clearHistory, recordReading: recordReading,
    openWith: openWith
  };
})(window);
