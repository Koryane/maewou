/* Mini-ciel de la page Nuvelo : un souffle pousse tous les nuages ; ce qui se touche se joint. */
(function () {
  "use strict";
  var N = 5, DIR = { U: [-1, 0], D: [1, 0], L: [0, -1], R: [0, 1] };
  var NS = "http://www.w3.org/2000/svg";
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---- sons : mêmes notes et mêmes bruits que l'application ---- */
  var ac = null, keep = null;
  function wake() {
    try {
      var A = window.AudioContext || window.webkitAudioContext;
      if (!A) return;
      if (!ac || ac.state === "closed") {
        ac = new A();
        try { ac.onstatechange = function () { if (ac && ac.state !== "running" && ac.state !== "closed") try { ac.resume(); } catch (e) {} }; } catch (e) {}
        var b = ac.createBuffer(1, 1, 22050), s = ac.createBufferSource();
        s.buffer = b; s.connect(ac.destination); s.start(0);
      }
      if (ac.state !== "running") ac.resume();
      if (!keep) {
        var n = 4410, v = new Uint8Array(44 + n * 2), d = new DataView(v.buffer);
        var w = function (p, t) { for (var i = 0; i < t.length; i++) d.setUint8(p + i, t.charCodeAt(i)); };
        w(0, "RIFF"); d.setUint32(4, 36 + n * 2, true); w(8, "WAVEfmt "); d.setUint32(16, 16, true);
        d.setUint16(20, 1, true); d.setUint16(22, 1, true); d.setUint32(24, 44100, true); d.setUint32(28, 88200, true);
        d.setUint16(32, 2, true); d.setUint16(34, 16, true); w(36, "data"); d.setUint32(40, n * 2, true);
        keep = new Audio(URL.createObjectURL(new Blob([v], { type: "audio/wav" })));
        keep.loop = true; keep.volume = 0.01; keep.setAttribute("playsinline", "");
      }
      if (keep.paused) { var q = keep.play(); if (q && q.catch) q.catch(function () {}); }
    } catch (e) {}
  }
  ["pointerdown", "touchstart", "touchend", "click", "keydown"].forEach(function (e) {
    try { document.addEventListener(e, wake, true); } catch (x) {}
  });
  function tone(f, d, v, delay) {
    try {
      wake(); if (!ac) return;
      var t0 = ac.currentTime + (delay || 0) + (ac.state === "running" ? 0 : 0.06);
      var o = ac.createOscillator(), g = ac.createGain();
      o.frequency.value = f;
      g.gain.setValueAtTime(1e-4, t0);
      g.gain.exponentialRampToValueAtTime(v, t0 + 0.02);
      g.gain.exponentialRampToValueAtTime(1e-4, t0 + d);
      o.connect(g); g.connect(ac.destination); o.start(t0); o.stop(t0 + d + 0.03);
    } catch (e) {}
  }
  function noise(d, v, fc) {
    try {
      wake(); if (!ac) return;
      var n = Math.floor(ac.sampleRate * d), b = ac.createBuffer(1, n, ac.sampleRate), a = b.getChannelData(0);
      for (var i = 0; i < n; i++) a[i] = (Math.random() * 2 - 1) * Math.sin(Math.PI * i / n) * 0.6;
      var s = ac.createBufferSource(), fl = ac.createBiquadFilter(), g = ac.createGain();
      fl.type = "lowpass"; fl.frequency.value = fc; g.gain.value = v;
      s.buffer = b; s.connect(fl); fl.connect(g); g.connect(ac.destination); s.start();
    } catch (e) {}
  }
  var sfxBlow = function () { noise(0.28, 0.18, 900); };
  var sfxWeld = function () { tone(660, 0.22, 0.06); tone(990, 0.3, 0.035, 0.04); };
  var sfxRefuse = function () { noise(0.09, 0.12, 300); };
  var sfxWin = function (ref) { (ref ? [523, 659, 784, 1047, 1319] : [523, 659, 784]).forEach(function (f, i) { tone(f, 0.4, 0.05, i * 0.1); }); };

  /* ---- moteur : mêmes règles que le jeu ---- */
  function key(r, c) { return r + "," + c; }
  function touching(a, b) {
    return a.some(function (p) {
      return Object.keys(DIR).some(function (d) {
        return b.some(function (q) { return q[0] === p[0] + DIR[d][0] && q[1] === p[1] + DIR[d][1]; });
      });
    });
  }
  function mergeAll(groups) {
    var g = groups.map(function (x) { return x.slice(); }), again = true;
    while (again) {
      again = false;
      for (var i = 0; i < g.length && !again; i++)
        for (var j = i + 1; j < g.length; j++)
          if (touching(g[i], g[j])) { g[i] = g[i].concat(g[j]); g.splice(j, 1); again = true; break; }
    }
    return g;
  }
  function slide(peaks, groups, d) {
    var dr = DIR[d][0], dc = DIR[d][1], pk = {};
    peaks.forEach(function (p) { pk[key(p[0], p[1])] = 1; });
    var lead = function (g) { return Math.max.apply(null, g.map(function (p) { return p[0] * dr + p[1] * dc; })); };
    var order = groups.map(function (g, i) { return i; }).sort(function (a, b) { return lead(groups[b]) - lead(groups[a]); });
    var busy = {}, out = new Array(groups.length), moved = false;
    order.forEach(function (i) {
      var g = groups[i].map(function (p) { return [p[0], p[1]]; }), steps = 0;
      for (;;) {
        var ok = g.every(function (p) {
          var r = p[0] + dr, c = p[1] + dc;
          return r >= 0 && r < N && c >= 0 && c < N && !pk[key(r, c)] && !busy[key(r, c)];
        });
        if (!ok) break;
        g = g.map(function (p) { return [p[0] + dr, p[1] + dc]; }); steps++;
      }
      g.forEach(function (p) { busy[key(p[0], p[1])] = 1; });
      if (steps) moved = true;
      out[i] = { cells: g, steps: steps };
    });
    return { groups: out, moved: moved };
  }

  /* ---- dessin ---- */
  function el(name, attrs, parent) {
    var e = document.createElementNS(NS, name);
    for (var k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  }
  /* nuage façon aquarelle au trait : un socle arrondi et trois bosses par case, des ponts entre cases jointes */
  function cloudShapes(cells) {
    var set = {}, sh = [];
    cells.forEach(function (p) { set[key(p[0], p[1])] = 1; });
    cells.forEach(function (p) {
      var x = p[1], y = p[0];
      sh.push({ t: "rect", x: x + 0.1, y: y + 0.4, w: 0.8, h: 0.46, rx: 0.22 });
      sh.push({ t: "c", x: x + 0.33, y: y + 0.47, r: 0.21 }, { t: "c", x: x + 0.58, y: y + 0.37, r: 0.25 }, { t: "c", x: x + 0.77, y: y + 0.56, r: 0.16 });
      if (set[key(y, x + 1)]) { sh.push({ t: "rect", x: x + 0.5, y: y + 0.4, w: 1, h: 0.46, rx: 0 }, { t: "c", x: x + 1, y: y + 0.44, r: 0.2 }); }
      if (set[key(y + 1, x)]) sh.push({ t: "rect", x: x + 0.1, y: y + 0.6, w: 0.8, h: 1, rx: 0 });
    });
    return sh;
  }
  function paint(sh, cls, g) {
    sh.forEach(function (s) {
      if (s.t === "c") el("circle", { cx: s.x, cy: s.y, r: s.r, "class": cls }, g);
      else el("rect", { x: s.x, y: s.y, width: s.w, height: s.h, rx: s.rx, "class": cls }, g);
    });
  }
  function cloudGroup(cells) {
    var g = el("g", { "class": "nx-cl" }), sh = cloudShapes(cells), set = {};
    cells.forEach(function (p) { set[key(p[0], p[1])] = 1; });
    paint(sh, "nx-cs", g); paint(sh, "nx-cf", g);
    cells.forEach(function (p) {
      if (!set[key(p[0] + 1, p[1])]) el("ellipse", { cx: p[1] + 0.5, cy: p[0] + 0.78, rx: 0.34, ry: 0.065, "class": "nx-csh" }, g);
    });
    return g;
  }
  function sandGroup(cells) {
    var g = el("g", { "class": "nx-sd" }), sh = cloudShapes(cells);
    paint(sh, "nx-sds", g); paint(sh, "nx-sdf", g);
    return g;
  }
  function peak(p) {
    var g = el("g", { "class": "nx-pk", transform: "translate(" + p[1] + " " + p[0] + ")" });
    var out = "M.1 .9L.3 .46L.42 .12L.55 .4L.62 .5L.73 .3L.91 .9Z";
    el("path", { d: out, "class": "nx-pk1" }, g);
    el("path", { d: "M.42 .12L.55 .4L.62 .5L.53 .9L.41 .9L.49 .46Z", "class": "nx-pk2" }, g);
    el("path", { d: "M.73 .3L.91 .9L.71 .9L.76 .58Z", "class": "nx-pk2" }, g);
    el("path", { d: "M.42 .12L.5 .3L.45 .27L.41 .33L.36 .25Z", "class": "nx-pk3" }, g);
    el("path", { d: "M.73 .3L.78 .41L.74 .39L.71 .44L.68 .39Z", "class": "nx-pk3" }, g);
    el("path", { d: out, "class": "nx-pko" }, g);
    return g;
  }

  function init(root) {
    var skies = JSON.parse(root.getAttribute("data-nx")), msg = JSON.parse(root.getAttribute("data-nxmsg") || "{}");
    var board = root.querySelector(".nx-board"), say = root.querySelector(".cx-say"),
        meter = root.querySelector(".cx-live-g"), left = root.querySelector(".cx-left-n"),
        gname = root.querySelector(".cx-gname"), refEl = root.querySelector(".cx-ref"),
        refU = root.querySelector(".nx-ref-u"), retry = root.querySelector(".cx-retry"), next = root.querySelector(".cx-next");
    var idx = 0, sky, groups, used, busy = false, over = false;

    function T(k, v) { var s = msg[k] || ""; for (var n in v) s = s.split("{" + n + "}").join(v[n]); return s; }
    function plural(n) { return n === 1 ? msg.gust1 : msg.gustN; }

    var svg = el("svg", { viewBox: "0 0 " + N + " " + N, role: "img", "aria-label": msg.boardLabel || "" });
    var defs = el("defs", {}, svg);
    var lg = el("linearGradient", { id: "nx-sky", x1: 0, y1: 0, x2: 0, y2: 1 }, defs);
    el("stop", { offset: "0", "stop-color": "#CFE0EF" }, lg); el("stop", { offset: "1", "stop-color": "#F8E6D6" }, lg);
    el("rect", { x: 0, y: 0, width: N, height: N, fill: "url(#nx-sky)" }, svg);
    var layerSand = el("g", {}, svg), layerPk = el("g", {}, svg), layerCl = el("g", {}, svg);
    board.appendChild(svg);

    function draw() {
      layerSand.textContent = ""; layerPk.textContent = ""; layerCl.textContent = "";
      layerSand.appendChild(sandGroup(sky.sand));
      sky.peaks.forEach(function (p) { layerPk.appendChild(peak(p)); });
      groups.forEach(function (g) { layerCl.appendChild(cloudGroup(g)); });
    }
    function gauge() {
      var tot = sky.ref + 1; meter.textContent = "";
      for (var i = 0; i < tot; i++) { var b = document.createElement("i"); if (i >= sky.ref) b.className = "cx-r"; if (i >= tot - used) b.classList.add("cx-u"); meter.appendChild(b); }
      left.textContent = tot - used;
    }
    function load(i) {
      idx = i; sky = skies[i]; used = 0; busy = over = false;
      groups = mergeAll(sky.clouds.map(function (p) { return [[p[0], p[1]]]; }));
      gname.textContent = T("sky", { n: i + 1, t: skies.length }); refEl.textContent = sky.ref;
      if (refU) refU.textContent = plural(sky.ref);
      next.classList.remove("cx-go"); retry.classList.remove("cx-go"); board.classList.remove("nx-won");
      say.textContent = ""; draw(); gauge();
    }
    function solved() {
      var have = {}; groups.forEach(function (g) { g.forEach(function (p) { have[key(p[0], p[1])] = 1; }); });
      return sky.sand.every(function (p) { return have[key(p[0], p[1])]; });
    }
    function blow(d) {
      if (busy || over) return;
      var r = slide(sky.peaks, groups, d);
      if (!r.moved) { sfxRefuse(); say.textContent = T("still"); return; }
      busy = true; used++; sfxBlow(); gauge();
      var before = groups.length, kids = layerCl.children;
      r.groups.forEach(function (g, i) {
        var k = kids[i]; if (!k) return;
        if (reduce) return;
        k.style.transition = "transform .26s cubic-bezier(.3,.7,.3,1)";
        k.style.transform = "translate(" + (g.steps * DIR[d][1]) + "px," + (g.steps * DIR[d][0]) + "px)";
      });
      setTimeout(function () {
        groups = mergeAll(r.groups.map(function (g) { return g.cells; }));
        draw(); busy = false;
        var joined = before - groups.length;
        if (joined > 0) { sfxWeld(); say.textContent = T("weld"); } else say.textContent = "";
        if (solved()) {
          over = true; board.classList.add("nx-won");
          var atRef = used <= sky.ref; sfxWin(atRef); next.classList.add("cx-go");
          say.textContent = T("win", { m: used, u: plural(used) }) + " " + (atRef ? T("winRef") : T("winOver", { r: sky.ref, u: plural(sky.ref) })) +
            (idx === skies.length - 1 ? " " + T("last") : "");
        } else if (used >= sky.ref + 1) {
          over = true; retry.classList.add("cx-go"); say.textContent = T("lose");
        }
      }, reduce ? 0 : 290);
    }

    var sx = 0, sy = 0, down = false;
    board.addEventListener("pointerdown", function (e) {
      if (e.button > 0) return; down = true; sx = e.clientX; sy = e.clientY;
      try { board.setPointerCapture(e.pointerId); } catch (x) {}
    });
    function end(e) {
      if (!down) return; down = false;
      var dx = e.clientX - sx, dy = e.clientY - sy, m = Math.max(Math.abs(dx), Math.abs(dy));
      if (m < 18) return;
      blow(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? "R" : "L") : (dy > 0 ? "D" : "U"));
    }
    board.addEventListener("pointerup", end);
    board.addEventListener("pointercancel", function () { down = false; });
    board.addEventListener("keydown", function (e) {
      var d = { ArrowUp: "U", ArrowDown: "D", ArrowLeft: "L", ArrowRight: "R" }[e.key];
      if (d) { e.preventDefault(); blow(d); }
    });
    retry.addEventListener("click", function () { load(idx); });
    next.addEventListener("click", function () { load((idx + 1) % skies.length); });
    load(0);
  }
  function run() { Array.prototype.forEach.call(document.querySelectorAll(".nx-game[data-nx]"), init); }
  document.readyState === "loading" ? document.addEventListener("DOMContentLoaded", run) : run();
})();
