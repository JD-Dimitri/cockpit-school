// Cours « Présentation générale de l'aéronef » : aucun équipement oublié, aucune référence cassée, sens direct et sens inverse d'accord.
// node tests/aeronef_donnees.mjs
import { createRequire } from 'node:module'; import { readFileSync } from 'node:fs'; import { fileURLToPath } from 'node:url'; import path from 'node:path';
const R = path.dirname(path.dirname(fileURLToPath(import.meta.url))), esbuild = createRequire(R + '/frontend/package.json')('esbuild');
const b = await esbuild.build({ stdin: { contents: "export * from './donnees'; export * from './origines'; export * from './ordre';", resolveDir: R + '/frontend/src/cours/aeronef', loader: 'ts' }, bundle: true, write: false, format: 'esm', loader: { '.webp': 'empty' } });
const M = await import('data:text/javascript;base64,' + Buffer.from(b.outputFiles[0].text).toString('base64'));
const sim = JSON.parse(readFileSync(R + '/tests/fixtures/commandes_simulateur.json')), faa = new Set(JSON.parse(readFileSync(R + '/data/history/faa_lessons_learned.json')).evenements.map((e) => e.id));
let ok = 0, ko = 0; const t = (c, m) => { if (c) { ok++; console.log('✔', m); } else { ko++; console.log('✘', m); } };
for (const a of Object.values(M.AC)) {
  const I = M.items(a), ids = new Set(I.map((i) => i.id)), E = a.ordre.flatMap((p) => p.etapes), D = M.docs(M.VOLS[a.id]);
  t(ids.size === I.length, `${a.id} : ${I.length} équipements, identifiants uniques ${I.map((i) => i.id).filter((x, k, L) => L.indexOf(x) !== k)}`);
  if (sim[a.id]) t(sim[a.id].every((x) => ids.has(x)), `${a.id} : les ${sim[a.id].length} commandes du simulateur sont toutes dans le cours ${sim[a.id].filter((x) => !ids.has(x))}`);
  const dbl = a.pans.flatMap((p) => p.items.map((i) => p.n + '|' + i.n)).filter((x, k, L) => L.indexOf(x) !== k); t(!dbl.length, `${a.id} : aucun nom en double dans un même panneau ${dbl}`);
  t([1, 2, 3, 4, 5, 6].every((z) => a.pans.some((p) => p.zone === z)), `${a.id} : zones 1 à 5 et cabine présentes`);
  const v = I.filter((i) => !i.n || !i.sert || !i.act || i.pieces.some((p) => !a.pieces[p]) || (i.orig && !M.ORIGINES[i.orig]) || /#/.test(i.n + i.sert + i.act + i.eff)); t(!v.length, `${a.id} : fiches complètes ${v.map((i) => i.id + ':' + i.pieces.filter((p) => !a.pieces[p]))}`);
  t(I.every((i) => i.pieces.every((p) => M.parPiece(a, p).includes(i))), `${a.id} : sens inverse identique au sens direct`);
  const x = E.filter((e) => e.ids.some((i) => !ids.has(i)) || (e.doc && !D[e.doc[0]]?.l.some((l) => l[0] === e.doc[1])) || (e.ecr && !M.ECRANS[e.ecr[0]]?.c.some((c) => c[0] === e.ecr[1]))); t(!x.length, `${a.id} : ${E.length} gestes en ${a.ordre.length} phases, tous reliés ${x.map((e) => e.ids + ' ' + (e.doc || '') + ' ' + (e.ecr || ''))}`);
  t(E.every((e) => !e.ecr || e.doc), `${a.id} : toute case d'écran a son document`);
}
t(Object.values(M.ORIGINES).every((o) => (o.evt ? faa.has(o.evt) : /^https:\/\//.test(o.url))), 'origines : chacune mène à une fiche HISTORY ou à un document officiel');
console.log(`\n${ok}/${ok + ko} vérifications`); process.exit(ko ? 1 : 0);
