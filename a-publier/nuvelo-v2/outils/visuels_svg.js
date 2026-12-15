/* SVG autonomes tirés des SOURCES du jeu (aucun redessin) : Maji (src/js/maji.js + maji_acc.js), logotype (wordmark
   et vignette de Maji, comme l'en-tête de l'accueil, icones.js), icône (iconSVG, icones.js, = out/nuvelo_icone*.svg).
   node visuels_svg.js <src du jeu> <dossier visuels> ; les boîtes (viewBox) sont ensuite resserrées au navigateur
   (visuels_png.js). */
'use strict';
const fs = require('fs'), path = require('path');
const [SRC, OUT] = process.argv.slice(2);
require(path.join(SRC, 'js/maji.js'));
require(path.join(SRC, 'js/maji_acc.js'));
const QJ = globalThis.QJ;
const svg = (vb, body) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}">${body}</svg>\n`;
/* en clair, le liseré « qml » est transparent (jeton --qlis) */
const clair = s => s.replace(/class="qml"/g, 'stroke="none"');
const W = (f, s) => fs.writeFileSync(path.join(OUT, f), s);
/* Maji : illustration (trait fin inégal des 40 illustrations), vignette (trait continu, celle du logo), repère */
W('maji/maji.svg', svg('-20 -25 140 130', clair(QJ.maji('c', '', '', 'm', {}))));
W('maji/maji_vignette.svg', svg('-20 -25 140 130', clair(QJ.maji('c', '', '', 'm', { sw: 4 }))));
W('maji/maji_repere_plateau.svg', svg('-20 -25 140 130', clair(QJ.majiP('m', 7))));
const EXPR = { c: 'contente', j: 'joie', e: 'emerveillee', s: 'surprise', w: 'clin_d_oeil', t: 'triste', f: 'fatiguee' };
for (const [k, n] of Object.entries(EXPR)) W(`maji/expressions/maji_${n}.svg`, svg('-20 -25 140 130', clair(QJ.maji(k, '', '', 'm', {}))));
const ETAT = { b: 'brume', f: 'flocon', g: 'glace', l: 'lumiere' };
for (const [k, n] of Object.entries(ETAT)) W(`maji/etats/maji_${n}.svg`, svg('-70 -70 240 240', clair(QJ.maji('c', k, '', 'm', {}))));
const ROM = ['I', 'II', 'III', 'IV', 'V'];
for (let r = 0; r < 5; r++) for (let m = 1; m <= 8; m++)
  W(`maji/accessoires/maji_royaume${r + 1}_monde${m}.svg`, svg('-20 -25 140 130', clair(QJ.maji('c', '', `${ROM[r]}.${m}`, 'm', {}))));
/* logotype : vignette de Maji + « nuvelo » au trait rond, encre bleue des icônes (#2f4b68), comme l'accueil */
const ic = fs.readFileSync(path.join(SRC, 'js/icones.js'), 'utf8');
const wm = ic.match(/const wordmark = \(\) =>\s*([\s\S]*?);\n/)[1];
const wordmarkStr = new Function('return ' + wm)();
const wmBody = wordmarkStr.replace(/^<svg[^>]*>/, '').replace(/<\/svg>$/, '');
const trait = '<g fill="none" stroke="#2f4b68" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round">';
W('logo/nuvelo_logotype.svg', svg('-1 -1 127.5 34', trait + wmBody + '</g>'));
W('logo/nuvelo_logotype_sombre.svg', svg('-1 -1 127.5 34', trait.replace('#2f4b68', '#b7c8e0') + wmBody + '</g>'));
W('logo/nuvelo_logo.svg', svg('0 0 168 38', `<g transform="translate(0 1) scale(.39)">${clair(QJ.maji('c', '', '', 'L', { sw: 4 }))}</g>` +
  `<g transform="translate(42 3)">${trait}${wmBody}</g></g>`));
const iconSrc = ic.match(/function iconSVG\(dark, square\) \{[\s\S]*?\n\}/)[0];
const iconSVG = new Function(iconSrc + '\nreturn iconSVG;')();
W('logo/nuvelo_icone.svg', iconSVG(false) + '\n');
W('logo/nuvelo_icone_sombre.svg', iconSVG(true) + '\n');
W('logo/nuvelo_icone_carre.svg', iconSVG(false, true) + '\n');
console.log('ok');
