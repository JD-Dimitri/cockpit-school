// AUDIO VISUAL TESTS LAB — moteur audio (GO_AUDIO_VISUAL_TESTS_PRO § 7, 8, 27).
// AudioEngine + AudioSafetyController + StereoChannelController, sur Web Audio API, sans service externe.
// Sécurité auditive (§ 8, impérative) :
//  - jamais de son avant confirmation (casque en place, volume de l'appareil bas) ;
//  - niveau de départ faible ; volume réglé à la main seulement, jamais monté automatiquement ;
//  - gain numérique plafonné (GAIN_MAX), puis limiteur dur (WaveShaper) qui borne chaque échantillon à ±GAIN_MAX.
//    Pas de DynamicsCompressor : son gain de compensation automatique (« makeup ») doublait la crête (0,52 mesuré le 23/12/2026) ;
//  - montée et descente progressives (RAMPE) : pas de clic ni de pic ;
//  - stimulus limité à DUREE_MAX ; arrêt immédiat (stopAll) ; arrêt automatique si le contexte audio se dérègle.
// Le niveau numérique ne dit rien du niveau acoustique réel reçu par l'oreille (pas de dB SPL ni de dB HL).

export const GAIN_MAX = 0.25;          // plafond du gain de sortie (≈ −12 dBFS)
export const VOLUME_DEPART = 0.15;     // position du curseur au départ (fraction du plafond)
export const DUREE_MAX = 2.0;          // s, durée maximale d'un stimulus
export const RAMPE = 0.03;             // s, montée / descente
export const FREQS = [250, 500, 1000, 2000, 3000, 4000, 6000, 8000]; // Hz, stimuli expérimentaux (§ 7), pas un audiogramme

type Chaine = { ctx: BaseAudioContext; master: GainNode; limiteur: WaveShaperNode };

/** Courbe du limiteur : linéaire jusqu'à 80 % du plafond, puis arrondie, jamais au-delà de ±GAIN_MAX. */
function courbe(): Float32Array<ArrayBuffer> {
  const n = 4097, c = new Float32Array(new ArrayBuffer(n * 4)), k = 0.8 * GAIN_MAX;
  for (let i = 0; i < n; i++) { const x = (i / (n - 1)) * 2 - 1, a = Math.abs(x); const y = a <= k ? a : k + (GAIN_MAX - k) * Math.tanh((a - k) / (GAIN_MAX - k)); c[i] = Math.sign(x) * Math.min(GAIN_MAX, y); }
  return c;
}

function chaine(ctx: BaseAudioContext, volume: number): Chaine {
  const limiteur = ctx.createWaveShaper(); limiteur.curve = courbe(); limiteur.oversample = '4x';
  const master = ctx.createGain(); master.gain.value = Math.min(1, Math.max(0, volume)) * GAIN_MAX;
  master.connect(limiteur); limiteur.connect(ctx.destination);
  return { ctx, master, limiteur };
}

/** Programme un son pur sur une chaîne (canal −1 gauche, 0 les deux, +1 droite ; niveau relatif 0..1). */
function tonalite(c: Chaine, f: number, duree: number, canal = 0, niveau = 1, t0 = 0) {
  const d = Math.min(DUREE_MAX, Math.max(0.05, duree)), t = (t0 || c.ctx.currentTime) + 0.01;
  const o = c.ctx.createOscillator(); o.type = 'sine'; o.frequency.value = f;
  const g = c.ctx.createGain(); const n = Math.min(1, Math.max(0, niveau));
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(n, t + RAMPE); g.gain.setValueAtTime(n, t + d - RAMPE); g.gain.linearRampToValueAtTime(0, t + d);
  const p = c.ctx.createStereoPanner(); p.pan.value = canal;
  o.connect(g); g.connect(p); p.connect(c.master); o.start(t); o.stop(t + d + 0.02);
  return { o, fin: t + d };
}

export class AudioEngine {
  private c: Chaine | null = null;
  private sources = new Set<OscillatorNode>();
  confirme = false;                 // casque en place, volume de l'appareil bas, confirmé par l'utilisateur
  volume = VOLUME_DEPART;           // 0..1 (réglé à la main)
  erreur = '';
  onStop: (() => void) | null = null;

