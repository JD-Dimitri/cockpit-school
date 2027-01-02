import { execFileSync } from 'node:child_process';
// Construction de l'interface : esbuild (TypeScript + JSX) → dist/
// - dist/app.js, dist/app.css, dist/index.html
// - dist/data/   : copie de ../data (JSON extraits du moteur d'origine)
// - dist/legacy/ : moteur d'origine V10.42.1, lancé tel quel dans l'onglet « Simulateur »
// Option --prod : sans data/ ni legacy/ (servis par l'API), avec .htaccess (en-têtes de sécurité)
//
// Variables facultatives (environnement sans accès au registre npm) :
//   ESBUILD=<chemin de esbuild/lib/main.js>   NODE_DIRS=<dossier node_modules>   THREE_PATH=<three.min.js r128>
import { cpSync, mkdirSync, rmSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const esbuild = await import(process.env.ESBUILD || 'esbuild');
// --demo (GO_PUBLIC_DEMO, 23/12/2026) : build de démonstration publique dans dist-demo/ — fichiers statiques, sans API ni compte ;
// toute adresse autre que #/demo y ramène à la démonstration (aucun espace réservé atteignable).
const demo = process.argv.includes('--demo');
const out = resolve(here, demo ? 'dist-demo' : 'dist');
const watch = process.argv.includes('--watch');

// --prod (mise en ligne, audit du 20/11) : ni data/ ni legacy/ dans le dossier public — en ligne, les données et le moteur
// ne sont servis que par l'API, aux comptes connectés (F41) ; .htaccess ajoute les en-têtes de sécurité.
const prod = process.argv.includes('--prod');
rmSync(out, { recursive: true, force: true });
mkdirSync(out, { recursive: true });
if (!prod) {
  cpSync(resolve(here, '../data'), resolve(out, 'data'), { recursive: true });
  cpSync(resolve(here, '../legacy'), resolve(out, 'legacy'), { recursive: true });
} else {
  cpSync(resolve(here, 'public.htaccess'), resolve(out, '.htaccess'));
}
// la démonstration publique garde les en-têtes de sécurité (serveur Apache)
if (demo) cpSync(resolve(here, 'public.htaccess'), resolve(out, '.htaccess'));
// la démonstration ne publie pas les cours complets (réservés aux comptes, F41) : ni académie, ni PDF, ni études
if (demo) {
  for (const f of readdirSync(resolve(out, 'data')).filter((x) => x.startsWith('accidents-') || x.startsWith('atelier-'))) rmSync(resolve(out, 'data', f));
  for (const f of ['academy.json', 'academy-0.json', 'academy-2.json', 'academy-3.json', 'academy-4.json', 'academy-5.json', 'parcours-doc.json', 'parcours-doc-cartes.json', 'parcours-doc-images.json', 'pdf', 'history', 'accidentologie', 'aeronefs-monde.json', 'qcm-themes.json', 'glossary.json', 'scenarios-not-reproduced.json']) rmSync(resolve(out, 'data', f), { recursive: true, force: true });
}
// études publiées à part (N722BD, Learjet 60) : pages autonomes, servies telles quelles dans les deux modes
if (!demo) cpSync(resolve(here, 'etudes'), resolve(out, 'etudes'), { recursive: true });
// LEARJET ÉTUDE PRO : étude N722BD + couche COCKPIT SCHOOL (thème et transition communs), construite à chaque build
if (!demo) try { execFileSync(process.execPath, [resolve(here, '../tools/learjet_etude.mjs'), resolve(out, 'etudes/LEARJET_ETUDE_PRO.html')], { stdio: 'inherit' }); } catch (e) { console.error('LEARJET_ETUDE_PRO non construit :', e.message); process.exitCode = 1; }
// lecteur PDF (pdf.js, Apache-2.0) : fichiers à part, chargés seulement à l'ouverture du lecteur
const pj = resolve(process.env.NODE_DIRS || resolve(here, 'node_modules'), 'pdfjs-dist/build');
mkdirSync(resolve(out, 'vendor/pdfjs'), { recursive: true });
for (const f of ['pdf', 'pdf.worker']) cpSync(resolve(pj, f + '.min.mjs'), resolve(out, 'vendor/pdfjs', f + '.min.js'));
// three.js r128 servi par le site (27/12/2026, audit de sécurité) : plus aucun script venu d'un autre serveur au lancement du simulateur
const tj = resolve(process.env.NODE_DIRS || resolve(here, 'node_modules'), 'three');
mkdirSync(resolve(out, 'vendor/three'), { recursive: true });
cpSync(resolve(tj, 'build/three.min.js'), resolve(out, 'vendor/three/three.min.js')); cpSync(resolve(tj, 'examples/js/controls/OrbitControls.js'), resolve(out, 'vendor/three/OrbitControls.js')); cpSync(resolve(tj, 'LICENSE'), resolve(out, 'vendor/three/LICENSE.txt'));
// AVATAR DE L'ÉLÈVE : repérage du visage sur l'appareil (@vladmandic/face-api, MIT) : bibliothèque et deux petits modèles, chargés seulement si l'élève choisit une photo
const fa = resolve(process.env.NODE_DIRS || resolve(here, 'node_modules'), '@vladmandic/face-api');
mkdirSync(resolve(out, 'vendor/visage'), { recursive: true });
cpSync(resolve(fa, 'dist/face-api.esm.js'), resolve(out, 'vendor/visage/face-api.js')); cpSync(resolve(fa, 'LICENSE'), resolve(out, 'vendor/visage/LICENSE.txt'));
for (const f of ['tiny_face_detector_model', 'face_landmark_68_model']) { cpSync(resolve(fa, 'model', f + '.bin'), resolve(out, 'vendor/visage', f + '.bin')); cpSync(resolve(fa, 'model', f + '-weights_manifest.json'), resolve(out, 'vendor/visage', f + '.json')); }
// vidéo d'entrée du hero (24/12/2026), servie aussi en ligne : page d'accueil publique
cpSync(resolve(here, 'media'), resolve(out, 'media'), { recursive: true });
writeFileSync(resolve(out, 'index.html'), readFileSync(resolve(here, 'index.html'), 'utf8'));

// Périmètre de la démonstration publique (auteur, 27/12/2026) : les pages réservées (cours, administration, profil…) ne sont pas seulement
// fermées, leur code n'est pas livré. Liste blanche : une nouvelle page est donc absente de la démonstration tant qu'on ne l'y ajoute pas.
const PAGES_DEMO = new Set(['Demo', 'Simulator', 'Credits']);
const perimetreDemo = { name: 'perimetre-demo', setup(b) {
  b.onResolve({ filter: /^\.\/pages\// }, (a) => a.kind === 'dynamic-import' && /[\\/]src[\\/]App\.tsx$/.test(a.importer) && !PAGES_DEMO.has(a.path.slice(8)) ? { path: a.path.slice(8), namespace: 'hors-demo' } : null);
  b.onLoad({ filter: /.*/, namespace: 'hors-demo' }, (a) => ({ contents: a.path === 'Aircraft' ? 'export const AircraftPage = () => null;' : `export const ${a.path} = () => null;`, loader: 'js' }));
} };

// Repère de version affiché en bas de page (auteur, 28/12/2026 20:02 : « quelle est cette version ? ») : numéro = nombre de changements enregistrés
const git = (...a) => { try { return execFileSync('git', a, { cwd: here, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim(); } catch { return ''; } };
const VERSION = { n: git('rev-parse', '--is-shallow-repository') === 'true' ? '' : git('rev-list', '--count', 'HEAD'), code: git('rev-parse', '--short=7', 'HEAD'), date: git('log', '-1', '--format=%cI'), modifie: !!git('status', '--porcelain', '--untracked-files=no') };

const opts = {
  plugins: demo ? [perimetreDemo] : [],
  bundle: true,
  format: 'esm',
  target: 'es2022',
  // DÉCOUPAGE (auteur, 27/12/2026) : une page, une langue ou un modèle 3D n'est téléchargé que s'il sert.
  // dist/app.js (démarrage), dist/m/ (morceaux de code), dist/a/ (images et modèles 3D, nom = empreinte du contenu : cache long possible)
  entryPoints: { app: resolve(here, 'src/main.tsx') }, outdir: out, splitting: true, chunkNames: 'm/[name]-[hash]', assetNames: 'a/[name]-[hash]',
  minify: !watch,
  sourcemap: !demo && !prod,
  jsx: 'automatic',
  loader: { '.svg': 'text', '.webp': 'file', '.jpg': 'file', '.txt': 'text', '.glb': 'file', '.woff2': 'file', '.webm': 'file', '.mp4': 'file' },
  define: { __VERSION__: JSON.stringify(VERSION), 'process.env.NODE_ENV': watch ? '"development"' : '"production"', 'process.env.PS_DEMO_BUILD': demo ? '"1"' : '""' },
  nodePaths: process.env.NODE_DIRS ? [process.env.NODE_DIRS] : [],
  alias: process.env.THREE_PATH ? { three: process.env.THREE_PATH } : {},
  logLevel: 'info',
};

if (watch) {
  const ctx = await esbuild.context(opts);
  await ctx.watch();
} else {
  await esbuild.build(opts);
  // version « un seul fichier » : sert uniquement à tools/standalone.py (fichier HTML autonome, ouvert sans serveur)
  if (!prod && !demo) {
    const { splitting, chunkNames, assetNames, ...un } = opts;
    await esbuild.build({ ...un, outdir: resolve(here, 'dist-seul'), sourcemap: false, logLevel: 'error', loader: { ...opts.loader, '.webp': 'dataurl', '.jpg': 'dataurl', '.woff2': 'dataurl', '.glb': 'base64', '.webm': 'dataurl', '.mp4': 'dataurl' } });
  }
}
