// Modèle éclaté : chaque structure et chaque pièce du cours a sa forme 3D, sur les 10 appareils. node tests/modele3d.mjs
import { dirname, resolve } from 'node:path'; import { fileURLToPath, pathToFileURL } from 'node:url'; import { tmpdir } from 'node:os'; import { createRequire } from 'node:module';
const F = resolve(dirname(fileURLToPath(import.meta.url)), '../frontend'), { build } = createRequire(F + '/package.json')('esbuild'), out = resolve(tmpdir(), 'modele3d-test.mjs');
await build({ stdin: { contents: `export { modele } from './src/cours/aeronef/modele3d'; export { structures, MAT, matiere } from './src/cours/aeronef/structuresDonnees'; export { CAS, RIEN } from './src/cours/aeronef/materiauxCas';`, resolveDir: F, loader: 'ts' }, bundle: true, format: 'esm', platform: 'node', outfile: out, logLevel: 'error' });
const { modele, structures, MAT, matiere, CAS, RIEN } = await import(pathToFileURL(out)); let ok = 0, ko = 0; const t = (c, m) => { c ? ok++ : ko++; console.log(c ? 'OK  ' : 'ÉCHEC', m); };
const S = { a320: 'ligne', a330: 'ligne', a350: 'ligne', b777: 'ligne', lj60: 'lear', c172: 'cessna', h125: 'helico', r44: 'helico', s76: 'helico', rafale: 'chasse' };
for (const [a, sil] of Object.entries(S)) {
  const L = structures(a, sil).map((q) => q.s), M = modele(a, sil, L.map((s) => s.id)), manque = L.flatMap((s) => s.p.map((q, i) => [s.id, i])).filter(([d, i]) => !M.parts.some((p) => p.s === d && p.p === i)).map((x) => x.join(' '));
  const faux = M.parts.filter((p) => !L.find((s) => s.id === p.s)?.p[p.p] || !M.zones.some((z) => z.id === p.r) || [...p.g.getAttribute('position').array].some((v) => !Number.isFinite(v))).length;
  t(!manque.length && !faux, `${a} : ${M.parts.length} formes, ${M.zones.length} parties, ${L.length} structures ${manque.slice(0, 5)}`);
  t(L.every((s) => s.p.every((q, i) => MAT[matiere(a, s.id, i, q.m)])), `${a} : chaque pièce a un matériau`);
  t(CAS.some((c) => c.ac.includes(a)) || RIEN[a], `${a} : un cas propre à l'appareil, ou l'absence est écrite`);
}
t(CAS.every((c) => c.src[1].startsWith('https://') && c.cause && c.lecon && c.m.every((m) => MAT[m])), `${CAS.length} cas : cause, leçon, matériau et source`);
console.log(`\n${ok}/${ok + ko}`); process.exit(ko ? 1 : 0);
