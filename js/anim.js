/* ============================================================
   わたしいろ ― ちいさな動き（軽さ優先）
   ・カードやしずくが、画面に入ったときにふわっと現れる
   ・プレミアム鑑定が開いたときに、粉砂糖がふわっと舞う
   ・端末で「視差効果を減らす（動きを減らす）」設定の人には動かさない
   ※ 動きは CSS（cake.css の「ちいさな動き」）で、ここでは印を付けるだけです
   ============================================================ */
(function () {
  "use strict";
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduce || !("IntersectionObserver" in window)) return;
  document.documentElement.classList.add("anim-on");

  /* ふわっと現れるもの */
  var SEL = ".paper, .result-card, .zukan-card, .color-card, .tri-wrap, .tri-compare, .prem-sec, .edge, .teaser, .num-badge, .bio-drop";
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
    });
  }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });

  function scan(root) {
    if (!root.querySelectorAll) return;
    var list = root.matches && root.matches(SEL) ? [root] : [];
    Array.prototype.push.apply(list, root.querySelectorAll(SEL));
    list.forEach(function (el) {
      if (el.classList.contains("rv")) return;
      el.classList.add("rv");
      io.observe(el);
    });
    var head = root.querySelector && root.querySelector(".prem-head");
    if (head && !head.dataset.sugar) { head.dataset.sugar = "1"; sugar(head); }
  }

  /* 粉砂糖：小さな白い粒を少しだけ降らせて、終わったら消す */
  function sugar(el) {
    var box = document.createElement("div");
    box.className = "sugar"; box.setAttribute("aria-hidden", "true");
    for (var i = 0; i < 16; i++) {
      var s = document.createElement("i");
      s.style.left = (4 + Math.random() * 92) + "%";
      s.style.animationDelay = (Math.random() * 0.9).toFixed(2) + "s";
      s.style.width = s.style.height = (3 + Math.random() * 4).toFixed(1) + "px";
      box.appendChild(s);
    }
    el.style.position = "relative";
    el.appendChild(box);
    setTimeout(function () { box.remove(); }, 3600);
  }

  function start() {
    scan(document.body);
    /* 診断結果など、あとから表示される部分にも */
    new MutationObserver(function (muts) {
      muts.forEach(function (m) { Array.prototype.forEach.call(m.addedNodes, function (n) { if (n.nodeType === 1) scan(n); }); });
    }).observe(document.body, { childList: true, subtree: true });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start); else start();
})();
