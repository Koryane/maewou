/* Contrôle des démos gratuites (15/12), dans Chrome (Playwright), démo chargée en iframe par une page parente,
   comme sur le site. Non testé sur iPhone.
   node test_demos.js <dossier des démos> <nuvelo.min.html du build d'essai> [dossier de travail]
   Rend un rapport JSON par langue ; code de sortie 1 au premier contrôle en échec. */
'use strict';
const { chromium } = require('/opt/npm-tools/node_modules/playwright');
const fs = require('fs'), path = require('path');
const [DEMOS, ESSAI, TMP = '/tmp/test_demos'] = process.argv.slice(2);
fs.mkdirSync(TMP, { recursive: true });
const DATES = ['2026-12-15', '2027-03-04', '2027-09-26']; /* ciel du jour comparé au build d'essai */
let echecs = 0;
const ok = (c, msg) => {
  if (!c) echecs++;
  console.log((c ? '  ok    ' : '  ÉCHEC ') + msg);
};
const pause = ms => new Promise(r => setTimeout(r, ms));

/* progression du joueur gratuit qui a tout réussi (Fluide et Cristal) : tout ce que la version gratuite ouvre */
const TOUT_GRATUIT = () => {
  for (const U of VIS)
    for (let a = 0; a < nAt(U.i); a++)
      for (let e = 0; e < nEt(U.i, a); e++)
        for (let g = 0; g < nGr(U.i, a, e); g++)
          if (cielGratuit(U.i, a, e, g))
            prog.best[gridKey(U.i, a, e, g)] = {
              end: grM('end', U.i, a, e, g).min,
              prec: grM('prec', U.i, a, e, g).min,
            };
  saveProg();
};
/* ciel du jour pour une date et un niveau de joueur (niveauJoueur remplacé le temps de l'appel) : rang et contenu */
const JOUR = ([d, k]) => {
  const n0 = niveauJoueur;
  if (k !== null) niveauJoueur = () => k;
  const c = cielDuJour(new Date(d + 'T12:00:00'));
  niveauJoueur = n0;
  return JSON.stringify([c, c.u ? grOf(c.u, c.a, c.e, c.g) : DAILY[c.i]]);
};

