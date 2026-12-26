/** AVATAR DE L'ÉLÈVE (demande de l'auteur, 26/12/2026 20:59) : description de l'apparence, choisie dans un formulaire ou proposée à partir d'une photo
 *  analysée sur l'appareil. Rien n'est déduit du prénom ; le sexe du personnage reste un choix explicite. Tout se corrige à la main. */
export const FORMES = ['visage', 'machoire', 'menton', 'nezl', 'nezs', 'bouche', 'levres', 'yeux'] as const;
export type Forme = (typeof FORMES)[number];
export interface Apparence { teint: string; coupe: string; cheveux: string; barbe: string; yeux: string; lunettes: string; corps: string; taille: number; forme: Partial<Record<Forme, number>> }

export const TEINTS = ['#fbe0cf', '#f1cfb4', '#e3b58e', '#cfa078', '#b07c52', '#8f6240', '#6b4429', '#46291a'];
export const NOMS_TEINTS = ['très clair', 'clair', 'doré', 'mat', 'hâlé', 'brun', 'foncé', 'très foncé'];
export const CHEVEUX: [string, string][] = [['#14100e', 'noirs'], ['#3b2414', 'bruns'], ['#6a4a2a', 'châtains'], ['#a07a4a', 'châtain clair'], ['#d9c08c', 'blonds'], ['#8a3b1c', 'roux'], ['#8c8c8c', 'gris'], ['#e6e4df', 'blancs']];
export const YEUX: [string, string][] = [['#4a2a14', 'marron'], ['#8a6a32', 'noisette'], ['#4f7a45', 'verts'], ['#3f78ad', 'bleus'], ['#7f8f99', 'gris']];
export const COUPES: [string, string][] = [['none', 'Crâne rasé'], ['buzzed', 'Très courts'], ['simpleparted', 'Courts, raie sur le côté'], ['long', 'Longs'], ['buns', 'Attachés en deux chignons'], ['buzzedfemale', 'Courts, contour doux']];
export const BARBES: [string, string][] = [['non', 'Aucune'], ['courte', 'Barbe de trois jours'], ['moustache', 'Moustache'], ['bouc', 'Bouc'], ['pleine', 'Barbe pleine']];
export const LUNETTES: [string, string][] = [['non', 'Aucune'], ['vue', 'Lunettes de vue'], ['soleil', 'Lunettes de soleil']];
export const CORPS: [string, string][] = [['mince', 'Mince'], ['moyen', 'Moyenne'], ['fort', 'Forte']];
export const LIB_FORME: Record<Forme, [string, string, string]> = {
  visage: ['Largeur du visage', 'étroit', 'large'], machoire: ['Mâchoire', 'fine', 'large'], menton: ['Menton', 'court', 'long'], nezl: ['Largeur du nez', 'fin', 'large'],
  nezs: ['Relief du nez', 'discret', 'marqué'], bouche: ['Largeur de la bouche', 'petite', 'grande'], levres: ['Lèvres', 'fines', 'épaisses'], yeux: ['Écart des yeux', 'rapprochés', 'écartés'] };

export function defaut(sexe: 'm' | 'f' | ''): Apparence { return { teint: '#e3b58e', coupe: sexe === 'f' ? 'long' : 'simpleparted', cheveux: '#3b2414', barbe: 'non', yeux: '#4a2a14', lunettes: 'non', corps: 'moyen', taille: sexe === 'f' ? 166 : 178, forme: {} }; }

/** Repères du visage (68 points) sur la texture 1024 × 1024 de chaque corps, relevés une fois (tests/ et docs/AVATAR.md) ; contour des yeux posé à la main au bord des paupières. */
const M = [36,191,38,226,43,256,52,281,66,306,88,321,115,328,146,334,187,341,227,335,251,331,272,326,291,308,304,284,310,258,314,229,314,198,93,164,111,156,131,152,148,151,163,154,221,155,234,153,250,154,269,159,283,167,190,184,192,202,193,218,192,234,173,246,181,248,190,249,200,247,207,246,122,181,132,166,150,166,161,183,150,197,132,197,221,183,232,166,250,166,260,181,250,197,232,197,153,280,167,272,183,266,191,267,197,266,212,274,224,282,211,281,201,283,190,283,180,283,169,281,155,279,178,275,190,275,200,277,221,280,200,272,191,271,181,272];
const F = [44,197,45,228,52,257,61,280,75,303,97,314,120,319,148,322,186,328,222,323,249,320,272,316,292,299,305,278,311,254,317,227,317,198,84,164,101,153,120,149,138,148,154,152,212,154,227,151,244,152,264,157,281,167,182,185,183,201,183,214,182,228,166,242,174,243,183,245,193,242,201,242,110,180,122,165,142,165,155,184,143,197,122,197,217,184,229,165,249,165,262,180,249,197,229,197,147,273,161,265,175,259,183,261,190,258,206,268,219,276,204,275,193,277,182,278,173,278,162,276,150,273,172,268,183,269,194,270,216,274,193,266,183,265,174,265];
export type Pt = [number, number];
const pts = (a: number[]): Pt[] => Array.from({ length: 68 }, (_, i) => [a[i * 2], a[i * 2 + 1]] as Pt);
export const REPERES = { m: pts(M), f: pts(F) };
/** Zone du visage sur la texture : x, y, largeur, hauteur en pixels (1024). */
export const ZONE = [20, 84, 316, 268] as const;
/** Deux repères de front ajoutés au-dessus de chaque sourcil (le modèle à 68 points s'arrête aux sourcils). */
export function front(p: Pt[], k = 0.3): Pt[] { const bas = p[33], haut = p[27], dx = (haut[0] - bas[0]) * k * 2, dy = (haut[1] - bas[1]) * k * 2; return [...p, ...[17, 19, 21, 22, 24, 26].map((i) => [p[i][0] + dx, p[i][1] + dy] as Pt)]; }

/** Visage réel posé sur le personnage : gardé sur cet appareil seulement (jamais dans le compte). */
export const CLE_VISAGE = 'ps-visage';
export interface Visage { img: string; teint: string; sexe: 'm' | 'f' }
export const lireVisage = (): Visage | null => { try { const v = JSON.parse(localStorage.getItem(CLE_VISAGE) || 'null'); return v && /^data:image\//.test(v.img) ? v : null; } catch { return null; } };
export const ecrireVisage = (v: Visage | null): boolean => { try { if (v) localStorage.setItem(CLE_VISAGE, JSON.stringify(v)); else localStorage.removeItem(CLE_VISAGE); return true; } catch { return false; } };
