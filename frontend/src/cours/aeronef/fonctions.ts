// Chapitre « Boutons, manettes et écrans » : tout est calculé à partir des tables du cours (commandes, ordre réel, documents, règles). Rien n'est écrit deux fois.
import { AC, item, items, type Ac, type Etape, type Item } from './donnees';
import { garde } from './gardes';
import { PLANCHES } from './planches';

/** Les cinq zones voulues par l'auteur (28/12/2026) ; les tables du cours en ont un autre découpage. */
export const Z5: Record<number, [string, string]> = { 1: ['Plafonnier', 'au-dessus de la tête'], 2: ['Pylône central', 'entre les deux sièges'], 3: ['Côtés', 'à gauche du commandant, à droite du copilote'], 4: ['Face aux pilotes', 'planche de bord et bandeau'], 5: ['En bas : les pieds', 'palonniers et freins'] };
export const zone5 = (i: Item) => (i.id === 'pedals' || i.id === 'brakes' ? 5 : i.id === 'stick' || i.id === 'stickpb' ? 3 : i.zone === 1 ? 1 : i.zone === 5 ? 2 : i.zone === 4 ? 3 : 4);
export const toutes = (a: Ac) => items(a).filter((i) => i.zone < 6);
export const nomType = (i: Item) => (i.type === 'e' || i.type === 'v' ? 'écran' : i.type === 'l' || i.type === 'c' ? 'manette' : 'bouton');

/** Le vol mis à plat : un geste après l'autre, phase après phase. */
export type Pas = { n: number; f: number; phase: string; e: Etape; L: Item[] };
const vols = new Map<string, Pas[]>();
export function vol(a: Ac): Pas[] { let V = vols.get(a.id); if (!V) { V = []; a.ordre.forEach((p, f) => p.etapes.forEach((e) => { const L = e.ids.map((x) => item(a, x)).filter(Boolean) as Item[]; if (L.length) V!.push({ n: V!.length, f, phase: p.n, e, L }); })); vols.set(a.id, V); } return V; }
export const usages = (a: Ac, id: string) => vol(a).filter((p) => p.e.ids.includes(id));
/** Phases du vol où cette commande ne sert pas. */
export const sansUsage = (a: Ac, id: string) => { const U = new Set(usages(a, id).map((p) => p.f)); return a.ordre.map((p, f) => ({ n: p.n, f })).filter((p) => !U.has(p.f)); };

/** La même fonction dans un autre appareil : même bouton, autre bouton, ou rien. */
export type Pareil = { sorte: 'meme' | 'autre' | 'absent'; L: Item[] };
export function pareil(a: Ac, i: Item, b: Ac): Pareil {
  const g = garde(a.id, i.id), M = toutes(b), k = M.find((x) => x.id === i.id && garde(b.id, x.id)?.cle === g?.cle);
  if (k && k.n === i.n) return { sorte: 'meme', L: [k] }; const L = k ? [k] : M.filter((x) => garde(b.id, x.id)?.cle === g?.cle).slice(0, 4);
  return { sorte: L.length ? 'autre' : 'absent', L };
}
export const autres = (a: Ac) => Object.values(AC).filter((b) => b.id !== a.id);

/** Images des zones et place des commandes (0 à 1). */
export type Point = { id: string; x: number; y: number; w: number; h: number };
export const planche = (a: Ac, z: number) => PLANCHES[a.id]?.[z];
export function ou(a: Ac, i: Item): { p: Point; z: number } | undefined { const z0 = zone5(i); for (const z of [z0, 1, 2, 3, 4, 5]) { const p = planche(a, z)?.pts.find((q) => q.id === i.id); if (p) return { p, z }; } return undefined; }

/** Ce que l'appareil vit pendant une phase : sert au petit avion animé et au bandeau vert. */
export const ETAT: [RegExp, string, number][] = [[/Préparation du poste|avant vol|Visite|Poste/i, 'L\'appareil est au parking', 0], [/Calculateur|Avant le démarrage|Avant démarrage|Radio et réglages/i, 'L\'appareil est au parking, prêt à démarrer', 0], [/Démarrage|Mise en route/i, 'Les moteurs démarrent', 0], [/Roulage d'arrivée|Après l'atterrissage/i, 'L\'appareil quitte la piste', 6], [/Roulage|Point d'arrêt|Essais/i, 'L\'appareil est en phase de roulage', 1], [/Décollage|Stationnaire|Catapult/i, 'L\'appareil décolle', 2], [/Montée/i, 'L\'appareil monte', 3], [/Croisière|Transit|Navigation|Vent arrière|Circuit|Vol/i, 'L\'appareil est en vol', 4], [/Préparation de l'arrivée/i, 'L\'appareil est en croisière', 4], [/Descente|Base/i, 'L\'appareil descend', 5], [/Approche|Atterrissage|Finale|Posé|Appontage/i, 'L\'appareil se pose', 5], [/Parking|Arrêt|sécurité|Fin/i, 'L\'appareil est au parking, moteurs arrêtés', 7]];
export const etat = (phase: string): [string, number] => { const e = ETAT.find(([r]) => r.test(phase)); return e ? [e[1], e[2]] : ['Vol en cours', 4]; };
/** Avant le poste : la salle de préparation et ses documents. */
export const AVANT: { n: string; l: [string, string, string][] }[] = [
  { n: 'Salle de préparation', l: [['Dossier de vol', 'Le vol en une page : route, niveau, carburant', '#/cours/documents'], ['Plan de vol', 'La route, point par point', '#/cours/plan']] },
  { n: 'Analyse du vol', l: [['METAR et TAF', 'Le temps au départ, en route et à l\'arrivée', '#/cours/meteo'], ['NOTAM', 'Ce qui est fermé ou en panne', '#/cours/documents'], ['Devis de masse', 'Le poids et l\'équilibre', '#/cours/documents'], ['Carton de décollage', 'V1, VR, V2 et volets', '#/cours/calculs']] },
];