(async () => {
  const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
  /* ciels du jour du build d'essai (référence), même progression */
  const ref = {};
  {
    const ctx = await b.newContext({ viewport: { width: 390, height: 800 } }),
      p = await ctx.newPage();
    await p.goto('file://' + ESSAI + '?nosplash&lang=fr');
    await p.waitForTimeout(1500);
    await p.evaluate(TOUT_GRATUIT);
    for (const d of DATES) for (const k of [null, 2, 9]) ref[d + k] = await p.evaluate(JOUR, [d, k]);
    await ctx.close();
  }
  for (const lg of ['fr', 'en']) {
    console.log(`\n=== démo ${lg} ===`);
    const demo = path.join(DEMOS, `nuvelo-demo-${lg}.html`),
      parent = path.join(TMP, `parent_${lg}.html`);
    fs.writeFileSync(parent, `<!doctype html><body style="margin:0"><iframe id=f src="file://${demo}" ` +
      `style="width:390px;height:800px;border:0"></iframe><script>window.got=[];` +
      `addEventListener('message',e=>got.push(e.data))</script></body>`);
    /* navigateur dans l'autre langue : la démo doit garder la sienne */
    const ctx = await b.newContext({ viewport: { width: 400, height: 820 }, locale: lg === 'fr' ? 'en-US' : 'fr-FR' }),
      p = await ctx.newPage(),
      errs = [],
      reqs = [];
    p.on('pageerror', e => errs.push(e.message));
    p.on('console', m => m.type() === 'error' && errs.push(m.text()));
    p.on('request', r => !/^(file|data|blob):/.test(r.url()) && reqs.push(r.url()));
    await p.goto('file://' + parent);
    await p.waitForTimeout(4500);
    const f = p.frames().find(x => x.url().includes('nuvelo-demo'));
    const ev = (fn, arg) => f.evaluate(fn, arg);
    /* un ciel complet : sa solution, rejouée avec le moteur de son royaume, mène au but */
    await ev(() => {
      window.REJOUE = (u, L) => {
        if (!(L.tiles || []).length || L.solution.length !== L.min) return false;
        const Lp = prepU(u, Object.assign({}, L)),
          E = Lp.E;
        let s = E.start(Lp);
        for (const c of L.solution) s = E.tilt(Lp, s, 'HDBG'.indexOf(c)).s;
        return !!E.goal(Lp, s);
      };
    });
    /* tout aperçu dessiné doit avoir un plateau (un ciel réduit à sa référence n'a pas de cases) */
    await ev(() => {
      window.apercusVides = 0;
      const m0 = mini;
      mini = (L, ...r) => ((!L.tiles || !L.tiles.length) && apercusVides++, m0(L, ...r));
    });
    const base = await ev(() => ({ lang, html: document.documentElement.lang, preview: PREVIEW, paid: isPaid(),
      conte: Object.keys(CONTE), noms: Object.keys(NOMS) }));
    ok(base.lang === lg && base.html === lg && !base.preview && !base.paid, `langue ${lg}, production, gratuit`);
    ok(base.conte.join() === lg && base.noms.join() === lg, 'conte et noms : la seule langue de la démo');

    /* ciels embarqués, comptés par le jeu lui-même : complet (plateau et solution rejouée jusqu'au but), aperçu
       (plateau seul), référence (min seul) */
    const compte = await ev(() => {
      const o = {};
      for (const U of VIS)
        for (const m of ['end', 'prec']) {
          const n = { complet: 0, apercu: 0, reference: 0 };
          for (let a = 0; a < nAt(U.i); a++)
            for (let e = 0; e < nEt(U.i, a); e++)
              for (let g = 0; g < nGr(U.i, a, e); g++) {
                const L = grM(m, U.i, a, e, g);
                n[!(L.tiles || []).length ? 'reference' : REJOUE(U.i, L) ? 'complet' : 'apercu']++;
              }
          o[`${U.id} ${m === 'end' ? 'Fluide' : 'Cristal'}`] = n;
        }
      return o;
    });
    console.log('  ciels embarqués :');
    for (const [k, n] of Object.entries(compte)) console.log('   ', k.padEnd(16), JSON.stringify(n));

    /* tout ce que le gratuit peut ouvrir est complet ; toute marche ouverte a ses aperçus */
    await ev(TOUT_GRATUIT);
    const acces = await ev(() => {
      let ouverts = 0, incomplets = [], marches = 0, sansPlateau = [];
      for (const U of VIS)
        for (const m of ['end', 'prec'])
          for (let a = 0; a < nAt(U.i); a++)
            for (let e = 0; e < nEt(U.i, a); e++) {
              if (marcheOuverte(m, U.i, a, e)) {
                marches++;
                for (let g = 0; g < nGr(U.i, a, e); g++)
                  if (!(grM(m, U.i, a, e, g).tiles || []).length) sansPlateau.push(`${m} ${U.i}.${a}.${e}.${g}`);
              }
              for (let g = 0; g < nGr(U.i, a, e); g++)
                if (cielOuvert(m, U.i, a, e, g)) {
                  ouverts++;
                  if (!REJOUE(U.i, grM(m, U.i, a, e, g))) incomplets.push(`${m} ${U.i}.${a}.${e}.${g}`);
                }
            }
      return { ouverts, incomplets, marches, sansPlateau, tot: totauxPlus() };
    });
    ok(!acces.incomplets.length, `${acces.ouverts} ciels ouverts au gratuit, tous complets (solution rejouée)` +
      (acces.incomplets.length ? ' ' + acces.incomplets.slice(0, 5) : ''));
    ok(!acces.sansPlateau.length, `${acces.marches} marches ouvertes, tous leurs aperçus ont un plateau`);
    ok(acces.tot.join() === '3798,4000',
      `fenêtre Plus : ${acces.tot[0]} ciels de plus sur ${acces.tot[1]} (comme le build complet)`);

    /* ciel du jour : identique au build d'essai ; complet pour chaque date de la fenêtre et chaque niveau ; repli */
    for (const d of DATES)
      for (const k of [null, 2, 9]) ok((await ev(JOUR, [d, k])) === ref[d + k], `ciel du jour ${d}, niveau ${k}`);
    const fen = await ev(() => {
      const n0 = niveauJoueur;
      let n = 0, manque = [];
      for (let d = new Date('2026-12-01T12:00'); d <= new Date('2027-12-31T12:00'); d.setDate(d.getDate() + 1))
        for (let k = 0; k <= 10; k++) {
          niveauJoueur = () => k;
          const c = cielDuJourApp(new Date(d));
          n++;
          if (c.u && !grOf(c.u, c.a, c.e, c.g).tiles) manque.push(d.toISOString().slice(0, 10) + ' ' + k);
        }
      niveauJoueur = n0;
      let repli = 0;
      for (let d = new Date('2029-01-01T12:00'); d <= new Date('2029-12-31T12:00'); d.setDate(d.getDate() + 1)) {
        const c = cielDuJour(new Date(d)),
          L = c.u ? grOf(c.u, c.a, c.e, c.g) : DAILY[c.i];
        if (!L.tiles) manque.push('repli ' + d.toISOString().slice(0, 10));
        if (!c.u) repli++;
      }
      return { n, manque, repli };
    });
    await ev(() => location.reload()); /* niveauJoueur d'origine */
    await p.waitForTimeout(4500);
    const f2 = p.frames().find(x => x.url().includes('nuvelo-demo')),
      ev2 = (fn, arg) => f2.evaluate(fn, arg);
    ok(!fen.manque.length, `fenêtre 2026-12-01 → 2027-12-31 : ${fen.n} tirages (date × niveau), tous embarqués ; ` +
      `2029 : ${fen.repli} jours sur les Brumes Chaudes, ciel toujours jouable` +
      (fen.manque.length ? ' ' + fen.manque[0] : ''));
    await ev2(() => {
      window.apercusVides = 0;
      const m0 = mini;
      mini = (L, ...r) => ((!L.tiles || !L.tiles.length) && apercusVides++, m0(L, ...r));
    });

    /* ouvrir un ciel gratuit de chaque royaume, en Fluide et en Cristal */
    for (const m of ['end', 'prec'])
      for (let u = 0; u < 5; u++) {
        const r = await ev2(([m, u]) => {
          const [a, e, g] = u ? ESSAIS[u][0] : [0, 0, 0];
          play(m, u, a, e, g);
          return { show: $('board').classList.contains('show'), same: lv && lv.raw === grM(m, u, a, e, g),
            buy: $('buy').classList.contains('show'), n: document.querySelectorAll('#bd *').length };
        }, [m, u]);
        await f2.waitForTimeout(300);
        await ev2(() => {
          closeRuleCard();
          document.querySelectorAll('.overlay').forEach(o => o.classList.remove('show'));
        });
        const mode = m === 'end' ? 'Fluide' : 'Cristal';
        ok(r.show && r.same && !r.buy && r.n > 10, `ciel gratuit ouvert : royaume ${u + 1}, ${mode}`);
      }
    /* résoudre au clavier : Brumes Chaudes (Matin, marche 1, ciel 1) et le ciel d'essai du royaume II */
    for (const [m, u] of [['end', 0], ['prec', 1]]) {
      const sol = await ev2(([m, u]) => {
        const [a, e, g] = u ? ESSAIS[u][0] : [0, 0, 0];
        delete prog.best[gridKey(u, a, e, g)];
        play(m, u, a, e, g);
        return lv.raw.solution;
      }, [m, u]);
      await f2.waitForTimeout(700);
      await ev2(() => closeRuleCard());
      for (const c of sol) {
        await ev2(d => blow(d), 'HDBG'.indexOf(c));
        await f2.waitForFunction(() => !busy, null, { timeout: 15000 });
        await f2.waitForTimeout(60);
      }
      await f2.waitForTimeout(1500);
      const r = await ev2(([m, u]) => {
        const [a, e, g] = u ? ESSAIS[u][0] : [0, 0, 0];
        return { best: (prog.best[gridKey(u, a, e, g)] || {})[m], min: lv.min };
      }, [m, u]);
      const quoi = u ? 'royaume II, Cristal' : 'Brumes Chaudes, Fluide';
      ok(r.best === r.min, `ciel résolu (${quoi}) en ${r.best} souffles`);
      await ev2(() => document.querySelectorAll('.overlay').forEach(o => o.classList.remove('show')));
    }
    /* toucher un ciel payant (aperçu à cadenas d'une marche d'essai) : fenêtre Nuvelo Plus, puis achat */
    const plus = await ev2(() => {
      const [a, e] = ESSAIS[2][0];
      openEt(2, a, e);
      const lk = document.querySelector('#etBody .gcard.lk');
      lk.click();
      return { cards: document.querySelectorAll('#etBody .gcard').length, buy: $('buy').classList.contains('show'),
        price: $('buyPrice').hidden && !$('buyPrice').textContent, restore: $('buyRestore').hidden };
    });
    await f2.waitForTimeout(400);
    ok(plus.cards === 10 && plus.buy, 'ciel payant touché : fenêtre Nuvelo Plus');
    ok(plus.price && plus.restore, 'prix et « Restaurer » masqués');
    await ev2(() => $('buyGo').click());
    await p.waitForTimeout(300);
    const got = await p.evaluate(() => got);
    ok(got.some(x => x && x.maewou === 'buy' && x.app === 'nuvelo'), 'message d’achat reçu par la page parente');
    await ev2(() => closeSheet('buy'));
    /* entraînement, conte, Bilan, pages des royaumes, des mondes et des marches ouvertes */
    const ecrans = await ev2(async () => {
      const w = ms => new Promise(r => setTimeout(r, ms)),
        o = {};
      go('train');
      await w(300);
      o.train = document.querySelectorAll('#trainBody .trT').length;
      playTrain('g', 0, 0);
      await w(500);
      closeRuleCard();
      o.trainBoard = $('board').classList.contains('show') && P.kind === 'train';
      go('home');
      openVoy(0, 0);
      await w(500);
      /* espaces insécables (typographie du jeu) ramenées à l'espace simple avant de comparer */
      const sp = x => x.replace(/[\u00a0\u202f]/g, ' '),
        debut = CONTE[lang].r[0].ch[0].p.find(x => typeof x === 'string').slice(0, 30);
      o.conte = $('conte').classList.contains('show') && sp($('conte').innerText).includes(sp(debut));
      document.querySelectorAll('.overlay').forEach(x => x.classList.remove('show'));
      go('home');
      goBilan(0);
      await w(300);
      let txt = document.body.innerText;
      for (const U of VIS) {
        viewUniv = U.i;
        go('levels');
        await w(150);
        txt += document.body.innerText;
        for (let a = 0; a < nAt(U.i); a++) {
          for (const m of ['end', 'prec']) {
            viewMode = m;
            openAt(U.i, a);
            await w(60);
            txt += document.body.innerText;
            for (let e = 0; e < nEt(U.i, a); e++)
              if (marcheOuverte(m, U.i, a, e)) {
                openEt(U.i, a, e);
                await w(40);
                txt += document.body.innerText;
              }
          }
        }
      }
      viewMode = 'end';
      openBuy();
      txt += document.body.innerText;
      closeSheet('buy');
      o.vides = apercusVides;
      o.txt = txt;
      return o;
    });
    ok(ecrans.train === 8 && ecrans.trainBoard, 'entraînement ouvert (8 mondes, un exercice joué)');
    ok(ecrans.conte, 'conte ouvert (Le voyage de Maji)');
    ok(ecrans.vides === 0, 'aucun aperçu dessiné sans plateau (royaumes, mondes, marches ouvertes, Bilan)');
    /* aucun mélange : mots propres à l'autre langue dans les textes affichés */
    const autre = lg === 'fr'
      ? /\b(the|Step|Play|sky|skies|World|Realm|Training)\b/
      : /\b(le|la|les|Marche|Jouer|ciel|ciels|Monde|Royaume|Entraînement)\b/;
    const m = ecrans.txt.match(autre);
    ok(!m, `aucun mot de l'autre langue à l'écran (${ecrans.txt.length} signes lus)` + (m ? ` : « ${m[0]} »` : ''));
    ok(!errs.length, `console : ${errs.length} erreur(s)` + (errs.length ? ' ' + errs.slice(0, 3) : ''));
    ok(!reqs.length, `réseau : ${reqs.length} requête(s)` + (reqs.length ? ' ' + reqs.slice(0, 3) : ''));
    await ctx.close();
  }
  await b.close();
  console.log(echecs ? `\n${echecs} contrôle(s) en échec` : '\ntous les contrôles passent');
  process.exit(echecs ? 1 : 0);
})();
