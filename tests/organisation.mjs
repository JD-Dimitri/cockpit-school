// Organisation du COURS et du site (validée par l'auteur, 27/12/2026) : ordre des parties, aucune page perdue. node tests/organisation.mjs
import { build } from '../frontend/node_modules/esbuild/lib/main.js';
import { readFileSync, readdirSync } from 'node:fs';
const R = new URL('..', import.meta.url).pathname, r = await build({ entryPoints: [R + 'frontend/src/cours/organisation.ts'], bundle: true, write: false, format: 'esm' });
const { PHASES, OUTILS } = await import('data:text/javascript;base64,' + Buffer.from(r.outputFiles[0].text).toString('base64'));
let ko = 0, n = 0; const ok = (c, m, d = '') => { n++; if (!c) { ko++; console.log('ÉCHEC', m, d); } };
const S = PHASES.flatMap((p) => p.s), L = S.flatMap((s) => s.l), H = new Set([...L.map((c) => c.h || (c.pro ? '#/cours/' + c.pro : '')), ...OUTILS.map((o) => o[0])]);
ok(S.map((s) => s.n).join(' | ') === "Étape préparatoire | Préparation supérieure | Histoire de l'aviation | Réglementation | D'hier à aujourd'hui | Aéronautique | Le vol de A à Z | Météorologie | Géologie | Mathématiques | Médecine aéronautique | Cours 0 · Préparation scientifique | Laboratoire | Du premier vol à la ligne | Cours I · Initiation | Cours II · Confirmé | Cours III · Sélection ENAC | Les métiers de l'aviation | Documents annexes", 'ordre des dix-neuf parties (Réglementation, club et métiers ajoutés le 29/12/2026)', S.map((s) => s.n).join(' | '));
// pages présentes sur l'accueil du COURS avant la réorganisation : toutes doivent rester à un toucher (accueil, outils, onglets de la Documentation de vol, pied de page)
const app = readFileSync(R + 'frontend/src/App.tsx', 'utf8'), plan = readFileSync(R + 'frontend/src/pages/PlanVol.tsx', 'utf8'), tout = (h) => H.has(h) || app.includes(`'${h}'`) || plan.includes(`href="${h}"`);
for (const h of ['preparatoire', 'aeronef', 'preparation', 'officier', 'aeronefs', 'tour', 'ecoute', 'meteo', 'geologie', 'mathematiques', 'calculs', 'liaison', 'maths', 'entrainement', 'histoire', 'medical', 'anatomie', 'extreme', 'documents', 'physique', 'ateliers', 'labo', 'notes', 'pdf', 'notions', 'annexes', 'glossaire', 'documentaire', 'plan', 'vols']) ok(tout('#/cours/' + h), 'page toujours accessible : ' + h);
for (const h of ['niveau', 'acad', 'intro', 'sys', 'qcm']) ok(tout('#/simulateur/' + h), 'page toujours accessible : simulateur/' + h);
// chaque partie des données est dans un cycle affiché
const cycles = new Set(L.filter((c) => c.cycle).map((c) => c.cycle)); ok(['0', 'I', 'II', 'III', 'IV', 'V'].every((c) => cycles.has(c)), 'les six cycles sont affichés', [...cycles]);
const I = JSON.parse(readFileSync(R + 'data/academy.json')), rang = readFileSync(R + 'frontend/src/courses.ts', 'utf8').match(/RANG = \[([^\]]+)\]/)[1].match(/p\d/g), ids = (Array.isArray(I) ? I : I.parts).map((p) => p.id); ok(ids.every((x) => rang.includes(x)) && rang[0] === 'p3' && rang[1] === 'p4', 'Cours I : toutes les parties, brevet et reconversion en tête', ids);
ok(readdirSync(R + 'frontend/src/pages').every((f) => f !== 'Home.tsx'), 'ancien accueil supprimé');
console.log(`${n - ko}/${n} vérifications`); process.exit(ko ? 1 : 0);
