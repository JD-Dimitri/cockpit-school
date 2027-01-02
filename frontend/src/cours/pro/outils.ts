// Outils communs des cours PRO : textes (clé → français ; la traduction est faite par tr/), voix, adresses.
import TEXTES from './textes.json';

const T = TEXTES as Record<string, string>;
/** Texte français d'une clé. Il doit être seul dans son élément : le traducteur du site remplace le nœud entier. */
export const t = (k: string): string => T[k] ?? k;
export const has = (k: string) => k in T;

/** Voix : une phrase par énoncé ; speechSynthesis.speak est déjà enveloppé par tr/core.ts (texte et voix de la langue choisie). */
let tok = 0;
export const speaking = () => { try { return !!window.speechSynthesis?.speaking; } catch { return false; } };
export function stopSay() { tok++; try { window.speechSynthesis?.cancel(); } catch { /* pas de voix */ } }
export function say(phrases: string[], end?: () => void) {
  stopSay();
  const my = tok, S = window.speechSynthesis;
  if (!S || typeof SpeechSynthesisUtterance === 'undefined') { end?.(); return; }
  let i = 0;
  const next = () => {
    if (my !== tok) return;
    if (i >= phrases.length) { end?.(); return; }
    const u = new SpeechSynthesisUtterance(phrases[i++]);
    u.lang = 'fr-FR'; u.rate = 0.95;
    const v = S.getVoices().find((x) => /^fr/i.test(x.lang)); if (v) u.voice = v;
    u.onend = next; u.onerror = () => { if (my === tok) end?.(); };
    S.speak(u);
  };
  next();
}
/** Texte sans accents ni majuscules, pour chercher. */
export const plat = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
