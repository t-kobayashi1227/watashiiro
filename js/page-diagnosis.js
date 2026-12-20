/* 総合診断ページ（diagnosis.html）と 誕生日だけの診断ページ（birthday.html）の動き */
(function () {
  "use strict";
  var N = window.Numerology, C = window.WatashiiroContent, UI = window.WatashiiroUI;

  function init() {
    var form = document.getElementById("diagnosis-form");
    if (!form) return;
    var mode = form.getAttribute("data-mode"); // "full" または "birthday"
    var errorBox = document.getElementById("form-errors");
    var result = document.getElementById("result");
    UI.fillBirthSelects(form);

    /* 結果を包む「層」（ケーキの世界観のページだけにあります） */
    var layer = document.getElementById("result-layer");
    function showResult(show) {
      result.hidden = !show;
      if (layer) layer.hidden = !show;
      if (show && window.WatashiiroCake) window.WatashiiroCake.redraw();
    }

    var surname = form.querySelector("[name=surname]");
    var given = form.querySelector("[name=given]");
    var preview = document.getElementById("name-preview");

    /* 入力中のローマ字を大きく表示して、本人が表記を確認できるようにする */
    function updatePreview() {
      if (!preview) return;
      var s = toPreview(surname.value), g = toPreview(given.value);
      preview.textContent = (s || g) ? (s || "＿＿") + " " + (g || "＿＿") : "ここに入力した表記が表示されます";
      preview.classList.toggle("is-empty", !(s || g));
    }
    function toPreview(v) {
      v = String(v || "");
      if (v.normalize) v = v.normalize("NFKC");
      return v.trim().toUpperCase();
    }
    if (surname) { surname.addEventListener("input", updatePreview); given.addEventListener("input", updatePreview); updatePreview(); }

    function setInvalid(el, bad) { if (el) el.setAttribute("aria-invalid", bad ? "true" : "false"); }

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var errors = [];
      var values = {};
      if (mode === "full") {
        try { values.surname = N.normalizeName(surname.value, "姓"); setInvalid(surname, false); }
        catch (err) { errors.push(err.message); setInvalid(surname, true); }
        try { values.given = N.normalizeName(given.value, "名"); setInvalid(given, false); }
        catch (err) { errors.push(err.message); setInvalid(given, true); }
      }
      var y = form.year.value, m = form.month.value, d = form.day.value;
      try { N.parseBirth(y, m, d); ["year", "month", "day"].forEach(function (k) { setInvalid(form[k], false); }); }
      catch (err) { errors.push(err.message); ["year", "month", "day"].forEach(function (k) { setInvalid(form[k], true); }); }
      var confirmBox = form.querySelector("[name=confirm]");
      if (confirmBox && !confirmBox.checked) {
        errors.push("ローマ字の表記がパスポートと同じか確認し、チェックを入れてください。");
        setInvalid(confirmBox, true);
      } else setInvalid(confirmBox, false);

      if (errors.length) { showResult(false); UI.showErrors(errorBox, errors); return; }
      UI.showErrors(errorBox, []);

      var nums = { C: N.calcC(y, m, d) };
      if (mode === "full") { nums.A = N.calcA(values.surname, values.given); nums.B = N.calcB(values.surname, values.given); }
      render(nums, values);
    });

    form.addEventListener("reset", function () {
      setTimeout(function () { updatePreview(); showResult(false); UI.showErrors(errorBox, []); }, 0);
    });

    function render(nums, values) {
      var items = {};
      Object.keys(nums).forEach(function (k) { items[k] = C.getFree(nums[k]); });
      var keys = mode === "full" ? ["A", "B", "C"] : ["C"];

      var legend = keys.map(function (k) {
        var it = items[k], P = C.POSITIONS[k];
        return '<li><span class="legend__key">' + k + "</span>" + '<span class="legend__txt">' + UI.esc(P.short) + "<small>" + UI.esc(P.name) + "</small></span>" +
          '<span class="legend__val">' + UI.numBadge(it, "num-badge--sm") + UI.esc(it.color) + "</span></li>";
      }).join("");

      var who = mode === "full"
        ? '<p class="result-who">' + UI.esc(values.surname + " " + values.given) + " さん</p>"
        : '<p class="result-who">' + UI.esc(form.year.value + "年" + form.month.value + "月" + form.day.value + "日") + " 生まれの方</p>";

      var html = '<div class="section-head"><p class="kicker">YOUR COLORS</p><h2 id="result-title" tabindex="-1">' +
        (mode === "full" ? "あなたのわたしいろ" : "あなたのバースデーカラー") + "</h2>" + who + "</div>";
      html += '<div class="tri-wrap">' + UI.triangleSVG(items) + '<ul class="legend">' + legend + "</ul></div>";
      if (mode === "birthday") {
        html += '<p class="note-soft">誕生日だけの診断では、下段の C（深層意識）だけがわかります。上段・中段も知りたい方は <a href="diagnosis.html">総合診断</a> へ。</p>';
      }
      html += UI.chara("guide", "<p>" + (mode === "full" ? "3つの数字を、それぞれ担当の子が説明するね。" : "あなたの数字を、担当の子が説明するね。") + "くわしく知りたいところは、下の見出しをタップしてひらいてね。</p>", { small: true });
      html += '<div class="result-cards">' + keys.map(function (k) { return UI.resultCard(k, items[k]); }).join("") + "</div>";
      html += '<p class="note-soft" style="text-align:center">今年の流れも知りたい方は <a href="fortune.html">運勢・バイオリズム</a> へ。</p>';
      html += '<div id="paid-slot"></div>';
      html += '<div class="result-actions">' +
        '<button type="button" class="btn btn--primary" id="share-btn">結果を共有する</button>' +
        '<button type="button" class="btn btn--ghost" id="again-btn">もう一度診断する</button>' +
        '<p class="share-status" id="share-status" role="status" aria-live="polite"></p>' +
        '<p class="note-soft">共有する文章には、名前や生年月日は入りません。</p>' +
      "</div>" +
      '<p class="disclaimer">占いは自己理解・娯楽の参考です。科学的な性格診断や職業適性検査ではありません。</p>';

      result.innerHTML = html;
      showResult(true);
      var title = document.getElementById("result-title");
      title.focus();
      title.scrollIntoView({ behavior: "smooth", block: "start" });

      document.getElementById("again-btn").addEventListener("click", function () {
        form.reset();
        window.scrollTo({ top: 0, behavior: "smooth" });
        (surname || form.year).focus();
      });
      document.getElementById("share-btn").addEventListener("click", function () {
        var text = mode === "full"
          ? "わたしいろで診断しました。わたしの色は " + keys.map(function (k) { return items[k].color + "（" + items[k].number + "）"; }).join("・") + " でした。"
          : "わたしいろで診断しました。わたしのバースデーカラーは " + items.C.color + "（" + items.C.number + "）でした。";
        UI.share(text, document.getElementById("share-status"));
      });

      /* 将来の有料詳細（今は何も表示されません） */
      C.getPaid(keys.map(function (k) { return nums[k]; })).then(function (res) {
        if (res && res.available && res.html) document.getElementById("paid-slot").innerHTML = res.html;
      });
    }
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
