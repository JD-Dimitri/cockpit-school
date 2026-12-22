// Construit LEARJET_ETUDE_PRO.html (GO_LEARJET_SYNC_PRO, 22/12/2026) sans recopier de code :
//  - étude d'origine : frontend/etudes/N722BD.html (inchangée, ses fonctions sont préservées) ;
//  - thème commun « Cockpit de luxe » : frontend/src/legacy-ext/theme.ts (THEME_EXT, injecté tel quel) ;
//  - transition commune : styles et icône lus dans frontend/src/legacy-ext/transition.ts ;
//  - couche propre à l'étude : frontend/etudes/pro/etude-pro.css et etude-pro.js ;
//  - fiche d'accidentologie : data/accidentologie/ERA27MA026_N722BD.json ; historique : docs/learjet/CHANGELOG_LEARJET.md.
// Usage : node tools/learjet_etude.mjs [sortie.html]   (appelé par frontend/build.mjs ; sortie par défaut frontend/dist/etudes/)
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const rd = (p) => readFileSync(resolve(ROOT, p), 'utf8');
const out = resolve(ROOT, process.argv[2] || 'frontend/dist/etudes/LEARJET_ETUDE_PRO.html');

function rawExport(ts, name) { // contenu d'un « export const NAME = String.raw`...`; »
  const i = ts.indexOf(`export const ${name} = String.raw\``); if (i < 0) throw new Error(`${name} introuvable`);
  const a = ts.indexOf('`', i) + 1, b = ts.lastIndexOf('`;'); return ts.slice(a, b);
}
const theme = rawExport(rd('frontend/src/legacy-ext/theme.ts'), 'THEME_EXT');
const trTs = rd('frontend/src/legacy-ext/transition.ts');
const cssExpr = trTs.slice(trTs.indexOf("css.textContent = '#ps-trans") + 'css.textContent = '.length, trTs.indexOf(';\ndocument.head.appendChild(css);'));
const transCss = Function('return ' + cssExpr)();
const planeExpr = trTs.match(/var PLANE = ('[^\n]*?');\n/)[1];
const plane = Function('return ' + planeExpr)();

const fiche = JSON.parse(rd('data/accidentologie/ERA27MA026_N722BD.json'));
const log = rd('docs/learjet/CHANGELOG_LEARJET.md');
const histo = log.split(/^## /m).slice(1).map((b) => { const [h, ...r] = b.split('\n'); return [h.trim(), r.filter((l) => /^- /.test(l)).map((l) => l.slice(2)).join(' ')]; }).slice(0, 12);
const version = (log.match(/^## (v[\d.]+[^\n]*)/m) || [, ''])[1];
const tech = [ // [grandeur, valeur, catégorie, note]
  ['Masse maximale au décollage', '23 500 lb (10 660 kg)', 'FACTUEL', 'FAA, fiche de certification A10CE'],
  ['Masse maximale à l\'atterrissage', '19 500 lb (8 845 kg)', 'FACTUEL', 'FAA, fiche de certification A10CE'],
  ['Masse maximale sans carburant', '16 000 lb (7 257 kg)', 'FACTUEL', 'FAA, fiche de certification A10CE'],
  ['Masse retenue par l\'étude pour l\'incidence', '≈ 9 t', 'HYPOTHÈSE', 'Étude N722BD, écrans du poste'],
  ['Carburant au moment de l\'impact', '≈ 1,6 t', 'HYPOTHÈSE', 'Étude N722BD, panneau des retombées'],
  ['Poussée, N1, ITT pendant le vol', 'non publiés', 'INCONNU', ''],
];
const data = { fiche, histo, version, tech, plane, simuUrl: '../#/simulateur/go:lj60:full-lj60-ele:guide' };

let html = rd('frontend/etudes/N722BD.html');
const inj = `<!-- LEARJET ÉTUDE PRO : couche COCKPIT SCHOOL (tools/learjet_etude.mjs) -->
<style id="ps-trans-css">${transCss}</style>
<style id="lj-pro-css">${rd('frontend/etudes/pro/etude-pro.css')}</style>
<script>${theme}</script>
<script>window.__LJ_PRO__=${JSON.stringify(data).replace(/</g, '\\u003c')};</script>
<script>${rd('frontend/etudes/pro/etude-pro.js')}</script>
`;
// Accès en lecture aux contrôles d'orbite de l'étude (sans modifier son code) : on note chaque instance créée
// d'OrbitControls et la scène passée au rendu. Indispensable aux vues avant / arrière / gauche / droite / dessous.
const ORB = '<script src="https://cdn.jsdelivr.net/npm/three@0.128.0/examples/js/controls/OrbitControls.js"></script>';
const hook = `<script>(function(){ var O = THREE.OrbitControls; if (!O) return; window.__LJ_CTRLS = []; THREE.OrbitControls = class extends O { constructor(c, d){ super(c, d); window.__LJ_CTRLS.push(this); } }; })();</script>`;
if (!html.includes(ORB)) throw new Error('balise OrbitControls introuvable');
html = html.replace(ORB, ORB + hook);
const k = html.lastIndexOf('</body>'); if (k < 0) throw new Error('</body> introuvable dans l\'étude');
html = html.slice(0, k) + inj + html.slice(k);
html = html.replace(/<title>[^<]*<\/title>/, '<title>LEARJET ÉTUDE PRO · N722BD · COCKPIT SCHOOL</title>');
mkdirSync(dirname(out), { recursive: true }); writeFileSync(out, html);
console.log(`${out} : ${(html.length / 1e6).toFixed(2)} Mo`);
