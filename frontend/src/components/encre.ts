// Passage d'un thème à l'autre « comme une encre » (demande de l'auteur, 26/12/2026 17:49), repris de sa maquette J3DS V12.
// Deux masques nuageux, calculés une fois, glissent sur la page à des vitesses différentes : le nouveau thème apparaît à travers, le bord se déforme en chemin.
// Durée : 2,6 s, 2,4 s sur téléphone (auteur, 26/12/2026 19:23 : « diminuer la vitesse […] comme un mouvement de nuage en déplacement, rajouter du flou » ; 0,9 s auparavant). Taches larges, bords très doux, léger flou des deux images. Sur téléphone, un seul masque : moitié moins de dessin par image. Un appui pendant le passage l'accélère, puis le dernier choix est joué.
// Animations réduites demandées par l'appareil : changement immédiat. Navigateur sans transition de vue : fondu des couleurs.
import { flushSync } from 'react-dom';
import { arreterChaleur, preparerChaleur, souffler } from './chaleur';
/** Bouton qui répond dès que le doigt se pose, sans attendre qu'il se lève. Le clavier et les lecteurs d'écran passent par le clic. */
export function toucher(f: () => void) {
  return {
    onPointerDown: (e: { button: number; stopPropagation(): void }) => { if (e.button) return; e.stopPropagation(); pose = performance.now(); f(); },
    onClick: (e: { detail: number; stopPropagation(): void }) => { e.stopPropagation(); if (e.detail && performance.now() - pose < 1500) return; f(); },
  };
}
let pose = -1e9;
export type Cote = 'left' | 'right';
type VT = { ready: Promise<void>; finished: Promise<void> };
const doc = () => document as unknown as { startViewTransition?: (f: () => void) => VT };
const calme = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Un masque : une partie vide, une large partie où les deux thèmes s'entremêlent, une partie pleine. */
function tache(W: number, H: number, graine: number, miroir: boolean): string {
  const c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d')!, im = x.createImageData(W, H), T = W / 3.4, Z = W - 2 * T;
  const h = (a: number, b: number) => { let n = (Math.imul(a, 374761393) + Math.imul(b, 668265263) + Math.imul(graine, 1274126177)) | 0; n = Math.imul(n ^ (n >>> 13), 1103515245); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };
  const f = (v: number) => v * v * (3 - 2 * v), bruit = (u: number, v: number) => { const a = Math.floor(u), b = Math.floor(v), p = f(u - a), q = f(v - b), t = h(a, b), l = h(a, b + 1); return (t + (h(a + 1, b) - t) * p) * (1 - q) + (l + (h(a + 1, b + 1) - l) * p) * q; };
  const g = Math.max(14, Math.min(T, H) / 2.3), b01 = (v: number) => Math.max(0, Math.min(1, v));
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { const u = i / g, v = j / g, n = bruit(u, v) * 0.64 + bruit(u * 2.1 + 9, v * 2.1) * 0.28 + bruit(u * 4.3 + 3, v * 4.3 + 7) * 0.08;
    const p = (i - T) / Z, e = p * 1.5 - 0.25 + (j / H - 0.5) * 0.16 * Math.sin(Math.PI * b01(p));
    const a = p <= 0 ? 0 : p >= 1 ? 1 : f(Math.min(1, p / 0.18)) * f(b01((e - ((n - 0.5) * 1.35 + 0.5)) / 0.80 + 0.5)); im.data[(j * W + (miroir ? W - 1 - i : i)) * 4 + 3] = a * 255; }
  x.putImageData(im, 0, 0); return 'url(' + c.toDataURL() + ')';
}
const faits = new Map<string, [string, string]>(), images: HTMLImageElement[] = [];
function masques(cote: Cote): [string, string] {
  const W = Math.max(180, Math.min(720, Math.round(innerWidth * 3.4 / 6))), H = Math.max(90, Math.min(240, Math.round(innerHeight / 6))), k = cote + W + 'x' + H; let m = faits.get(k);
  if (!m) { m = [tache(W, H, 7, cote === 'left'), tache(Math.round(W * 1.2), H, 23, cote === 'left')]; faits.set(k, m); for (const u of m) { const i = new Image(); i.src = u.slice(4, -1); images.push(i); } }   // images gardées : déjà décodées au premier appui
  return m;
}
let encours: VT | null = null, attente: { cote: Cote; go: () => void; air: boolean } | null = null, minuterie = 0;
/** Joue le changement `go` sous l'encre ; `cote` : d'où elle arrive ; `air` : souffle chaud derrière elle (sombre → clair). */
export function encre(cote: Cote, go: () => void, air = false): void {
  const r = document.documentElement;
  if (encours) { attente = { cote, go, air }; for (const a of document.getAnimations()) if (((a.effect as KeyframeEffect | null)?.pseudoElement || '').startsWith('::view-transition')) a.updatePlaybackRate(4); return; }
  const poser = () => flushSync(go); arreterChaleur();
  if (calme()) return poser();
  if (!doc().startViewTransition) { r.classList.add('encre-fondu'); clearTimeout(minuterie); minuterie = window.setTimeout(() => r.classList.remove('encre-fondu'), 1700); return poser(); }
  const [a, b] = masques(cote); r.dataset.encre = cote; r.style.setProperty('--encre1', a); r.style.setProperty('--encre2', b);
  const t = encours = doc().startViewTransition!(poser); t.ready.then(() => { if (air) souffler(innerWidth <= 760 ? 1250 : 1400); }, () => { /* page cachée : le thème est tout de même posé */ });
  const fin = () => { encours = null; delete r.dataset.encre; r.style.removeProperty('--encre1'); r.style.removeProperty('--encre2'); const s = attente; attente = null; if (s) encre(s.cote, s.go, s.air); }; t.finished.then(fin, fin);
}
/** Masques préparés à l'avance, pour que le premier appui réponde tout de suite. */
export function preparerEncre(): void { const f = () => { if (!calme() && doc().startViewTransition) { masques('left'); masques('right'); preparerChaleur(); } }; (window.requestIdleCallback || ((g: () => void) => setTimeout(g, 600)))(f); }
/* le menu 🎨 du simulateur (dans son cadre) utilise la même encre, sur toute la page */
(window as unknown as Record<string, unknown>).__PS_ENCRE__ = encre;
