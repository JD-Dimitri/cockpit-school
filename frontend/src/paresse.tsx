// DÉCOUPAGE DU SITE (auteur, 27/12/2026 08:05) : une page n'est téléchargée que lorsqu'on l'ouvre.
// Dans la version autonome (un seul fichier), esbuild intègre ces mêmes pages : le code est identique.
import { Suspense, lazy, type ComponentType, type JSX } from 'react';

/** Une nouvelle version vient d'être mise en ligne : l'ancien morceau n'existe plus. On recharge la page, une seule fois. */
async function morceau<M>(charge: () => Promise<M>): Promise<M> {
  const K = 'ps-recharge';
  try { const m = await charge(); try { sessionStorage.removeItem(K); } catch { /* stockage refusé */ } return m; } catch (e) {
    let deja = true; try { deja = !!sessionStorage.getItem(K); sessionStorage.setItem(K, '1'); } catch { /* stockage refusé : pas de rechargement en boucle */ }
    if (!deja) { location.reload(); return new Promise<M>(() => {}); }
    throw e;
  }
}
/** Page chargée à la demande : paresse(() => import('./pages/X'), 'X'). */
export function paresse<M, K extends keyof M>(charge: () => Promise<M>, nom: K): M[K] {
  const L = lazy(async () => ({ default: (await morceau(charge))[nom] as unknown as ComponentType<object> }));
  const Page = (p: object): JSX.Element => <Suspense fallback={<p className="page" role="status">Chargement…</p>}><L {...p} /></Suspense>;
  return Page as unknown as M[K];
}
