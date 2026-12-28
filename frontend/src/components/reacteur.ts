// Bruit de réacteur fabriqué par le code (demande de l'auteur, 28/12/2026 19:24) : aucun enregistrement, donc aucun droit à demander. [SIMULÉ]
// Trois couches de bruit : le grondement (graves), le souffle (médiums), le crépitement de la postcombustion ; plus le sifflement du compresseur.
// Deux usages : l'air chaud qui passe au changement de thème, et la démonstration dans la fiche du Rafale.
type Ctx = BaseAudioContext;
const PAS = 4;
function bruit(c: Ctx, sorte: 'blanc' | 'brun' | 'crepi'): AudioBuffer {
  const n = Math.floor(c.sampleRate * PAS), b = c.createBuffer(1, n, c.sampleRate), d = b.getChannelData(0); let v = 0, e = 0, s = 7;
  const h = () => { s = (Math.imul(s, 1664525) + 1013904223) | 0; return (s >>> 0) / 2147483648 - 1; };   // tirage toujours identique : le son est le même à chaque fois
  for (let i = 0; i < n; i++) { const w = h(); if (sorte === 'blanc') d[i] = w * 0.5; else if (sorte === 'brun') { v = v * 0.985 + w * 0.09; d[i] = v; } else { if (h() > 1 - 70 / c.sampleRate) e = 0.4 + 0.6 * Math.abs(h()); d[i] = e * w; e *= 0.9965; } }
  const f = Math.floor(c.sampleRate * 0.25); for (let i = 0; i < f; i++) { const k = i / f; d[i] = d[i] * k + d[n - f + i] * (1 - k); } return b;   // raccord sans claquement (lu de 0 à PAS − 0,25 s)
}
function source(c: Ctx, b: AudioBuffer, t: number, fin: number, vers: AudioNode, ...F: [BiquadFilterType, number, number][]): BiquadFilterNode[] {
  const s = c.createBufferSource(); s.buffer = b; s.loop = true; s.loopEnd = PAS - 0.25; let x: AudioNode = s; const L = F.map(([type, f, q]) => { const o = c.createBiquadFilter(); o.type = type; o.frequency.value = f; o.Q.value = q; x.connect(o); x = o; return o; }); x.connect(vers); s.start(t); s.stop(fin); return L;
}
/** Le souffle suit l'air chaud : il entre à droite, passe, sort à gauche. */
export function passage(c: Ctx, dest: AudioNode, t: number, d: number): GainNode {
  const g = c.createGain(), p = c.createStereoPanner(), N = 24, C = new Float32Array(N + 1); for (let i = 0; i <= N; i++) { const u = i / N; C[i] = 0.42 * Math.sin(Math.PI * Math.min(1, u * 1.02)) ** 1.6; }
  g.gain.setValueAtTime(0, t); g.gain.setValueCurveAtTime(C, t, d); p.pan.setValueAtTime(0.85, t); p.pan.linearRampToValueAtTime(-0.85, t + d); g.connect(p); p.connect(dest);
  const m = c.createGain(); m.gain.value = 4; m.connect(g); const [f] = source(c, bruit(c, 'blanc'), t, t + d, m, ['bandpass', 900, 0.7]); f.frequency.setValueAtTime(1300, t); f.frequency.exponentialRampToValueAtTime(380, t + d);   // l'aigu d'abord, le grave en s'éloignant
  const r = c.createGain(); r.gain.value = 0.75; r.connect(g); source(c, bruit(c, 'brun'), t, t + d, r, ['lowpass', 190, 0.5]); return g;
}
/** Démonstration : [instant, nom, grondement, souffle, crépitement, sifflement (niveau), sifflement (Hz)]. */
export const PHASES: [number, string, number, number, number, number, number][] = [[0, 'Ralenti', 0.16, 0.16, 0, 0.030, 1900], [3, 'Plein gaz, sans postcombustion', 0.75, 0.75, 0.05, 0.028, 3300], [7, 'Postcombustion allumée', 1.35, 1.0, 0.85, 0.012, 3500], [10, 'Pleine postcombustion', 1.65, 1.15, 1.35, 0.010, 3550], [14.5, 'Réduction', 0.16, 0.16, 0, 0.026, 1900]];
export const DUREE_DEMO = 17.5;
export function demo(c: Ctx, dest: AudioNode, t: number): GainNode {
  const fin = t + DUREE_DEMO, o = c.createGain(), k = c.createDynamicsCompressor(); o.gain.setValueAtTime(0, t); o.gain.linearRampToValueAtTime(0.42, t + 0.8); o.gain.setValueAtTime(0.42, fin - 1.4); o.gain.linearRampToValueAtTime(0, fin); o.connect(k); k.connect(dest);
  const G = [0, 1, 2, 3].map(() => { const g = c.createGain(); g.connect(o); return g; }), B = bruit(c, 'blanc'), si = c.createOscillator(); si.type = 'triangle'; si.connect(G[3]);
  const M = c.createGain(), Gr = c.createGain(); M.gain.value = 2.6; Gr.gain.value = 0.6; M.connect(G[1]); Gr.connect(G[0]);   /* les médiums passent sur un haut-parleur de téléphone, les graves non */
  source(c, bruit(c, 'brun'), t, fin, Gr, ['lowpass', 170, 0.6]); source(c, B, t, fin, M, ['bandpass', 650, 0.5], ['lowpass', 3200, 0.3]); source(c, bruit(c, 'crepi'), t, fin, G[2], ['bandpass', 420, 0.4]);
  PHASES.forEach(([q, , ...v], i) => { const d = i === 2 ? 0.22 : 1.3; [0, 1, 2, 3].forEach((j) => { if (i) G[j].gain.setTargetAtTime(v[j], t + q, d / 3); else G[j].gain.setValueAtTime(v[j], t); }); if (i) si.frequency.setTargetAtTime(v[4], t + q, 0.7); else si.frequency.setValueAtTime(v[4], t); });
  si.start(t); si.stop(fin); return o;
}
/* ---------- lecture : un seul son à la fois, rendu au silence sans claquement ---------- */
let ctx: AudioContext | null = null, courant: { g: GainNode; fin: number } | null = null;
const pret = () => { ctx = ctx || new AudioContext(); if (ctx.state === 'suspended') void ctx.resume(); return ctx; };
export function taire(): void { if (!ctx || !courant) return; const { g } = courant; courant = null; const v = g.gain.value; g.gain.cancelScheduledValues(0); g.gain.setValueAtTime(v, ctx.currentTime); g.gain.linearRampToValueAtTime(0, ctx.currentTime + 0.25); setTimeout(() => g.disconnect(), 400); }
const lancer = (f: (c: AudioContext) => GainNode, d: number) => { try { taire(); const c = pret(); courant = { g: f(c), fin: c.currentTime + d }; } catch { /* son indisponible : la page marche sans */ } };
export const jouerPassage = (d: number) => lancer((c) => passage(c, c.destination, c.currentTime + 0.02, d), d);
export const jouerDemo = () => lancer((c) => demo(c, c.destination, c.currentTime + 0.05), DUREE_DEMO);
export const enCours = () => !!(ctx && courant && ctx.currentTime < courant.fin);
/* réglage gardé sur l'appareil : bruit de l'air chaud */
const CLE = 'cs-son-theme';
export const sonTheme = () => { try { return localStorage.getItem(CLE) !== '0'; } catch { return true; } };
export const reglerSonTheme = (o: boolean) => { try { localStorage.setItem(CLE, o ? '1' : '0'); } catch { /* mémoire seulement */ } if (!o) taire(); };
