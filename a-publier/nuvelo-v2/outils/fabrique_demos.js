/* Fabrique les deux démos gratuites du site à partir du build de PRODUCTION du jeu (node build.js prod, fichier
   out/nuvelo.min.html : sans « Tout débloquer », sans achat simulé). Aucune source du jeu n'est modifiée : on remplace
   de petits morceaux du fichier minifié, et le script s'arrête si l'un d'eux n'est pas trouvé exactement une fois.
   1. langue fixée (fr ou en) au lieu de la langue du navigateur ;
   2. bouton « Débloquer » de la fenêtre Nuvelo Plus : parent.postMessage({maewou:'buy',app:'nuvelo'},'*') ;
   3. « Restaurer mes achats » masqué (aucun achat possible dans la démo) ;
   4. prix masqué (le site affiche le prix lui-même ; la démo anglaise aurait montré « €4.99 ») ;
   5. (15/12) seuls les ciels utiles au joueur gratuit sont embarqués (outils/demos_ciels.js : ciels gratuits complets,
      aperçus sans solution des marches d'essai, ciels du jour de la fenêtre [DEBUT, FIN], référence seule pour les
      autres) ; le conte et les noms des ciels ne gardent que la langue de la démo.
   node fabrique_demos.js <nuvelo.min.html de prod> <dossier de sortie> [debut fin]
   debut, fin : fenêtre des ciels du jour (AAAA-MM-JJ). Hors fenêtre, le ciel du jour est celui des Brumes Chaudes :
   refabriquer les démos avant la fin de la fenêtre. */
'use strict';
const fs = require('fs'), path = require('path');
const { allegeCiels, uneLangue } = require('./demos_ciels.js');
const [src, out, DEBUT = '2026-12-01', FIN = '2027-12-31'] = process.argv.slice(2);
const base = fs.readFileSync(src, 'utf8');
if (/testAll\s*:\s*!0|Tout débloquer/.test(base)) throw new Error('ce fichier n’est pas un build de production');
function rep(s, a, b) {
  const n = s.split(a).length - 1;
  if (n !== 1) throw new Error(`motif trouvé ${n} fois : ${a.slice(0, 60)}`);
  return s.replace(a, () => b);
}
const leger = allegeCiels(base, { debut: DEBUT, fin: FIN });
console.log(`ciels du jour gardés (${DEBUT} → ${FIN}) : ${leger.jours}`);
for (const [k, n] of Object.entries(leger.compte)) console.log(k.padEnd(16), JSON.stringify(n));
for (const lg of ['fr', 'en']) {
  let h = uneLangue(leger.html, lg);
  h = rep(h, 'lang=String(qs.get("lang")||navigator.language||"fr").slice(0,2)==="en"?"en":"fr"', `lang="${lg}"`);
  h = rep(h, '$("buyGo").onclick=()=>{PREVIEW?(paid=!0,store.set(KEY_PAID,"1"),closeSheet("buy"),toast(T.unlocked),' +
    'refreshAll()):toast(T.storeNA)}', '$("buyGo").onclick=()=>{try{parent.postMessage({maewou:"buy",app:"nuvelo"},' +
    '"*")}catch{}}');
  h = rep(h, '$("buyRestore").onclick=()=>toast(paid?T.unlocked:T.noRestore),',
    '$("buyRestore").onclick=null,$("buyRestore").hidden=!0,');
  h = rep(h, '$("buyPrice").textContent=priceTxt(),', '$("buyPrice").textContent="",$("buyPrice").hidden=!0,');
  h = rep(h, '<html lang="fr">', `<html lang="${lg}">`);
  const f = path.join(out, `nuvelo-demo-${lg}.html`);
  fs.writeFileSync(f, h);
  console.log(f, Buffer.byteLength(h), 'octets');
}
