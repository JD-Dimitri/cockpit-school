// Démonstration publique (auteur, 27/12/2026 13:11 : « périmètre contrôlé ») : le contenu réservé n'est pas livré, pas seulement fermé.
// Après « node build.mjs --demo » : node tests/perimetre_demo.mjs
import { readFileSync, readdirSync, existsSync } from 'node:fs'; import { resolve, dirname } from 'node:path'; import { fileURLToPath } from 'node:url';
const D = resolve(dirname(fileURLToPath(import.meta.url)), '../frontend/dist-demo'); if (!existsSync(D + '/m')) { console.log('dist-demo absent : node build.mjs --demo'); process.exit(1); }
const code = ['app.js', ...readdirSync(D + '/m').filter((f) => f.endsWith('.js') && !/^(en|de|it|es|ja|ar)-/.test(f) /* dictionnaires : ils contiennent des phrases d'interface, dont ce message */).map((f) => 'm/' + f)].map((f) => readFileSync(resolve(D, f), 'utf8')).join('\n').replace(/\\x([0-9A-Fa-f]{2})|\\u([0-9A-Fa-f]{4})/g, (m, x, u) => String.fromCharCode(parseInt(x || u, 16))).replace(/\\'/g, "'"), data = readdirSync(D + '/data'); /* esbuild écrit « é » \\xE9 : décodé, sinon la recherche ne prouverait rien */ let ok = 0, ko = 0;
const t = (c, n) => { c ? ok++ : ko++; if (!c) console.log('ÉCHEC', n); };
for (const m of ["Ce qu'il y a sous la combinaison", 'Un vol entier, raconté par ses papiers', 'Espace réservé aux administrateurs']) t(!code.includes(m), 'texte réservé livré : ' + m);
for (const f of ['academy.json', 'pdf', 'history', 'accidentologie', 'qcm-themes.json', 'glossary.json', 'aeronefs-monde.json', 'parcours-doc.json']) t(!data.includes(f), 'donnée réservée livrée : ' + f);
t(!data.some((f) => /^(accidents|atelier|academy)-/.test(f)), 'cours ou accidents livrés'); t(!existsSync(D + '/etudes'), 'études livrées'); t(!existsSync(D + '/app.js.map'), 'code source lisible livré'); t(code.includes('Crédits et licences'), 'crédits absents');
console.log(`${ok}/${ok + ko} vérifications`); process.exit(ko ? 1 : 0);
