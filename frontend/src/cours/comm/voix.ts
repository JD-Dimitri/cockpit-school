// Écoute des échanges : voix de synthèse de l'appareil, une voix par personne, bruit de radio par-dessus (auteur, 26/12/2026 17:10).
import { aDire, type Ligne } from './scenes';
let arret = 0, ctx: AudioContext | null = null;
export const voixDispo = () => typeof window !== 'undefined' && 'speechSynthesis' in window;
export function stop() { arret++; try { speechSynthesis.cancel(); } catch { /* rien */ } }
const HAUT: Record<string, number> = { Contrôleur: 0.85, Copilote: 1.15, Commandant: 0.95, 'Chef de cabine': 1.2, Hôtesse: 1.35, Steward: 1, Passager: 1.1, ATIS: 1, Pilote: 1, 'Élève pilote': 1.15, Instructeur: 0.85, 'Autre pilote': 0.9, Mécanicien: 0.9, "Officier d'appontage": 0.85 };
const FEMME = new Set(['Hôtesse', 'Chef de cabine', 'ATIS']);
function choisir(lang: string, qui: string) { const V = speechSynthesis.getVoices().filter((v) => v.lang.toLowerCase().startsWith(lang)); if (!V.length) return null; const F = V.filter((v) => /female|femme|amelie|audrey|marie|aurelie|samantha|karen|victoria|zira|hortense|julie/i.test(v.name)), H = V.filter((v) => !F.includes(v)); const L = FEMME.has(qui) && F.length ? F : H.length ? H : V; let h = 0; for (const c of qui) h += c.charCodeAt(0); return L[h % L.length]; }
/** Un déclic et un souffle pendant la parole : la voix de l'appareil ne peut pas être filtrée, on ajoute donc le bruit à côté. */
function souffle(): () => void { try { ctx ||= new AudioContext(); const n = ctx.createBufferSource(), b = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; n.buffer = b; n.loop = true; const f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 1700; f.Q.value = 0.8; const g = ctx.createGain(), t = ctx.currentTime; g.gain.setValueAtTime(0.09, t); g.gain.linearRampToValueAtTime(0.014, t + 0.07); n.connect(f).connect(g).connect(ctx.destination); n.start(); return () => { const u = ctx!.currentTime; g.gain.setValueAtTime(0.07, u); g.gain.linearRampToValueAtTime(0, u + 0.09); n.stop(u + 0.12); }; } catch { return () => { /* pas de son */ }; } }
export type Choix = { en: boolean; vite: number; bruit: boolean };
/** Joue l'échange ; « suivre » reçoit le numéro de la ligne en cours, puis -1 à la fin. Rend faux si l'appareil n'a pas de voix. */
export async function jouer(L: Ligne[], c: Choix, suivre: (i: number) => void): Promise<boolean> {
  if (!voixDispo()) return false; stop(); const moi = arret; if (!speechSynthesis.getVoices().length) await new Promise((r) => { speechSynthesis.onvoiceschanged = r; setTimeout(r, 900); });
  for (let i = 0; i < L.length && moi === arret; i++) { const l = L[i], en = c.en && !!l.en, u = new SpeechSynthesisUtterance(aDire(en ? l.en! : l.fr, en)); u.lang = en ? 'en-GB' : 'fr-FR'; const v = choisir(en ? 'en' : 'fr', l.q); if (v) u.voice = v; u.rate = c.vite; u.pitch = HAUT[l.q] || 1; suivre(i); const fin = l.f && c.bruit ? souffle() : null;
    await new Promise<void>((r) => { const max = setTimeout(r, 3000 + u.text.length * 130 / c.vite); u.onend = u.onerror = () => { clearTimeout(max); r(); }; try { speechSynthesis.speak(u); } catch { r(); } }); fin?.(); await new Promise((r) => setTimeout(r, 350)); }
  if (moi === arret) suivre(-1); return true;
}
