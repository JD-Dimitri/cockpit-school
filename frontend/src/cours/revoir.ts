// « Compris / pas compris » sur chaque chapitre (auteur, 26/12/2026 17:10) : gardé sur l'appareil, repris dans le rapport « À revoir ».
export type Marque = { v: 0 | 1; t: string; g: string; h: string; date: string };
const CLE = 'cs-compris-cours';
export const lireMarques = (): Record<string, Marque> => { try { return JSON.parse(localStorage.getItem(CLE) || '{}'); } catch { return {}; } };
export function marquer(cle: string, m: Omit<Marque, 'date'> | null) { const d = lireMarques(); if (m) d[cle] = { ...m, date: new Date().toISOString() }; else delete d[cle]; try { localStorage.setItem(CLE, JSON.stringify(d)); } catch { /* stockage indisponible */ } window.dispatchEvent(new Event('cs-marques')); }
