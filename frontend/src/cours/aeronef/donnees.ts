// Lecture des tables (airbus.ts, boeing.ts, petits.ts, ordre.ts) : une seule source pour les trois cadres, donc jamais de contradiction entre eux.
import { A320, A330, A350 } from './airbus';
import { B777 } from './boeing';
import { LJ60, C172, H125, R44, S76, RAFALE } from './petits';
import { CABINES } from './cabine';
import { LIGNE, LEAR, CESSNA, HELICO, CHASSE, type Piece } from './pieces';
import { ORDRES } from './ordre';
import img320 from '../../assets/cockpits/a320.webp'; import img330 from '../../assets/cockpits/a330.webp'; import img350 from '../../assets/cockpits/a350.webp'; import img777 from '../../assets/cockpits/b777.webp';
import imglj from '../../assets/cockpits/lj60.webp'; import img172 from '../../assets/cockpits/c172.webp'; import img125 from '../../assets/cockpits/h125.webp'; import img44 from '../../assets/cockpits/r44.webp';

export type Type = 'b' | 'r' | 'i' | 'l' | 'e' | 'v' | 'c';
export type Item = { id: string; zone: number; pan: string; deux: boolean; type: Type; n: string; sert: string; act: string; eff: string; pieces: string[]; orig?: string; pq: string };
export type Pan = { zone: number; n: string; deux: boolean; pq: string; items: Item[] };
export type Etape = { ids: string[]; qui: string; geste: string; doc?: [string, string]; ecr?: [string, string] };
export type Phase = { n: string; pq: string; etapes: Etape[] };
export const TYPES: Record<Type, string> = { b: 'Bouton-poussoir', r: 'Bouton rotatif', i: 'Interrupteur', l: 'Levier', e: 'Écran ou instrument', v: 'Voyant', c: 'Commande de vol' };
export const ZONES: Record<number, string> = { 1: 'Panneau supérieur (plafond)', 2: 'Auvent, face au pare-brise', 3: 'Planche de bord et commandes de vol', 4: 'Consoles latérales', 5: 'Pylône central', 6: 'Cabine et intérieur' };
type Src = { sans: string[]; renomme: Record<string, string[]>; plus: string };

