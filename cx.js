/* Carrelo — mini-jeu de la page de présentation. Aucune dépendance. Tactile, souris, clavier. */
(function () {
  'use strict';
  var P = [
    { g: ['...###', '...#.#', '...#..', '......', '#...##', '......'], ref: 2, res: 1 },
    { g: ['......', '......', '....#.', '###.#.', '###.#.', '#...##'], ref: 2, res: 1 },
    { g: ['..#...', '......', '#.....', '##W..W', '#....#', '.###..'], ref: 3, res: 1 }
  ];
  var N = 6, ZONES = [];
  (function () {
    var r, c, z, br, bc;
    for (r = 0; r < N; r++) { z = []; for (c = 0; c < N; c++) z.push(r * N + c); ZONES.push(z); }
    for (c = 0; c < N; c++) { z = []; for (r = 0; r < N; r++) z.push(r * N + c); ZONES.push(z); }
    for (br = 0; br < N; br += 3) for (bc = 0; bc < N; bc += 3) {
      z = []; for (r = br; r < br + 3; r++) for (c = bc; c < bc + 3; c++) z.push(r * N + c); ZONES.push(z);
    }
  })();
  var RM = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function init(root) {
    var M = JSON.parse(root.getAttribute('data-msg') || '{}');
    var board = root.querySelector('.cx-board'), say = root.querySelector('.cx-say');
    var gauge = root.querySelector('.cx-live-g'), leftN = root.querySelector('.cx-left-n');
    var refEl = root.querySelector('.cx-ref'), nameEl = root.querySelector('.cx-gname');
    var bRetry = root.querySelector('.cx-retry'), bNext = root.querySelector('.cx-next');
    var cells = [], st = [], fig = [], idx = 0, used = 0, lock = false, done = false, focus = 0, drag = false;

    function t(k, o) { var s = M[k] || ''; for (var x in o) s = s.split('{' + x + '}').join(o[x]); return s; }
    function adj(a, b) { var ar = a / N | 0, ac = a % N, br = b / N | 0, bc = b % N; return Math.abs(ar - br) + Math.abs(ac - bc) === 1; }

    // build cells once
    for (var r = 0; r < N; r++) {
      var row = document.createElement('div'); row.setAttribute('role', 'row'); row.style.display = 'contents';
      for (var c = 0; c < N; c++) {
        var el = document.createElement('div'); el.className = 'cx-c';
        if (((r / 3 | 0) + (c / 3 | 0)) % 2 === 1) el.classList.add('cx-alt');
        el.setAttribute('role', 'gridcell'); el.tabIndex = -1; el.dataset.i = r * N + c;
        el.style.setProperty('--d', r + c);
        row.appendChild(el); cells.push(el);
      }
      board.appendChild(row);
    }
    cells[0].tabIndex = 0;

    function load(k) {
      idx = k; var p = P[k]; st = []; fig = []; used = 0; done = false; lock = false;
      p.g.join('').split('').forEach(function (ch) { st.push(ch === '#' ? 1 : ch === 'W' ? 2 : 0); });
      board.classList.remove('cx-won'); bNext.classList.remove('cx-go'); bRetry.classList.remove('cx-go');
      refEl.textContent = p.ref; nameEl.textContent = M.grid + ' ' + (k + 1) + ' ' + M.of + ' ' + P.length;
      gauge.innerHTML = '';
      for (var i = 0; i < p.ref + p.res; i++) { var s = document.createElement('i'); if (i >= p.ref) s.className = 'cx-r'; gauge.appendChild(s); }
      say.textContent = ''; render();
    }
    function render() {
      var p = P[idx], tot = p.ref + p.res;
      cells.forEach(function (el, i) {
        var inF = fig.indexOf(i) >= 0;
        el.classList.toggle('cx-f', st[i] === 1); el.classList.toggle('cx-w', st[i] === 2);
        el.classList.toggle('cx-t', inF); el.classList.remove('cx-x');
        var state = inF ? M.cell_fig : st[i] === 1 ? M.cell_full : st[i] === 2 ? M.cell_wall : M.cell_empty;
        el.setAttribute('aria-label', M.row + ' ' + ((i / N | 0) + 1) + ', ' + M.col + ' ' + (i % N + 1) + ', ' + state);
        el.setAttribute('aria-selected', inF ? 'true' : 'false');
      });
      var gs = gauge.children; for (var j = 0; j < gs.length; j++) gs[j].classList.toggle('cx-u', j >= tot - used);
      leftN.textContent = tot - used;
    }
    function canAdd(i) {
      if (done || lock || st[i] !== 0 || fig.indexOf(i) >= 0 || fig.length >= 6) return false;
      if (!fig.length) return true;
      for (var k = 0; k < fig.length; k++) if (adj(fig[k], i)) return true;
      return false;
    }
    function place() {
      if (!fig.length || lock || done) { fig = []; render(); return; }
      var n = fig.length;
      fig.forEach(function (i) { st[i] = 1; }); fig = []; used++;
      var clr = {}, z = 0;
      ZONES.forEach(function (zone) {
        if (zone.every(function (i) { return st[i] > 0; })) { z++; zone.forEach(function (i) { if (st[i] === 1) clr[i] = 1; }); }
      });
      var ids = Object.keys(clr).map(Number);
      render();
      var msg = z === 0 ? (n === 1 ? M.place1 : t('place', { n: n })) : z === 1 ? M.zone1 : z === 2 ? M.zone2 : t('zoneN', { n: z });
      if (!ids.length) return after(msg);
      lock = true;
      ids.forEach(function (i) { cells[i].classList.remove('cx-f'); cells[i].classList.add('cx-x'); });
      setTimeout(function () { ids.forEach(function (i) { st[i] = 0; }); lock = false; render(); after(msg); }, RM ? 0 : 460);
    }
    function after(msg) {
      var p = P[idx], tot = p.ref + p.res;
      var left = st.some(function (v) { return v === 1; });
      if (!left) {
        done = true;
        msg = t('win', { m: used }) + ' ' + (used <= p.ref ? M.win_ref : t('win_over', { r: p.ref }));
        if (idx === P.length - 1) msg += ' ' + M.last;
        if (!RM) board.classList.add('cx-won');
        bNext.classList.add('cx-go');
      } else if (used >= tot) {
        done = true; msg = M.lose; bRetry.classList.add('cx-go');
      }
      say.textContent = msg;
    }
    function cellAt(x, y, core) {
      var el = document.elementFromPoint(x, y);
      el = el && el.closest ? el.closest('.cx-c') : null;
      if (!el || !board.contains(el)) return -1;
      if (core) { // pendant le tracé, seul le cœur de la case compte : un passage en diagonale n'accroche pas le coin voisin
        var b = el.getBoundingClientRect(), mx = b.width * .18, my = b.height * .18;
        if (x < b.left + mx || x > b.right - mx || y < b.top + my || y > b.bottom - my) return -1;
      }
      return +el.dataset.i;
    }
    // pointer (touch + mouse + pen)
    board.addEventListener('pointerdown', function (e) {
      if (e.button > 0) return;
      var i = cellAt(e.clientX, e.clientY); if (i < 0) return;
      setFocus(i, false);
      if (!canAdd(i)) { fig = []; render(); return; }
      e.preventDefault(); drag = true; fig = [i];
      try { board.setPointerCapture(e.pointerId); } catch (x) {}
      render();
    });
    board.addEventListener('pointermove', function (e) {
      if (!drag) return;
      var i = cellAt(e.clientX, e.clientY, true); if (i < 0) return;
      if (fig.length > 1 && i === fig[fig.length - 2]) { fig.pop(); render(); return; }
      if (canAdd(i)) { fig.push(i); render(); }
    });
    function end() { if (!drag) return; drag = false; place(); }
    board.addEventListener('pointerup', end);
    board.addEventListener('pointercancel', function () { drag = false; fig = []; render(); });
    board.addEventListener('lostpointercapture', end);
    // keyboard: roving focus
    function setFocus(i, move) {
      cells[focus].tabIndex = -1; focus = i; cells[i].tabIndex = 0; if (move) cells[i].focus();
    }
    board.addEventListener('focusin', function (e) {
      var el = e.target.closest && e.target.closest('.cx-c'); if (el && +el.dataset.i !== focus) setFocus(+el.dataset.i, false);
    });
    board.addEventListener('keydown', function (e) {
      var r = focus / N | 0, c = focus % N, k = e.key, n = -1;
      if (k === 'ArrowUp' && r > 0) n = focus - N;
      else if (k === 'ArrowDown' && r < N - 1) n = focus + N;
      else if (k === 'ArrowLeft' && c > 0) n = focus - 1;
      else if (k === 'ArrowRight' && c < N - 1) n = focus + 1;
      else if (k === 'Home') n = r * N; else if (k === 'End') n = r * N + N - 1;
      if (n >= 0) { e.preventDefault(); setFocus(n, true); return; }
      if (k === ' ' || k === 'Spacebar') {
        e.preventDefault();
        var at = fig.indexOf(focus);
        if (at >= 0) { fig.splice(at, 1); if (!connected()) fig = []; }
        else if (canAdd(focus)) fig.push(focus);
        else if (st[focus] !== 0 && !done) say.textContent = M.bad;
        render();
      } else if (k === 'Enter') { e.preventDefault(); if (fig.length) place(); }
      else if (k === 'Escape') { fig = []; render(); }
    });
    function connected() {
      if (fig.length < 2) return true;
      var seen = [fig[0]], q = [fig[0]];
      while (q.length) { var a = q.pop(); fig.forEach(function (b) { if (seen.indexOf(b) < 0 && adj(a, b)) { seen.push(b); q.push(b); } }); }
      return seen.length === fig.length;
    }
    bRetry.addEventListener('click', function () { load(idx); });
    bNext.addEventListener('click', function () { load((idx + 1) % P.length); });
    load(0);
  }
  function boot() { Array.prototype.forEach.call(document.querySelectorAll('.cx-game[data-msg]'), init); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
