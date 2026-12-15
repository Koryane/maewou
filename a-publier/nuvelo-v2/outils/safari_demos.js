/* node safari_demos.js <fichier.html> … : contrôle de syntaxe Safari 15.4 des démos (non testé sur iPhone). */
/* méthode de test3/safari.js (motifs refusés avant Safari 16.4), plus une passe esbuild cible safari15.4 :
   le script de la démo doit ressortir sans erreur ni avertissement de syntaxe */
const fs = require('fs'), esb = require('/opt/npm-tools/node_modules/esbuild');
const motifs = [
  [/\(\?<[=!]/, 'regex à rétroaction'], [/\bstatic\s*\{/, 'bloc static'],
  [/\.toSorted\(|\.toReversed\(|\.toSpliced\(|\.with\(\d/, 'tableaux non mutants'],
  [/Object\.groupBy|Map\.groupBy/, 'groupBy'], [/Promise\.withResolvers/, 'withResolvers'],
  [/\.checkVisibility\(/, 'checkVisibility'],
];
for (const f of process.argv.slice(2)) {
  const src = fs.readFileSync(f, 'utf8');
  const fautes = motifs.filter(([re]) => re.test(src)).map(([, m]) => m);
  const js = [...src.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]).join('\n;\n');
  let r;
  try {
    r = esb.transformSync(js, { target: 'safari15.4', minify: true });
  } catch (e) {
    r = { err: e.message.slice(0, 300) };
  }
  console.log(f.split('/').pop(), 'motifs:', fautes.length ? fautes : 'aucun', '| esbuild safari15.4:',
    r.err ? 'ERREUR ' + r.err : `ok (${r.warnings.length} avertissement(s))`);
}
/* contre-épreuve : si rien n'est à abaisser pour Safari 15.4, la sortie safari15.4 = la sortie esnext */
for (const f of process.argv.slice(2)) {
  const js = [...fs.readFileSync(f, 'utf8').matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]).join('\n;\n');
  const a = esb.transformSync(js, { target: 'safari15.4', minify: true }).code,
    b = esb.transformSync(js, { target: 'esnext', minify: true }).code;
  console.log(f.split('/').pop(), 'safari15.4 = esnext :', a === b);
}
