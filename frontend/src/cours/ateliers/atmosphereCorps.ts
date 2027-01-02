// Physique du milieu extrême : calculs purs, contrôlés par tests/corps_humain.mjs. Atmosphère type internationale (OACI, Doc 7488).
export const P0 = 1013.25, R = 287.053, G0 = 9.80665, MMHG = 1.333224, EAU37 = 47;   // vapeur d'eau à 37 °C : 47 mmHg
/** Pression (hPa) et température (K) à l'altitude h en mètres, jusqu'à 32 km. */
export function isa(h: number) { const H = 6356766 * h / (6356766 + h), C: [number, number][] = [[0, -0.0065], [11000, 0], [20000, 0.001], [32000, 0]]; let p = P0, t = 288.15; for (let i = 0; i < C.length - 1; i++) { const a = C[i][0], b = Math.min(H, C[i + 1][0]), l = C[i][1]; if (b <= a) break; const t2 = t + l * (b - a); p *= l ? Math.pow(t2 / t, -G0 / (l * R)) : Math.exp(-G0 * (b - a) / (R * t)); t = t2; } return { p, t }; }
/** Température d'ébullition de l'eau (°C) sous la pression p (hPa) : formule d'Antoine. */
export const ebullition = (p: number) => { const f = (A: number, B: number, C: number) => B / (A - Math.log10(p / MMHG)) - C; const t = f(8.07131, 1730.63, 233.426); return t; };
/** Pression d'oxygène inspirée (mmHg) : la vapeur d'eau des voies respiratoires prend sa part. */
export const o2inspire = (p: number, f = 0.2095) => Math.max(0, (p / MMHG - EAU37) * f);
/** Volume d'un gaz enfermé et humide, par rapport au volume au départ (loi de Boyle-Mariotte). */
export const dilate = (p1: number, p2: number) => (p2 / MMHG <= EAU37 + 0.5 ? Infinity : (p1 / MMHG - EAU37) / (p2 / MMHG - EAU37));
/** Temps de conscience utile, FAA AC 61-107B, figure 2-3 : [pieds, au repos, après décompression rapide] en secondes (bornes). */
export const TUC: [number, [number, number], [number, number]][] = [[18000, [1200, 1800], [600, 900]], [22000, [600, 600], [300, 300]], [25000, [180, 300], [90, 210]], [28000, [150, 180], [75, 90]], [30000, [60, 120], [30, 60]], [35000, [30, 60], [15, 30]], [40000, [15, 20], [15, 20]], [43000, [9, 12], [9, 12]], [50000, [9, 12], [9, 12]]];
export function tuc(ft: number, rapide: boolean): [number, number] | null { if (ft < 18000) return null; let r = TUC[0]; for (const q of TUC) if (ft >= q[0]) r = q; return rapide ? r[2] : r[1]; }
/** Vidange d'un volume V (m³) par un trou de surface S (m²) : temps pour que l'altitude ressentie passe hCab → presque dehors. Écoulement sonique puis subsonique, coefficient 0,6, température constante. */
export function vidange(V: number, S: number, p1: number, pe: number, part = 0.05) { const T = 293, k = 1.4, cible = pe + (p1 - pe) * part; let p = p1, t = 0; if (p1 <= pe * 1.001) return 0; const dt = Math.max(1e-5, V / (S * 340) / 400); for (let i = 0; i < 2e5 && p > cible; i++) { const r = pe / p, c = 0.52828; const phi = r <= c ? Math.sqrt(k) * Math.pow(2 / (k + 1), (k + 1) / (2 * (k - 1))) : Math.sqrt(2 * k / (k - 1) * (Math.pow(r, 2 / k) - Math.pow(r, (k + 1) / k))); p -= 0.6 * S * p * Math.sqrt(R * T) * phi / V * dt; t += dt; } return t; }
/** Pression moyenne du sang au niveau des yeux (mmHg) sous n g, personne assise, muscles relâchés : 105 mmHg au cœur, 28 cm plus bas. */
export const oeil = (n: number, coeur = 105) => coeur - n * 0.28 * 1060 * G0 / 133.322;
export const vision = (p: number) => (p > 50 ? 'Vision normale' : p > 20 ? 'Voile gris, vision en tunnel' : p > 0 ? 'Voile noir : on ne voit plus, on entend encore' : 'Perte de connaissance');
