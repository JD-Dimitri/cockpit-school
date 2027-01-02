// Cours « Boutons, manettes et écrans » : aucune commande oubliée, dans aucun appareil (règle « 10/1_proj_exc_chs_spec »). node tests/commandes_cours.mjs
import { createRequire } from 'module'; import { existsSync } from 'fs'; import { fileURLToPath } from 'url'; import path from 'path';
const R = path.dirname(path.dirname(fileURLToPath(import.meta.url))), esbuild = createRequire(R + '/frontend/package.json')('esbuild');
const b = await esbuild.build({ stdin: { contents: "export * from './donnees'; export * from './fonctions'; export * from './gardes'; export * from './planches'; export { VOLS, docs, ECRANS } from './ordre';", resolveDir: R + '/frontend/src/cours/aeronef', loader: 'ts' }, bundle: true, write: false, format: 'esm', platform: 'node', loader: { '.webp': 'empty' } });
const m = await import('data:text/javascript;base64,' + Buffer.from(b.outputFiles[0].text).toString('base64')); let ok = 0, ko = 0; const t = (c, n, d = '') => { c ? ok++ : (ko++, console.log('ÉCHEC', n, d)); };
const L = Object.values(m.AC); t(L.length === 10, 'dix appareils');
for (const a of L) {
  const T = m.toutes(a), V = m.vol(a), D = m.docs(m.VOLS[a.id]);
  const sans = T.filter((i) => { const g = m.garde(a.id, i.id); return !g || !g.quand || !g.si || !g.protTxt || !g.maisSi || !'BGP'.includes(g.prot) || !(g.niv >= 0 && g.niv <= 2); }); t(!sans.length, `${a.n} : chaque commande a sa mise en garde`, sans.map((i) => i.id));
  t([1, 2, 3, 4, 5].every((z) => T.some((i) => m.zone5(i) === z)), `${a.n} : cinq zones remplies`, [1, 2, 3, 4, 5].map((z) => T.filter((i) => m.zone5(i) === z).length));
  t([1, 2, 3, 4, 5].every((z) => m.planche(a, z) && existsSync(`${R}/frontend/assets/planches/${a.id}_${z}.webp`)), `${a.n} : cinq images`);
  const pts = Object.values(m.PLANCHES[a.id] || {}).flatMap((z) => z.pts); t(pts.every((p) => m.item(a, p.id) && p.x >= 0 && p.y >= 0 && p.w > 0 && p.h > 0 && p.x + p.w <= 1.001 && p.y + p.h <= 1.001), `${a.n} : chaque place mène à une commande`, pts.filter((p) => !m.item(a, p.id)).map((p) => p.id));
  if (a.fam === 'ligne') { const vus = new Set(pts.map((p) => p.id)), n = T.filter((i) => vus.has(i.id)).length; t(n / T.length >= 0.8, `${a.n} : au moins 80 % des commandes montrées à leur place`, `${n}/${T.length} : ${T.filter((i) => !vus.has(i.id)).map((i) => i.id)}`); }
  t(V.length === a.ordre.reduce((s, p) => s + p.etapes.length, 0), `${a.n} : aucun geste perdu`, V.length); t(V.every((p) => p.L.length === p.e.ids.length), `${a.n} : chaque geste mène à ses commandes`, V.filter((p) => p.L.length !== p.e.ids.length).map((p) => p.e.ids));
  t(V.every((p) => !p.e.doc || D[p.e.doc[0]]?.l.some((l) => l[0] === p.e.doc[1])), `${a.n} : chaque document lié existe`); t(V.every((p) => !p.e.ecr || m.ECRANS[p.e.ecr[0]]), `${a.n} : chaque écran lié existe`);
  for (const b2 of m.autres(a)) for (const i of T) { const r = m.pareil(a, i, b2); if (r.sorte !== 'absent' && !r.L.length) t(false, `${a.n} / ${b2.n} : ${i.id}`); }
  const e = V.map((p) => m.etat(p.phase)[1]); t(e.every((x, k) => !k || x >= e[k - 1]), `${a.n} : l'avion animé ne recule jamais`, a.ordre.map((p) => p.n + ' ' + m.etat(p.n)[1]));
}
t(m.garde('r44', 'map').cle === 'ecranmot' && m.garde('lj60', 'map').cle === 'lumposte' && m.garde('lj60', 'ir1').cle === 'ahrs' && m.garde('a320', 'door').cle === 'porteposte' && m.garde('h125', 'door').cle === 'porteheli', 'un même code, deux commandes différentes : bonne règle');
console.log(`${ok}/${ok + ko} vérifications`); process.exit(ko ? 1 : 0);
