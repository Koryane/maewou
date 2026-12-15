/* Fabrique les deux démos gratuites du site à partir du build de PRODUCTION du jeu (node build.js prod, fichier
   out/nuvelo.min.html : sans « Tout débloquer », sans achat simulé). Aucune source du jeu n'est modifiée : on remplace
   quatre petits morceaux du fichier minifié, et le script s'arrête si l'un d'eux n'est pas trouvé exactement une fois.
   1. langue fixée (fr ou en) au lieu de la langue du navigateur ;
   2. bouton « Débloquer » de la fenêtre Nuvelo Plus : parent.postMessage({maewou:'buy',app:'nuvelo'},'*') ;
   3. « Restaurer mes achats » masqué (aucun achat possible dans la démo) ;
   4. prix masqué (le site affiche le prix lui-même ; la démo anglaise aurait montré « €4.99 »).
   node fabrique_demos.js <nuvelo.min.html de prod> <dossier de sortie> */
'use strict';
const fs = require('fs'), path = require('path');
const [src, out] = process.argv.slice(2);
const base = fs.readFileSync(src, 'utf8');
if (/testAll\s*:\s*!0|Tout débloquer/.test(base)) throw new Error('ce fichier n’est pas un build de production');
function rep(s, a, b) {
  const n = s.split(a).length - 1;
  if (n !== 1) throw new Error(`motif trouvé ${n} fois : ${a.slice(0, 60)}`);
  return s.replace(a, () => b);
}
for (const lg of ['fr', 'en']) {
  let h = base;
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
