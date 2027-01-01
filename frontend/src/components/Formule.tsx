// Écriture mathématique légère : « e^(−2x) », « y1' », « ωn » deviennent exposants, primes et indices. Aucun HTML inséré : des éléments React seulement.
import { Fragment, type ReactNode } from 'react';
const LETTRE = /\p{L}/u;
/** Texte français ou formule. L'apostrophe ne devient un « prime » qu'après y, y1, y2, W ou φ. */
export function M({ c }: { c: string }) {
  const R: ReactNode[] = []; let i = 0, k = 0, tampon = '';
  const vider = () => { if (tampon) { R.push(<Fragment key={k++}>{tampon.replace(/·/g, '\u2009·\u2009')}</Fragment>); tampon = ''; } };
  while (i < c.length) {
    if (c[i] === '^') {
      vider(); let fin = i + 2, corps = c[i + 1];
      if (corps === '(') { let n = 1; while (fin < c.length && n) { if (c[fin] === '(') n++; if (c[fin] === ')') n--; fin++; } corps = c.slice(i + 2, fin - 1); }
      R.push(<sup key={k++}><M c={corps} /></sup>); i = fin; continue;
    }
    const libre = c[i] === 'ω' || !LETTRE.test(c[i - 1] || ' '), m = libre ? /^([yωxWφ])([12nd0]?)('{0,2})/.exec(c.slice(i)) : null;
    if (m) {
      const [, l, n, p] = m, ind = n && 'yωx'.includes(l) && !/[\p{L}\d,]/u.test(c[i + 2] || ' ') ? n : '', pr = 'yWφ'.includes(l) && (ind || !n) ? p : '';
      if (ind || pr) { vider(); R.push(<span key={k++} className="mth"><i>{l}</i>{ind && <sub>{ind}</sub>}{pr && '′'.repeat(pr.length)}</span>); i += 1 + ind.length + pr.length; continue; }
    }
    // « y » seul : variable seulement à côté d'un nombre ou d'un signe (« 13y », « y = 0 »), jamais dans « il y a »
    if (c[i] === 'y' && libre && !LETTRE.test(c[i + 1] || ' ') && (c.length === 1 || /[\d·²(]/.test(c[i - 1] || '') || /^ ?[=+−]/.test(c.slice(i + 1)))) { vider(); R.push(<i key={k++} className="mth-y">y</i>); i++; continue; }
    tampon += c[i++];
  }
  vider(); return <>{R}</>;
}
export const P = M;
/** Déterminant deux lignes, deux colonnes. */
export function Det({ a }: { a: [string, string, string, string] }) {
  return <span className="det" role="img" aria-label={`Déterminant : première ligne ${a[0]}, ${a[1]} ; seconde ligne ${a[2]}, ${a[3]}`}>{a.map((x, i) => <span key={i}><M c={x} /></span>)}</span>;
}
