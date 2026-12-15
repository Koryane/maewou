/* PNG des visuels. 1) SVG autonomes (visuels_svg.js) : boîte resserrée au plus juste (getBBox), PNG transparents.
   2) Dans le jeu (build d'essai figé, Nuvelo Plus simulé, clair) : paysages des 5 royaumes (en-tête de la page
   Royaumes, Maji ×2,6 avec l'accessoire du monde en cours), médaillons des 5 royaumes (fenêtre Nuvelo Plus), image de
   partage 1200 × 630 composée dans la page du jeu (paysage des Brumes Chaudes, logotype, accroche FR ou EN).
   NUVELO_FILE=… node visuels_png.js <dossier visuels> */
'use strict';
const L = require('/home/claude/nuee/test3/lib.js'), fs = require('fs'), path = require('path');
const { chromium } = require('/opt/npm-tools/node_modules/playwright');
const V = process.argv[2];
const walk = d => fs.readdirSync(d, { withFileTypes: true }).flatMap(e => e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]);
(async () => {
  const b = await L.browser();
  /* 1. SVG autonomes */
  const ctx = await b.newContext({ deviceScaleFactor: 1 }), p = await ctx.newPage();
  for (const f of walk(V).filter(f => f.endsWith('.svg'))) {
    let s = fs.readFileSync(f, 'utf8');
    const icone = /icone/.test(f);
    if (!icone) {
      await p.setContent(`<body style="margin:0">${s}</body>`);
      const vb = await p.evaluate(() => { const sv = document.querySelector('svg'); const g = sv.getBBox();
        const m = Math.max(g.width, g.height) * 0.03; return [g.x - m, g.y - m, g.width + 2 * m, g.height + 2 * m].map(v => Math.round(v * 10) / 10); });
      s = s.replace(/viewBox="[^"]*"/, `viewBox="${vb.join(' ')}"`);
      fs.writeFileSync(f, s);
    }
    const vb = s.match(/viewBox="([^"]*)"/)[1].split(' ').map(Number);
    const sizes = icone ? [512, 1024] : /logo/.test(f) ? [512, 1024] : [512];
    for (const W of sizes) {
      const w = icone ? W : (vb[2] >= vb[3] ? W : Math.round(W * vb[2] / vb[3])), h = icone ? W : Math.round(w * vb[3] / vb[2]);
      await p.setViewportSize({ width: w, height: h });
      await p.setContent(`<style>html,body{margin:0;background:transparent}svg{display:block;width:${w}px;height:${h}px}</style>${s}`);
      await p.screenshot({ path: f.replace(/\.svg$/, `_${W}.png`), omitBackground: true });
    }
  }
  /* planche des 40 accessoires (8 × 5), fond transparent */
  const acc = walk(path.join(V, 'maji/accessoires')).filter(f => f.endsWith('.svg')).sort((a, c) => {
    const k = x => x.match(/royaume(\d)_monde(\d)/).slice(1).map(Number); const [r1, m1] = k(a), [r2, m2] = k(c); return r1 - r2 || m1 - m2; });
  await p.setViewportSize({ width: 8 * 160, height: 5 * 170 });
  await p.setContent('<style>body{margin:0;display:grid;grid-template-columns:repeat(8,160px);grid-auto-rows:170px;background:transparent}' +
    'svg{width:150px;height:160px;margin:5px}</style>' + acc.map(f => fs.readFileSync(f, 'utf8')).join(''));
  await p.screenshot({ path: path.join(V, 'maji/maji_accessoires_planche.png'), omitBackground: true });
  /* les PNG des 40 accessoires suffisent en planche + SVG : on retire leurs PNG individuels si présents ? on les garde */
  await ctx.close();
  /* 2. dans le jeu */
  for (const lang of ['fr', 'en']) {
    const q = await L.page(b, { w: 720, h: 960, theme: 'light', lang, paid: true, anim: false, reduced: true });
    await q.evaluate(() => { prog.pem = 1; saveProg(); });
    const NOMS = ['brumes_chaudes', 'nuees', 'cimes_blanches', 'veines_du_monde', 'jardin_des_rosees'];
    if (lang === 'fr') {
      for (let u = 0; u < 5; u++) {
        await q.evaluate(u => { royChoisir(u); go('levels'); window.scrollTo(0, 0); }, u);
        await q.waitForTimeout(900);
        /* le paysage seul : le titre posé dessus (« Maji voyage dans… ») est masqué le temps de la capture */
        await q.evaluate(() => { const box = document.querySelector('.screen.show .royBox');
          box.querySelectorAll(':scope > *:not(.seuil)').forEach(e => (e.style.visibility = 'hidden')); });
        const el = await q.$('.screen.show .royBox .seuil');
        await el.screenshot({ path: path.join(V, `royaumes/paysage_${u + 1}_${NOMS[u]}.png`) });
      }
      await q.evaluate(() => { royChoisir(0); go('home'); openBuy(); });
      await q.waitForTimeout(900);
      await q.evaluate(() => document.querySelectorAll('#buyRoy .rpkV').forEach(e => e.remove()));
      /* médaillons : chaque bouton cloné, agrandi ×4, posé seul sur fond noir puis sur fond blanc ; la transparence
         exacte se calcule ensuite des deux images (alpha = 1 − (blanc − noir)) */
      const n = await q.evaluate(() => document.querySelectorAll('#buyRoy .buyM').length);
      for (let u = 0; u < n; u++)
        for (const fond of ['#000', '#fff']) {
          await q.evaluate(([u, fond]) => {
            let d = document.getElementById('medX');
            if (!d) { d = document.createElement('div'); d.id = 'medX'; document.querySelector('#buy .sheet').appendChild(d); }
            d.style.cssText = `position:fixed;left:0;top:0;z-index:99999;padding:6px;background:${fond};zoom:4`;
            d.style.width = 'auto'; d.style.display = 'inline-block'; d.innerHTML = '';
            const o = document.querySelectorAll('#buyRoy .buyM')[u], r = o.getBoundingClientRect(), c = o.cloneNode(true);
            c.style.cssText = `width:${r.width}px;height:${r.height}px;margin:0;position:static;transform:none`;
            d.appendChild(c);
          }, [u, fond]);
          await q.waitForTimeout(150);
          await (await q.$('#medX')).screenshot({ path: `/tmp/nb/t/med_${u}_${fond === '#000' ? 'n' : 'b'}.png` });
        }
      await q.evaluate(() => document.querySelectorAll('.overlay').forEach(o => o.classList.remove('show')));
    }
    /* image de partage */
    await q.setViewportSize({ width: 1200, height: 630 });
    await q.evaluate(() => { royChoisir(0); go('levels'); window.scrollTo(0, 0); });
    await q.waitForTimeout(900);
    await q.evaluate(lang => {
      const art = document.querySelector('.screen.show .royBox .seuil > svg').cloneNode(true);
      const d = document.createElement('div');
      d.id = 'partage';
      d.style.cssText = 'position:fixed;inset:0;z-index:99999;display:flex;align-items:center;' +
        'background:linear-gradient(180deg,#ffe5d4 0%,#ecf4e5 100%);overflow:hidden';
      const g = document.createElement('div');
      g.style.cssText = 'flex:0 0 640px;height:630px;display:flex;align-items:flex-end;justify-content:center';
      art.style.cssText = 'width:640px;height:auto;display:block;-webkit-mask-image:linear-gradient(90deg,#000 82%,transparent);mask-image:linear-gradient(90deg,#000 82%,transparent)';
      g.appendChild(art);
      const t = document.createElement('div');
      t.style.cssText = 'flex:1;padding:0 64px 0 24px;color:#26222b';
      t.innerHTML = `<div style="display:flex;align-items:center;gap:18px;color:#2f4b68">${majiIc().replace('<svg', '<svg style="width:84px;height:92px"')}` +
        `${wordmark().replace('<svg', '<svg style="height:64px;width:auto;stroke-width:3.2"')}</div>` +
        `<p style="font:italic 400 44px/1.22 Lora,serif;margin:34px 0 0">${lang === 'fr' ? 'D’un souffle,<br>tout le ciel s’en va.' : 'One breath,<br>and the whole sky goes.'}</p>` +
        `<p style="font:600 25px/1.35 Inter,sans-serif;margin:26px 0 0;color:#5d4266">${lang === 'fr' ? 'Le voyage de Maji, la petite goutte,<br>à travers cinq royaumes.' : 'The journey of Maji, the little drop,<br>through five realms.'}</p>`;
      d.append(g, t);
      document.body.appendChild(d);
    }, lang);
    await q.evaluate(() => document.fonts.ready);
    await q.waitForTimeout(500);
    await q.screenshot({ path: path.join(V, `partage/nuvelo_partage_${lang}_1200x630_x2.png`) });
    if (q.errs.length) console.log('ERREURS', lang, q.errs);
    await q.context().close();
  }
  await b.close();
  console.log('ok');
})();
