// Parcours documentaire : chaque ligne de chaque document de chaque parcours a une explication ; fiches, étapes et parcours complets.
import { readFileSync } from 'node:fs'; import { createRequire } from 'node:module'; import { fileURLToPath } from 'node:url'; import { resolve, dirname } from 'node:path';
const ici = dirname(fileURLToPath(import.meta.url)), req = createRequire(resolve(ici, '../frontend/package.json')); let es; try { es = req('esbuild'); } catch { es = await import(process.env.ESBUILD || 'esbuild'); }
const b = await es.build({ entryPoints: [resolve(ici, '../frontend/src/cours/documentaire/lignes.ts')], bundle: true, write: false, format: 'esm' }); const { expliquer } = await import('data:text/javascript;base64,' + Buffer.from(b.outputFiles[0].text).toString('base64'));
const D = JSON.parse(readFileSync(process.argv[2] || resolve(ici, '../data/parcours-doc.json'), 'utf8')); let ok = 0, ko = 0; const t = (c, m) => { c ? ok++ : ko++; if (!c || process.env.V) console.log(c ? 'OK   ' : 'ÉCHEC', m); };
t(D.parcours.length >= 51, `${D.parcours.length} couples aéronef-parcours`); t(new Set(D.parcours.map((p) => p.ac)).size === 10, '10 aéronefs');
for (const f of D.fiches) { const T = D.docs[f.id]; t(!!T, 'documents de ' + f.id); let v = 0, m = new Map(); t(f.quoi && f.pourquoi && f.quand && f.analyser.length > 2 && f.comprendre, 'fiche complète ' + f.id);
  for (const x of T.textes) { const L = x.split('\n'); L.forEach((l, i) => { if (!l.trim()) return; v++; const e = expliquer(f.id, L, i); if (!e || /undefined|NaN/.test(e)) m.set(l.replace(/\d+/g, '#'), l + '  =>  ' + e); }); if (/undefined|NaN/.test(x)) t(false, `${f.id} : valeur illisible dans le document`); }
  t(!m.size, `${f.id} : ${v} lignes expliquées, ${m.size} sortes de lignes sans explication\n   ` + [...m.values()].slice(0, 12).join('\n   ')); }
t(D.etapes.every((e) => e.docs.length && e.texte.length && e.docs.every(([d]) => D.fiches.some((f) => f.id === d))), `${D.etapes.length} étapes, chacune avec ses documents`);
t(D.parcours.every((p) => D.fiches.every((f) => f.id === 'nogo' || p.d[f.id] != null || p.absent?.[f.id])), 'chaque parcours a chaque document, ou la raison de son absence');
console.log(`${ok}/${ok + ko} vérifications`); process.exit(ko ? 1 : 0);
