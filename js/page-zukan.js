/* 数字図鑑（numbers.html）・色図鑑（colors.html）・トップの色見本 の表示 */
(function () {
  "use strict";
  var C = window.WatashiiroContent, UI = window.WatashiiroUI;

  function init() {
    var numbers = document.getElementById("number-list");
    if (numbers) {
      var all = C.listAll();
      var jump = document.getElementById("number-jump");
      if (jump) {
        jump.innerHTML = all.map(function (f) {
          return '<li><a href="#n' + f.number + '" aria-label="数字 ' + f.number + "（" + UI.esc(f.color) + '）">' + UI.numBadge(f, "num-badge--sm") + "</a></li>";
        }).join("");
      }
      numbers.innerHTML = all.map(UI.numberCard).join("");
    }

    var colors = document.getElementById("color-list");
    if (colors) {
      colors.innerHTML = C.listByColor().map(function (g) {
        var cd = C.getColor(g.color);
        var row = function (arr) { return UI.tags(arr, "kw--plain"); };
        return '<article class="color-card" id="c-' + UI.esc(g.color) + '">' +
          '<div class="color-card__chip" style="background:' + g.hex + ";color:" + UI.textColorFor(g.hex) + '"><span>' + UI.esc(g.color) + "</span></div>" +
          '<div class="color-card__body"><h2>' + UI.esc(g.color) + "</h2>" +
          '<ul class="color-card__nums">' + g.numbers.map(function (f) {
            return "<li>" + UI.numBadge(f, "num-badge--sm") +
              '<div><a href="numbers.html#n' + f.number + '">数字 ' + f.number + "</a>" +
              (f.type ? '<span class="color-card__kw">' + UI.esc(f.type) + "</span>" : "") +
              UI.draftBadge(f) + "</div></li>";
          }).join("") + "</ul>" +
          (cd ? '<h3 class="cc-h">この色を持つ人によくあること</h3><ul class="dots">' +
                cd.tendencies.map(function (t) { return "<li>" + UI.esc(t) + "</li>"; }).join("") + "</ul>" +
              UI.fold("感情・思考・行動のパターン",
                '<p class="kw-label">感情のパターン</p><div class="pattern">' + row(cd.feelUp) + row(cd.feelDown) + "</div>" +
                '<p class="kw-label">思考・行動のパターン</p><div class="pattern">' + row(cd.actUp) + row(cd.actDown) + "</div>")
            : "") +
          "</div></article>";
      }).join("") +
      (C.colorTips ? '<div class="paper color-tip"><h3 class="cc-h">自分の色のとり入れ方</h3><p>' + UI.esc(C.colorTips) + "</p></div>" : "");
    }

    var palette = document.getElementById("top-palette");
    if (palette) {
      palette.innerHTML = C.listAll().map(function (f) {
        var cid = window.WATASHIIRO_CHARA && window.WATASHIIRO_CHARA.byNumber[f.number];
        return '<li><a href="numbers.html#n' + f.number + '">' + (cid ? '<img class="palette__chara" src="img/chara/' + cid + '.webp" alt="" loading="lazy" decoding="async">' : "") + UI.numBadge(f) + '<span class="palette__name">' + UI.esc(f.color) + "</span></a></li>";
      }).join("");
    }
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
