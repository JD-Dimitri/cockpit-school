// Règles de sécurité du code (audit CodeQL, PR 5, 27/12/2026) : ce contrôle refuse le retour des constructions corrigées.
import { readFileSync, existsSync } from 'node:fs'; import { execFileSync } from 'node:child_process'; import { createRequire } from 'node:module'; import { resolve, dirname } from 'node:path'; import { fileURLToPath } from 'node:url';
const R = resolve(dirname(fileURLToPath(import.meta.url)), '..'), lire = (f) => readFileSync(resolve(R, f), 'utf8'), git = execFileSync('git', ['ls-files', '-z', '--cached', '--others', '--exclude-standard'], { cwd: R, maxBuffer: 1e8 }).toString().split('\0').filter((f) => f && existsSync(resolve(R, f)));
let ok = 0, ko = 0; const t = (c, n, d = '') => { c ? ok++ : ko++; if (!c) console.log('ÉCHEC', n, d); };
const sans = (s) => s.replace(/\/\*[\s\S]*?\*\//g, (m) => m.replace(/[^\n]/g, ' ')).replace(/(^|\s)\/\/[^\n]*/g, '$1');      // commentaires retirés (lecture seulement)
const src = git.filter((f) => /^frontend\/src\/.*\.(ts|tsx|js|jsx)$/.test(f) && !f.includes('/vendor/')).map((f) => [f, sans(lire(f))]), ou = (re, sauf = []) => src.filter(([f, s]) => !sauf.includes(f.split('/').pop()) && re.test(s)).map(([f]) => f);
let l = ou(/\beval\s*\(|\(0,\s*eval\)|\bnew Function\s*\(|\bFunction\s*\(\s*['"`]|set(Timeout|Interval)\(\s*['"`]/); t(!l.length, 'exécution de texte (eval, Function, setTimeout en texte)', l);
l = ou(/from 'dompurify'/, ['securite.ts']); t(!l.length, 'DOMPurify en dehors de securite.ts', l);
l = src.flatMap(([f, s]) => [...s.matchAll(/dangerouslySetInnerHTML=\{([^\n]{0,60})/g)].filter((m) => !/^(htmlPropre\(|safe\(|html\}|h\}|\{ __html: md\()/.test(m[1])).map((m) => f + ' : ' + m[1])); t(!l.length, 'HTML affiché sans passer par securite.ts', l);
for (const [f, re] of [['CoursPro', /const md = .*propre\(/], ['WPCourse', /const md = .*propre\(/], ['Volumes', /const safe = .*htmlPropre\(/], ['Courses', /const safe = .*htmlPropre\(/], ['PrintCourse', /const safe = .*htmlPropre\(/]]) t(re.test(lire(`frontend/src/pages/${f}.tsx`)), 'nettoyage des cours', f);
l = ou(/replace\(\/<\[\^>\]\+>\/|replace\(\/<script/); t(!l.length, 'expression régulière utilisée comme filtre de balises', l);
// scripts d'un autre serveur : empreinte obligatoire
for (const f of git.filter((x) => /\.html$/.test(x) && !x.startsWith('docs/'))) for (const m of lire(f).matchAll(/<script\b[^>]*\bsrc="(https?:)?\/\/[^>]*>/g)) t(/integrity="sha(256|384|512)-[A-Za-z0-9+/=]{40,}"/.test(m[0]) && /crossorigin/.test(m[0]), 'script externe sans empreinte', f);
const L = lire('legacy/plane-trajectories.html'); t(!/replace\(\/<\[\^>\]\+>\/g/.test(L), 'moteur : filtre de balises par expression régulière'); t(/function sanitize\(c,k\)\{ for\(const q in c\) if\(typeof c\[q\]==='string'\) c\[q\]=NETN\(c\[q\]\)/.test(L), 'moteur : noms de l\'équipage nettoyés');
// serveur : règles d'accès bornées, aucune donnée réservée en cache partagé
const Y = lire('backend/config/packages/security.yaml'); for (const m of Y.matchAll(/path: (\^\/api\S*), roles: (\w+)/g)) if (m[1] !== '^/api') t(/(\$|\(\/\|\$\))$/.test(m[1]), 'règle d\'accès non bornée', m[1]);
t(/path: \^\/api, roles: ROLE_USER/.test(Y), 'règle par défaut : compte connecté'); t(!/setPublic\(\)/.test(lire('backend/src/Controller/DataController.php')), 'données réservées en cache public');
// choix du plan de vol et pont
const esbuild = createRequire(resolve(R, 'frontend/package.json'))('esbuild'), charge = async (c) => import('data:text/javascript;base64,' + Buffer.from((await esbuild.build({ stdin: { contents: c, resolveDir: resolve(R, 'frontend'), loader: 'ts' }, bundle: true, write: false, format: 'esm' })).outputFiles[0].contents).toString('base64'));
const M = await charge("export * from './src/cours/plan/plan'; export * from './src/liens'; export { PONT_EXT } from './src/legacy-ext/pont';");
for (const [a, m, x] of [['a350', 'full-350-ret', 'a350/full-350-ret'], ['a350', 'faux', 'a350/full-350'], ['constructor', 'x', 'a320/full-fw'], ['__proto__', null, 'a320/full-fw'], [null, null, 'a320/full-fw'], ['"><script>', '', 'a320/full-fw']]) { const c = M.choixSur(a, m); t(c.ac + '/' + c.mi === x, 'choix du plan', [a, m, c]); }
for (const e of M.PLAN) for (const s of e.s) for (const q of s.l) for (const a of Object.keys(M.PARCOURS)) { const u = M.adresse(q, a, (id) => '#/cours/preparatoire/' + id); t(M.pageSure(u, '') === u, 'lien du plan vers une page du site', u); }
for (const k of Object.keys(M.REPERES)) t(M.PONT_EXT.includes(`"${k}":[`), 'repère absent du pont', k); t(!/<\/?script/i.test(M.PONT_EXT), 'pont : balise dans le script'); new (Object.getPrototypeOf(function () {}).constructor)(M.PONT_EXT); t(true, 'pont : syntaxe');
// toute action simple admise dans l'adresse doit être admise par le pont (27/12/2026 : « acad » et « qcm » oubliés, l'Académie et le QCM ne s'ouvraient plus depuis les cours)
{ const mots = lire('frontend/src/pages/Simulator.tsx').match(/const ACTION = \/\^\((.*)\)\$\/;/)[1].split('|').filter((x) => /^[a-z]+$/.test(x) && !['intro', 'niveau', 'sys', 'auto)(:@[a-z]+)?'].includes(x)), pont = M.PONT_EXT.match(/ACTIONS = \[([^\]]*)\]/)[1];
  t(mots.length >= 6, 'actions du simulateur introuvables', mots); for (const m of mots) t(pont.includes(`'${m}'`), 'action admise par l\'adresse, refusée par le pont', m); }
// secrets dans les fichiers suivis
l = git.filter((f) => /(^|\/)\.env\.(local|.*\.local)$|\.(pem|key|p12|sqlite)$/.test(f)); t(!l.length, 'fichier secret suivi par Git', l);
console.log(`${ok}/${ok + ko} vérifications`); process.exit(ko ? 1 : 0);
