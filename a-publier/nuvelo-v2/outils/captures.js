/* Captures du site : FR et EN, téléphone 440 × 956 et tablette 720 × 960 (pixels CSS ; images à ×2), mode clair,
   sans cadre. Build d'essai du jeu figé (NUVELO_FILE), « Tout débloquer » jamais allumé : état Nuvelo Plus (achat
   simulé) avec quelques ciels réussis ; la fenêtre Nuvelo Plus est prise chez un joueur gratuit.
   NUVELO_FILE=/chemin/nuvelo.html node captures.js <dossier> [filtre] */
'use strict';
const L = require('/home/claude/nuee/test3/lib.js'), fs = require('fs');
const OUT = process.argv[2], filt = process.argv[3] || '';
fs.mkdirSync(OUT, { recursive: true });
/* progression : marches 1 à 3 de l'Aube Fumante et quelques ciels ailleurs, réussis à la référence ou presque */
const SEED = "for (const [k, plus] of [['0.0.0.0',0],['0.0.0.1',1],['0.0.1.0',0],['0.0.1.3',0],['0.0.2.0',1],['0.0.3.0',0]," +
  "['0.1.0.0',0],['0.2.0.0',1],['1.0.0.0',0],['2.0.0.0',0],['3.0.0.0',1],['4.0.0.0',0]]) { const kk = k.split('.').map(Number);" +
  " prog.best[k] = { end: grM('end', ...kk).min + plus }; } prog.best['0.0.0.0'].prec = grM('prec',0,0,0,0).min;" +
  " prog.pem = 1; saveProg();";
const NOMS = ['brumes_chaudes', 'nuees', 'cimes_blanches', 'veines_du_monde', 'jardin_des_rosees'];
const E = [
  ['accueil', "royChoisir(0); go('home')"],
  ['royaume_brumes_chaudes', "royChoisir(0); go('levels')"],
  ['royaume_jardin_des_rosees', "royChoisir(4); go('levels')"],
  ['monde_marches_aube_fumante', 'openAt(0, 0)'],
  ['marche_ciels_aube_fumante', 'openEt(0, 0, 1)'],
];
const PL = [[0, 0, 3, 2], [1, 2, 0, 4], [2, 4, 0, 1], [3, 5, 0, 3], [4, 3, 0, 5]];
PL.forEach(([u, a, e, g], i) => E.push([`plateau_${NOMS[i]}`, `royChoisir(${u}); play('end', ${u}, ${a}, ${e}, ${g})`, 'board']));
E.push(['plateau_cristal_cimes_blanches', "royChoisir(2); play('prec', 2, 1, 0, 3)", 'board']);
E.push(['fin_de_ciel_jardin_des_rosees_scene', "royChoisir(4); play('end', 4, 0, 0, 2)", 'scene']);
E.push(['fin_de_ciel_jardin_des_rosees', "royChoisir(4); play('end', 4, 0, 0, 2)", 'win']);
E.push(['fin_de_ciel_brumes_chaudes', "royChoisir(0); play('end', 0, 0, 1, 4)", 'win']);
E.push(['bilan', "royChoisir(0); go('hist')"]);
E.push(['voyage_de_maji_lecteur', "royChoisir(0); go('home'); openVoy(0, 0)", 'conte']);
E.push(['voyage_de_maji_jardin', "royChoisir(4); go('home'); openVoy(4, 7)", 'conte']);
E.push(['nuvelo_plus', "royChoisir(1); go('home'); openBuy()", 'gratuit']);
(async () => {
  const b = await L.browser(), errs = [];
  for (const [dev, w, h] of [['telephone', 440, 956], ['tablette', 720, 960]])
    for (const lang of ['fr', 'en']) {
      const pages = {};
      const get = async free => {
        const k = free ? 'g' : 'p';
        if (pages[k]) return pages[k];
        const p = await L.page(b, { w, h, theme: 'light', lang, paid: !free, all: false, anim: true });
        await p.evaluate(s => eval(s), free ? 'prog.pem = 1; saveProg();' : SEED).catch(e => errs.push('seed ' + e.message));
        return (pages[k] = p);
      };
      for (const [nom, js, kind] of E) {
        const f = `${OUT}/${lang}_${dev}_${nom}.png`;
        if (filt && !f.includes(filt)) continue;
        const p = await get(kind === 'gratuit');
        await p.evaluate(() => { document.querySelectorAll('.overlay.show').forEach(o => o.classList.remove('show'));
          document.querySelectorAll('.overlay').forEach(o => o.classList.remove('show')); window.scrollTo(0, 0); });
        await p.evaluate(s => { eval(s); }, js).catch(e => errs.push(nom + ' ' + e.message));
        if (['board', 'scene', 'win'].includes(kind)) {
          await p.waitForTimeout(900);
          await p.evaluate(() => typeof closeRuleCard === 'function' && closeRuleCard());
          await p.waitForTimeout(300);
        }
        if (kind === 'board') {
          /* un premier souffle de la solution : le ciel « en jeu » */
          const m = await p.evaluate(() => __app.lv.raw.solution[0]);
          await L.swipe(p, m); await L.idle(p); await p.waitForTimeout(1200);
        }
        if (kind === 'scene' || kind === 'win') {
          const sol = await p.evaluate(() => __app.lv.raw.solution);
          for (let i = 0; i < sol.length; i++) { await L.swipe(p, sol[i]); if (i < sol.length - 1) await L.idle(p); }
          await p.waitForTimeout(kind === 'scene' ? 1300 : 4200);
        }
        if (kind === 'conte') {
          await p.waitForTimeout(500);
          await p.evaluate(() => { const f = document.querySelector('#conteBody .voyF'); if (f) f.scrollIntoView({ block: 'center' }); });
        }
        if (!kind || kind === 'gratuit') await p.waitForTimeout(1600);
        await p.waitForTimeout(400);
        await p.evaluate(() => document.fonts.ready);
        await p.screenshot({ path: f });
        console.log(f);
      }
      for (const p of Object.values(pages)) { if (p.errs.length) errs.push(`${dev} ${lang} : ${p.errs.join(' / ')}`); await p.context().close(); }
    }
  await b.close();
  console.log(errs.length ? 'ERREURS\n' + errs.join('\n') : 'aucune erreur');
})();
