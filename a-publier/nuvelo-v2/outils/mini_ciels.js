/* Cherche et PROUVE 5 mini-ciels 5 × 5, un par royaume, avec les VRAIS moteurs du jeu (src/engine*.js, lus tels quels).
   node mini_ciels.js <dossier src du jeu> <fichier json de sortie>
   Pour chaque royaume : tirages au hasard (graine fixe), graphe complet des positions (graph() du moteur = parcours en
   largeur exhaustif), référence = plus petit nombre de souffles (prouvé), solution la plus courte unique, et la règle
   du royaume doit SERVIR : le même ciel joué avec la seule règle des Brumes Chaudes (perles, glace = obstacles,
   courant ignoré, bourgeons = forme à couvrir d'un coup) n'a pas la même référence ou n'a pas de solution. La solution
   est ensuite rejouée coup par coup : la forme n'est atteinte qu'au dernier souffle. */
'use strict';
const path = require('path'), fs = require('fs');
const SRC = process.argv[2], OUT = process.argv[3];
const NE = require(path.join(SRC, 'engine.js'));
const AE = require(path.join(SRC, 'engine_averse.js')), OE = require(path.join(SRC, 'engine_onde.js'));
const CE = require(path.join(SRC, 'engine_courant.js')), RE = require(path.join(SRC, 'engine_rosee.js'));
const n = 5, N = n * n;
let seed = 20261215;
/* mulberry32 (graine fixe : mêmes ciels à chaque lancement) */
const rnd = () => { let t = (seed = (seed + 0x6d2b79f5) | 0); t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const pick = (free, k) => { const a = free.slice(), o = []; while (o.length < k && a.length) o.push(a.splice(Math.floor(rnd() * a.length), 1)[0]); return o; };
const rint = (a, b) => a + Math.floor(rnd() * (b - a + 1));
const xy = c => [c % n, Math.floor(c / n)];
/* état → cases d'eau mobiles */
const cellsOf = (E, s) => (Array.isArray(s) ? s : s.g).flat();
function solve(E, L) {
  const P = E.prep(L), G = E.graph(P, 200000);
  if (!G || G.dist[0] < 0) return null;
  if (G.conflict) return null;
  return { P, G, min: G.dist[0], count: E.countMin(G), sol: E.solution(G).join('') };
}
/* rejouer : rend la liste des états et des événements */
function replay(E, P, sol) {
  let s = E.start(P); const ev = [];
  if (E.goal(P, s)) return { ok: false, why: 'gagné au départ' };
  for (let i = 0; i < sol.length; i++) {
    const t = E.tilt(P, s, E.LET.indexOf(sol[i]));
    if (!t.moved) return { ok: false, why: 'souffle sans effet' };
    ev.push({ welds: (t.welds || []).length, absorbed: (t.absorbed || []).length, frozen: (t.frozen || []).length,
      drift: t.drift ? t.drift.steps.length : 0, bloom: (t.bloom || []).length });
    s = t.s !== undefined ? t.s : t.g;
    const g = E.goal(P, s);
    if (g && i < sol.length - 1) return { ok: false, why: 'gagné trop tôt' };
    if (!g && i === sol.length - 1) return { ok: false, why: 'pas gagné' };
  }
  return { ok: true, ev, fin: s };
}
const R = {
  brumes: { E: NE, gen() { const free = [...Array(N).keys()], w = pick(free, rint(1, 3)), f2 = free.filter(c => !w.includes(c));
      const t = pick(f2, rint(2, 3)), f3 = f2.filter(c => !t.includes(c)); return { n, walls: w, tiles: t, targets: pick(f3, rint(2, 3)) }; },
    ctrl: null, sert: (r, rp) => rp.ev.some(e => e.welds) },
  nuees: { E: AE, gen() { const free = [...Array(N).keys()], w = pick(free, rint(0, 2)), f1 = free.filter(c => !w.includes(c));
      const pe = pick(f1, rint(1, 2)), f2 = f1.filter(c => !pe.includes(c)), t = pick(f2, rint(1, 2)), f3 = f2.filter(c => !t.includes(c));
      return { n, walls: w, tiles: t, pearls: pe, targets: pick(f3, rint(2, 3)) }; },
    ctrl: L => ({ n, walls: L.walls.concat(L.pearls), tiles: L.tiles, targets: L.targets.filter(c => !L.pearls.includes(c)) }),
    sert: (r, rp) => rp.ev.some(e => e.absorbed) },
  cimes: { E: OE, gen() { const free = [...Array(N).keys()], w = pick(free, rint(0, 2)), f1 = free.filter(c => !w.includes(c));
      const ice = pick(f1, rint(1, 3)), f2 = f1.filter(c => !ice.includes(c)), t = pick(f2, rint(2, 3)), f3 = f2.filter(c => !t.includes(c));
      return { n, walls: w, tiles: t, ice, targets: pick(f3, rint(2, 3)) }; },
    ctrl: L => ({ n, walls: L.walls.concat(L.ice), tiles: L.tiles, targets: L.targets }),
    sert: (r, rp) => rp.ev.some(e => e.frozen) },
  veines: { E: CE, gen() {
      /* une rivière : 3 à 5 cases en ligne droite, un seul sens (le coude n'a pas la place sur 5 × 5) */
      const horiz = rnd() < 0.5, len = rint(3, 5), d = horiz ? (rnd() < 0.5 ? 1 : 3) : (rnd() < 0.5 ? 0 : 2);
      const line = rint(0, 4), st = rint(0, 5 - len), cur = [];
      for (let i = 0; i < len; i++) { const a = st + i; cur.push([horiz ? line * n + a : a * n + line, d]); }
      const cc = cur.map(x => x[0]), free = [...Array(N).keys()].filter(c => !cc.includes(c));
      const w = pick(free, rint(0, 2)), f2 = free.filter(c => !w.includes(c)), t = pick(f2, rint(2, 3)), f3 = f2.filter(c => !t.includes(c));
      return { n, walls: w, tiles: t, cur, targets: pick(f3.concat(cc.filter(() => rnd() < 0.3)), rint(2, 3)) }; },
    ctrl: L => ({ n, walls: L.walls, tiles: L.tiles, targets: L.targets }),
    sert: (r, rp) => rp.ev.some(e => e.drift) },
  jardin: { E: RE, gen() { const free = [...Array(N).keys()], w = pick(free, rint(1, 3)), f2 = free.filter(c => !w.includes(c));
      const t = pick(f2, rint(1, 2)), f3 = f2.filter(c => !t.includes(c)), b = pick(f3, rint(2, 3));
      return { n, walls: w, tiles: t, targets: b, buds: b }; },
    ctrl: L => ({ n, walls: L.walls, tiles: L.tiles, targets: L.targets }),
    /* la règle sert : à la fin, l'eau ne couvre pas tous les bourgeons à la fois (une fleur reste ouverte) */
    sert: (r, rp) => { const on = new Set(cellsOf(RE, rp.fin)); return r.P.buds.some(b => !on.has(b)); } },
};
const connexe = cs => { const S = new Set(cs), vu = new Set([cs[0]]), f = [cs[0]];
  while (f.length) { const c = f.pop(); for (let d = 0; d < 4; d++) { const q = NE.step(n, c, d); if (q >= 0 && S.has(q) && !vu.has(q)) { vu.add(q); f.push(q); } } }
  return vu.size === S.size; };
const CIBLE = { brumes: [4, 5], nuees: [4, 5], cimes: [3, 5], veines: [3, 5], jardin: [4, 5] };
const res = {};
for (const [k, D] of Object.entries(R)) {
  let best = null, essais = 0;
  for (let i = 0; i < (k === 'cimes' ? 4000000 : 400000) && !best; i++) {
    essais++;
    const L = D.gen();
    if (L.targets.some(c => L.tiles.includes(c))) continue;
    if (k !== 'jardin' && !connexe(L.targets)) continue; /* la forme d'un seul tenant, comme au jeu */
    const r = solve(D.E, L);
    if (r) { const s0 = D.E.start(r.P); /* au départ : aucune plaque déjà gelée, aucune perle déjà emportée */
      if (k === 'cimes' && s0.f.length) continue;
      if (k === 'nuees' && s0.f.length !== L.pearls.length) continue; }
    if (!r || r.count > (k === 'cimes' ? 3 : 1) || r.min < CIBLE[k][0] || r.min > CIBLE[k][1]) continue;
    const rp = replay(D.E, r.P, r.sol);
    if (!rp.ok || !D.sert(r, rp)) continue;
    let ctrl = null;
    if (D.ctrl) { const c = solve(NE, D.ctrl(L)); ctrl = c ? c.min : -1; if (ctrl === r.min) continue; }
    best = { L, r, rp, ctrl, essais };
  }
  if (!best) { res[k] = { introuvable: true, essais }; console.log(k, 'INTROUVABLE'); continue; }
  const { L, r, rp, ctrl } = best;
  res[k] = Object.assign({}, L, { reference: r.min, solution: r.solution, solutionLettres: r.sol, solutionsMinimales: r.count,
    etatsExplores: r.G.N, sansLaRegle: ctrl, evenements: rp.ev });
  delete res[k].solution;
  console.log(k, 'réf', r.min, r.sol, 'états', r.G.N, 'sans la règle', ctrl, 'essais', best.essais);
}
fs.writeFileSync(OUT, JSON.stringify(res, null, 1));
