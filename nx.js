/* Nuvelo, mini-ciel de la page de présentation (maewou.com/nuvelo/ et /fr/nuvelo/).
   Un ciel 5 × 5 par royaume. Un souffle pousse toutes les pièces mobiles ensemble jusqu'au bord,
   un obstacle ou une pièce arrêtée ; à l'arrêt, celles qui se touchent par un côté se rejoignent.
   Chaque royaume ajoute sa règle, portée telle quelle des moteurs du jeu (src/engine*.js) :
     brumes  Brumes Chaudes   la règle commune seule
     nuees   Nuées            une perle touchée par un nuage arrêté part avec lui (perles en chaîne comprises)
     cimes   Cimes Blanches   une plaque arrêtée contre la glace ou une plaque gelée gèle sur place
     veines  Veines du Monde  ce qui s'arrête dans le courant file dans son sens jusqu'au bout
     jardin  Jardin des Rosées un bourgeon fleurit quand l'eau s'arrête dessus et reste en fleur
   Cases : indice = ligne × n + colonne. Sens : 0 haut, 1 droite, 2 bas, 3 gauche (H D B G).
   Le moteur (Nx) n'a besoin d'aucun DOM : il est aussi chargé par le test Node qui rejoue les solutions. */
(function () {
  "use strict";

  /* =============================== MOTEUR =============================== */
  var DV = [[0, -1], [1, 0], [0, 1], [-1, 0]];          // [dx, dy] des sens H, D, B, G
  function num(a, b) { return a - b; }
  function flat(groups) { return [].concat.apply([], groups); }
  function setOf(list) { var s = {}; (list || []).forEach(function (c) { s[c] = 1; }); return s; }
  function step(n, c, d) {
    var x = c % n + DV[d][0], y = (c / n | 0) + DV[d][1];
    return x < 0 || y < 0 || x >= n || y >= n ? -1 : y * n + x;
  }

  /* Regroupe les groupes qui se touchent par un côté (union-find), triés comme dans le jeu. */
  function fuse(n, groups) {
    var owner = {}, parent = groups.map(function (g, i) { return i; }), out = {};
    function root(i) { return parent[i] === i ? i : (parent[i] = root(parent[i])); }
    groups.forEach(function (g, i) { g.forEach(function (c) { owner[c] = i; }); });
    groups.forEach(function (g, i) {
      g.forEach(function (c) {
        [1, 2].forEach(function (d) {
          var v = step(n, c, d);
          if (v >= 0 && v in owner) { var a = root(i), b = root(owner[v]); if (a !== b) parent[a] = b; }
        });
      });
    });
    groups.forEach(function (g, i) { var r = root(i); (out[r] = out[r] || []).push.apply(out[r], g); });
    return Object.keys(out).map(function (r) { return out[r].sort(num); })
      .sort(function (a, b) { return a[0] - b[0]; });
  }

  /* Glissade commune : tous les groupes avancent d'une case à la fois, tant qu'ils le peuvent.
     Un groupe s'arrête au bord, sur un mur ou contre un groupe déjà arrêté.
     raw[i] = cases du groupe i à l'arrêt (avant jonction), k[i] = nombre de cases parcourues. */
  function tilt(n, wall, groups, d) {
    var g = groups.map(function (x) { return x.slice(); }), k = groups.map(function () { return 0; });
    for (var it = 0; it < 4 * n + 4; it++) {
      var owner = {}, free = g.map(function () { return true; }), changed = true;
      g.forEach(function (cells, i) { cells.forEach(function (c) { owner[c] = i; }); });
      while (changed) {
        changed = false;
        g.forEach(function (cells, i) {
          if (!free[i]) return;
          for (var j = 0; j < cells.length; j++) {
            var e = step(n, cells[j], d), q = owner[e];
            if (e < 0 || wall[e] || (q !== undefined && q !== i && !free[q])) {
              free[i] = false; changed = true; return;
            }
          }
        });
      }
      if (!free.some(Boolean)) break;
      g = g.map(function (cells, i) { return free[i] ? cells.map(function (c) { return step(n, c, d); }) : cells; });
      free.forEach(function (f, i) { if (f) k[i]++; });
    }
    return { raw: g, g: fuse(n, g), k: k, moved: k.some(function (x) { return x > 0; }) };
  }

  /* Nuées : chaque perle voisine d'un nuage (ou d'une perle déjà prise) rejoint le nuage. */
  function absorb(n, cells, pearls) {
    var left = setOf(pearls), all = cells.slice(), got = [];
    for (var i = 0; i < all.length; i++)
      for (var d = 0; d < 4; d++) {
        var v = step(n, all[i], d);
        if (v >= 0 && left[v]) { delete left[v]; got.push(v); all.push(v); }
      }
    return { g: fuse(n, all.map(function (c) { return [c]; })), f: Object.keys(left).map(Number).sort(num),
             absorbed: got.sort(num) };
  }

  /* Cimes Blanches : un groupe qui touche la glace ou une plaque gelée (d'avant ce souffle) gèle en entier. */
  function freeze(sky, groups, fixed) {
    var M = setOf(fixed), keep = [], f = fixed.slice(), frozen = [];
    sky.i.forEach(function (c) { M[c] = 1; });
    groups.forEach(function (g) {
      var hit = g.some(function (c) {
        return [0, 1, 2, 3].some(function (d) { var v = step(sky.n, c, d); return v >= 0 && M[v]; });
      });
      if (hit) { f.push.apply(f, g); frozen.push(g.slice()); } else keep.push(g);
    });
    return { g: keep, f: f.sort(num), frozen: frozen };
  }

  /* Veines du Monde : sens commun des cases d'un groupe posées sur le courant.
     -1 : aucune case sur le courant ; -2 : deux sens différents (le groupe ne dérive pas). */
  function dirOf(C, cells) {
    var d = -1;
    for (var i = 0; i < cells.length; i++) {
      if (!(cells[i] in C)) continue;
      if (d === -1) d = C[cells[i]]; else if (d !== C[cells[i]]) return -2;
    }
    return d;
  }
  /* Dérive : les groupes sur le courant avancent case par case dans le sens de la flèche,
     puis se rejoignent ; on recommence tant que quelque chose a bougé (comme le jeu).
     disp[i] = déplacement total [dx, dy] du groupe d'entrée i (pour l'animation). */
  function drift(sky, groups) {
    var n = sky.n, C = sky.C, W = sky.W, g = groups.map(function (x) { return x.slice(); }),
        org = groups.map(function (x, i) { return [i]; }), disp = groups.map(function () { return [0, 0]; }),
        moved = false;
    var onRiver = g.some(function (cells) { return cells.some(function (c) { return c in C; }); });
    if (!onRiver) return { g: g, disp: disp, moved: false };
    for (var round = 0; round <= 50; round++) {
      var any = false, seen = {};
      for (var it = 0; it < 4 * n * n; it++) {
        var owner = {}, dir = g.map(function (cells) { return dirOf(C, cells); }),
            go = dir.map(function (v) { return v >= 0; }), changed = true;
        g.forEach(function (cells, i) { cells.forEach(function (c) { owner[c] = i; }); });
        while (changed) {
          changed = false;
          g.forEach(function (cells, i) {
            if (!go[i]) return;
            for (var j = 0; j < cells.length; j++) {
              var e = step(n, cells[j], dir[i]), q = owner[e];
              var other = q !== undefined && q !== i;
              // bord, rocher, groupe arrêté, ou deux courants qui se croisent : le groupe s'arrête
              if (e < 0 || W[e] || (other && (!go[q] || dir[q] !== dir[i]))) { go[i] = false; changed = true; return; }
            }
          });
        }
        if (!go.some(Boolean)) break;
        g = g.map(function (cells, i) {
          return go[i] ? cells.map(function (c) { return step(n, c, dir[i]); }) : cells;
        });
        go.forEach(function (v, i) {
          if (v) org[i].forEach(function (o) { disp[o][0] += DV[dir[i]][0]; disp[o][1] += DV[dir[i]][1]; });
        });
        any = moved = true;
        var key = g.map(function (x) { return x.join(","); }).join("|");
        if (seen[key]) break;                               // boucle de courant : on s'arrête
        seen[key] = 1;
      }
      var own = {}; g.forEach(function (cells, i) { cells.forEach(function (c) { own[c] = i; }); });
      var F = fuse(n, g);
      org = F.map(function (cells) {
        var s = {}; cells.forEach(function (c) { org[own[c]].forEach(function (o) { s[o] = 1; }); });
        return Object.keys(s).map(Number);
      });
      g = F;
      if (!any) break;
    }
    return { g: g, disp: disp, moved: moved };
  }

  /* Prépare un ciel du JSON (clés courtes produites par le générateur de la page). */
  function prep(sky) {
    var s = {}; for (var k in sky) s[k] = sky[k];
    s.p = s.p || []; s.i = s.i || []; s.b = s.b || []; s.c = s.c || [];
    s.W = setOf(s.w); s.T = setOf(s.k === "jardin" ? s.b : s.g);
    s.C = {}; s.c.forEach(function (a) { s.C[a[0]] = a[1]; });
    return s;
  }
  function budsUnder(sky, groups) {
    return flat(groups).filter(function (c) { return sky.b.indexOf(c) >= 0; });
  }
  function union(a, b) { return Object.keys(setOf(a.concat(b))).map(Number).sort(num); }

  /* État : g = groupes mobiles, f = cases fixes (perles libres aux Nuées, plaques gelées aux Cimes),
     b = bourgeons en fleur (Jardin). */
  function start(sky) {
    var g = fuse(sky.n, sky.t.map(function (c) { return [c]; })), st = { g: g, f: [], b: [] };
    if (sky.k === "nuees") { var a = absorb(sky.n, flat(g), sky.p); st.g = a.g; st.f = a.f; }
    if (sky.k === "cimes") { var z = freeze(sky, g, []); st.g = z.g; st.f = z.f; }
    if (sky.k === "veines") st.g = drift(sky, g).g;
    if (sky.k === "jardin") st.b = budsUnder(sky, g).sort(num);
    return st;
  }

  /* Un souffle dans le sens d. Renvoie le nouvel état et ce qu'il faut animer et annoncer. */
  function blow(sky, st, d) {
    var wall = {}, k;
    for (k in sky.W) wall[k] = 1;
    if (sky.k === "nuees") st.f.forEach(function (c) { wall[c] = 1; });
    if (sky.k === "cimes") {
      if (!st.g.length) return { moved: false };              // tout a gelé
      sky.i.concat(st.f).forEach(function (c) { wall[c] = 1; });
    }
    var t = tilt(sky.n, wall, st.g, d);
    if (!t.moved) return { moved: false };
    var ev = { join: t.g.length < st.g.length, absorbed: 0, frozen: 0, drift: false, bloom: 0 },
        out = { moved: true, raw: t.raw, k: t.k, mid: t.g, disp: null, ev: ev }, nx = { g: t.g, f: st.f, b: st.b };
    if (sky.k === "nuees") {
      var a = absorb(sky.n, flat(t.g), st.f);
      nx = { g: a.g, f: a.f, b: [] }; ev.absorbed = a.absorbed.length;
    }
    if (sky.k === "cimes") {
      var z = freeze(sky, t.g, st.f);
      nx = { g: z.g, f: z.f, b: [] }; ev.frozen = z.frozen.length;
    }
    if (sky.k === "veines") {
      var r = drift(sky, t.g);
      if (r.moved) { out.disp = r.disp; ev.drift = true; if (r.g.length < t.g.length) ev.join = true; }
      nx = { g: r.g, f: [], b: [] };
    }
    if (sky.k === "jardin") {
      var on = budsUnder(sky, t.g), fresh = on.filter(function (c) { return st.b.indexOf(c) < 0; });
      nx = { g: t.g, f: [], b: union(st.b, on) }; ev.bloom = fresh.length; out.fresh = fresh;
    }
    out.st = nx;
    return out;
  }

  function won(sky, st) {
    if (sky.k === "jardin") return st.b.length === sky.b.length;
    var have = setOf(flat(st.g).concat(st.f));
    return sky.g.every(function (c) { return have[c]; });
  }

  /* Suit une case (Maji) à travers un souffle. */
  function follow(sky, st, res, m) {
    if (st.f.indexOf(m) >= 0) return m;
    st.g.forEach(function (g, i) {
      if (g.indexOf(m) < 0) return;
      var c = m; for (var s = 0; s < res.k[i]; s++) c = step(sky.n, c, res.dir);
      m = c;
    });
    if (res.disp) res.mid.forEach(function (g, j) {
      if (g.indexOf(m) >= 0) m = m + res.disp[j][0] + res.disp[j][1] * sky.n;
    });
    return m;
  }

  /* Clé d'un état, pour la recherche exhaustive du test. */
  function key(st) {
    return st.g.map(function (x) { return x.join(","); }).join("|") + "#" + st.f.join(",") + "#" + st.b.join(",");
  }
  var Nx = { DV: DV, step: step, prep: prep, start: start, blow: blow, won: won, follow: follow, key: key };
  if (typeof module !== "undefined" && module.exports) module.exports = Nx;
  if (typeof document === "undefined") return;

  /* ================================ SONS ================================ */
  /* Valeurs exactes du jeu (sons.json). Aucun son propre aux perles, au gel ni aux fleurs :
     on réutilise celui de la jonction, comme le demande la fiche. */
  var ac = null;
  function wake() {
    try {
      var A = window.AudioContext || window.webkitAudioContext;
      if (!A) return;
      if (!ac || ac.state === "closed") ac = new A();
      if (ac.state !== "running") ac.resume();
    } catch (e) { /* pas de son : le jeu reste jouable */ }
  }
  function tone(f, d, v, delay) {
    try {
      wake(); if (!ac) return;
      var t0 = ac.currentTime + (delay || 0), o = ac.createOscillator(), g = ac.createGain();
      o.frequency.value = f;
      g.gain.setValueAtTime(1e-4, t0);
      g.gain.exponentialRampToValueAtTime(v, t0 + 0.02);
      g.gain.exponentialRampToValueAtTime(1e-4, t0 + d);
      o.connect(g); g.connect(ac.destination); o.start(t0); o.stop(t0 + d + 0.03);
    } catch (e) { /* idem */ }
  }
  function noise(d, v, fc) {
    try {
      wake(); if (!ac) return;
      var n = Math.floor(ac.sampleRate * d), b = ac.createBuffer(1, n, ac.sampleRate), a = b.getChannelData(0);
      for (var i = 0; i < n; i++) a[i] = (Math.random() * 2 - 1) * Math.sin(Math.PI * i / n) * 0.6;
      var s = ac.createBufferSource(), fl = ac.createBiquadFilter(), g = ac.createGain();
      fl.type = "lowpass"; fl.frequency.value = fc; g.gain.value = v;
      s.buffer = b; s.connect(fl); fl.connect(g); g.connect(ac.destination); s.start();
    } catch (e) { /* idem */ }
  }
  var sfx = {
    blow: function () { noise(0.28, 0.18, 900); },
    refuse: function () { noise(0.09, 0.12, 300); },
    join: function () { tone(660, 0.22, 0.06); tone(990, 0.3, 0.035, 0.04); },
    win: function (atRef) {
      (atRef ? [523, 659, 784, 1047, 1319] : [523, 659, 784]).forEach(function (f, i) { tone(f, 0.4, 0.05, i * 0.1); });
    }
  };
  function buzz(p) { try { if (navigator.vibrate) navigator.vibrate(p); } catch (e) { /* facultatif */ } }

  /* ================================ DESSIN ================================ */
  var NS = "http://www.w3.org/2000/svg";
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  function el(name, attrs, parent) {
    var e = document.createElementNS(NS, name);
    for (var k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  }
  function xy(n, c) { return [c % n, c / n | 0]; }

  /* Formes d'un groupe de cases. « cloud » : socle et bosses (nuages) ; sinon dalle arrondie.
     Des ponts relient les cases voisines du même groupe. */
  function shapes(n, cells, kind) {
    var set = setOf(cells), sh = [];
    cells.forEach(function (c) {
      var p = xy(n, c), x = p[0], y = p[1], right = x < n - 1 && set[c + 1], down = set[c + n];
      if (kind === "cloud") {
        sh.push({ x: x + 0.1, y: y + 0.4, w: 0.8, h: 0.46, r: 0.22 },
                { c: 1, x: x + 0.33, y: y + 0.47, r: 0.21 }, { c: 1, x: x + 0.58, y: y + 0.37, r: 0.25 },
                { c: 1, x: x + 0.77, y: y + 0.56, r: 0.16 });
        if (right) sh.push({ x: x + 0.5, y: y + 0.4, w: 1, h: 0.46, r: 0 }, { c: 1, x: x + 1, y: y + 0.44, r: 0.2 });
        if (down) sh.push({ x: x + 0.1, y: y + 0.6, w: 0.8, h: 1, r: 0 });
      } else {
        var r = kind === "drop" ? 0.4 : 0.24;
        sh.push({ x: x + 0.09, y: y + 0.09, w: 0.82, h: 0.82, r: r });
        if (right) sh.push({ x: x + 0.5, y: y + 0.09, w: 1, h: 0.82, r: 0 });
        if (down) sh.push({ x: x + 0.09, y: y + 0.5, w: 0.82, h: 1, r: 0 });
      }
    });
    return sh;
  }
  function paint(sh, cls, g) {
    sh.forEach(function (s) {
      if (s.c) el("circle", { cx: s.x, cy: s.y, r: s.r, "class": cls }, g);
      else el("rect", { x: s.x, y: s.y, width: s.w, height: s.h, rx: s.r, "class": cls }, g);
    });
  }
  /* Une forme au trait : passe d'encre (contour) puis passe de couleur. */
  function blob(n, cells, kind, cls) {
    var g = el("g", { "class": cls }), sh = shapes(n, cells, kind);
    paint(sh, "nx-o", g); paint(sh, "nx-f", g);
    return g;
  }
  function at(n, c, g) {
    var p = xy(n, c);
    g.setAttribute("transform", "translate(" + p[0] + " " + p[1] + ")");
    return g;
  }

  /* Pièces fixes et repères, dessinés dans une case 1 × 1. */
  var DRAW = {
    peak: function (g) {
      var out = "M.1 .9L.3 .46L.42 .12L.55 .4L.62 .5L.73 .3L.91 .9Z";
      el("path", { d: out, "class": "nx-pk1" }, g);
      el("path", { d: "M.42 .12L.55 .4L.62 .5L.53 .9L.41 .9L.49 .46Z", "class": "nx-pk2" }, g);
      el("path", { d: "M.73 .3L.91 .9L.71 .9L.76 .58Z", "class": "nx-pk2" }, g);
      el("path", { d: "M.42 .12L.5 .3L.45 .27L.41 .33L.36 .25Z", "class": "nx-pk3" }, g);
      el("path", { d: out, "class": "nx-pko" }, g);
    },
    leaf: function (g) {      // feuille portée par le vent (Nuées)
      el("path", { d: "M.2 .82C.12 .5 .3 .18 .8 .14C.86 .52 .62 .84 .2 .82Z", "class": "nx-lf" }, g);
      el("path", { d: "M.2 .82C.4 .6 .56 .42 .72 .24M.36 .64L.34 .44M.5 .5L.52 .32M.36 .64L.56 .66M.5 .5L.68 .52",
                   "class": "nx-lv" }, g);
    },
    rock: function (g) {      // rocher (Cimes Blanches, Veines du Monde)
      el("path", { d: "M.12 .86C.08 .6 .22 .34 .44 .26C.62 .18 .86 .32 .9 .58C.93 .76 .88 .86 .8 .87Z",
                   "class": "nx-rk" }, g);
      el("path", { d: "M.44 .26C.5 .44 .46 .66 .52 .86M.66 .44L.8 .52", "class": "nx-rl" }, g);
    },
    pot: function (g) {       // pot de fleurs (objet du jardin)
      el("path", { d: "M.22 .42H.78L.7 .88H.3Z", "class": "nx-pt" }, g);
      el("rect", { x: 0.16, y: 0.32, width: 0.68, height: 0.14, rx: 0.03, "class": "nx-pt" }, g);
      el("path", { d: "M.5 .32C.5 .2 .42 .12 .32 .1M.5 .32C.52 .18 .62 .12 .72 .12", "class": "nx-sp" }, g);
    },
    pearl: function (g) {     // perle de pluie suspendue (Nuées)
      el("circle", { cx: 0.5, cy: 0.52, r: 0.2, "class": "nx-pl" }, g);
      el("circle", { cx: 0.44, cy: 0.45, r: 0.055, fill: "#fff" }, g);
    },
    bud: function (g) {       // bourgeon à faire fleurir, sur sa petite tache de sable
      el("circle", { cx: 0.5, cy: 0.5, r: 0.36, "class": "nx-bd" }, g);
      el("path", { d: "M.5 .78V.5M.5 .62C.38 .62 .32 .54 .32 .46C.44 .46 .5 .52 .5 .62Z", "class": "nx-bs" }, g);
      el("path", { d: "M.5 .5C.42 .44 .42 .3 .5 .24C.58 .3 .58 .44 .5 .5Z", "class": "nx-bh" }, g);
    },
    flower: function (g) {    // bourgeon en fleur : il le reste
      var f = el("g", { "class": "nx-fl" }, g);
      for (var a = 0; a < 6; a++)
        el("ellipse", { cx: 0.5, cy: 0.3, rx: 0.11, ry: 0.17, transform: "rotate(" + a * 60 + " .5 .5)",
                        "class": "nx-fp" }, f);
      el("circle", { cx: 0.5, cy: 0.5, r: 0.1, "class": "nx-fc" }, f);
    },
    maji: function (g) {      // Maji, la petite goutte, posée dans sa pièce
      var m = el("g", { "class": "nx-mj" }, g);
      el("path", { d: "M.5 .27C.56 .36 .67 .46 .67 .57A.17 .17 0 0 1 .33 .57C.33 .46 .44 .36 .5 .27Z",
                   "class": "nx-mb" }, m);
      el("circle", { cx: 0.44, cy: 0.58, r: 0.03, "class": "nx-me" }, m);
      el("circle", { cx: 0.56, cy: 0.58, r: 0.03, "class": "nx-me" }, m);
      el("path", { d: "M.4 .45C.42 .41 .44 .38 .46 .36", "class": "nx-mr" }, m);
    }
  };
  /* Marques posées sur chaque case d'une pièce mobile : fêlures de la glace, rides d'un flot. */
  var MARK = {
    cimes: function (g) { el("path", { d: "M.3 .26L.46 .44L.42 .58M.62 .62L.74 .76", "class": "nx-ck" }, g); },
    veines: function (g) {
      el("path", { d: "M.24 .36C.34 .3 .44 .42 .54 .36M.46 .7C.56 .64 .66 .76 .76 .7", "class": "nx-wv" }, g);
    }
  };
  var OBST = { brumes: "peak", nuees: "leaf", cimes: "rock", veines: "rock", jardin: "pot" };
  var KIND = { brumes: "cloud", nuees: "cloud", cimes: "slab", veines: "slab", jardin: "drop" };

  /* Lit de rivière : cases du courant reliées, flots clairs et chevrons dans le sens du courant. */
  function river(sky, g) {
    el("g", {}, g).appendChild(blob(sky.n, sky.c.map(function (a) { return a[0]; }), "slab", "nx-rv"));
    sky.c.forEach(function (a) {
      var cg = at(sky.n, a[0], el("g", {}, g)), rot = "rotate(" + (a[1] * 90) + " .5 .5)";
      el("path", { d: "M.2 .3C.3 .24 .4 .36 .5 .3S.7 .24 .8 .3M.2 .74C.3 .68 .4 .8 .5 .74S.7 .68 .8 .74",
                   "class": "nx-rw", transform: rot }, cg);
      el("path", { d: "M.36 .6L.5 .44L.64 .6", "class": "nx-ra", transform: rot }, cg);
    });
  }

  /* ================================ JEU ================================ */
  function init(root) {
    var skies = JSON.parse(root.getAttribute("data-nx")).map(prep),
        msg = JSON.parse(root.getAttribute("data-nxmsg") || "{}");
    var q = function (s) { return root.querySelector(s); };
    var board = q(".nx-board"), say = q(".cx-say"), meter = q(".cx-live-g"), left = q(".cx-left-n"),
        gname = q(".cx-gname"),
        refEl = q(".cx-ref"), refU = q(".nx-ref-u"), hint = q(".cx-hint"), retry = q(".cx-retry"), next = q(".cx-next"),
        picks = root.querySelectorAll(".nx-pick");
    var RES = 2;                                   // deux souffles de réserve, comme un ciel Fluide facile
    var idx = 0, sky, st, maji, used, busy = false, over = false, timer = 0, done = {};

    function T(k, v) { var s = msg[k] || ""; for (var n in v) s = s.split("{" + n + "}").join(v[n]); return s; }
    function gusts(n) { return n === 1 ? msg.gust1 : msg.gustN; }

    var svg = el("svg", { viewBox: "0 0 5 5", role: "img" }), defs = el("defs", {}, svg);
    board.appendChild(svg);
    var bg = el("linearGradient", { id: "nx-bg", x1: 0, y1: 0, x2: 0, y2: 1 }, defs),
        s0 = el("stop", { offset: "0" }, bg), s1 = el("stop", { offset: "1" }, bg);
    el("rect", { x: 0, y: 0, width: 5, height: 5, fill: "url(#nx-bg)" }, svg);
    var L = {}; ["bed", "goal", "fix", "mob", "top"].forEach(function (k) { L[k] = el("g", {}, svg); });

    function draw(state, m, fresh) {
      var n = sky.n;
      for (var k in L) L[k].textContent = "";
      if (sky.c.length) river(sky, L.bed);
      if (sky.k === "jardin") sky.b.forEach(function (c) {
        var g = at(n, c, el("g", {}, L.goal));
        if (state.b.indexOf(c) >= 0) { DRAW.flower(g); if (fresh && fresh.indexOf(c) >= 0) g.classList.add("nx-new"); }
        else DRAW.bud(g);
      });
      else L.goal.appendChild(blob(n, sky.g, KIND[sky.k] === "cloud" ? "cloud" : "slab", "nx-sd"));
      if (sky.k === "cimes") L.fix.appendChild(blob(n, sky.i.concat(state.f), "slab", "nx-ic"));   // glace et gel
      if (sky.k === "nuees") state.f.forEach(function (c) { DRAW.pearl(at(n, c, el("g", {}, L.fix))); });
      sky.w.forEach(function (c) { DRAW[OBST[sky.k]](at(n, c, el("g", { "class": "nx-ob" }, L.fix))); });
      state.g.forEach(function (cells) {
        var g = blob(n, cells, KIND[sky.k], "nx-pc nx-" + sky.k);
        cells.forEach(function (c) { if (MARK[sky.k] && c !== m) MARK[sky.k](at(n, c, el("g", {}, g))); });
        if (cells.indexOf(m) >= 0) DRAW.maji(at(n, m, el("g", {}, g)));
        L.mob.appendChild(g);
      });
      if (sky.k === "cimes" && state.f.indexOf(m) >= 0) DRAW.maji(at(n, m, el("g", {}, L.fix)));
      // Jardin : le bourgeon fleurit quand l'eau s'y arrête ; sa fleur reste visible par-dessus l'eau,
      // en petit dans le coin de la case quand Maji y est posée
      if (sky.k === "jardin") {
        var wet = setOf(flat(state.g));
        state.b.forEach(function (c) {
          if (!wet[c]) return;
          var g = at(n, c, el("g", { "class": "nx-wet" }, L.top)), f = el("g", {}, g);
          if (c === m) f.setAttribute("transform", "translate(.5 .5) scale(.5)");
          DRAW.flower(f); if (fresh && fresh.indexOf(c) >= 0) g.classList.add("nx-new");
        });
      }
    }
    function gauge() {
      var tot = sky.r + RES; meter.textContent = "";
      for (var i = 0; i < tot; i++) {
        var b = document.createElement("i");
        if (i >= sky.r) b.className = "cx-r";
        if (i >= tot - used) b.classList.add("cx-u");
        meter.appendChild(b);
      }
      left.textContent = tot - used;
    }
    function load(i) {
      clearTimeout(timer);
      idx = i; sky = skies[i]; st = Nx.start(sky); maji = sky.t[0]; used = 0; busy = over = false;
      root.setAttribute("data-realm", sky.k);
      s0.setAttribute("stop-color", sky.bg[0]); s1.setAttribute("stop-color", sky.bg[1]);
      svg.setAttribute("aria-label", sky.label);
      gname.textContent = sky.name; refEl.textContent = sky.r; if (refU) refU.textContent = gusts(sky.r);
      hint.textContent = sky.rule;
      Array.prototype.forEach.call(picks, function (p, j) {
        p.setAttribute("aria-pressed", j === i ? "true" : "false");
      });
      next.classList.remove("cx-go"); retry.classList.remove("cx-go"); board.classList.remove("nx-won");
      say.textContent = ""; draw(st, maji); gauge();
    }
    function slideEls(els, vec) {
      if (reduce) return;
      els.forEach(function (k, i) {
        if (!k || !vec[i]) return;
        k.style.transition = "transform .26s cubic-bezier(.3,.7,.3,1)";
        k.style.transform = "translate(" + vec[i][0] + "px," + vec[i][1] + "px)";
      });
    }
    function finish(res) {
      var e = res.ev, line = "";
      st = res.st; draw(st, maji, res.fresh); busy = false;
      if (e.join || e.absorbed || e.frozen || e.bloom) { sfx.join(); buzz(14); }
      if (e.bloom) line = T("bloom"); else if (e.absorbed) line = T("absorbed"); else if (e.frozen) line = T("frozen");
      else if (e.drift) line = T("drift"); else if (e.join) line = T("join");
      if (Nx.won(sky, st)) {
        over = true; done[sky.k] = 1; board.classList.add("nx-won"); next.classList.add("cx-go");
        var atRef = used <= sky.r, all = skies.every(function (s) { return done[s.k]; });
        sfx.win(atRef); buzz([20, 40, 20]);
        line = T("win", { m: used, u: gusts(used) }) + " " + (atRef ? T("winRef") : T("winOver", { r: sky.r })) +
               " " + (all ? T("all") : T("nextRealm"));
      } else if (sky.k === "cimes" && !st.g.length) {
        over = true; retry.classList.add("cx-go"); line = T("stuck");
      } else if (used >= sky.r + RES) {
        over = true; retry.classList.add("cx-go"); line = T("out");
      }
      say.textContent = line;
    }
    function blow(d) {
      if (busy || over) return;
      var res = Nx.blow(sky, st, d);
      if (!res.moved) { sfx.refuse(); buzz(8); say.textContent = T("still"); return; }
      busy = true; used++; sfx.blow(); gauge(); say.textContent = "";
      res.dir = d;
      var nm = Nx.follow(sky, st, res, maji), kids = Array.prototype.slice.call(L.mob.children);
      slideEls(kids, res.k.map(function (k) { return [k * DV[d][0], k * DV[d][1]]; }));
      timer = setTimeout(function () {
        if (!res.disp) { maji = nm; finish(res); return; }
        // Veines du Monde : on pose les pièces là où le souffle les arrête, puis le courant les emporte
        draw({ g: res.mid, f: [], b: [] }, Nx.follow(sky, st, { k: res.k, dir: d, mid: [], disp: null }, maji));
        maji = nm;
        slideEls(Array.prototype.slice.call(L.mob.children), res.disp);
        timer = setTimeout(function () { finish(res); }, reduce ? 0 : 300);
      }, reduce ? 0 : 290);
    }

    /* Geste : glisser d'au moins 18 px ; la page ne défile pas pendant le geste (touch-action:none). */
    var sx = 0, sy = 0, down = false;
    board.addEventListener("pointerdown", function (e) {
      if (e.button > 0) return; down = true; sx = e.clientX; sy = e.clientY; wake();
      try { board.setPointerCapture(e.pointerId); } catch (x) { /* rien */ }
    });
    board.addEventListener("pointerup", function (e) {
      if (!down) return; down = false;
      var dx = e.clientX - sx, dy = e.clientY - sy;
      if (Math.max(Math.abs(dx), Math.abs(dy)) < 18) return;
      blow(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 1 : 3) : (dy > 0 ? 2 : 0));
    });
    board.addEventListener("pointercancel", function () { down = false; });
    board.addEventListener("touchmove", function (e) { e.preventDefault(); }, { passive: false });
    board.addEventListener("keydown", function (e) {
      var d = { ArrowUp: 0, ArrowRight: 1, ArrowDown: 2, ArrowLeft: 3 }[e.key];
      if (d !== undefined) { e.preventDefault(); blow(d); }
    });
    retry.addEventListener("click", function () { load(idx); });
    next.addEventListener("click", function () { load((idx + 1) % skies.length); });
    Array.prototype.forEach.call(picks, function (p, j) { p.addEventListener("click", function () { load(j); }); });
    load(0);
  }
  function run() { Array.prototype.forEach.call(document.querySelectorAll(".nx-game[data-nx]"), init); }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", run); else run();
})();