  /** Le contexte n'est créé qu'après une action de l'utilisateur et la confirmation. */
  private pret(): Chaine | null {
    if (!this.confirme) { this.erreur = 'Confirmez d\'abord : casque en place et volume de l\'appareil bas.'; return null; }
    if (!this.c) {
      const AC = (window as any).AudioContext || (window as any).webkitAudioContext;
      if (!AC) { this.erreur = 'Ce navigateur ne prend pas en charge Web Audio.'; return null; }
      const ctx: AudioContext = new AC();
      this.c = chaine(ctx, this.volume);
      ctx.onstatechange = () => { if (ctx.state === 'interrupted' || ctx.state === 'closed') this.stopAll('arrêt automatique (contexte audio interrompu)'); };
    }
    const ctx = this.c.ctx as AudioContext; if (ctx.state === 'suspended') void ctx.resume();
    return this.c;
  }
  setVolume(v: number) {
    this.volume = Math.min(1, Math.max(0, v));
    if (this.c) { const g = this.c.master.gain, t = this.c.ctx.currentTime; g.cancelScheduledValues(t); g.setValueAtTime(g.value, t); g.linearRampToValueAtTime(this.volume * GAIN_MAX, t + 0.1); }
  }
  /** Joue un son pur ; renvoie l'heure de début (horloge audio) ou −1 si refusé. */
  ton(f: number, duree = 0.6, canal = 0, niveau = 1): number {
    const c = this.pret(); if (!c) return -1;
    try { const { o } = tonalite(c, f, duree, canal, niveau); this.sources.add(o); o.onended = () => this.sources.delete(o); return c.ctx.currentTime; }
    catch (e) { this.stopAll('arrêt automatique (erreur audio)'); return -1; }
  }
  /** Arrêt immédiat de tous les sons (bouton toujours visible). */
  stopAll(raison = '') {
    if (this.c) { const g = this.c.master.gain, t = this.c.ctx.currentTime; g.cancelScheduledValues(t); g.setValueAtTime(0, t); }
    this.sources.forEach((o) => { try { o.stop(); } catch { /* déjà arrêté */ } }); this.sources.clear();
    if (this.c) { const g = this.c.master.gain, t = this.c.ctx.currentTime; g.setValueAtTime(0, t); g.linearRampToValueAtTime(this.volume * GAIN_MAX, t + 0.4); }
    if (raison) this.erreur = raison;
    this.onStop?.();
  }
  /** Latence de sortie annoncée par le navigateur (s), si disponible. */
  latence(): number | null { const ctx = this.c?.ctx as AudioContext | undefined; return ctx ? ((ctx as any).outputLatency ?? ctx.baseLatency ?? null) : null; }
  get actif() { return this.sources.size > 0; }
}

/** Vérification technique hors ligne (§ 30) : rend la chaîne réelle (plafond + limiteur + rampes) et mesure. */
export async function verifierChaine(volume = 1): Promise<{ crete: number; gauche: number; droite: number; debut: number }> {
  const sr = 44100, ctx = new OfflineAudioContext(2, sr * 1.5, sr), c = chaine(ctx, volume);
  tonalite(c, 1000, 0.5, -1, 1, 0.05);          // canal gauche
  tonalite(c, 1000, 0.5, +1, 1, 0.8);           // canal droit
  const b = await ctx.startRendering(), L = b.getChannelData(0), R = b.getChannelData(1);
  let crete = 0, eG = 0, eD = 0, a0 = 0, aStable = 0;
  for (let i = 0; i < L.length; i++) { crete = Math.max(crete, Math.abs(L[i]), Math.abs(R[i])); if (i < sr * 0.7) { eG += L[i] * L[i]; eD += R[i] * R[i]; } }
  // montée progressive : amplitude dans les 2 premières ms du son (début à 0,06 s) rapportée à l'amplitude établie
  for (let i = Math.floor(sr * 0.06); i < sr * 0.062; i++) a0 = Math.max(a0, Math.abs(L[i]));
  for (let i = Math.floor(sr * 0.2); i < sr * 0.3; i++) aStable = Math.max(aStable, Math.abs(L[i]));
  const debut = aStable ? a0 / aStable : 1;
  return { crete, gauche: eG, droite: eD, debut };
}

export const MOTEUR = new AudioEngine();
