/* =============================================================================
   Nuvelo, démos du site : n'embarquer que les ciels dont le joueur GRATUIT a besoin.

   Appelé par fabrique_demos.js sur le build de PRODUCTION minifié (out/nuvelo.min.html de « node build.js prod »).
   Les sources du jeu ne sont pas touchées : on réécrit ici les blocs de données du fichier minifié.

   Le build embarque les 8 000 ciels (4 000 Fluide : CIEL, AVERSE, ONDE, COURANT, ROSEE au format __G ; 4 000 Cristal :
   SERRE, une chaîne par ciel). La démo n'en garde que trois sortes, les autres ne gardent que leur référence (min) :
   1. GRATUIT : les ciels que la version gratuite ouvre (règle cielGratuit de js/essais.js, sur freeGrid de
      js/acces.js) : Brumes Chaudes, le monde Matin entier et la marche 1 des sept autres mondes ; ailleurs, le ciel
      d'essai de chaque monde (ESSAIS, lu dans le fichier). Ciel complet, Fluide et Cristal.
   2. APERÇU : les autres ciels d'une marche que le gratuit peut ouvrir (la marche d'un ciel d'essai). La page de la
      marche montre leur aperçu, avec le cadenas : leur plateau reste, leur solution part (le jeu ne la lit jamais
      pour un ciel de campagne : l'indice et l'aide partent du graphe du moteur).
   3. CIEL DU JOUR : hors des Brumes Chaudes, le ciel du jour est un ciel Fluide des marches 2 à 10 (cielDuJour,
      js/essais.js). On exécute la VRAIE fonction cielDuJour du fichier, pour chaque date de la fenêtre [debut, fin]
      et chaque niveau de joueur possible, et l'on garde, complets, tous les ciels qu'elle peut tirer. Les 366 ciels
      du jour des Brumes Chaudes (XTRA.daily) ne sont pas touchés.
   Tous les autres : Fluide → __P(min) = {min, walls: []} (la liste des marches affiche la fourchette des références ;
   walls sert de clé à la table des obstacles, js/obstacles.js) ; Cristal → la chaîne réduite à son en-tête (taille
   et référence), champs vides gardés, que unpackS (js/serre.js) décode sans erreur.

   Après la fenêtre (ou avant), un ciel du jour qui tomberait sur un ciel non embarqué est remplacé par celui des
   Brumes Chaudes de la même date, avec la règle de l'app pour les Brumes Chaudes (même plafond de niveau).

   Contrôles à la fabrication (arrêt sinon) : chaque bloc trouvé une seule fois ; la réécriture d'un catalogue entier
   redonne le texte d'origine octet pour octet ; chaque ciel gardé, relu, est identique à l'original ; les nombres de
   ciels gardés sont rendus pour le rapport.
   ============================================================================= */
'use strict';
const vm = require('vm');

/* ---------- lecture du fichier minifié ---------- */
/* fin d'une expression qui commence par [ { ou ( à l'indice i (chaînes sautées : les ciels Cristal contiennent
   des crochets et des accolades) */
function finExpr(s, i) {
  let d = 0;
  for (; i < s.length; i++) {
    const c = s[i];
    if (c === '"' || c === "'" || c === '`') {
      for (i++; s[i] !== c; i++) if (s[i] === '\\') i++;
      continue;
    }
    if ('[{('.includes(c)) d++;
    else if (')}]'.includes(c) && --d === 0) return i + 1;
  }
  throw new Error('expression non fermée');
}
/* bloc de données qui suit le motif (présent une seule fois) : {debut, fin, texte} */
function bloc(s, motif) {
  const i = s.indexOf(motif);
  if (i < 0 || s.indexOf(motif, i + 1) >= 0) throw new Error(`motif absent ou répété : ${motif}`);
  const d = i + motif.length,
    f = finExpr(s, d);
  return { debut: d, fin: f, texte: s.slice(d, f) };
}
const evalue = (txt, ctx = {}) => vm.runInNewContext(`(${txt})`, ctx);

/* catalogues Fluide, dans l'ordre des royaumes (UNIV de js/acces.js : nuee, averse, onde, givre = COURANT, rosee) */
const FLUIDE = [
  ['nuee', 'const CIEL='],
  ['averse', ']],AVERSE='],
  ['onde', ']],ONDE='],
  ['givre', ']],COURANT='],
  ['rosee', ']],ROSEE='],
];

