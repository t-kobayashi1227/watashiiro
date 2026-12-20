/* ============================================================
   わたしいろ ― ケーキの世界の動き（トップページ）
   ・ページ上部の「ケーキのふち・ホイップ・ろうそく」を画面幅に合わせて描く
   ・クリームのたれ（スポンジとの境目）といちごの断面の列を描く
   ・スクロールに合わせて、いちごがころころ回りながら上から下へ落ちる
   ※ 診断の計算とは関係ありません。
   ============================================================ */
(function () {
  "use strict";
  var NS = "http://www.w3.org/2000/svg";
  var PENCIL = "#8C7A72";
  var reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* 毎回同じ形になる「でたらめ」（手描きの不揃いさ用） */
  function rng(seed) {
    return function () { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
  }
  function f(n) { return n.toFixed(1); }
  function svgOf(w, h) {
    var s = document.createElementNS(NS, "svg");
    s.setAttribute("viewBox", "0 0 " + w + " " + h);
    s.setAttribute("width", w); s.setAttribute("height", h);
    s.setAttribute("aria-hidden", "true");
    return s;
  }

  /* ---------- ① ケーキのふち ---------- */
  function drawRim(box) {
    var W = box.clientWidth, H = box.clientHeight;
    if (!W || !H) return;
    var r = rng(11);
    function rim(x) { return H * 0.84 - (x / W) * H * 0.26 + Math.sin(x / W * 3.4 + .4) * 5; }

    var pts = [];
    for (var x = 0; x <= W + 8; x += 8) pts.push([Math.min(x, W), rim(Math.min(x, W))]);
    var rimLine = pts.map(function (p, i) { return (i ? "L" : "M") + f(p[0]) + " " + f(p[1]); }).join(" ");
    var back = pts.slice().reverse().map(function (p) { return "L" + f(p[0]) + " " + f(p[1]); }).join(" ");

    var h = "";
    h += '<defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F3ECE6"/><stop offset="1" stop-color="#F8F3EE"/></linearGradient>' +
         '<linearGradient id="rimShade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#EFE6DD" stop-opacity=".45"/><stop offset="1" stop-color="#EFE6DD" stop-opacity="0"/></linearGradient></defs>';
    /* ケーキの外（遠く）…淡いベージュの刷毛目 */
    h += '<path d="M0 0 H' + W + " V" + f(rim(W)) + " " + back + ' Z" fill="url(#sky)"/>';
    for (var i = 0; i < 9; i++) {
      var y = 10 + r() * (H * 0.5), x0 = -20 + r() * W * 0.3, x1 = W * (0.6 + r() * 0.5);
      h += '<path d="M' + f(x0) + " " + f(y) + " C" + f(x0 + (x1 - x0) * .33) + " " + f(y - 4 + r() * 8) + " " + f(x0 + (x1 - x0) * .66) + " " + f(y - 4 + r() * 8) + " " + f(x1) + " " + f(y + r() * 6 - 3) +
           '" stroke="' + (i % 3 ? "#FFFFFF" : "#E9DFD6") + '" stroke-width="' + f(2 + r() * 7) + '" stroke-linecap="round" fill="none" opacity="' + (i % 3 ? .6 : .35) + '"/>';
    }
    /* ふちの下のごく薄い影 */
    h += '<path d="' + rimLine + " L" + W + " " + f(rim(W) + 14) + " L0 " + f(rim(0) + 14) + ' Z" fill="url(#rimShade)"/>';

    /* ろうそく（奥ほど小さく） */
    [[0.15, 0.62], [0.48, 0.52], [0.74, 0.46]].forEach(function (c) {
      var cx = W * c[0], ch = H * c[1], cw = ch * 0.25;
      h += '<use href="#candle" x="' + f(cx - cw / 2) + '" y="' + f(rim(cx) - ch + 6) + '" width="' + f(cw) + '" height="' + f(ch) + '"/>';
    });

    /* ふちの線（鉛筆で2回なぞる） */
    h += '<g filter="url(#pencil)" fill="none" stroke="' + PENCIL + '" stroke-linecap="round">' +
         '<path d="' + rimLine + '" stroke-width="1.1"/>' +
         '<path d="' + rimLine + '" stroke-width=".8" opacity=".35" transform="translate(0 2.5)"/></g>';

    /* ホイップのしぼり（右＝奥から描いて、手前を重ねる） */
    var list = [];
    for (x = -24; x < W + 30;) {
      var s = 1.18 - 0.38 * Math.max(0, Math.min(1, x / W));
      var base = Math.max(50, Math.min(78, W * 0.055));
      var w = base * s * (0.92 + r() * 0.16);
      list.push([x, w]);
      x += w * (0.74 + r() * 0.1);
    }
    list.reverse().forEach(function (it) {
      var cx = it[0] + it[1] / 2, w = it[1], hh = w * 50 / 64;
      h += '<use href="#rosette" x="' + f(it[0]) + '" y="' + f(rim(cx) - hh * 0.78) + '" width="' + f(w) + '" height="' + f(hh) + '"/>';
    });

    var svg = svgOf(W, H);
    svg.innerHTML = h;
    box.innerHTML = "";
    box.appendChild(svg);

    /* トップだけ：クリームの上に動物たちがならぶ（ろうそくの位置はよける） */
    var CH = window.WATASHIIRO_CHARA;
    if (box.hasAttribute("data-parade") && CH) {
      var row = W >= 760
        ? [[.04, "hitsuji"], [.095, "kuma"], [.245, "usagi"], [.30, "hamster"], [.36, "neko"], [.42, "inu"], [.555, "panda"], [.615, "hiyoko"], [.675, "buta"], [.81, "azarashi"], [.87, "penguin"], [.93, "tanuki"]]
        : W >= 560
        ? [[.06, "kuma"], [.27, "usagi"], [.37, "neko"], [.59, "hiyoko"], [.66, "panda"], [.88, "buta"]]
        : [[.11, "kuma"], [.34, "usagi"], [.615, "hiyoko"], [.885, "neko"]];
      var unit = W >= 760 ? Math.min(86, W * .058) : W >= 560 ? W * .1 : W * .15;
      var p = '<div class="chara-parade">';
      row.forEach(function (it, i) {
        var cx = W * it[0], s = 1.12 - 0.3 * it[0], w = unit * s;
        p += '<img src="img/chara/' + it[1] + '.webp" alt="" draggable="false" style="left:' + f(cx - w / 2) + "px;top:" + f(rim(cx) + 6 - w * .78) + "px;width:" + f(w) + "px;animation-delay:" + (i * 70) + 'ms">';
      });
      box.insertAdjacentHTML("beforeend", p + "</div>");
      box.querySelectorAll(".chara-parade img").forEach(function (im) {
        im.addEventListener("click", function () { im.classList.remove("hop"); void im.offsetWidth; im.classList.add("hop"); });
      });
    }
  }

  /* ---------- ② クリームのたれ ---------- */
  function drawDrip(el, seed) {
    var W = el.clientWidth, H = el.clientHeight;
    if (!W) return;
    var r = rng(seed * 97 + 5);
    var d = "M-4 -4 H" + (W + 4) + " V" + f(10 + r() * 4);
    var x = W + 4;
    while (x > -4) {
      var seg = 26 + r() * 46, nx = Math.max(-4, x - seg);
      if (r() < 0.42 && seg > 34) {
        var cx = (x + nx) / 2, L = 20 + r() * (H - 26), hw = 5 + r() * 4;
        d += " Q" + f(x - 5) + " " + f(13 + r() * 3) + " " + f(cx + hw) + " " + f(17);
        d += " C" + f(cx + hw) + " " + f(L * 0.7) + " " + f(cx + hw * 1.1) + " " + f(L) + " " + f(cx) + " " + f(L);
        d += " C" + f(cx - hw * 1.1) + " " + f(L) + " " + f(cx - hw) + " " + f(L * 0.7) + " " + f(cx - hw) + " " + f(17);
        d += " Q" + f(nx + 5) + " " + f(13 + r() * 3) + " " + f(nx) + " " + f(11 + r() * 3);
      } else {
        d += " Q" + f((x + nx) / 2) + " " + f(9 + r() * 10) + " " + f(nx) + " " + f(10 + r() * 4);
      }
      x = nx;
    }
    d += " L-4 -4 Z";
    var svg = svgOf(W, H);
    svg.innerHTML =
      '<path d="' + d + '" fill="#F4EEE8" transform="translate(1.5 2.5)" opacity=".7"/>' +
      '<path d="' + d + '" fill="#FFFEFB"/>' +
      '<path d="' + d + '" fill="none" stroke="' + PENCIL + '" stroke-width="1" stroke-linejoin="round" filter="url(#pencil)"/>';
    el.innerHTML = "";
    el.appendChild(svg);
  }

  /* ---------- ③ いちごの断面の列 ---------- */
  function drawSlices(el) {
    var W = el.clientWidth, H = el.clientHeight;
    if (!W) return;
    var r = rng(23), h = "";
    var y0 = H * 0.26;
    h += '<path d="M-4 ' + f(y0) + " C" + f(W * .3) + " " + f(y0 - 3) + " " + f(W * .7) + " " + f(y0 + 3) + " " + (W + 4) + " " + f(y0) +
         '" stroke="' + PENCIL + '" stroke-width="1" fill="none" filter="url(#pencil)" opacity=".8"/>';
    for (var x = 8 + r() * 10; x < W - 10; x += 58 + r() * 26) {
      var w = 34 + r() * 10, rot = -12 + r() * 24;
      h += '<use href="#slice" x="' + f(x) + '" y="' + f(y0 + 6 + r() * 6) + '" width="' + f(w) + '" height="' + f(w * 1.04) +
           '" transform="rotate(' + f(rot) + " " + f(x + w / 2) + " " + f(y0 + 6 + w / 2) + ')"/>';
    }
    var svg = svgOf(W, H);
    svg.innerHTML = h;
    el.innerHTML = "";
    el.appendChild(svg);
  }

  /* ---------- ④ 落ちていくいちご ---------- */
  function setupBerry(berry) {
    if (!berry) return;
    var bloom = document.createElement("span");
    bloom.className = "bloom";
    bloom.innerHTML = (window.WATASHIIRO_ORNAMENTS && window.WATASHIIRO_ORNAMENTS.flower) || "";
    berry.appendChild(bloom);

    /* いちごをタップすると、まわりにたくさんの花とハートが広がる */
    berry.setAttribute("role", "button");
    berry.setAttribute("tabindex", "0");
    berry.setAttribute("aria-label", "いちご（タップすると花とハートが広がります）");
    berry.removeAttribute("aria-hidden");
    var COLORS = ["#F2B8B3", "#F6CFC9", "#E9908D", "#F3DFB0", "#FFFFFF", "#D9C7E6"];
    /* タップするたびに、いちごが少しずつ大きくなる（3回まで） */
    var GROW = [1, 1.2, 1.4, 1.65], level = 0;
    function burst() {
      if (reduceMotion) return;
      if (level < 3) { level++; berry.style.setProperty("--grow", GROW[level]); }
      var r = berry.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2;
      var box = document.createElement("div");
      box.className = "flower-burst"; box.setAttribute("aria-hidden", "true");
      box.style.left = cx + "px"; box.style.top = cy + "px";
      var svg = (window.WATASHIIRO_ORNAMENTS && window.WATASHIIRO_ORNAMENTS.flower) || "";
      /* 手描き風のハート（花と交互に） */
      var heart = '<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M20 34 C12 28 5 22 5 14.5 C5 9.5 9 6 13.5 6 C16.5 6 18.8 7.8 20 10.2 C21.2 7.8 23.5 6 26.5 6 C31 6 35 9.5 35 14.5 C35 22 28 28 20 34 Z" fill="currentColor" stroke="#8C7A72" stroke-width="1.2" stroke-linejoin="round"/><path d="M11 13 C11.5 10.8 13 9.6 15 9.4" stroke="#fff" stroke-width="1.6" fill="none" stroke-linecap="round" opacity=".7"/></svg>';
      var HEARTS = ["#E9908D", "#F2B8B3", "#F6CFC9", "#E7A2B4"];
      for (var i = 0; i < 14; i++) {
        var f = document.createElement("span");
        var ang = (Math.PI * 2 * i) / 14 + (Math.random() - .5) * .5, dist = (90 + Math.random() * 80) * (1 + level * 0.2);
        var dx = Math.cos(ang) * dist, dy = Math.sin(ang) * dist;
        /* 画面の外に飛び出さないように、画面の端でとめる */
        dx = Math.max(18 - cx, Math.min(window.innerWidth - 18 - cx, dx));
        dy = Math.max(18 - cy, Math.min(window.innerHeight - 18 - cy, dy));
        f.style.setProperty("--dx", dx.toFixed(0) + "px");
        f.style.setProperty("--dy", dy.toFixed(0) + "px");
        f.style.setProperty("--rot", (Math.random() * 180 - 90).toFixed(0) + "deg");
        f.style.setProperty("--s", (0.8 + Math.random() * 0.8).toFixed(2));
        var isHeart = i % 2 === 1;
        f.style.color = isHeart ? HEARTS[i % HEARTS.length] : COLORS[i % COLORS.length];
        f.style.animationDelay = (Math.random() * 0.12).toFixed(2) + "s";
        f.innerHTML = isHeart ? heart : svg;
        box.appendChild(f);
      }
      document.body.appendChild(box);
      berry.classList.remove("boing"); void berry.offsetWidth; berry.classList.add("boing");
      setTimeout(function () { box.remove(); }, 1800);
    }
    berry.addEventListener("click", burst);
    berry.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); burst(); } });
    var ticking = false;
    function place() {
      ticking = false;
      var doc = document.documentElement;
      var max = Math.max(1, doc.scrollHeight - window.innerHeight);
      var p = Math.min(1, Math.max(0, window.scrollY / max));
      var vh = window.innerHeight, bh = berry.offsetHeight;
      var top0 = Math.min(150, vh * 0.2);
      var bottom = vh - bh - 18;
      /* 少しだけ加速しながら落ちる */
      var e = p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
      var y = top0 + (bottom - top0) * (0.35 * p + 0.65 * e);
      var sway = Math.sin(p * Math.PI * 6) * 6;
      var rot = p * 900;
      /* 着地したら、ぽてっと少しつぶれる */
      var squash = p > 0.985 ? 1 - (p - 0.985) * 6 : 1;
      if (reduceMotion) { y = top0; sway = 0; rot = 0; squash = 1; }
      berry.style.transform = "translate(" + f(sway) + "px," + f(y) + "px) rotate(" + f(rot) + "deg) scale(" + f(2 - squash) + "," + squash.toFixed(3) + ")";
      berry.classList.toggle("landed", !reduceMotion && p > 0.985);
    }
    function onScroll() { if (!ticking) { ticking = true; requestAnimationFrame(place); } }
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    place();
  }

  function drawAll() {
    var rimBox = document.getElementById("cake-rim");
    if (rimBox) drawRim(rimBox);
    Array.prototype.forEach.call(document.querySelectorAll("[data-drip]"), function (el) {
      if (el.firstChild && el.getAttribute("data-w") === String(el.clientWidth)) return;
      el.setAttribute("data-w", el.clientWidth);
      drawDrip(el, Number(el.getAttribute("data-drip")) || 1);
    });
    Array.prototype.forEach.call(document.querySelectorAll("[data-slices]"), drawSlices);
  }

  /* 隠れていた部分（診断結果など）を表示したときに描き直すための入口 */
  window.WatashiiroCake = { redraw: drawAll };

  function init() {
    drawAll();
    var lastW = window.innerWidth, t = null;
    window.addEventListener("resize", function () {
      if (window.innerWidth === lastW) return; // スマホのアドレスバー伸縮では描き直さない
      lastW = window.innerWidth;
      clearTimeout(t); t = setTimeout(drawAll, 120);
    });
    setupBerry(document.getElementById("falling-berry"));
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
