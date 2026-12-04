/* imolto, page marketing : interactions légères, sans dépendance.
   Démonstration uniquement : aucune donnée envoyée, aucun stockage. */
(function () {
  "use strict";
  var MULT = [1, 1.5, 2];
  var TOL = [400, 200, 100];
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function $(sel, el) { return (el || document).querySelector(sel); }
  function $$(sel, el) { return Array.prototype.slice.call((el || document).querySelectorAll(sel)); }
  function pop(el) {
    if (reduce || !el) return;
    el.classList.remove("imx-pop"); void el.offsetWidth; el.classList.add("imx-pop");
  }

  /* ---------- onglets accessibles (flèches, Début, Fin) ---------- */
  function tabs(list, onSelect) {
    if (!list) return null;
    var btns = $$('[role="tab"]', list);
    function select(i, focus) {
      btns.forEach(function (b, k) {
        var on = k === i, p = document.getElementById(b.getAttribute("aria-controls"));
        b.setAttribute("aria-selected", on ? "true" : "false");
        b.tabIndex = on ? 0 : -1;
        if (p) p.hidden = !on;
      });
      if (focus) btns[i].focus();
      if (onSelect) onSelect(i);
    }
    btns.forEach(function (b, k) {
      b.addEventListener("click", function () { select(k, false); });
      b.addEventListener("keydown", function (e) {
        var n = btns.length, j = null;
        if (e.key === "ArrowRight") j = (k + 1) % n;
        else if (e.key === "ArrowLeft") j = (k - 1 + n) % n;
        else if (e.key === "Home") j = 0;
        else if (e.key === "End") j = n - 1;
        if (j !== null) { e.preventDefault(); select(j, true); }
      });
    });
    var cur = btns.findIndex(function (b) { return b.getAttribute("aria-selected") === "true"; });
    select(cur < 0 ? 0 : cur, false);
    return select;
  }

  /* ---------- fiche question ---------- */
  function gainFor(share, m) { return Math.round(m * 20 / Math.sqrt(Math.max(share, 0.08))); }

  function setupQ(q, nf) {
    var type = q.dataset.q, st = { answered: false, shares: [0.5, 0.5, 0.5] };
    var btn = $(".imx-confirm", q), status = $("[data-status]", q), live = $("[data-live]", q);
    var gainEl = $("[data-gain]", q), lossEl = $("[data-loss]", q), rr = $("[data-rr]", q);
    var rightTxt = $(".imx-gain span", q).textContent, wrongTxt = $(".imx-loss span", q).textContent;
    var confs = $$(".imx-conf input", q), last = "";
    var TOLQ = q.dataset.tol ? q.dataset.tol.split(",").map(Number) : TOL, unit = q.dataset.unit || "points";
    function m() { var c = confs.filter(function (r) { return r.checked; })[0]; return c ? +c.value : 1; }

    function refresh(announce) {
      var k = m();
      $$(".imx-cf-g", q).forEach(function (g) {
        var i = +g.dataset.g;
        g.textContent = st.answered ? "+" + gainFor(st.shares[i], MULT[i]) : "—";
      });
      q.classList.toggle("is-ans", st.answered);
      if (st.answered) {
        var g = gainFor(st.shares[k], MULT[k]), l = Math.round(10 * MULT[k]);
        var txt = "+" + g + " pts|" + l;
        gainEl.textContent = "+" + g + " pts";
        lossEl.textContent = "−" + l + " pts";
        rr.style.setProperty("--r", (g / (g + l)).toFixed(3));
        if (txt !== last) { pop(gainEl.parentNode); pop(lossEl.parentNode); last = txt; }
        if (announce) live.textContent = "+" + g + " pts " + rightTxt + ", −" + l + " pts " + wrongTxt + ".";
        var wait = type === "slider" && !q.classList.contains("is-moved");
        btn.disabled = wait;
        btn.textContent = wait ? btn.dataset.idle : btn.dataset.ready;
      } else {
        gainEl.textContent = "—"; lossEl.textContent = "—";
        btn.disabled = true;
        btn.textContent = btn.dataset.idle;
      }
      btn.classList.remove("is-done");
      status.textContent = "";
    }
    if (type !== "slider") confs.forEach(function (r) { r.addEventListener("change", function () { refresh(true); }); });
    btn.addEventListener("click", function () {
      btn.textContent = btn.dataset.done;
      btn.classList.add("is-done");
      status.textContent = status.dataset.msg;
    });

    if (type === "pick") {
      $$(".imx-opts input", q).forEach(function (r) {
        r.addEventListener("change", function () {
          var s = +r.dataset.share / 100;
          st.shares = [s, s, s]; st.answered = true; refresh(true);
        });
      });
    }

    if (type === "slider") {
      var range = $(".imx-range", q), out = $("[data-out]", q), band = $("[data-band]", q);
      var bars = $$(".imx-histo span", q), tot = 0, raf = 0;
      bars.forEach(function (b) { tot += +b.dataset.w; });
      function shareWithin(v, t) {
        var s = 0; bars.forEach(function (b) { if (Math.abs(+b.dataset.v - v) <= t) s += +b.dataset.w; });
        return s / tot;
      }
      function paint() {
        var v = +range.value, t = TOLQ[m()];
        out.textContent = nf.format(v);
        range.style.setProperty("--p", ((v - range.min) / (range.max - range.min) * 100) + "%");
        bars.forEach(function (b) { b.classList.toggle("is-in", Math.abs(+b.dataset.v - v) <= t); });
        band.textContent = band.dataset.band.replace("{a}", nf.format(v - t)).replace("{b}", nf.format(v + t));
        range.setAttribute("aria-valuetext", nf.format(v) + " " + unit);
        st.shares = TOLQ.map(function (tt) { return shareWithin(v, tt); });
      }
      /* comme dans l'app : une valeur par défaut, l'enjeu s'affiche d'emblée */
      st.answered = true;
      var num = $(".imx-num", q);
      if ("IntersectionObserver" in window && !reduce) {
        var io = new IntersectionObserver(function (es) {
          if (es[0].isIntersecting) { num.classList.add("is-drawn"); io.disconnect(); }
        }, { threshold: 0.4 });
        io.observe(num);
      } else num.classList.add("is-drawn");
      range.addEventListener("input", function () {
        q.classList.add("is-moved");
        if (raf) return;
        raf = requestAnimationFrame(function () { raf = 0; paint(); refresh(false); });
      });
      range.addEventListener("change", function () { q.classList.add("is-moved"); paint(); refresh(true); });
      confs.forEach(function (r) { r.addEventListener("change", function () { paint(); refresh(true); }); });
      paint(); refresh(false);
    }

    if (type === "podium") {
      var order = [], items = $$(".imx-pod", q), slots = $$(".imx-slots li", q), leftTpl = q.dataset.left;
      function draw() {
        slots.forEach(function (s, i) {
          var b = $("b", s);
          b.textContent = order[i] || b.dataset.empty;
          s.classList.toggle("is-full", !!order[i]);
        });
        items.forEach(function (it) {
          var i = order.indexOf(it.dataset.name), on = i >= 0;
          it.setAttribute("aria-pressed", on ? "true" : "false");
          $(".imx-pod-i", it).textContent = on ? String(i + 1) : "+";
          it.setAttribute("aria-label", on ? it.dataset.rm : it.dataset.add);
        });
        st.answered = order.length === 3;
        var avg = 0; items.forEach(function (it) { if (order.indexOf(it.dataset.name) >= 0) avg += +it.dataset.share / 300; });
        st.shares = [avg * 0.6, avg * 0.6, avg * 0.6];
        btn.dataset.idle = leftTpl.replace("%s", String(3 - order.length));
        refresh(st.answered);
      }
      items.forEach(function (it) {
        it.setAttribute("aria-pressed", "false");
        it.addEventListener("click", function () {
          var i = order.indexOf(it.dataset.name);
          if (i >= 0) order.splice(i, 1); else if (order.length < 3) order.push(it.dataset.name);
          draw();
        });
      });
    }

    if (type === "score") {
      var goals = [null, null], outs = $$(".imx-outs li", q), gEls = $$("[data-goal]", q);
      $$(".imx-step button", q).forEach(function (b) {
        b.addEventListener("click", function () {
          var t = +b.dataset.t, d = +b.dataset.d;
          if (goals[0] === null) goals = [0, 0];
          goals[t] = Math.max(0, Math.min(9, goals[t] + d));
          gEls.forEach(function (o, i) { o.textContent = String(goals[i]); });
          var r = goals[0] > goals[1] ? 0 : goals[0] === goals[1] ? 1 : 2;
          outs.forEach(function (li, i) { li.classList.toggle("is-pick", i === r); });
          var s = +outs[r].dataset.share / 100 * 0.45;
          st.shares = [s, s, s]; st.answered = true; refresh(true);
        });
      });
    }
  }

  /* ---------- aperçu agrandi (Échap, clic dehors, glisser) ---------- */
  function lightbox(root) {
    var dlg = $(".imx-lb", root);
    if (!dlg || typeof dlg.showModal !== "function") return;
    var fig = $("figure", dlg), img = $("img", dlg), cap = $("figcaption", dlg);
    function close() { if (dlg.open) dlg.close(); }
    $$(".imx-zoom", root).forEach(function (a) {
      a.addEventListener("click", function (e) {
        e.preventDefault();
        var src = $("img", a);
        img.src = a.getAttribute("href");
        img.width = src.naturalWidth || src.width;
        img.height = src.naturalHeight || src.height;
        img.alt = a.dataset.cap || "";
        cap.textContent = a.dataset.cap || "";
        fig.style.transform = ""; fig.style.opacity = "";
        dlg.showModal();
      });
    });
    $(".imx-lb-x", dlg).addEventListener("click", close);
    dlg.addEventListener("click", function (e) { if (e.target === dlg) close(); });
    /* glisser vers le haut ou le bas pour fermer */
    var y0 = null, dy = 0;
    fig.addEventListener("pointerdown", function (e) { y0 = e.clientY; dy = 0; fig.style.transition = "none"; if (fig.setPointerCapture) fig.setPointerCapture(e.pointerId); });
    fig.addEventListener("pointermove", function (e) {
      if (y0 === null) return;
      dy = e.clientY - y0;
      fig.style.transform = "translateY(" + dy + "px)";
      fig.style.opacity = String(Math.max(0.35, 1 - Math.abs(dy) / 400));
    });
    function end() {
      if (y0 === null) return;
      fig.style.transition = "";
      y0 = null;
      if (Math.abs(dy) > 90) close(); else { fig.style.transform = ""; fig.style.opacity = ""; }
    }
    fig.addEventListener("pointerup", end);
    fig.addEventListener("pointercancel", end);
    dlg.addEventListener("close", function () { fig.style.transform = ""; fig.style.opacity = ""; });
  }

  /* ---------- barre d'onglets : section courante ---------- */
  function spy(root) {
    var links = $$(".imx-tabbar a", root), secs = $$("[data-tab]", root);
    function set(i) {
      links.forEach(function (a, k) { if (k === i) a.setAttribute("aria-current", "true"); else a.removeAttribute("aria-current"); });
    }
    links.forEach(function (a, k) { a.addEventListener("click", function () { set(k); }); });
    if (!("IntersectionObserver" in window)) return;
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) set(+e.target.dataset.tab); });
    }, { rootMargin: "-40% 0px -55% 0px" });
    secs.forEach(function (s) { io.observe(s); });
  }

  function init(root) {
    root.classList.add("imx-js");
    var lang = root.dataset.lang || "en";
    var nf = new Intl.NumberFormat(lang === "fr" ? "fr-FR" : "en-GB");
    /* fiche question : quatre formats (cartes) + autres fiches (sélecteurs) dans le même téléphone */
    var qtabs = $$(".imx-qtabs [role=tab]", root), qps = $$(".imx-q", root);
    var pickers = $$(".imx-way, .imx-alt", root), dev = $(".imx-device", root);
    function showQ(id, focus) {
      var p = document.getElementById(id); if (!p) return;
      var f = +p.dataset.fmt;
      qps.forEach(function (x) { x.hidden = x !== p; });
      qtabs.forEach(function (b, k) {
        var on = k === f;
        b.setAttribute("aria-selected", on ? "true" : "false");
        b.tabIndex = on ? 0 : -1;
        b.setAttribute("aria-controls", on ? id : "imx-qp-" + k);
      });
      pickers.forEach(function (w) { w.setAttribute("aria-pressed", w.getAttribute("aria-controls") === id ? "true" : "false"); });
      if (focus) qtabs[f].focus();
    }
    qtabs.forEach(function (b, k) {
      b.addEventListener("click", function () { showQ("imx-qp-" + k, false); });
      b.addEventListener("keydown", function (e) {
        var n = qtabs.length, j = null;
        if (e.key === "ArrowRight") j = (k + 1) % n;
        else if (e.key === "ArrowLeft") j = (k - 1 + n) % n;
        else if (e.key === "Home") j = 0;
        else if (e.key === "End") j = n - 1;
        if (j !== null) { e.preventDefault(); showQ("imx-qp-" + j, true); }
      });
    });
    pickers.forEach(function (w) {
      w.addEventListener("click", function () {
        showQ(w.getAttribute("aria-controls"), false);
        var r = dev.getBoundingClientRect();
        if (r.top > window.innerHeight * 0.6 || r.bottom < 80) dev.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
      });
    });
    var cur = qtabs.filter(function (b) { return b.getAttribute("aria-selected") === "true"; })[0];
    showQ(cur ? cur.getAttribute("aria-controls") : "imx-qp-0", false);
    $$(".imx-q", root).forEach(function (q) { setupQ(q, nf); });

    /* page club : onglets par club, sélecteurs de club qui pilotent le même téléphone */
    var cclubs = $$(".imx-cclub", root), cbtns = $$(".imx-cbtn", root), cphone = $(".imx-cphone", root), cTab = 0;
    cclubs.forEach(function (c) {
      var sel = tabs($(".imx-ctabs", c), function (i) { cTab = i; });
      c._sel = sel;
      $$(".imx-link[data-goto]", c).forEach(function (b) {
        b.addEventListener("click", function () { sel(+b.dataset.goto, true); });
      });
    });
    function showClub(id) {
      var keep = cTab;
      cclubs.forEach(function (c) {
        var on = c.id === id; c.hidden = !on;
        if (on && c._sel) { c._sel(keep, false); var pn = $(".imx-cpanels", c); if (pn) pn.scrollTop = 0; }
      });
      cbtns.forEach(function (b) { b.setAttribute("aria-pressed", b.getAttribute("aria-controls") === id ? "true" : "false"); });
    }
    cbtns.forEach(function (b) {
      b.addEventListener("click", function () {
        showClub(b.getAttribute("aria-controls"));
        var r = cphone.getBoundingClientRect();
        if (r.top > window.innerHeight * 0.6 || r.bottom < 80) cphone.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
      });
    });
    tabs($(".imx-utabs", root));
    $$(".imx-take", root).forEach(function (b) {
      b.addEventListener("click", function () { $('[role="status"]', b.closest(".imx-match")).textContent = b.dataset.msg; });
    });
    lightbox(root);
    spy(root);
  }

  function start() { $$(".imx").forEach(init); }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start); else start();
})();
/* mobile : la barre du bas s'efface pendant qu'une fiche simulée est à l'écran */
(function () {
  var nav = document.querySelector(".imx-tabbar"), dev = document.querySelector(".imx-device");
  if (!nav || !dev || !("IntersectionObserver" in window)) return;
  new IntersectionObserver(function (es) {
    nav.classList.toggle("imx-tb-off", es[0].isIntersecting && window.innerWidth < 700);
  }, { threshold: 0.35 }).observe(dev);
})();
