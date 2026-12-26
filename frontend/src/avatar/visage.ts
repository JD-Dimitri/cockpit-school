/** ANALYSE D'UNE PHOTO SUR L'APPAREIL DE L'ÉLÈVE (auteur, 26/12/2026 21:00 : « des outils faisant intervenir l'IA, mais de manière gratuite »).
 *  Un petit réseau de neurones libre (@vladmandic/face-api, licence MIT) repère 68 points du visage dans le navigateur. La photo n'est jamais envoyée.
 *  On ne s'en sert ni pour reconnaître la personne, ni pour deviner son âge, son sexe ou son origine : seulement des proportions et des couleurs, proposées puis corrigées par l'élève. */
import { front, REPERES, ZONE, CHEVEUX, type Apparence, type Forme, type Pt } from './modele';
type Pack = { bin: string; man: unknown };
declare global { interface Window { __PT_VISAGE__?: { lib: string } & Record<'tiny_face_detector_model' | 'face_landmark_68_model', Pack> } }
/* eslint-disable @typescript-eslint/no-explicit-any */
let faP: Promise<any> | null = null;
const octets = (b: string) => Uint8Array.from(atob(b), (c) => c.charCodeAt(0));
function charger(): Promise<any> {
  faP ??= (async () => {
    const E = window.__PT_VISAGE__, b = new URL('.', document.baseURI).href, u = E ? URL.createObjectURL(new Blob([E.lib], { type: 'text/javascript' })) : b + 'vendor/visage/face-api.js', fa = await import(u);
    const lire = async (n: 'tiny_face_detector_model' | 'face_landmark_68_model') => { const P = E?.[n]; const man = P ? P.man : await (await fetch(`${b}vendor/visage/${n}.json`)).json(), bin = P ? octets(P.bin).buffer : await (await fetch(`${b}vendor/visage/${n}.bin`)).arrayBuffer(); return fa.tf.io.decodeWeights(bin, (man as any[]).flatMap((g) => g.weights)); };
    await fa.tf.ready(); fa.nets.tinyFaceDetector.loadFromWeightMap(await lire('tiny_face_detector_model')); fa.nets.faceLandmark68Net.loadFromWeightMap(await lire('face_landmark_68_model')); return fa;
  })(); faP.catch(() => { faP = null; }); return faP;
}
const lum = (c: number[]) => 0.299 * c[0] + 0.587 * c[1] + 0.114 * c[2], hx = (c: number[]) => '#' + c.map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
const med = (a: number[]) => { const b = [...a].sort((x, y) => x - y); return b[b.length >> 1] ?? 0; }, D = (a: Pt, b: Pt) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const borne = (x: number) => Math.max(-1, Math.min(1, Math.round(x * 20) / 20));

/** Rapports du visage (sans unité) : mêmes mesures sur la photo et sur le personnage de face, donc comparables. */
export function rapports(p: Pt[]) { const o = (i: number): Pt => { const q = p.slice(i, i + 6); return [q.reduce((a, v) => a + v[0], 0) / 6, q.reduce((a, v) => a + v[1], 0) / 6]; }, og = o(36), od = o(42), h = D([(og[0] + od[0]) / 2, (og[1] + od[1]) / 2], p[8]), l = D(p[1], p[15]);
  return { visage: l / h, machoire: D(p[5], p[11]) / l, menton: D(p[57], p[8]) / h, nezl: D(p[31], p[35]) / l, bouche: D(p[48], p[54]) / l, levres: (D(p[51], p[62]) + D(p[66], p[57])) / h, yeux: D(og, od) / l, oeil: D(og, od) }; }
