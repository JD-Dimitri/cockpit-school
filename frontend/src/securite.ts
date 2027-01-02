// HTML AFFICHÉ (audit CodeQL, PR 5, 27/12/2026) : une seule porte d'entrée, DOMPurify, avec une seule configuration.
// Aucune expression régulière ne sert de filtre de sécurité. Schémas SVG, cartes, tableaux et boutons des cours sont conservés (tests/e2e_securite.py).
import DOMPurify, { type Config } from 'dompurify';
import { lienPermis } from './liens';

let P: ReturnType<typeof DOMPurify> | null = null;
function porte() {
  if (P) return P;
  P = DOMPurify(window);
  P.addHook('afterSanitizeAttributes', (n) => {
    for (const a of ['href', 'xlink:href']) { const v = n.getAttribute(a); if (v !== null && !lienPermis(v) && !(n.nodeName.toLowerCase() === 'image' && /^data:image\/(png|jpeg|webp);base64,/.test(v))) n.removeAttribute(a); }
    if (n.nodeName === 'A' && n.hasAttribute('target')) { n.setAttribute('target', '_blank'); n.setAttribute('rel', 'noopener noreferrer'); }
  });
  return P;
}
const REGLES: Config = { ADD_ATTR: ['target'], FORCE_BODY: true, FORBID_TAGS: ['form', 'base', 'meta', 'link', 'iframe', 'object', 'embed'], FORBID_ATTR: ['formaction', 'srcdoc'] };
export const propre = (html: string): string => porte().sanitize(html, REGLES) as string;
/** Pour dangerouslySetInnerHTML : le seul moyen admis dans ce projet (tests/securite.mjs refuse les autres). */
export const htmlPropre = (html: string) => ({ __html: propre(html) });
/** Contenu d'un <svg> déjà ouvert : il doit être lu comme du SVG, sinon ses formes seraient retirées. */
export const svgPropre = (contenu: string) => { const s = porte().sanitize(`<svg xmlns="http://www.w3.org/2000/svg">${contenu}</svg>`, { ...REGLES, USE_PROFILES: { svg: true, svgFilters: true }, RETURN_DOM_FRAGMENT: true }) as unknown as DocumentFragment; return { __html: s.querySelector('svg')?.innerHTML ?? '' }; };