const COTE: Record<string, string> = { L: 'gauche', R: 'droit' };
function indice(id: string, ids: string[], nom: string): string {
  const li = nom.match(/#[^(]*\(([^)]*)\)/); if (li && li[1].split(',').length === ids.length) return li[1].split(',')[ids.indexOf(id)].trim();
  const d = id.match(/(\d)(\d)?$/); if (d && ids.length > 1) return d[2] ? `${d[1]}, bouteille ${d[2]}` : d[1];
  const c = id.match(/([LR])$/); if (c) return COTE[c[1]]; return String(ids.indexOf(id) + 1);
}
/** Série sans « # » : « GEN L / R » donne GEN L puis GEN R ; « LANDING / TAXI » donne LANDING puis TAXI. */
function nommer(n: string, id: string, ids: string[], k: string, f: (s: string) => string): string {
  if (ids.length < 2 || n.includes('#')) return f(n);
  const p = n.split(' / '), j = ids.indexOf(id); if (/ L \/ R$/.test(n)) return n.replace(/ L \/ R$/, j ? ' R' : ' L');
  return p.length === ids.length ? p[j] : `${n} (${k})`;
}
function lire(t: string): Pan[] {
  const P: Pan[] = [];
  for (const l0 of t.split('\n')) { const l = l0.trim(); if (!l) continue; const c = l.replace(/^=\s*/, '').split('|').map((x) => x.trim());
    if (l.startsWith('=')) { P.push({ zone: +c[0], n: c[1], deux: c[2] === '*', pq: c[3] || '', items: [] }); continue; }
    const pan = P[P.length - 1], ids = c[0].split(',').map((x) => x.trim());
    for (const id of ids) { const k = indice(id, ids, c[2]), chif = (id.match(/(\d)\d?$/) || [])[1], f = (s: string) => s.replace(/#\s*\([^)]*\)/, k).replace(/#/g, k), [act, ...eff] = f(c[4] || '').split('→');
      pan.items.push({ id, zone: pan.zone, pan: pan.n, deux: pan.deux, type: c[1] as Type, n: nommer(c[2], id, ids, k, f), sert: f(c[3]), act: act.trim(), eff: eff.join('→').trim(), pieces: (c[5] || '').split(/\s+/).filter(Boolean).map((p) => p.replace('#', ids.length > 1 ? chif || '1' : '1')), orig: c[6] || undefined, pq: c[7] || pan.pq }); } }
  return P;
}
function derive(base: string, v: Src): Pan[] {
  const plus = lire(v.plus), nv = new Set(plus.flatMap((p) => p.items.map((i) => i.id)));
  const B = lire(base).map((p) => ({ ...p, items: p.items.filter((i) => !v.sans.includes(i.id) && !nv.has(i.id)).map((i) => (v.renomme[i.id] ? { ...i, n: v.renomme[i.id][0], sert: v.renomme[i.id][1] } : i)) })).filter((p) => p.items.length);
  return [...B, ...plus].sort((a, b) => a.zone - b.zone);
}
type Cad = [number, number, number, number, number]; // zone, x, y, l, h en % de la photo
export type Ac = { id: string; n: string; fam: 'ligne' | 'petit' | 'helico' | 'chasse'; pans: Pan[]; pieces: Record<string, Piece>; sil: 'ligne' | 'lear' | 'cessna' | 'helico' | 'chasse'; photo?: { src: string; auteur: string; lic: string; url: string; note?: string; z: Cad[] }; ordre: Phase[] };
const W = 'https://commons.wikimedia.org/wiki/File:';
const PH: Record<string, Ac['photo']> = {
  a320: { src: img320, auteur: 'Joyofmuseums', lic: 'CC BY-SA 4.0', url: W + 'Airbus_A320_Simulated_Cockpit_-_www.joyofmuseums.com_-_National_Air_and_Space_Museum.jpg', note: 'Poste reconstitué du National Air and Space Museum ; le panneau supérieur est hors de la photo.', z: [[1, 36, 0, 28, 9], [2, 22, 11, 54, 11], [3, 20, 24, 68, 23], [4, 0, 36, 18, 24], [4, 82, 36, 18, 24], [5, 33, 48, 28, 40]] },
  a330: { src: img330, auteur: 'Ralf Roletschek', lic: 'CC BY 3.0', url: W + '13-08-06-Cockpit-d-alpa-a330-200.jpg', z: [[1, 42, 0, 46, 31], [2, 29, 41, 40, 6], [3, 39, 47, 27, 13], [4, 0, 66, 18, 32], [4, 78, 64, 22, 32], [5, 42, 61, 19, 28]] },
  a350: { src: img350, auteur: 'Ilari Kousa', lic: 'CC BY-SA 4.0', url: W + 'A350-900_full_flight_simulator_cockpit_VHHH.jpg', note: 'Simulateur de vol complet, identique au poste réel.', z: [[1, 33, 0, 42, 28], [2, 20, 40, 62, 7], [3, 21, 48, 66, 11], [4, 0, 58, 5, 20], [4, 74, 57, 10, 13], [5, 41, 59, 24, 41]] },
  b777: { src: img777, auteur: 'Bill Abbott', lic: 'CC BY-SA 2.0', url: W + 'Boeing_777-200ER_cockpit.jpg', z: [[1, 31, 0, 39, 14], [2, 33, 26, 26, 8], [3, 18, 35, 50, 16], [4, 0, 50, 9, 22], [4, 68, 39, 11, 16], [5, 40, 51, 26, 34]] },
  lj60: { src: imglj, auteur: 'Oleg Belyakov', lic: 'CC BY-SA 3.0', url: W + 'Cockpit_of_DART_Learjet_60_(UR-NAC).jpg', z: [[1, 38, 0, 24, 18], [2, 34, 43, 32, 12], [3, 13, 60, 74, 27], [4, 6, 89, 36, 11], [4, 60, 89, 35, 11], [5, 43, 77, 14, 23]] },
  c172: { src: img172, auteur: 'Jacek Rużyczka', lic: 'CC BY-SA 4.0', url: W + 'Cessna_172_D-EDRN_cockpit.jpg', z: [[1, 40, 0, 18, 7], [2, 4, 11, 90, 8], [3, 2, 21, 54, 52], [4, 7, 77, 40, 18], [5, 49, 73, 27, 27], [5, 57, 24, 15, 47]] },
  h125: { src: img125, auteur: 'Kakoula10', lic: 'CC BY-SA 4.0', url: W + 'F-HGRU_Airbus_H125_helicopter_cockpit_Ardèche_Fev_2024.jpg', z: [[1, 36, 0, 24, 7], [2, 37, 14, 22, 8], [3, 25, 23, 55, 48], [4, 81, 49, 10, 21], [5, 40, 75, 37, 24]] },
  r44: { src: img44, auteur: 'Dtom', lic: 'CC BY 3.0', url: W + 'Robinson_R44_cockpit.JPG', z: [[1, 49, 0, 9, 13], [2, 36, 30, 17, 6], [3, 32, 36, 22, 19], [4, 78, 30, 20, 26], [5, 40, 55, 21, 28]] },
};
const G = `6`;
const ordre = (t: string): Phase[] => { const R: Phase[] = []; for (const l0 of t.split('\n')) { const l = l0.trim(); if (!l) continue; const c = l.replace(/^=\s*/, '').split('|').map((x) => x.trim());
  if (l.startsWith('=')) R.push({ n: c[0], pq: c[1] || '', etapes: [] }); else R[R.length - 1].etapes.push({ ids: c[0].split(',').map((x) => x.trim()), qui: c[1], geste: c[2], doc: c[3] ? (c[3].split('.') as [string, string]) : undefined, ecr: c[4] ? (c[4].split('.') as [string, string]) : undefined }); } return R; };
const mk = (id: string, n: string, fam: Ac['fam'], sil: Ac['sil'], pans: Pan[], pieces: Record<string, Piece>): Ac => ({ id, n, fam, sil, pans: [...pans, ...lire(CABINES[sil] || '').filter((p) => String(p.zone) === G)], pieces, photo: PH[id], ordre: ordre(ORDRES[id]) });
export const AC: Record<string, Ac> = Object.fromEntries([
  mk('a320', 'Airbus A320', 'ligne', 'ligne', lire(A320), LIGNE), mk('a330', 'Airbus A330', 'ligne', 'ligne', derive(A320, A330), LIGNE), mk('a350', 'Airbus A350', 'ligne', 'ligne', derive(A320, A350), LIGNE), mk('b777', 'Boeing 777', 'ligne', 'ligne', lire(B777), LIGNE),
  mk('lj60', 'Learjet 60', 'petit', 'lear', lire(LJ60), LEAR), mk('c172', 'Cessna 172', 'petit', 'cessna', lire(C172), CESSNA),
  mk('h125', 'Airbus H125 Écureuil', 'helico', 'helico', lire(H125), HELICO), mk('r44', 'Robinson R44', 'helico', 'helico', lire(R44), HELICO), mk('s76', 'Sikorsky S-76', 'helico', 'helico', lire(S76), HELICO),
  mk('rafale', 'Dassault Rafale', 'chasse', 'chasse', lire(RAFALE), CHASSE),
].map((a) => [a.id, a]));
export const FAMILLES: [Ac['fam'], string, string][] = [['ligne', 'Avions de ligne', 'Deux pilotes, des calculateurs, des circuits doublés ou triplés.'], ['petit', 'Petits avions', 'Du jet d\'affaires à l\'avion-école : moins de boutons, plus de câbles.'], ['helico', 'Hélicoptères', 'Trois commandes qui agissent sur le même air.'], ['chasse', 'Avion militaire', 'Niveau public seulement.']];
export const items = (a: Ac) => a.pans.flatMap((p) => p.items);
export const item = (a: Ac, id: string) => items(a).find((i) => i.id === id);
export const parPiece = (a: Ac, p: string) => items(a).filter((i) => i.pieces.includes(p));
export const lieu = (i: Item) => `${ZONES[i.zone]} · panneau « ${i.pan} »` + (i.deux ? ' · le même devant le commandant et devant le copilote' : '');