type R = Omit<ReturnType<typeof rapports>, 'oeil'>;
/** Personnage de départ (réglages à 0), mesuré de face par le même outil le 26/12/2026. */
export const REF: Record<'m' | 'f', R> = { m: { visage: 1.266, machoire: 0.66, menton: 0.238, nezl: 0.164, bouche: 0.33, levres: 0.128, yeux: 0.475 }, f: { visage: 1.233, machoire: 0.633, menton: 0.23, nezl: 0.181, bouche: 0.37, levres: 0.132, yeux: 0.503 } };
/** Écart relatif obtenu sur le personnage quand le réglage vaut 1. */
const GAIN: R = { visage: 0.16, machoire: 0.14, menton: 0.25, nezl: 0.3, bouche: 0.26, levres: 0.5, yeux: 0.13 };

export interface Analyse { apparence: Partial<Apparence>; img: Record<'m' | 'f', string>; teint: string; notes: string[]; points: Pt[]; cadre: string }
export type Echec = { erreur: string };

export async function analyser(f: Blob, sexe: 'm' | 'f'): Promise<Analyse | Echec> {
  const u = URL.createObjectURL(f);
  try {
    const im = new Image(); im.src = u; try { await im.decode(); } catch { return { erreur: 'Cette image ne peut pas être lue. Essaie une photo JPEG ou PNG.' }; }
    const k = Math.min(1, 900 / Math.max(im.naturalWidth, im.naturalHeight)), c = document.createElement('canvas'); c.width = Math.round(im.naturalWidth * k); c.height = Math.round(im.naturalHeight * k); const g = c.getContext('2d', { willReadFrequently: true })!; g.imageSmoothingQuality = 'high'; g.drawImage(im, 0, 0, c.width, c.height);
    let fa; try { fa = await charger(); } catch { return { erreur: 'L\'analyse automatique ne fonctionne pas sur cet appareil. Décris ton apparence dans le formulaire : le résultat est le même personnage.' }; }
    const tous = await fa.detectAllFaces(c, new fa.TinyFaceDetectorOptions({ inputSize: 416, scoreThreshold: 0.4 })).withFaceLandmarks();
    if (!tous.length) return { erreur: 'Aucun visage trouvé. Prends une photo de face, bien éclairée, le visage entier visible.' };
    if (tous.length > 1) return { erreur: 'Il y a plusieurs visages. Choisis une photo où tu es seul.' };
    const p: Pt[] = tous[0].landmarks.positions.map((q: { x: number; y: number }) => [q.x, q.y]), r = rapports(p); if (r.oeil < 24) return { erreur: 'Le visage est trop petit sur la photo. Rapproche-toi ou recadre l\'image.' };
    const cote = Math.abs(D(p[27], p[1]) - D(p[27], p[15])) / D(p[1], p[15]); if (cote > 0.3) return { erreur: 'Le visage est trop tourné. Regarde l\'objectif bien en face.' };
    const px = g.getImageData(0, 0, c.width, c.height), S = (x: number, y: number, ray: number): number[] | null => { const a: number[][] = [[], [], []]; for (let j = Math.round(y - ray); j <= y + ray; j++) for (let i = Math.round(x - ray); i <= x + ray; i++) { if (i < 0 || j < 0 || i >= c.width || j >= c.height) continue; const o = (j * c.width + i) * 4; for (let q = 0; q < 3; q++) a[q].push(px.data[o + q]); } return a[0].length > ray ? a.map(med) : null; };
    const e = r.oeil, m = (a: Pt, b: Pt, t = 0.5): Pt => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], sc = (q: Pt, ray: number) => S(q[0], q[1], ray);
    const P1 = poser(px, p, 'm'), peau = P1.peau, joues = [sc(m(p[2], p[31], 0.55), e * 0.1), sc(m(p[14], p[35], 0.55), e * 0.1)].filter(Boolean) as number[][], jl = Math.max(1, ...joues.map(lum)), notes: string[] = [];
    const grain = (q: Pt, ray: number) => { let n = 0, t = 0; for (let y = Math.round(q[1] - ray); y < q[1] + ray; y++) for (let x = Math.round(q[0] - ray); x < q[0] + ray; x++) { if (x < 0 || y < 0 || x >= c.width - 2 || y >= c.height) continue; const o = (y * c.width + x) * 4, v = (k2: number) => 0.299 * px.data[k2] + 0.587 * px.data[k2 + 1] + 0.114 * px.data[k2 + 2]; t += Math.abs(v(o) - v(o + 8)) / Math.max(20, v(o)); n++; } return n ? t / n : 0; };
    // cheveux : au-dessus du front, dans l'axe du visage
    const ax: Pt = [(p[27][0] - p[8][0]) / D(p[27], p[8]), (p[27][1] - p[8][1]) / D(p[27], p[8])], h = D(p[27], p[8]), teint = hx(peau.map((v, i) => v / [0.81, 0.7, 0.63][i])), ap: Partial<Apparence> = { teint, forme: {} }, ec = (a: number[], b: number[]) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
    const haut = [0.66, 0.74, 0.82].map((t) => sc([p[27][0] + ax[0] * h * t, p[27][1] + ax[1] * h * t], e * 0.12)).filter(Boolean) as number[][];
    if (haut.length < 2) notes.push('Le haut de la tête n\'est pas visible : choisis la coupe et la couleur des cheveux.');
    else { const fr = sc([p[27][0] + ax[0] * h * 0.4, p[27][1] + ax[1] * h * 0.4], e * 0.12) ?? peau, proche = haut.filter((q) => Math.min(ec(q, peau), ec(q, fr)) < 46).length;
      // cheveux clairs et peau se ressemblent : un crâne est lisse, une chevelure ne l'est pas
      const gr = grain([p[27][0] + ax[0] * h * 0.7, p[27][1] + ax[1] * h * 0.7], e * 0.25); if (proche >= 2 && gr < 0.045) { ap.coupe = 'none'; notes.push('Crâne rasé ou dégarni : proposé, à vérifier.'); } else { const q = haut.reduce((a, b) => (lum(a) < lum(b) ? a : b)); ap.coupe = sexe === 'f' ? 'long' : 'simpleparted'; let best = CHEVEUX[0][0], bd = 1e9; for (const [v] of CHEVEUX) { const o = [1, 3, 5].map((i) => parseInt(v.slice(i, i + 2), 16)), d = ec(o, q); if (d < bd) { bd = d; best = v; } } ap.cheveux = best; notes.push('Couleur des cheveux : proposée, à vérifier. La coupe se choisit dans le formulaire.'); } }
    // barbe : menton et moustache nettement plus sombres que les joues
    const bas = [sc(m(p[57], p[8], 0.55), e * 0.09), sc(m(p[4], p[48], 0.45), e * 0.08), sc(m(p[12], p[54], 0.45), e * 0.08)].filter(Boolean) as number[][], plusClair = Math.max(...bas.map((q) => lum(q) / jl)); if (bas.length === 3 && plusClair < 0.42) { ap.barbe = 'pleine'; notes.push('Barbe : proposée, à vérifier.'); } else if (bas.length === 3 && plusClair < 0.8) { ap.barbe = 'courte'; notes.push('Barbe courte : proposée, à vérifier.'); } else ap.barbe = 'non';
    const F = REF[sexe]; for (const q of Object.keys(GAIN) as (keyof R)[]) ap.forme![q as Forme] = borne(0.95 * Math.tanh((r[q] / F[q] - 1) / GAIN[q]));
    const img = { m: P1.img, f: poser(px, p, 'f').img };
    // aperçu recadré avec les points trouvés
    const v = document.createElement('canvas'); v.width = v.height = 220; const vg = v.getContext('2d')!, cx = p[30][0], cy = p[30][1], w = e * 3.4; vg.drawImage(c, cx - w / 2, cy - w / 2, w, w, 0, 0, 220, 220); vg.fillStyle = '#ffd60a'; for (const q of p) { vg.beginPath(); vg.arc(((q[0] - cx) / w + 0.5) * 220, ((q[1] - cy) / w + 0.5) * 220, 1.8, 0, 7); vg.fill(); }
    return { apparence: ap, img, teint, notes, points: p, cadre: v.toDataURL('image/jpeg', 0.85) };
  } finally { URL.revokeObjectURL(u); }
}

