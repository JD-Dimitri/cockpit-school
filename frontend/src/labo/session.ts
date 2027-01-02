// AUDIO VISUAL TESTS LAB — TestSessionManager, CalibrationEngine, ResultsEngine (première version, § 3, 21-23, 28-29).
// Stockage : sur cet appareil seulement (localStorage « cs-labo »). Rien n'est envoyé au serveur, ni montré à l'administrateur :
// le projet ne note pas les élèves (décision de l'auteur, 22/12/2026). Aucun score global, aucune norme, aucune aptitude.

export type Oeil = 'deux' | 'gauche' | 'droit';
export type Calibration = {
  largeurPx: number | null;        // largeur à l'écran d'une carte au format ID-1 (85,60 mm), réglée par l'utilisateur
  pxParMm: number | null;
  distanceCm: number | null;       // distance yeux-écran déclarée
  casque: '' | 'casque' | 'écouteurs' | 'haut-parleurs';
  liaison: '' | 'filaire' | 'Bluetooth';
  eclairage: '' | 'jour' | 'pièce éclairée' | 'pénombre';
  correction: '' | 'avec correction habituelle' | 'sans correction' | 'aucune correction portée';
};
export type Essai = { stimulus: string; reponse: string; juste?: boolean; ms?: number };
export type Session = {
  id: string; date: string; exercice: string; mode: 'entraînement' | 'évaluation'; oeil?: Oeil;
  appareil: { ecran: string; dpr: number; frequence: string; navigateur: string; latenceAudio: number | null };
  calibration: Calibration; essais: Essai[]; resume: Record<string, string | number>; fatigue?: string; commentaire?: string; interrompue?: boolean;
};

const CLE = 'cs-labo', CLE_CAL = 'cs-labo-cal';
export const CARTE_ID1_MM = 85.6;   // ISO/IEC 7810, format ID-1 (carte bancaire)

export function calibration(): Calibration {
  try { const c = JSON.parse(localStorage.getItem(CLE_CAL) || 'null'); if (c) return c; } catch { /* rien */ }
  return { largeurPx: null, pxParMm: null, distanceCm: null, casque: '', liaison: '', eclairage: '', correction: '' };
}
export function enregistrerCalibration(c: Calibration) {
  c.pxParMm = c.largeurPx ? +(c.largeurPx / CARTE_ID1_MM).toFixed(3) : null;
  try { localStorage.setItem(CLE_CAL, JSON.stringify(c)); } catch { /* stockage indisponible */ }
  return c;
}
export function appareil(latenceAudio: number | null): Session['appareil'] {
  const ua = navigator.userAgent, nav = /Firefox\//.test(ua) ? 'Firefox' : /Edg\//.test(ua) ? 'Edge' : /Chrome\//.test(ua) ? 'Chrome' : /Safari\//.test(ua) ? 'Safari' : 'autre';
  return { ecran: `${screen.width}×${screen.height} (fenêtre ${innerWidth}×${innerHeight})`, dpr: devicePixelRatio || 1, frequence: 'non mesurée', navigateur: nav, latenceAudio };
}
export function sessions(): Session[] { try { return JSON.parse(localStorage.getItem(CLE) || '[]'); } catch { return []; } }
export function enregistrer(s: Session) { const l = sessions(); l.unshift(s); try { localStorage.setItem(CLE, JSON.stringify(l.slice(0, 500))); } catch { /* plein */ } }
export function effacerTout() { try { localStorage.removeItem(CLE); } catch { /* rien */ } }

/** Statistiques de temps de réaction (ms) : médiane, moyenne, écart-type, sur les réponses valides. */
export function stats(ms: number[]) {
  const v = [...ms].sort((a, b) => a - b), n = v.length; if (!n) return null;
  const moy = v.reduce((a, b) => a + b, 0) / n, med = n % 2 ? v[(n - 1) / 2] : (v[n / 2 - 1] + v[n / 2]) / 2;
  const et = Math.sqrt(v.reduce((a, b) => a + (b - moy) ** 2, 0) / n);
  return { n, mediane: Math.round(med), moyenne: Math.round(moy), ecartType: Math.round(et) };
}
/** Taille d'un optotype : hauteur (mm) pour un angle (minutes d'arc) à une distance (cm). */
export function mmPourArcmin(arcmin: number, distanceCm: number) { return 2 * distanceCm * 10 * Math.tan((arcmin / 60) * Math.PI / 180 / 2); }
export const nouvelId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
