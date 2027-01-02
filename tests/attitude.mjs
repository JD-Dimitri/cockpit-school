// Atelier « Attitude » : l'angle écrit est l'angle dessiné, pour les 10 appareils. node tests/attitude.mjs
import { dirname, resolve } from 'node:path'; import { fileURLToPath, pathToFileURL } from 'node:url'; import { tmpdir } from 'node:os'; import { createRequire } from 'node:module';
const R = resolve(dirname(fileURLToPath(import.meta.url)), '..'), F = R + '/frontend', { build } = createRequire(F + '/package.json')('esbuild'), out = resolve(tmpdir(), 'attitude-test.mjs');
globalThis.document = { createElement: () => ({ getContext: () => ({ createRadialGradient: () => ({ addColorStop() {} }), fillRect() {} }) }) };
await build({ stdin: { contents: `export * from './src/cours/ateliers/attitude3d';`, resolveDir: F, loader: 'ts' }, bundle: true, format: 'esm', outfile: out, logLevel: 'error' });
const M = await import(pathToFileURL(out)); let ok = 0, ko = 0; const t = (c, m) => { c ? ok++ : ko++; console.log(c ? 'OK   ' : 'ÉCHEC', m); }, pr = (a, b) => Math.abs(((a - b + 540) % 360) - 180) < 0.11;
for (const id of ['a320', 'a330', 'a350', 'b777', 'lj60', 'c172', 'rafale', 'h125', 'r44', 's76']) {
  const W = M.mondeAttitude(id), bad = []; let n = 0;
  for (const a of [-60, -23, 0, 15, 45]) for (const r of [-120, -48.6, 0, 25, 45, 90]) for (const c of [0, 90, 215]) { n++; W.maj(0, 0.03, { a: a * M.RAD, r: r * M.RAD, c: c * M.RAD / 4, p: 0, m: 0 }); const q = W.mesure(); if (!pr(q.assiette, a) || !pr(q.inclinaison, r) || !pr(q.cap, c)) bad.push([a, r, c, q]); }
  t(!bad.length, `${id} : ${n} positions écrites, relues à l'identique ${JSON.stringify(bad[0] || '')}`);
  W.maj(0, 0.03, { a: 45 * M.RAD, r: 0, c: 0, p: 0, m: 0 }); W.racine.updateMatrixWorld(true); const V = (k) => { const o = W.pieces.get(k).ancre, e = o.matrixWorld.elements; return [e[12], e[13], e[14]]; }; t(V('axe')[1] > 4 && V('axe')[0] < -4, `${id} : assiette 45°, le nez est bien en haut`);
  W.maj(0, 0.03, { a: 0, r: 45 * M.RAD, c: 0, p: 0, m: 1 }); W.racine.updateMatrixWorld(true); t(V('droite')[1] < -0.5 && V('gauche')[1] > 0.5, `${id} : inclinaison 45°, le côté droit est bien en bas`);
}
console.log(`${ok}/${ok + ko} vérifications`); process.exit(ko ? 1 : 0);