/* ---------- format __G du build (build.js, grid) ---------- */
function codecG(s) {
  const K = evalue(bloc(s, 'const __K=').texte);
  const G = (t, ...v) => {
    const o = {};
    K[t].forEach((k, i) => (o[k] = k === 'solution' ? v[i].split('') : v[i]));
    return o;
  };
  const ecrit = g => {
    const t = K.findIndex(k => k.join() === Object.keys(g).join());
    if (t < 0) throw new Error('ciel sans gabarit __K : ' + Object.keys(g).join());
    return `__G(${[t].concat(K[t].map(k => JSON.stringify(k === 'solution' ? g.solution.join('') : g[k])))})`;
  };
  return { G, ecrit };
}
/* catalogue Fluide → texte minifié, ciel par ciel selon sorte(a, e, g) : 'complet', 'apercu' ou 'meta' */
function ecritFluide(C, ecrit, sorte) {
  return `[${C.map((at, a) => `[${at.map((et, e) => `{marge:${et.marge},grilles:[${et.grilles.map((g, i) => {
    const k = sorte(a, e, i);
    if (k === 'meta') return `__P(${g.min})`;
    return ecrit(k === 'apercu' ? Object.assign({}, g, { solution: [] }) : g);
  })}]}`)}]`)}]`;
}
/* ciel Cristal (chaîne « en-tête cases… solution pièce ») : aperçu sans solution (5e champ), méta = en-tête seul */
function ecritCristal(c, k) {
  if (k === 'complet') return c;
  return c.split(' ').map((x, i) => (i === 0 || (k === 'apercu' && i !== 4) ? x : '')).join(' ');
}

/* ---------- ciels du jour possibles hors des Brumes Chaudes, avec la fonction du jeu ---------- */
function cielsDuJour(s, ESSAIS, debut, fin) {
  const f = bloc(s, 'function cielDuJour(e=new Date)'),
    cst = bloc(s, 'REF_MAX=').texte,
    dayE = bloc(s, 'DAY_E=').texte,
    ctx = { niveau: 0, ESSAIS };
  /* tous les royaumes visibles, porte de Matin franchie : le tirage hors des Brumes Chaudes est celui du jeu ; le
     niveau du joueur (niveauJoueur) parcourt 0 à 10 ; un catalogue Fluide a 8 mondes × 10 marches × 10 ciels */
  vm.runInNewContext(
    `const REF_MAX=${cst},DAY_E=${dayE},MATIN=0,GATE_STEP=2,VIS=[0,1,2,3,4].map(i=>({i})),DAILY=[{min:0}];
    const trialsOf=u=>ESSAIS[u]||[],isTrial=(u,a,e,g)=>trialsOf(u).some(t=>t[0]===a&&t[1]===e&&t[2]===g);
    const niveauJoueur=()=>niveau,stepDone=()=>!0,dayIdx=()=>0,nAt=()=>8,nGr=()=>10;
    function cielDuJour(e=new Date)${f.texte};this.tire=cielDuJour;`,
    ctx,
  );
  const garde = new Set();
  for (let d = new Date(debut + 'T12:00:00'); d <= new Date(fin + 'T12:00:00'); d.setDate(d.getDate() + 1))
    for (let n = 0; n <= 10; n++) {
      ctx.niveau = n;
      const c = ctx.tire(new Date(d));
      if (c.u) garde.add(`${c.u}.${c.a}.${c.e}.${c.g}`);
    }
  return garde;
}

/* ciel du jour hors fenêtre : celui des Brumes Chaudes, même règle que cielDuJour pour u = 0 (js/essais.js) */
const REPLI = `function cielDuJour(d=new Date){const c=cielDuJourApp(d);if(!c.u||grOf(c.u,c.a,c.e,c.g).tiles)return c;
const y=d.getFullYear(),w=(d.getDay()+6)%7,cap=Math.min(9,Math.max(2,niveauJoueur())),i=dayIdx(d);
if(DAILY[i].min<=REF_MAX[cap])return{u:0,i};
const q=Math.round((Date.UTC(y,d.getMonth(),d.getDate())-Date.UTC(y,0,1))/864e5),b=7*Math.floor(Math.min(q,363)/7);
for(let k=w;k>=0;k--)if(DAILY[b+k]&&DAILY[b+k].min<=REF_MAX[cap])return{u:0,i:b+k};return{u:0,i:b}}`.replace(/\n/g, '');

