/** Outils de dérivation d'un poste à partir du socle Airbus (poste320.ts) : chaque repère absent arrête la construction, rien n'est remplacé en silence. */
export const coupe = (s: string, a: string, b: string) => { const i = s.indexOf(a), j = s.indexOf(b, i + a.length); if (i < 0 || j < 0) throw new Error('poste dérivé : repère absent ' + (i < 0 ? a : b)); return [i, j]; };
export const extrait = (s: string, a: string, b: string) => { const [i, j] = coupe(s, a, b); return s.slice(i, j); };
export const rempl = (s: string, a: string, b: string, par: string) => { const [i, j] = coupe(s, a, b); return s.slice(0, i) + par + s.slice(j); };
export const change = (s: string, L: [string, string][]) => L.reduce((q, [a, b]) => { if (!q.includes(a)) throw new Error('poste dérivé : texte absent ' + a.slice(0, 60)); return q.split(a).join(b); }, s);
