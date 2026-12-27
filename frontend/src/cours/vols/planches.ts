// Tableaux de bord de Concorde et du U-2S, dessinés d'après les images de référence de l'auteur (27/12/2026 11:49). Disposition simplifiée ; aiguilles et écrans vivants.
import * as THREE from 'three';
import type { V3 } from '../ateliers/monde3d';
import type { EtatAvion } from './avions3d';
type C2 = CanvasRenderingContext2D;
export function planche(dans: THREE.Object3D, c: V3, l: number, h: number, dessine: (x: C2, W: number, H: number, e: EtatAvion) => void) {
  const cv = document.createElement('canvas'); cv.width = 1536; cv.height = Math.round(1536 * h / l); const x = cv.getContext('2d')!, tx = new THREE.CanvasTexture(cv); tx.encoding = THREE.sRGBEncoding; tx.anisotropy = 4;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(l, h).rotateY(Math.PI / 2), new THREE.MeshStandardMaterial({ map: tx, roughness: 0.75, emissive: new THREE.Color('#fff'), emissiveMap: tx, emissiveIntensity: 0.3 })); m.position.set(...c); dans.add(m); let av = -1;
  return (e: EtatAvion) => { if (e.t - av < 0.3 && av >= 0 && e.t >= av) return; av = e.t; dessine(x, cv.width, cv.height, e); tx.needsUpdate = true; };
}
function cadran(x: C2, X: number, Y: number, r: number, f: number, t = '', vert = false) {
  x.fillStyle = '#55595c'; x.beginPath(); x.arc(X, Y, r * 1.1, 0, 7); x.fill(); x.fillStyle = '#0b0d0e'; x.beginPath(); x.arc(X, Y, r, 0, 7); x.fill(); x.lineWidth = r * 0.05;
  for (let k = 0; k <= 10; k++) { const a = 2.35 + k * 0.471; x.strokeStyle = vert && k > 3 && k < 9 ? '#59d06a' : '#ece8da'; x.beginPath(); x.moveTo(X + Math.cos(a) * r * 0.76, Y + Math.sin(a) * r * 0.76); x.lineTo(X + Math.cos(a) * r * 0.93, Y + Math.sin(a) * r * 0.93); x.stroke(); }
  if (t) { x.fillStyle = '#ece8da'; x.font = `600 ${r * 0.3}px sans-serif`; x.textAlign = 'center'; x.fillText(t, X, Y + r * 0.58); }
  const a = 2.35 + Math.min(1, Math.max(0, f)) * 4.71; x.strokeStyle = '#fff'; x.lineWidth = r * 0.08; x.beginPath(); x.moveTo(X, Y); x.lineTo(X + Math.cos(a) * r * 0.72, Y + Math.sin(a) * r * 0.72); x.stroke();
}
function horizon(x: C2, X: number, Y: number, w: number, h: number, ass = 3) {
  x.save(); x.beginPath(); x.rect(X, Y, w, h); x.clip(); const m = Y + h / 2 + ass * h * 0.02; x.fillStyle = '#3f9fd8'; x.fillRect(X, Y, w, h); x.fillStyle = '#7a4a2a'; x.fillRect(X, m, w, h); x.strokeStyle = '#fff'; x.lineWidth = 3;
  for (const k of [-2, -1, 0, 1, 2]) { x.beginPath(); x.moveTo(X + w * (k ? 0.38 : 0), m + k * h * 0.13); x.lineTo(X + w * (k ? 0.62 : 1), m + k * h * 0.13); x.stroke(); }
  x.strokeStyle = '#ffd23a'; x.lineWidth = 6; x.beginPath(); x.moveTo(X + w * 0.3, Y + h / 2); x.lineTo(X + w * 0.44, Y + h / 2); x.moveTo(X + w * 0.56, Y + h / 2); x.lineTo(X + w * 0.7, Y + h / 2); x.stroke(); x.restore();
}
/** Concorde : tableau gris clair, au centre un bloc de quatre colonnes (une par moteur) et cinq rangées. */
export const planConcorde = (x: C2, W: number, H: number, e: EtatAvion) => {
  x.fillStyle = '#85898b'; x.fillRect(0, 0, W, H); const u = W / 100, ma = Math.min(1, e.v / 2400), n = e.moteur * 0.85; x.strokeStyle = '#6b6f71'; x.lineWidth = 3; for (const X of [36, 64]) { x.beginPath(); x.moveTo(X * u, 0); x.lineTo(X * u, H); x.stroke(); }
  for (let c = 0; c < 4; c++) { x.fillStyle = ['#7fb42c', '#e2c23a', '#3f86d6', '#e2c23a'][c]; x.fillRect((38.8 + c * 6.2) * u, 1 * u, 4.2 * u, 0.7 * u); for (let r = 0; r < 5; r++) cadran(x, (41 + c * 6.2) * u, (5.2 + r * 6.5) * u, 2.6 * u, n * (0.82 - r * 0.07) + 0.01 * Math.sin(e.t * 2 + c * 3 + r), ['N2', 'N1', 'FUEL', 'EGT', 'AREA'][r], true); }
  for (const o of [1, 66]) { cadran(x, (o + 5) * u, 8 * u, 4 * u, ma, 'VITESSE'); x.fillStyle = '#2a2d2f'; x.fillRect((o + 10.5) * u, 3.4 * u, 10.4 * u, 10 * u); horizon(x, (o + 11.2) * u, 4 * u, 9 * u, 8.8 * u); cadran(x, (o + 27) * u, 8 * u, 4 * u, e.alt / 20000, 'HAUTEUR'); cadran(x, (o + 5) * u, 18.6 * u, 4 * u, ma, 'MACH'); cadran(x, (o + 16) * u, 20 * u, 4.6 * u, 0.62, 'CAP'); cadran(x, (o + 27) * u, 18.6 * u, 4 * u, 0.5, 'MONTÉE'); cadran(x, (o + 5) * u, 28.6 * u, 3.2 * u, 0.4); cadran(x, (o + 27) * u, 28.6 * u, 3.2 * u, 0.55); for (let k = 0; k < 4; k++) { x.fillStyle = k < 2 ? '#8f2620' : '#c98a2a'; x.fillRect((o + 11 + k * 2.6) * u, 1.1 * u, 2 * u, 1.3 * u); } }
};
/** Bandeau du pilote automatique de Concorde. */
export const planPA = (x: C2, W: number, H: number) => {
  x.fillStyle = '#5c6063'; x.fillRect(0, 0, W, H); for (let r = 0; r < 2; r++) for (let k = 0; k < 14; k++) { if ((k * 5 + r * 3) % 7 === 0) continue; x.fillStyle = '#e8e6da'; x.fillRect(W * (0.03 + k * 0.068), H * (0.1 + r * 0.2), W * 0.05, H * 0.13); }
  ['145', '307', '292', '301'].forEach((t, k) => { const X = W * (0.26 + k * 0.14 + (k > 1 ? 0.06 : 0)); x.fillStyle = '#0a0b0c'; x.fillRect(X, H * 0.56, W * 0.09, H * 0.2); x.fillStyle = '#f4f1e2'; x.font = `700 ${H * 0.17}px monospace`; x.textAlign = 'center'; x.fillText(t, X + W * 0.045, H * 0.72); }); for (const X of [0.13, 0.9]) { x.fillStyle = '#17191a'; x.beginPath(); x.arc(W * X, H * 0.72, H * 0.17, 0, 7); x.fill(); }
};
/** U-2S : trois écrans en portrait, un petit écran de secours, un clavier à touches claires. */
export const planU2 = (x: C2, W: number, H: number, e: EtatAvion) => {
  x.fillStyle = '#202427'; x.fillRect(0, 0, W, H); const u = W / 100;
  const cadre = (X: number, Y: number, w: number, h: number) => { x.fillStyle = '#0c0e10'; x.fillRect((X - 1.4) * u, (Y - 1.4) * u, (w + 2.8) * u, (h + 2.8) * u); x.fillStyle = '#c9ccc9'; for (let k = 0; k < 6; k++) for (const q of [X - 1.1, X + w + 0.4]) x.fillRect(q * u, (Y + 1 + k * h / 6.3) * u, 0.7 * u, 1.1 * u); x.fillStyle = '#04090a'; x.fillRect(X * u, Y * u, w * u, h * u); };
  const T = (t: string, X: number, Y: number, c = '#7dff8a', p = 2.1) => { x.fillStyle = c; x.font = `600 ${p * u}px monospace`; x.textAlign = 'left'; x.fillText(t, X * u, Y * u); };
  for (let r = 0; r < 4; r++) for (let k = 0; k < 4; k++) { x.fillStyle = '#d9dcd8'; x.fillRect((5 + k * 4) * u, (4 + r * 3.6) * u, 3.1 * u, 2.7 * u); } cadre(23.5, 4, 11, 12); T(Math.round(e.alt / 100) * 100 + ' m', 24, 8, '#7dff8a', 1.8); T(Math.round(e.v) + ' km/h', 24, 11.5, '#7dff8a', 1.8);
  cadre(8, 24, 24, 34); x.fillStyle = '#6a6a22'; x.fillRect(8 * u, 27 * u, 24 * u, 29 * u); x.fillStyle = '#2d58c8'; for (let k = 0; k < 40; k++) x.fillRect((9 + (k * 37 % 210) / 10) * u, (28 + (k * 53 % 250) / 10) * u, (0.5 + k % 3 * 0.5) * u, 0.7 * u); x.strokeStyle = '#ff7ae0'; x.lineWidth = 4; x.beginPath(); x.moveTo(9 * u, 50 * u); x.quadraticCurveTo(20 * u, 34 * u, 31 * u, 40 * u); x.stroke(); T('CARTE', 9, 26.3);
  cadre(39, 7, 24, 38); horizon(x, 39 * u, 9.6 * u, 24 * u, 16.4 * u, 1); T('PILOTE AUTO', 40, 9, '#e8ffe8', 1.8); x.strokeStyle = '#d8efe0'; x.lineWidth = 3; x.beginPath(); x.arc(51 * u, 35.5 * u, 7.6 * u, 0, 7); x.stroke(); for (let k = 0; k < 24; k++) { const a = k / 24 * 6.283 + e.t * 0.002; x.beginPath(); x.moveTo((51 + Math.cos(a) * 6.6) * u, (35.5 + Math.sin(a) * 6.6) * u); x.lineTo((51 + Math.cos(a) * 7.6) * u, (35.5 + Math.sin(a) * 7.6) * u); x.stroke(); }
  cadre(69, 3, 11, 11); horizon(x, 69 * u, 3 * u, 11 * u, 11 * u, 1); cadre(69, 20, 24, 36); T('MOTEUR', 70, 23); for (let k = 0; k < 3; k++) { x.strokeStyle = '#57e36a'; x.lineWidth = 4; x.beginPath(); x.arc((73.4 + k * 7.4) * u, 29 * u, 2.8 * u, 2.35, 2.35 + 3.6 * e.moteur); x.stroke(); T(['N1', 'N2', 'EGT'][k], 72 + k * 7.4, 34, '#7dff8a', 1.7); }
  for (let k = 0; k < 6; k++) { x.strokeStyle = '#57e36a'; x.strokeRect((71 + k * 3.6) * u, 38 * u, 1.8 * u, 13 * u); x.fillStyle = '#57e36a'; const q = 13 * (0.45 + (k * 29 % 40) / 100); x.fillRect((71 + k * 3.6) * u, (51 - q) * u, 1.8 * u, q * u); }
};
