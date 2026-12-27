// Crédits et licences (auteur, 27/12/2026 13:11) : aucune ressource externe du projet n'est absente du registre frontend/src/credits.json.
import { readFileSync, existsSync } from 'node:fs'; import { execFileSync } from 'node:child_process'; import { resolve, dirname } from 'node:path'; import { fileURLToPath } from 'node:url';
const R = resolve(dirname(fileURLToPath(import.meta.url)), '..'), lire = (f) => readFileSync(resolve(R, f), 'utf8');
const D = JSON.parse(lire('frontend/src/credits.json')), git = execFileSync('git', ['ls-files', '-z', '--cached', '--others', '--exclude-standard'], { cwd: R, maxBuffer: 1e8 }).toString().split('\0').filter((f) => f && existsSync(resolve(R, f)));
let ok = 0, ko = 0; const t = (c, n, d = '') => { c ? ok++ : ko++; if (!c) console.log('ÉCHEC', n, d); };
const refs = D.ressources.flatMap((r) => r.ref), a = (x) => refs.some((p) => x.startsWith(p));
for (const r of D.ressources) {
  t(r.nom && r.auteur && r.licence && r.usage, 'fiche complète', r.nom); t(['ok', 'cond', 'verif', 'non'].includes(r.commercial), 'usage commercial évalué', r.nom);
  t(!/CC BY|ODbL|MIT|BSD|Apache|GPL/.test(r.licence) || r.lien || r.nom.startsWith('esbuild'), 'lien de licence', r.nom); t(r.commercial === 'ok' || r.condition, 'condition expliquée', r.nom);
  t(r.etat === 'prepa' || r.ref.length, 'rattachée à un élément du projet', r.nom);
}
// 1. fichiers : images, vidéos, modèles, bibliothèques copiées
const fich = git.filter((f) => /^frontend\/(assets|media|src\/vendor|etudes)\//.test(f)); fich.forEach((f) => t(a(f), 'fichier non déclaré', f));
// 2. dépendances
const P = JSON.parse(lire('frontend/package.json')); Object.keys({ ...P.dependencies, ...P.devDependencies }).forEach((k) => t(a('npm:' + k), 'dépendance JavaScript non déclarée', k));
const C = JSON.parse(lire('backend/composer.json')); Object.keys({ ...C.require, ...C['require-dev'] }).filter((k) => k.includes('/')).forEach((k) => t(a('php:' + k), 'dépendance PHP non déclarée', k));
// 3. photos de Wikimedia Commons citées dans le code
const src = git.filter((f) => /^frontend\/src\/.*\.(ts|tsx)$/.test(f)).map((f) => [f, lire(f)]), norme = (u) => decodeURIComponent(u).replace(/ /g, '_'), ph = new Set(D.photos.map((p) => norme(p.page)));
const vues = new Set(); for (const [, s] of src) { for (const m of s.matchAll(/https:\/\/commons\.wikimedia\.org\/wiki\/File:[^"'`\s<>\\]+\.[a-zA-Z]{3,4}/g)) vues.add(norme(m[0])); for (const m of s.matchAll(/url: W \+ '([^']+)'/g)) vues.add(norme('https://commons.wikimedia.org/wiki/File:' + m[1])); }
t(vues.size > 30, 'photos retrouvées', vues.size); vues.forEach((u) => t(ph.has(u), 'photo non déclarée', u)); D.photos.forEach((p) => t(p.auteur && p.licence, 'photo : auteur et licence', p.titre));
// 4. serveurs dont le simulateur charge des images ou des données (adresses d'images, tuiles, fetch)
const HOTES = new Set(); for (const [, s] of src) for (const m of s.matchAll(/https:\/\/([a-z0-9.-]+)\/[^'"`\s]*(?:\{z\}|wmts|\/tile\/|terrarium|\.jpeg|\.pbf|planet|metar|css2)/gi)) HOTES.add(m[1]);
for (const h of HOTES) t(refs.includes('host:' + h) || h === 'upload.wikimedia.org', 'serveur non déclaré', h);
console.log(`${ok}/${ok + ko} vérifications`); process.exit(ko ? 1 : 0);
