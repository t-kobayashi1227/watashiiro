/* ============================================================
   わたしいろ ― 画面の部品（三角形・結果カード・図鑑カードなど）
   ============================================================ */
(function (global) {
  "use strict";

  function esc(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  }

  /* 背景色に対して読みやすい文字色（白か濃い色）を自動で選ぶ */
  function luminance(hex) {
    var h = hex.replace("#", "");
    var rgb = [0, 2, 4].map(function (i) {
      var c = parseInt(h.substr(i, 2), 16) / 255;
      return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
    });
    return 0.2126 * rgb[0] + 0.7152 * rgb[1] + 0.0722 * rgb[2];
  }
  function contrast(a, b) {
    var la = luminance(a), lb = luminance(b);
    return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
  }
  function textColorFor(hex) {
    var dark = "#2E2329", light = "#FFFFFF";
    return contrast(hex, light) >= contrast(hex, dark) ? light : dark;
  }

  /* 三角形（上段A・中段B・下段C）。色が同じでも数字と記号で区別できるようにする */
  function triangleSVG(items) {
    // items: { A: free, B: free, C: free } ※ないものはグレーの点線
    var bands = {
      A: { pts: "150,14 104,92 196,92", tx: 150, ty: 70, size: 30 },
      B: { pts: "102,96 198,96 244,174 56,174", tx: 150, ty: 146, size: 34 },
      C: { pts: "54,178 246,178 292,256 8,256", tx: 150, ty: 228, size: 36 }
    };
    /* ケーキの世界観のページでは、水彩と鉛筆の線で描く */
    var hand = document.body.classList.contains("cake") && document.getElementById("pencil");
    var labels = [];
    var shapes = ["A", "B", "C"].map(function (k) {
      var b = bands[k], it = items[k];
      if (!it) {
        return hand
          ? '<polygon points="' + b.pts + '" fill="#FFFEFB" stroke="#B8A79F" stroke-width="1" stroke-dasharray="3 4"/>'
          : '<polygon points="' + b.pts + '" fill="none" stroke="#D9C3CC" stroke-width="2" stroke-dasharray="5 5"/>';
      }
      var fg = textColorFor(it.hex);
      var P = global.WatashiiroContent.POSITIONS[k];
      labels.push(P.short + "（" + P.name + "）は " + it.number + "・" + it.color);
      var poly = hand
        ? '<polygon points="' + b.pts + '" fill="' + it.hex + '" opacity=".9" filter="url(#wc)"/>' +
          '<polygon points="' + b.pts + '" fill="none" stroke="#8C7A72" stroke-width="1.1" stroke-linejoin="round" filter="url(#pencil)"/>'
        : '<polygon points="' + b.pts + '" fill="' + it.hex + '" stroke="#FFF9F6" stroke-width="3" stroke-linejoin="round"/>';
      return (hand ? '<g class="tb tb-' + k + '">' : "") + poly +
        '<text x="' + b.tx + '" y="' + (b.ty - b.size + 4) + '" text-anchor="middle" font-size="11" letter-spacing="1" fill="' + fg + '" opacity=".9">' + k + '</text>' +
        '<text x="' + b.tx + '" y="' + b.ty + '" text-anchor="middle" font-size="' + b.size + '" font-weight="700" fill="' + fg + '" class="tri-num">' + it.number + "</text>" +
        (hand ? "</g>" : "");
    }).join("");
    if (hand) {
      shapes = '<ellipse cx="150" cy="262" rx="150" ry="7" fill="#F4EEE8"/>' + shapes +
        '<path d="M2 264 C80 272 220 272 298 264" stroke="#8C7A72" stroke-width="1" fill="none" stroke-linecap="round" filter="url(#pencil)" opacity=".7"/>' +
        '<use class="tb-berry" href="#berry" x="130" y="-32" width="40" height="44"/>';
      return '<svg class="triangle triangle--hand" viewBox="0 -36 300 312" role="img" aria-label="' + esc("わたしいろの三角形：" + labels.join("、")) + '">' + shapes + "</svg>";
    }
    return '<svg class="triangle" viewBox="0 0 300 270" role="img" aria-label="' + esc("わたしいろの三角形：" + labels.join("、")) + '">' + shapes + "</svg>";
  }

  function draftBadge(free) {
    return free.isDraft ? '<span class="badge-draft" title="教材との照合前の内容です">確認中</span>' : "";
  }

  function pending() { return '<span class="pending">準備中です</span>'; }

  function tags(arr, cls) {
    return '<ul class="kw ' + cls + '">' + arr.map(function (t) { return "<li>" + esc(t) + "</li>"; }).join("") + "</ul>";
  }
  function paras(text) {
    return String(text).split(/\n\s*\n/).map(function (p) { return "<p>" + esc(p) + "</p>"; }).join("");
  }
  function fold(title, body, open) {
    return '<details class="fold"' + (open ? " open" : "") + "><summary>" + esc(title) + '</summary><div class="fold__body">' + body + "</div></details>";
  }

  /* 説明してくれる動物（オリジナルキャラクター）と吹き出し */
  function charaId(n) {
    var C = global.WATASHIIRO_CHARA; if (!C) return "";
    return n === "guide" ? C.guide : (C.byNumber[n] || "");
  }
  function chara(n, bubbleHtml, opts) {
    opts = opts || {};
    var id = charaId(n), C = global.WATASHIIRO_CHARA;
    if (!id) return bubbleHtml ? '<div class="bubble bubble--solo">' + bubbleHtml + "</div>" : "";
    return '<div class="chara-say' + (opts.small ? " chara-say--sm" : "") + '">' +
      '<figure class="chara"><img src="img/chara/' + id + '.webp" alt="" width="120" height="100" loading="lazy" decoding="async">' +
      (opts.name === false ? "" : '<figcaption>' + esc(C.animals[id]) + "</figcaption>") + "</figure>" +
      '<div class="bubble">' + bubbleHtml + "</div></div>";
  }

  /* 説明の本文（結果カード・数字図鑑で共通） */
  function detailList(free) {
    /* くわしい説明がない数字は、以前の短い表示 */
    if (!free.essence) {
      var html = '<dl class="detail">';
      html += "<div><dt>基本性格</dt><dd>" + (free.summary ? esc(free.summary) : pending()) + "</dd></div>";
      html += "<div><dt>強み</dt><dd>" + (free.strength ? esc(free.strength) : pending()) + "</dd></div>";
      html += "<div><dt>注意点</dt><dd>" + (free.caution ? esc(free.caution) : pending()) + "</dd></div>";
      if (free.careers) html += '<div><dt>適職</dt><dd>' + tags(free.careers, "kw--job") + "</dd></div>";
      return html + "</dl>";
    }
    var h = '<div class="detail-rich">';
    if (free.message) h += chara(free.number, "<p>" + esc(free.message) + "</p>");
    if (free.plus || free.minus) {
      h += '<div class="kw-wrap">' +
        (free.plus ? '<div><p class="kw-label">かがやく面</p>' + tags(free.plus, "kw--plus") + "</div>" : "") +
        (free.minus ? '<div><p class="kw-label">かげになりやすい面</p>' + tags(free.minus, "kw--minus") + "</div>" : "") +
        "</div>";
    }
    h += fold("本質（くわしい性格）を読む", '<div class="essence">' + paras(free.essence) + "</div>");
    if (free.good || free.weak) {
      h += fold("長所と、気をつけたいところ",
        '<div class="gw">' +
          (free.good ? '<div><p class="kw-label">長所</p><ul class="dots">' + free.good.map(function (t) { return "<li>" + esc(t) + "</li>"; }).join("") + "</ul></div>" : "") +
          (free.weak ? '<div><p class="kw-label">気をつけたいところ</p><ul class="dots dots--soft">' + free.weak.map(function (t) { return "<li>" + esc(t) + "</li>"; }).join("") + "</ul></div>" : "") +
        "</div>");
    }
    if (free.work || free.careers) {
      h += fold("仕事と、向いている職業",
        (free.work ? "<p>" + esc(free.work) + "</p>" : "") +
        (free.careers ? '<p class="kw-label">向いている職業の例</p>' + tags(free.careers, "kw--job") : ""));
    }
    if (free.meaning) h += fold("ナンバー" + free.number + "って、どんな数字？", "<p>" + esc(free.meaning) + "</p>");
    if (free.aroma || free.stone) {
      var tip = (global.WatashiiroContent && global.WatashiiroContent.colorTips) || "";
      h += fold("ラッキーアイテムと、色のとり入れ方",
        '<dl class="lucky"><div><dt>ラッキーカラー</dt><dd>' + esc(free.color) + "</dd></div>" +
        (free.aroma ? "<div><dt>ラッキーアロマ</dt><dd>" + esc(free.aroma) + "</dd></div>" : "") +
        (free.stone ? "<div><dt>パワーストーン</dt><dd>" + esc(free.stone) + "</dd></div>" : "") + "</dl>" +
        (tip ? "<p>" + esc(tip) + "</p>" : "") +
        '<p class="more-link" style="text-align:left"><a href="colors.html#c-' + encodeURIComponent(free.color) + '">色図鑑で「' + esc(free.color) + "」を見る</a></p>");
    }
    return h + "</div>";
  }

  function numBadge(free, extraClass) {
    return '<span class="num-badge ' + (extraClass || "") + '" style="background-color:' + free.hex + ";color:" + textColorFor(free.hex) + '">' + free.number + "</span>";
  }

  function colorName(free) {
    return '<span class="color-name"><span class="swatch" style="background:' + free.hex + '"></span>' + esc(free.color) + "</span>";
  }

  /* 診断結果のカード（A・B・Cそれぞれ） */
  function resultCard(posKey, free) {
    var P = global.WatashiiroContent.POSITIONS[posKey];
    return '<article class="result-card" style="--c:' + free.hex + '">' +
      '<header class="result-card__head">' +
        '<p class="pos-tag"><span class="pos-tag__key">' + posKey + "</span>" + esc(P.name) + "（三角形の" + P.tier + "）</p>" +
        "<h3>" + esc(P.label) + "</h3>" +
        '<p class="pos-desc">' + esc(P.desc) + '<span class="layer-note">' + esc(P.layer) + "＝" + esc(P.layerNote) + "</span></p>" +
      "</header>" +
      '<div class="result-card__main">' + numBadge(free) +
        "<div>" + colorName(free) +
          (free.type ? '<p class="type-name">' + esc(free.type) + "</p>" : "") +
          draftBadge(free) +
        "</div>" +
      "</div>" +
      detailList(free) +
      '<p class="more-link"><a href="numbers.html#n' + free.number + '">数字図鑑で「' + free.number + "」を見る</a></p>" +
    "</article>";
  }

  /* 図鑑のカード */
  function numberCard(free) {
    return '<article class="zukan-card" id="n' + free.number + '" style="--c:' + free.hex + '">' +
      '<div class="result-card__main">' + numBadge(free, "num-badge--lg") +
        "<div><h2 class=\"zukan-card__title\">数字 " + free.number + "</h2>" + colorName(free) +
          (free.type ? '<p class="type-name">' + esc(free.type) + "</p>" : "") + draftBadge(free) +
        "</div>" +
      "</div>" + detailList(free) +
    "</article>";
  }

  /* 生年月日の選択肢をつくる */
  function fillBirthSelects(form, prefix) {
    prefix = prefix || "";
    var y = form.querySelector("[name=" + prefix + "year]"), m = form.querySelector("[name=" + prefix + "month]"), d = form.querySelector("[name=" + prefix + "day]");
    var thisYear = new Date().getFullYear();
    var opts = ['<option value="">年</option>'];
    for (var i = thisYear; i >= 1900; i--) opts.push('<option value="' + i + '">' + i + "</option>");
    y.innerHTML = opts.join("");
    opts = ['<option value="">月</option>'];
    for (i = 1; i <= 12; i++) opts.push('<option value="' + i + '">' + i + "</option>");
    m.innerHTML = opts.join("");
    opts = ['<option value="">日</option>'];
    for (i = 1; i <= 31; i++) opts.push('<option value="' + i + '">' + i + "</option>");
    d.innerHTML = opts.join("");
  }

  /* エラー表示 */
  function showErrors(box, messages) {
    if (!messages.length) { box.hidden = true; box.innerHTML = ""; return; }
    box.hidden = false;
    box.innerHTML = '<p class="error-box__title">入力内容をご確認ください</p><ul>' +
      messages.map(function (m) { return "<li>" + esc(m) + "</li>"; }).join("") + "</ul>";
    box.focus();
  }

  /* 共有（名前・生年月日は含めない） */
  function share(text, statusEl) {
    var url = (global.WATASHIIRO_CONFIG || {}).siteUrl || "";
    var full = url ? text + "\n" + url : text;
    function done(msg) { if (statusEl) statusEl.textContent = msg; }
    if (navigator.share) {
      navigator.share(url ? { text: text, url: url } : { text: text }).catch(function () {});
    } else if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(full).then(function () { done("共有用の文章をコピーしました。SNSに貼り付けてください。"); },
        function () { done("コピーできませんでした。"); });
    } else {
      done(full);
    }
  }

  global.WatashiiroUI = {
    esc: esc, textColorFor: textColorFor, triangleSVG: triangleSVG, resultCard: resultCard,
    numberCard: numberCard, chara: chara, numBadge: numBadge, tags: tags, fold: fold, colorName: colorName, draftBadge: draftBadge,
    fillBirthSelects: fillBirthSelects, showErrors: showErrors, share: share
  };
})(window);
