// Histoire : données des accidents et incidents (NTSB, Wikidata) complètes, lisibles et sans nom de personne. node tests/histoire_accidents.mjs
import { readFileSync, readdirSync } from 'node:fs'; import { fileURLToPath } from 'node:url'; import path from 'node:path';
const D = path.join(path.dirname(path.dirname(fileURLToPath(import.meta.url))), 'data'), J = (n) => JSON.parse(readFileSync(`${D}/${n}.json`)); let ok = 0, ko = 0; const t = (c, m) => { c ? ok++ : ko++; console.log(c ? '✔' : '✘', m); };
const ix = J('accidents-index'), M = J('accidents-monde'); t(readdirSync(D).filter((f) => /^accidents-\d{4}\.json$/.test(f)).length === ix.annees.length, `${ix.annees.length} années, un fichier chacune`);
t(ix.annees.every(([a, n]) => n > 0 && a >= 1948 && a <= 2026) && ix.annees.filter(([a]) => a >= 1962).length === 65, 'aucune année manquante de 1962 à 2026');
let n = 0, inc = 0, mal = [], sansType = 0;
for (const [a, k, i, mo, morts, com] of ix.annees) { const R = J('accidents-' + a); n += R.length; inc += i; if (R.length !== k || R.filter((r) => r[0]).length !== i || R.filter((r) => r[6] > 0).length !== mo || R.reduce((s, r) => s + r[6], 0) !== morts || R.filter((r) => r[12] === 1).length !== com) mal.push('total ' + a);
  R.forEach((r) => { if (r.length !== 15 || !/^(0[1-9]|1[0-2])([0-2]\d|3[01])$/.test(r[1]) || r[9].some((x) => !ix.types[x]) || r[10] >= ix.phases.length || (r[5] && r[12] !== 1)) mal.push(a + ' ' + r[13]); if (!r[9].length) sansType++; }); }
t(!mal.length, `totaux et lignes justes, exploitant réservé au transport commercial ${mal.slice(0, 5)}`); t(n > 180000 && inc > 5500, `${n} événements, dont ${inc} incidents`); console.log('  ', sansType, 'sans type d\'événement publié');
const ch = (a, f) => J('accidents-' + a).find(f);
t(ch(1977, (r) => r[2] === 'Tenerife')[6] === 574, 'Tenerife 1977 : une seule ligne, chiffre du NTSB, pas compté deux fois'); t(ch(1979, (r) => r[2] === 'Chicago' && /DC-10/.test(r[4]))[6] === 273, 'Chicago 1979 : DC-10, 273 morts'); t(ch(1978, (r) => r[2] === 'San Diego' && r[6] === 144), 'San Diego 1978 : collision, 144 morts');
t(ch(1997, (r) => r[3] === '=CN') && !ch(1997, (r) => r[3] === 'CH'), 'codes des pays : même code dans les deux bases (Chine = CN)');
t(M.length > 2500 && new Set(M.map((r) => r[0])).size === M.length && M.every((r) => r.length === 13 && /^\d{4}-\d\d-\d\d$/.test(r[1]) && (r[2] || r[3])), `${M.length} événements du monde, uniques et datés`);
console.log(`\n${ok}/${ok + ko} vérifications`); process.exit(ko ? 1 : 0);
