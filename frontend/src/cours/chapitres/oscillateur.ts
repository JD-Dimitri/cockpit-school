// Oscillateur amorti du chapitre « wronskien » : y'' + 2ζωn·y' + ωn²·y = 0. Solutions exactes, sans intégration pas à pas.
// Vérifié par tests/wronskien.mjs : équation respectée, W calculé à partir de y1 et y2, comparaison avec une intégration numérique.
export interface Reglages { z: number; w: number; y0: number; v0: number }
export type Regime = 'croissant' | 'entretenu' | 'oscillant' | 'critique' | 'lent';
/** Les deux solutions fondamentales et leurs dérivées : y1(0) = 1, y1'(0) = 0 ; y2(0) = 0, y2'(0) = 1. */
export function fondamentales(z: number, w: number, t: number): [number, number, number, number] {
  const a = z * w, d = w * w * (1 - z * z), E = Math.exp(-a * t);
  let C: number, S: number;   // C = cos(ωd t), S = sin(ωd t)/ωd, et leurs équivalents quand il n'y a plus d'oscillation
  if (Math.abs(1 - z * z) < 1e-9) { C = 1; S = t; } else if (d > 0) { const k = Math.sqrt(d); C = Math.cos(k * t); S = Math.sin(k * t) / k; } else { const k = Math.sqrt(-d); C = Math.cosh(k * t); S = Math.sinh(k * t) / k; }
  return [E * (C + a * S), -E * w * w * S, E * S, E * (C - a * S)];
}
export function reponse(r: Reglages, t: number): number { const [y1, , y2] = fondamentales(r.z, r.w, t); return r.y0 * y1 + r.v0 * y2; }
/** Wronskien calculé par sa définition, y1·y2' − y2·y1'. */
export function wronskien(z: number, w: number, t: number): number { const [y1, d1, y2, d2] = fondamentales(z, w, t); return y1 * d2 - y2 * d1; }
/** Le même, par l'identité d'Abel : W(0)·e^(−2ζωn t), avec W(0) = 1. */
export const abel = (z: number, w: number, t: number) => Math.exp(-2 * z * w * t);
export const pulsation = (z: number, w: number): number | null => (Math.abs(z) < 1 - 1e-9 ? w * Math.sqrt(1 - z * z) : null);
/** Demi-largeur de l'enveloppe à l'instant t ; null quand il n'y a pas d'oscillation. */
export function enveloppe(r: Reglages, t: number): number | null { const k = pulsation(r.z, r.w); return k === null ? null : Math.hypot(r.y0, (r.v0 + r.z * r.w * r.y0) / k) * Math.exp(-r.z * r.w * t); }
export const regime = (z: number): Regime => (z < -1e-9 ? 'croissant' : z < 1e-9 ? 'entretenu' : z < 1 - 1e-9 ? 'oscillant' : z < 1 + 1e-9 ? 'critique' : 'lent');
export const periode = (z: number, w: number): number | null => { const k = pulsation(z, w); return k ? (2 * Math.PI) / k : null; };
/** Temps pour diviser l'amplitude par deux (négatif : temps pour la doubler) ; null sans amortissement. */
export const demi = (z: number, w: number): number | null => (Math.abs(z) < 1e-9 ? null : Math.LN2 / (z * w));