function triangles(p: Pt[]): number[][] { const T: number[][] = [], n = p.length; for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) for (let k = j + 1; k < n; k++) { const [ax, ay] = p[i], [bx, by] = p[j], [cx, cy] = p[k], d = 2 * (ax * (by - cy) + bx * (cy - ay) + cx * (ay - by)); if (Math.abs(d) < 1e-6) continue; const a2 = ax * ax + ay * ay, b2 = bx * bx + by * by, c2 = cx * cx + cy * cy, ux = (a2 * (by - cy) + b2 * (cy - ay) + c2 * (ay - by)) / d, uy = (a2 * (cx - bx) + b2 * (ax - cx) + c2 * (bx - ax)) / d, r2 = (ax - ux) ** 2 + (ay - uy) ** 2 - 1e-7; let ok = true; for (let q = 0; q < n; q++) if ((p[q][0] - ux) ** 2 + (p[q][1] - uy) ** 2 < r2 && q !== i && q !== j && q !== k) { ok = false; break; } if (ok) T.push([i, j, k]); } return T; }
/** La photo est redressée, triangle par triangle, vers les repères de la texture du personnage. Les yeux restent ceux du personnage (couleur choisie). L'éclairage de côté est atténué. */
function poser(px: ImageData, p68: Pt[], sexe: 'm' | 'f'): { img: string; peau: number[] } {
  const [zx, zy, zw, zh] = ZONE, src = front(p68), dst = front(REPERES[sexe]).map(([x, y]) => [x - zx, y - zy] as Pt), T = triangles(dst), W = px.width, H = px.height;
  // contour des yeux de la photo un peu élargi : l'œil réel ne se retrouve pas peint sur la paupière
  for (const o of [36, 42]) { const q = p68.slice(o, o + 6), cx = q.reduce((a, v) => a + v[0], 0) / 6, cy = q.reduce((a, v) => a + v[1], 0) / 6; for (let i = 0; i < 6; i++) src[o + i] = [cx + (q[i][0] - cx) * 1.32, cy + (q[i][1] - cy) * 2.1]; }
  const c = document.createElement('canvas'); c.width = zw; c.height = zh; const g = c.getContext('2d')!, I = g.createImageData(zw, zh), oeil = (t: number[]) => t.every((i) => i >= 36 && i < 42) || t.every((i) => i >= 42 && i < 48), A = new Float32Array(zw * zh * 3), M = new Uint8Array(zw * zh);
  const lin = (v: number) => (v <= 0.0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - 0.055), REFP = [0.45, 0.235, 0.105];
  for (const t of T) { if (oeil(t)) continue; const [a, b, d] = t.map((i) => dst[i]), [sa, sb, sd] = t.map((i) => src[i]), den = (b[1] - d[1]) * (a[0] - d[0]) + (d[0] - b[0]) * (a[1] - d[1]); if (Math.abs(den) < 1e-6) continue;
    for (let y = Math.max(0, Math.floor(Math.min(a[1], b[1], d[1]))); y <= Math.min(zh - 1, Math.ceil(Math.max(a[1], b[1], d[1]))); y++) for (let x = Math.max(0, Math.floor(Math.min(a[0], b[0], d[0]))); x <= Math.min(zw - 1, Math.ceil(Math.max(a[0], b[0], d[0]))); x++) { const w1 = ((b[1] - d[1]) * (x - d[0]) + (d[0] - b[0]) * (y - d[1])) / den, w2 = ((d[1] - a[1]) * (x - d[0]) + (a[0] - d[0]) * (y - d[1])) / den, w3 = 1 - w1 - w2; if (w1 < -0.002 || w2 < -0.002 || w3 < -0.002) continue;
      const fx = sa[0] * w1 + sb[0] * w2 + sd[0] * w3, fy = sa[1] * w1 + sb[1] * w2 + sd[1] * w3, ix = Math.floor(fx), iy = Math.floor(fy); if (ix < 0 || iy < 0 || ix >= W - 1 || iy >= H - 1) continue; const u = fx - ix, v = fy - iy, o = (iy * W + ix) * 4, n = y * zw + x; for (let q = 0; q < 3; q++) A[n * 3 + q] = (px.data[o + q] * (1 - u) + px.data[o + 4 + q] * u) * (1 - v) + (px.data[o + W * 4 + q] * (1 - u) + px.data[o + W * 4 + 4 + q] * u) * v; M[n] = 1; } }
  // teinte de la peau : niveau courant de tout le visage redressé, un peu au-dessus de la médiane (ni reflet, ni ombre, ni barbe ne la décident seuls)
  const peau = [0, 1, 2].map((q) => { const a: number[] = []; for (let i = 0; i < M.length; i += 7) if (M[i]) a.push(A[i * 3 + q]); a.sort((x, y) => x - y); return a[Math.floor(a.length * 0.66)] ?? 128; });
  // éclairage : plan moyen de la luminosité de la peau, retiré aux trois quarts
  let s: number[] = [0, 0, 0, 0, 0, 0, 0, 0, 0]; const L0 = Math.max(1, lum(peau)); for (let y = 0; y < zh; y += 3) for (let x = 0; x < zw; x += 3) { const n = y * zw + x; if (!M[n]) continue; const l = lum([A[n * 3], A[n * 3 + 1], A[n * 3 + 2]]) / L0; if (l < 0.6 || l > 1.6) continue; const X = x / zw - 0.5, Y = y / zh - 0.5; s = [s[0] + 1, s[1] + X, s[2] + Y, s[3] + X * X, s[4] + X * Y, s[5] + Y * Y, s[6] + l, s[7] + l * X, s[8] + l * Y]; }
  const mx = s[1] / s[0] || 0, my = s[2] / s[0] || 0, ml = s[6] / s[0] || 1, vx = s[3] / s[0] - mx * mx || 1, vy = s[5] / s[0] - my * my || 1, bx = (s[7] / s[0] - ml * mx) / vx || 0, by = (s[8] / s[0] - ml * my) / vy || 0;
  // bord fondu : distance au contour de la zone remplie
  const dist = new Float32Array(zw * zh); for (let i = 0; i < dist.length; i++) dist[i] = M[i] ? 1e3 : 0; const mn = (i: number, j: number, w: number) => { if (dist[j] + w < dist[i]) dist[i] = dist[j] + w; };
  for (let y = 1; y < zh; y++) for (let x = 1; x < zw - 1; x++) { const i = y * zw + x; mn(i, i - 1, 1); mn(i, i - zw, 1); mn(i, i - zw - 1, 1.41); mn(i, i - zw + 1, 1.41); } for (let y = zh - 2; y >= 0; y--) for (let x = zw - 2; x > 0; x--) { const i = y * zw + x; mn(i, i + 1, 1); mn(i, i + zw, 1); mn(i, i + zw + 1, 1.41); mn(i, i + zw - 1, 1.41); }
  const D8 = dst.slice(36, 48);
  for (let i = 0; i < M.length; i++) { if (!M[i]) continue; const x = i % zw, y = (i / zw) | 0, ec = 1 + 0.75 * (bx * (x / zw - 0.5 - mx) + by * (y / zh - 0.5 - my)); let pr = 99; for (const q of D8) pr = Math.min(pr, Math.hypot(q[0] - x, q[1] - y)); for (let q = 0; q < 3; q++) I.data[i * 4 + q] = 255 * Math.min(1, lin(Math.max(0, Math.min(1.4, A[i * 3 + q] / Math.max(12, peau[q]) / Math.max(0.6, ec))) * REFP[q])); const t = Math.min(1, dist[i] / (pr < 14 ? 4 : 26)); I.data[i * 4 + 3] = 255 * t * t * (3 - 2 * t); }
  g.putImageData(I, 0, 0); const w = c.toDataURL('image/webp', 0.92); return { img: w.startsWith('data:image/webp') ? w : c.toDataURL('image/png'), peau };
}