/* ---------- allègement : rend {html, compte} ---------- */
function allegeCiels(s, { debut, fin }) {
  const ESSAIS = evalue(bloc(s, 'const ESSAIS=').texte),
    trials = u => ESSAIS[u] || [],
    essai = (u, a, e, g) => trials(u).some(t => t[0] === a && t[1] === e && t[2] === g),
    /* cielGratuit (js/essais.js) : essais hors de Nuée, sinon freeGrid (js/acces.js : Matin entier, marche 1) */
    gratuit = (u, a, e, g) =>
      u && trials(u).length ? essai(u, a, e, g) : u === 0 ? a === 0 || e === 0 : e === 0 && g < 1,
    /* marche que le gratuit peut ouvrir hors de Nuée : celle d'un ciel d'essai (accesMarche) */
    marcheEssai = (u, a, e) => trials(u).some(t => t[0] === a && t[1] === e),
    jour = cielsDuJour(s, ESSAIS, debut, fin),
    sorte = (u, a, e, g, fluide) =>
      gratuit(u, a, e, g) || (fluide && jour.has(`${u}.${a}.${e}.${g}`))
        ? 'complet'
        : u && marcheEssai(u, a, e)
          ? 'apercu'
          : 'meta';
  const { G, ecrit } = codecG(s),
    compte = {},
    rempl = [];
  FLUIDE.forEach(([id, motif], u) => {
    const b = bloc(s, motif),
      C = evalue(b.texte, { __G: G });
    if (ecritFluide(C, ecrit, () => 'complet') !== b.texte) throw new Error(`${id} : réécriture infidèle`);
    const txt = ecritFluide(C, ecrit, (a, e, g) => sorte(u, a, e, g, true)),
      N = evalue(txt, { __G: G, __P: m => ({ min: m, walls: [] }) });
    const n = { complet: 0, jour: 0, apercu: 0, meta: 0 };
    C.forEach((at, a) => at.forEach((et, e) => et.grilles.forEach((g, i) => {
      const k = sorte(u, a, e, i, true),
        h = N[a][e].grilles[i];
      if (k === 'complet' && !gratuit(u, a, e, i)) n.jour++;
      else n[k]++;
      const attendu = k === 'meta' ? { min: g.min, walls: [] } : k === 'apercu' ? { ...g, solution: [] } : g;
      if (JSON.stringify(h) !== JSON.stringify(attendu)) throw new Error(`${id} ${a}.${e}.${i} : ciel altéré`);
    })));
    compte['fluide.' + id] = n;
    rempl.push([b, txt]);
  });
  /* Cristal : {chemin: [monde][marche] = [chaîne, …]} ; aucun ciel du jour en Cristal */
  const b = bloc(s, 'SERRE='),
    S = evalue(b.texte),
    ids = FLUIDE.map(x => x[0]);
  if (Object.keys(S).join() !== ['nuee', 'averse', 'onde', 'givre', 'rosee'].join()) throw new Error('SERRE : clés');
  for (const id of Object.keys(S)) {
    const u = ids.indexOf(id),
      n = { complet: 0, apercu: 0, meta: 0 };
    S[id] = S[id].map((at, a) => at.map((et, e) => et.map((c, g) => {
      const k = sorte(u, a, e, g, false);
      n[k]++;
      return ecritCristal(c, k);
    })));
    compte['cristal.' + id] = n;
  }
  const txtS = '{' + Object.entries(S).map(([k, v]) => `${k}:${JSON.stringify(v)}`).join(',') + '}';
  if (/<\//.test(txtS)) throw new Error('SERRE : « </ » dans une chaîne');
  rempl.push([b, txtS]);
  /* remplacements de la fin vers le début (les indices restent justes) */
  let h = s;
  for (const [x, t] of rempl.sort((p, q) => q[0].debut - p[0].debut)) h = h.slice(0, x.debut) + t + h.slice(x.fin);
  /* __P, à côté de __G (déclaration de fonction : hissée, prête avant les catalogues) */
  const g = bloc(h, 'function __G(e,...t)');
  h = h.slice(0, g.fin) + 'function __P(m){return{min:m,walls:[]}}' + h.slice(g.fin);
  /* repli du ciel du jour hors fenêtre : la fonction du jeu garde son corps, sous le nom cielDuJourApp */
  if (h.split('function cielDuJour(').length !== 2) throw new Error('cielDuJour : déclaration non unique');
  h = h.replace('function cielDuJour(', 'function cielDuJourApp(');
  h = h.replace('function cielDuJourApp(', () => REPLI + 'function cielDuJourApp(');
  return { html: h, compte, jours: jour.size };
}

/* ---------- langue fixée : le conte et les noms ne gardent que la langue de la démo ----------
   Le jeu ne les lit que par CONTE[lang] et NOMS[lang] (js/ecrans.js, js/noms.js). On coupe le texte, sans le
   réécrire : {fr:…,en:…} → {fr:…}. */
function uneLangue(s, lg) {
  let h = s;
  for (const motif of ['const CONTE=', 'const NOMS=']) {
    const b = bloc(h, motif),
      t = b.texte;
    if (!t.startsWith('{fr:{')) throw new Error(motif + ' : fr attendu en tête');
    const fFr = finExpr(t, 4),
      fr = t.slice(4, fFr);
    if (t.slice(fFr, fFr + 4) !== ',en:') throw new Error(motif + ' : en attendu après fr');
    const fEn = finExpr(t, fFr + 4),
      en = t.slice(fFr + 4, fEn);
    if (fEn !== t.length - 1) throw new Error(motif + ' : clé inattendue');
    h = h.slice(0, b.debut) + `{${lg}:${lg === 'fr' ? fr : en}}` + h.slice(b.fin);
  }
  return h;
}

module.exports = { allegeCiels, uneLangue };
