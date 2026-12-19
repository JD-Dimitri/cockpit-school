// Calculs des activités, sans React : testés par tests/cours_pro.mjs.
const R = Math.PI / 180;
/** Écart ramené entre −180° et 180°. Travers > 0 : vent de droite. Face < 0 : vent arrière. */
export function composantes(piste: number, dir: number, v: number) { const ecart = ((dir - piste + 540) % 360) - 180; return { ecart, travers: v * Math.sin(ecart * R), face: v * Math.cos(ecart * R) }; }
/** Le vent vient de `dir` : sa flèche va vers dir + 180°. Dérive > 0 : à droite. */
export function triangle(tas: number, cap: number, dir: number, v: number) {
  const e = tas * Math.sin(cap * R) - v * Math.sin(dir * R), n = tas * Math.cos(cap * R) - v * Math.cos(dir * R), gs = Math.hypot(e, n), route = (Math.atan2(e, n) / R + 360) % 360;
  return { gs, route, derive: ((route - cap + 540) % 360) - 180 };
}
export const base = (T: number, Td: number) => 400 * Math.max(0, T - Td);
export const densite = (hPa: number, C: number) => (hPa * 100) / (287.05 * (C + 273.15));
export const duree = (nm: number, kt: number) => nm / Math.max(1, kt);
export const hm = (h: number) => { const m = Math.round(h * 60); return `${Math.floor(m / 60)} h ${String(m % 60).padStart(2, '0')}`; };
