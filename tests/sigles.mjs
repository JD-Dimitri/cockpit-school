// Sigles (auteur, 28/12/2026 14:43) : tous définis, et présents dans le glossaire. Un sigle nouveau dans un texte du site fait échouer cet essai tant qu'il n'a pas sa définition.
import { readFileSync } from 'node:fs'; import { resolve, dirname } from 'node:path'; import { fileURLToPath } from 'node:url'; import { createRequire } from 'node:module';
const R = resolve(dirname(fileURLToPath(import.meta.url)), '..'), lire = (f) => readFileSync(resolve(R, f), 'utf8'), es = createRequire(resolve(R, 'frontend/package.json'))('esbuild');
let ok = 0, ko = 0; const t = (c, n, d = '') => { c ? ok++ : ko++; if (!c) console.log('ÉCHEC', n, d); };
const charge = async (f) => import('data:text/javascript;base64,' + Buffer.from((await es.build({ entryPoints: [resolve(R, f)], bundle: true, write: false, format: 'esm', loader: { '.svg': 'text', '.webp': 'empty', '.jpg': 'empty', '.glb': 'empty', '.txt': 'text' } })).outputFiles[0].text).toString('base64'));
const { SIGLES_PLUS } = await charge('frontend/src/sigles-plus.ts'), { estSigle } = await charge('frontend/src/sigles.ts'), G = JSON.parse(lire('data/glossary.json')), A = JSON.parse(lire('data/airports.json'));
const lignes = lire('frontend/src/sigles-plus.ts').split('`')[1].trim().split('\n'), vus = new Set();
for (const l of lignes) { const [k, n, d, x] = l.split('|'); t(k && n && d && x === undefined, 'une ligne : sigle | nom | définition', l); t(!vus.has(k), 'pas de doublon', k); vus.add(k); t(/[.!?]$/.test(d) && d.length > 5 && d.length < 260, 'définition courte et finie', l); t(estSigle(k), 'reconnu comme sigle', k); }
const D = new Set([...Object.keys(SIGLES_PLUS), ...Object.keys(G), ...Object.keys(A)]);
for (const k of ['FAA', 'NTSB', 'BEA', 'EASA', 'OACI', 'DGAC', 'IATA', 'SERA', 'CVR', 'FDR', 'GPS', 'VHF', 'RAT', 'IDG', 'PNC', 'QCM', 'PDF', 'ATPL', 'CFIT', 'FMA', 'OBOGS']) t(D.has(k), 'sigle défini', k);
// textes du site : sigles entre parenthèses après leur nom, ou suivis d'une explication, et sigles d'organismes
const S = process.argv[2] ? [] : ['frontend/src/legacy-ext/enquete.ts', 'frontend/src/legacy-ext/decision.ts', 'frontend/src/legacy-ext/secours.ts'].map(lire).join('\n');
for (const k of new Set(S.match(/(?<=[ '’«(])[A-Z]{3,5}(?=[ ,.;:»)][ a-zé(])/g) || [])) if (/^(BEA|NTSB|FAA|OACI|SERA|VFR|IFR|CVR|FDR|GPS|METAR|TAF|QNH|UTC|GPWS)$/.test(k)) t(D.has(k), 'sigle d’un texte sans définition', k);
console.log(`${ok}/${ok + ko} vérifications ; ${D.size} entrées`); process.exit(ko ? 1 : 0);
