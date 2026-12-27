/**
 * TRADTOT : branchement du traducteur (core.ts) sur le site et sur le moteur du simulateur.
 * Dictionnaires français → langue : src/tr/<langue>.json (clés en français ; « # » remplace un nombre variable).
 * Lot 1 (02/12/2026) : accueil du simulateur, menus et barre d'outils du vol, introduction, pages du site.
 * Le français n'est jamais modifié ; un texte sans traduction reste en français.
 */
import { makeTranslator } from './core';
import { onLang, getLang, type Lang } from '../i18n';

type Dico = Record<string, string>;
/** Une langue n'est téléchargée que lorsqu'elle est choisie (27/12/2026) ; en version autonome, toutes sont dans le fichier. */
const CHARGE: Partial<Record<Lang, () => Promise<{ default: Dico }>>> = {
  en: () => import('./en.json'), de: () => import('./de.json'), it: () => import('./it.json'), es: () => import('./es.json'), ja: () => import('./ja.json'), ar: () => import('./ar.json'),
};
const DICTS: Partial<Record<Lang, Dico>> = {};
let voulue: Lang = 'fr';
const frames = new Set<HTMLIFrameElement>();
const done = new WeakSet<object>();   // fenêtres déjà traduites (l'installation est rappelée périodiquement)
const CORE_SRC = '(' + makeTranslator.toString() + ')(window);';

function apply(win: any, l: Lang) {
  if (win === window) voulue = l;
  const c = CHARGE[l];
  if (c && !DICTS[l]) { c().then((m) => { DICTS[l] = m.default; if (voulue === l) apply(win, l); }, (e) => console.warn('dictionnaire', l, e)); return; }
  try { win.__TR__?.set(l, l === 'fr' ? null : DICTS[l] || null); } catch { /* cadre inaccessible */ }
}
/** À appeler une fois au démarrage du site. */
export function initTr() {
  makeTranslator(window);
  apply(window, getLang());
  onLang((l) => {
    apply(window, l);
    frames.forEach((f) => { const w = f.contentWindow as any; if (w) apply(w, l); });
  });
}
/** Installe le traducteur dans le moteur du simulateur (iframe) ; à rappeler si le document du cadre est remplacé. */
export function installTr(frame: HTMLIFrameElement | null): boolean {
  const d = frame?.contentDocument, w = frame?.contentWindow as any;
  if (!frame || !d || !w || !d.body) return false;
  frames.add(frame);
  if (!w.__TR__) {
    const s = d.createElement('script');
    s.textContent = CORE_SRC;
    d.body.appendChild(s);
  }
  if (!w.__TR__) return false;
  if (!done.has(w)) { done.add(w); apply(w, getLang()); }
  return true;
}
