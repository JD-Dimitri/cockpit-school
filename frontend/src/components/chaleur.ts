// Air chaud derrière le nuage (demande de l'auteur, 28/12/2026 18:54) : du sombre au clair, quand le nuage finit de passer, la page se voit à travers l'air chaud d'un réacteur,
// comme au fond d'un cours d'eau. Le souffle va dans le sens du nuage (de la droite vers la gauche).
// Principe : la vraie page est réfractée, pas recopiée. Un champ de tourbillons (rotationnel d'un bruit) est dessiné une fois dans deux images : rouge = décalage horizontal, vert = décalage vertical,
// transparence = force. Elles glissent à deux vitesses sous un filtre de déplacement ; leur mélange fait naître et mourir les tourbillons.
// Navigateurs : le filtre de fond par SVG n'existe que dans la famille Chromium (Chrome, Edge, Opera, Samsung). Ailleurs, le nuage passe seul, comme avant. Animations réduites : rien.
import { jouerPassage, taire } from './reacteur';
import { sonSite } from './SonToggle';
const NS = 'http://www.w3.org/2000/svg', LW = 420, LH = 200, DUREE = 4200, borne = (v: number) => Math.max(0, Math.min(1, v)), doux = (v: number) => { const x = borne(v); return x * x * (3 - 2 * x); };
const permis = () => 'userAgentData' in navigator && CSS.supports('backdrop-filter', 'url(#a)') && !matchMedia('(prefers-reduced-motion: reduce)').matches;
/** Champ de tourbillons ; `fin` : grosseur, `graine` : tirage. La force monte derrière le front, tient, puis se dissipe. */
function champ(graine: number, fin: number): string {
  const h = (a: number, b: number) => { let n = (Math.imul(a, 374761393) + Math.imul(b, 668265263) + Math.imul(graine, 1274126177)) | 0; n = Math.imul(n ^ (n >>> 13), 1103515245); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };
  const bruit = (u: number, v: number) => { const a = Math.floor(u), b = Math.floor(v), p = doux(u - a), q = doux(v - b), t = h(a, b), l = h(a, b + 1); return (t + (h(a + 1, b) - t) * p) * (1 - q) + (l + (h(a + 1, b + 1) - l) * p) * q; };
  const psi = new Float32Array((LW + 1) * (LH + 1)); for (let j = 0; j <= LH; j++) for (let i = 0; i <= LW; i++) { const u = i / fin * 0.62, v = j / fin, r = bruit(u, v) * 0.6 + bruit(u * 2.2 + 5, v * 2.2 + 3) * 0.26 + bruit(u * 4.6 + 1, v * 4.6 + 8) * 0.1; psi[j * (LW + 1) + i] = r; }
  const c = document.createElement('canvas'); c.width = LW; c.height = LH; const x = c.getContext('2d')!, im = x.createImageData(LW, LH), k = fin * 0.62;
  for (let j = 0; j < LH; j++) for (let i = 0; i < LW; i++) { const n = j * (LW + 1) + i, dy = (psi[n + LW + 1] - psi[n]) * k, dx = (psi[n + 1] - psi[n]) * k, p = i / LW, o = (j * LW + i) * 4;
    /* front en langues, comme un panache */ const f = doux((p - 0.02 - 0.1 * bruit(3, j / fin * 1.3)) / 0.2) * (1 - doux((p - 0.5) / 0.48));
    im.data[o] = 128 + 127 * Math.max(-1, Math.min(1, dy)); im.data[o + 1] = 128 - 127 * Math.max(-1, Math.min(1, dx * 1.4)); im.data[o + 2] = 128; im.data[o + 3] = 255 * f; }
  x.putImageData(im, 0, 0); return c.toDataURL();
}
let images: [string, string] | null = null, fin: (() => void) | null = null;
export function preparerChaleur(): void { if (permis() && !images) images = [champ(11, 30), champ(37, 17)]; }
export function arreterChaleur(): void { fin?.(); }
/** Souffle : `attente` = moment où le nuage commence à dégager la page. */
export function souffler(attente: number): void {
  arreterChaleur(); if (!permis()) return; preparerChaleur();
  const el = (n: string, a: Record<string, string | number>, p: Element) => { const e = document.createElementNS(NS, n); for (const [k, v] of Object.entries(a)) e.setAttribute(k, String(v)); p.appendChild(e); return e; };
  const W = innerWidth, H = innerHeight, S = Math.max(26, Math.min(64, 18 + W * 0.03)), svg = document.createElementNS(NS, 'svg'); svg.setAttribute('width', '0'); svg.setAttribute('height', '0'); svg.setAttribute('aria-hidden', 'true'); svg.style.position = 'absolute';
  const f = el('filter', { id: 'cs-chaleur', filterUnits: 'userSpaceOnUse', primitiveUnits: 'userSpaceOnUse', x: 0, y: 0, width: W, height: H, 'color-interpolation-filters': 'sRGB' }, svg);
  el('feFlood', { 'flood-color': 'rgb(128,128,128)', result: 'n' }, f); const L = W * 2.1, A = images!.map((href, i) => el('feImage', { href, x: W, y: -H * 0.1, width: L, height: H * 1.2, preserveAspectRatio: 'none', result: 'i' + i }, f));
  const B = el('feComponentTransfer', { in: 'i1', result: 'j1' }, f); el('feFuncA', { type: 'linear', slope: 0.5 }, B); const M = el('feMerge', { result: 'c' }, f); for (const q of ['n', 'i0', 'j1']) el('feMergeNode', { in: q }, M);
  const D = el('feDisplacementMap', { in: 'SourceGraphic', in2: 'c', scale: 0, xChannelSelector: 'R', yChannelSelector: 'G' }, f);
  const v = document.createElement('div'); v.id = 'cs-air'; v.setAttribute('aria-hidden', 'true'); v.style.cssText = 'position:fixed;inset:0;z-index:2147483000;pointer-events:none;'; document.body.append(svg, v);
  let r = 0, bruite = false, sonne = false; const t0 = performance.now() + attente, pas = (now: number) => { const t = (now - t0) / DUREE; if (t >= 1) return arreterChaleur(); r = requestAnimationFrame(pas); if (t < 0) return; if (!bruite) { bruite = true; if (sonSite()) { jouerPassage(DUREE / 1000); sonne = true; } } if (!v.style.backdropFilter) v.style.setProperty('backdrop-filter', 'url(#cs-chaleur)');
    A[0].setAttribute('x', String(W - (W + L) * t)); A[0].setAttribute('y', String(-H * 0.1 + H * 0.035 * Math.sin(t * 9))); A[1].setAttribute('x', String(W - (W + L) * 1.28 * t)); A[1].setAttribute('y', String(-H * 0.1 - H * 0.05 * Math.sin(t * 12 + 1))); D.setAttribute('scale', String(S * (1 - 0.35 * doux((t - 0.6) / 0.4)))); };
  fin = () => { fin = null; if (sonne) taire(); cancelAnimationFrame(r); v.remove(); svg.remove(); }; r = requestAnimationFrame(pas);
}
