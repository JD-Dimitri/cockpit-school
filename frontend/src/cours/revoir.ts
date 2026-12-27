// « Compris / pas compris » sur chaque chapitre (auteur, 26/12/2026 17:10) : gardé sur l'appareil, repris dans le rapport « À revoir ».
/** 0 pas compris, 2 à revoir, 1 compris, 3 acquis (auteur, 27/12/2026). 0 et 1 gardent leur sens d'avant : aucun rapport existant n'est perdu. */
export type Rang = 0 | 1 | 2 | 3;
export const CHOIX: [Rang, string, string, string][] = [[0, 'Pas compris', 'non', '✗'], [2, 'À revoir', 'rev', '↻'], [1, 'Compris', 'oui', '✓'], [3, 'Acquis', 'acq', '★']];
export type Marque = { v: Rang; t: string; g: string; h: string; date: string };
const CLE = 'cs-compris-cours';
export const lireMarques = (): Record<string, Marque> => { try { return JSON.parse(localStorage.getItem(CLE) || '{}'); } catch { return {}; } };
export function marquer(cle: string, m: Omit<Marque, 'date'> | null) { const d = lireMarques(); if (m) d[cle] = { ...m, date: new Date().toISOString() }; else delete d[cle]; try { localStorage.setItem(CLE, JSON.stringify(d)); } catch { /* stockage indisponible */ } window.dispatchEvent(new Event('cs-marques')); }
