// AUDIO VISUAL TESTS LAB (GO_AUDIO_VISUAL_TESTS_PRO, lot 1 du 23/12/2026).
// Espaces : CALIBRATION, AUDIO (AUD-01, 02, 03, 04, 05, 20), REACTION (stimulus visuel simple), VISUAL (VIS-05 E directionnel),
// COGNITIVE (COG-01 à 05 : attention, concentration, mémoire ; lot 2 du 23/12/2026),
// RESULTS (personnels, sur cet appareil). Les autres espaces sont annoncés « à venir ».
// Ce module n'est pas un dispositif médical : aucune aptitude, aucun score global, aucune norme. Le projet ne note pas les élèves.
import { useEffect, useRef, useState } from 'react';
import { DUREE_MAX, FREQS, GAIN_MAX, MOTEUR, verifierChaine } from '../labo/audio';

// accès des tests techniques (§ 30) : chaîne audio vérifiée hors ligne, sans son réel
(window as any).__LABO__ = { MOTEUR, verifierChaine };
import { CognitifLab } from '../labo/Cognitif';
import { appareil, calibration, CARTE_ID1_MM, effacerTout, enregistrer, enregistrerCalibration, mmPourArcmin, nouvelId, sessions, stats, type Calibration, type Essai, type Oeil, type Session } from '../labo/session';

const ESPACES: [string, string, string, boolean][] = [
  ['calibration', 'CALIBRATION LAB', 'Matériel, écran, distance, casque, conditions.', true],
  ['audio', 'AUDIO LAB', 'Casque stéréo : canaux, détection, fréquences, réaction auditive.', true],
  ['reaction', 'REACTION LAB', 'Temps de réaction à un signal visuel.', true],
  ['visuel', 'VISUAL LAB', 'E directionnel (VIS-05), œil par œil.', true],
  ['resultats', 'RESULTS LAB', 'Vos sessions, sur cet appareil, pour vous seul.', true],
  ['radio', 'RADIO COMMUNICATION LAB', 'Phraséologie, collationnement, ATIS.', false],
  ['cibles', 'TARGET LAB 3D', 'Cibles géométriques, coordination œil-main.', false],
  ['spatial', 'SPATIAL PERCEPTION LAB', 'Profondeur, distances, rotation mentale.', false],
  ['cognitif', 'COGNITIVE LAB', 'Tests psychotechniques : attention, concentration, mémoire (Stroop, 2-back, go/no-go, barrage, empan).', true],
  ['psychomoteur', 'PSYCHOMOTOR LAB', 'Souris, manche, manette, axes.', false],
  ['cockpit', 'COCKPIT PERCEPTION LAB', 'Dans les cockpits du simulateur.', false],
  ['multitache', 'MULTITASK LAB', 'Plusieurs tâches à la fois.', false],
  ['medical', 'MEDICAL CONNECTION', 'Facultatif, privé : documents des professionnels.', false],
  ['documentation', 'SCIENTIFIC DOCUMENTATION', 'Une fiche par exercice.', false],
];

const melange = <T,>(a: T[]) => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
const attendre = (ms: number) => new Promise((r) => setTimeout(r, ms));

function sauver(exercice: string, essais: Essai[], resume: Session['resume'], extra: Partial<Session> = {}) {
  const s: Session = { id: nouvelId(), date: new Date().toISOString(), exercice, mode: 'entraînement', appareil: appareil(MOTEUR.latence()), calibration: calibration(), essais, resume, ...extra };
  enregistrer(s); return s;
}

/* ---------------- arrêt immédiat, toujours visible ---------------- */
function Arret() {
  return <button type="button" className="lb-stop" onClick={() => MOTEUR.stopAll('arrêt demandé')} aria-label="Arrêt immédiat de tous les sons">■ Arrêt immédiat des sons</button>;
}

/* ---------------- sécurité auditive : confirmation et volume ---------------- */
function SecuriteAudio({ onPret }: { onPret: (ok: boolean) => void }) {
  const [c1, setC1] = useState(MOTEUR.confirme), [c2, setC2] = useState(MOTEUR.confirme), [v, setV] = useState(MOTEUR.volume);
  useEffect(() => { MOTEUR.confirme = c1 && c2; onPret(MOTEUR.confirme); }, [c1, c2]);
  return (
    <div className="lb-secu" role="region" aria-label="Sécurité auditive">
      <p><b>Sécurité auditive.</b> Les sons commencent à un niveau faible. Le volume ne monte jamais tout seul : réglez-le vous-même, à un niveau confortable, sans chercher à « entendre plus ». En cas de douleur, de sifflements (acouphènes), de vertiges ou de gêne : arrêtez tout de suite.</p>
      <label><input type="checkbox" checked={c1} onChange={(e) => setC1(e.target.checked)} /> Le casque (ou les écouteurs) est en place, gauche à gauche, droite à droite.</label>
      <label><input type="checkbox" checked={c2} onChange={(e) => setC2(e.target.checked)} /> J'ai d'abord mis le volume de l'appareil à un niveau bas.</label>
      <label className="lb-vol">Volume du laboratoire : <input type="range" min={0} max={1} step={0.01} value={v} onChange={(e) => { const x = +e.target.value; setV(x); MOTEUR.setVolume(x); }} aria-label="Volume du laboratoire" /> <output>{Math.round(v * 100)} %</output></label>
      <p className="lb-note">Le gain numérique est plafonné (plafond {GAIN_MAX}, ≈ −12 dBFS) et un limiteur empêche tout échantillon de le dépasser ; chaque son dure au plus {DUREE_MAX} s, avec montée et descente progressives. Ce niveau numérique ne permet pas de connaître le niveau acoustique réel reçu par l'oreille (pas de dB SPL ni de dB HL).</p>
      {MOTEUR.erreur && <p className="err" role="alert">{MOTEUR.erreur}</p>}
    </div>
  );
}

/* ---------------- CALIBRATION LAB ---------------- */
function CalibrationLab() {
  const [c, setC] = useState<Calibration>(calibration);
  const [w, setW] = useState(c.largeurPx || 320);
  const set = (k: keyof Calibration, v: any) => setC({ ...c, [k]: v });
  const ok = () => { const r = enregistrerCalibration({ ...c, largeurPx: w }); setC({ ...r }); };
  return (
    <section className="lb-sec">
      <h2>CALIBRATION LAB</h2>
      <p>Posez une carte au format bancaire (ID-1, {CARTE_ID1_MM} mm de large) contre l'écran et réglez le cadre pour qu'il ait exactement sa largeur.</p>
      <div className="lb-carte" style={{ width: w + 'px', height: w * 53.98 / 85.6 + 'px' }} aria-label="Cadre de calibration">carte ID-1</div>
      <label>Largeur du cadre : <input type="range" min={150} max={900} value={w} onChange={(e) => setW(+e.target.value)} aria-label="Largeur du cadre" /> {w} px</label>
      <div className="lb-grille">
        <label>Distance yeux-écran (cm) <input type="number" min={20} max={600} value={c.distanceCm ?? ''} onChange={(e) => set('distanceCm', e.target.value ? +e.target.value : null)} /></label>
        <label>Sortie audio <select value={c.casque} onChange={(e) => set('casque', e.target.value)}><option value="">—</option><option>casque</option><option>écouteurs</option><option>haut-parleurs</option></select></label>
        <label>Liaison <select value={c.liaison} onChange={(e) => set('liaison', e.target.value)}><option value="">—</option><option>filaire</option><option>Bluetooth</option></select></label>
        <label>Éclairage <select value={c.eclairage} onChange={(e) => set('eclairage', e.target.value)}><option value="">—</option><option>jour</option><option>pièce éclairée</option><option>pénombre</option></select></label>
        <label>Correction optique <select value={c.correction} onChange={(e) => set('correction', e.target.value)}><option value="">—</option><option>avec correction habituelle</option><option>sans correction</option><option>aucune correction portée</option></select></label>
      </div>
      <p><button type="button" className="btn" onClick={ok}>Enregistrer la calibration</button></p>
      <p className="lb-note">Écran : {screen.width}×{screen.height}, densité {devicePixelRatio || 1}. {c.pxParMm ? `Calibré : ${c.pxParMm} px/mm.` : 'Écran non calibré : les tailles visuelles ne peuvent pas être exprimées en millimètres ni en minutes d\'arc.'} Le Bluetooth ajoute souvent une latence audio importante : les temps de réaction auditifs ne sont alors pas comparables à ceux d'un casque filaire.</p>
    </section>
  );
}

/* ---------------- AUDIO LAB ---------------- */
type Etat = { titre: string; i: number; n: number; question: string; choix: string[]; fini?: string } | null;

function AudioLab() {
  const [pret, setPret] = useState(MOTEUR.confirme), [et, setEt] = useState<Etat>(null);
  const rep = useRef<((r: string) => void) | null>(null), stop = useRef(false);
  useEffect(() => { MOTEUR.onStop = () => { stop.current = true; rep.current?.('__stop'); }; return () => { MOTEUR.onStop = null; MOTEUR.stopAll(); }; }, []);
  const demander = (e: NonNullable<Etat>) => new Promise<string>((res) => { setEt(e); rep.current = res; });

  async function lancer(code: string, titre: string, essais: { joue: () => void; question: string; choix: string[]; attendu: string; stimulus: string }[]) {
    stop.current = false; const res: Essai[] = [];
    for (let i = 0; i < essais.length; i++) {
      const e = essais[i]; await attendre(700 + Math.random() * 600); if (stop.current) break;
      e.joue(); await attendre(150);
      const r = await demander({ titre, i: i + 1, n: essais.length, question: e.question, choix: e.choix }); if (r === '__stop' || stop.current) break;
      res.push({ stimulus: e.stimulus, reponse: r, juste: r === e.attendu });
      setEt({ titre, i: i + 1, n: essais.length, question: i + 1 < essais.length ? 'Écoutez le son suivant…' : '', choix: [] });
      await attendre(400);
    }
    const ok = res.filter((x) => x.juste).length, inter = res.length < essais.length;
    sauver(code, res, { 'réponses justes': `${ok} / ${res.length}` }, { interrompue: inter });
    setEt({ titre, i: res.length, n: essais.length, question: '', choix: [], fini: inter ? `Interrompu : ${ok} réponse(s) juste(s) sur ${res.length}.` : `${ok} réponse(s) juste(s) sur ${res.length}. Pour vous seul, aucune note.` });
  }

  const canaux = () => lancer('AUD-02/03', 'Canal gauche ou droit', melange([...Array(5).fill(-1), ...Array(5).fill(1)]).map((p) => ({ joue: () => MOTEUR.ton(1000, 0.6, p), question: 'De quel côté avez-vous entendu le son ?', choix: ['Gauche', 'Droite'], attendu: p < 0 ? 'Gauche' : 'Droite', stimulus: (p < 0 ? 'gauche' : 'droite') + ' 1000 Hz' })));
  const detection = () => lancer('AUD-01', 'Détection d\'un son', melange([...FREQS.map((f) => ({ f, son: true })), { f: 0, son: false }, { f: 0, son: false }]).map((x) => ({ joue: () => { if (x.son) MOTEUR.ton(x.f, 0.8, 0); }, question: 'Avez-vous entendu un son ?', choix: ['Oui', 'Non'], attendu: x.son ? 'Oui' : 'Non', stimulus: x.son ? x.f + ' Hz' : 'silence (contrôle)' })));
  const comparaison = () => lancer('AUD-04', 'Comparaison gauche / droite', FREQS.map((f) => ({ joue: () => { MOTEUR.ton(f, 0.5, -1); setTimeout(() => MOTEUR.ton(f, 0.5, 1), 800); }, question: `${f} Hz : le son vous a-t-il paru plus fort à gauche, à droite, ou pareil ?`, choix: ['Plus fort à gauche', 'Pareil', 'Plus fort à droite'], attendu: '—', stimulus: f + ' Hz G puis D' })));
  const frequences = () => lancer('AUD-05', 'Discrimination des fréquences', [200, 100, 50, 30, 20, 10].flatMap((d) => [d, d]).map((d) => { const haut = Math.random() < 0.5 ? 1 : 2; return { joue: () => { MOTEUR.ton(haut === 1 ? 1000 + d : 1000, 0.5); setTimeout(() => MOTEUR.ton(haut === 2 ? 1000 + d : 1000, 0.5), 800); }, question: 'Quel son était le plus aigu ?', choix: ['Le premier', 'Le second'], attendu: haut === 1 ? 'Le premier' : 'Le second', stimulus: `1000 / ${1000 + d} Hz (écart ${d} Hz)` }; }));

  async function reaction() {
    stop.current = false; const ms: number[] = [], res: Essai[] = []; let anticip = 0, omis = 0;
    for (let i = 0; i < 10 && !stop.current; i++) {
      setEt({ titre: 'Temps de réaction auditif (AUD-20)', i: i + 1, n: 10, question: 'Appuyez sur « Maintenant » (ou la barre d\'espace) dès que vous entendez le son.', choix: ['Maintenant'] });
      const delai = 1500 + Math.random() * 2500; let t0 = 0, rep2: string | null = null;
      const p = new Promise<string>((r) => { rep.current = r; });
      const tm = setTimeout(() => { t0 = performance.now(); MOTEUR.ton(1000, 0.3, 0); }, delai);
      const r = await Promise.race([p, attendre(delai + 2000).then(() => '__omis')]); clearTimeout(tm); rep2 = r;
      if (rep2 === '__stop') break;
      if (rep2 === '__omis') { omis++; res.push({ stimulus: 'son', reponse: 'aucune' }); continue; }
      const d = performance.now() - t0;
      if (!t0 || d < 100) { anticip++; res.push({ stimulus: 'son', reponse: 'anticipée' }); MOTEUR.stopAll(); await attendre(600); continue; }
      ms.push(d); res.push({ stimulus: 'son', reponse: 'appui', ms: Math.round(d) }); await attendre(500);
    }
    const s = stats(ms);
    sauver('AUD-20', res, { valides: ms.length, 'médiane (ms)': s?.mediane ?? '—', 'moyenne (ms)': s?.moyenne ?? '—', 'écart-type (ms)': s?.ecartType ?? '—', anticipées: anticip, omissions: omis });
    setEt({ titre: 'Temps de réaction auditif (AUD-20)', i: 10, n: 10, question: '', choix: [], fini: s ? `Médiane ${s.mediane} ms, moyenne ${s.moyenne} ms, écart-type ${s.ecartType} ms (${s.n} réponses valides, ${anticip} anticipée(s), ${omis} omission(s)). Ces temps incluent la latence du navigateur et du casque.` : 'Aucune réponse valide.' });
  }
  useEffect(() => { const k = (e: KeyboardEvent) => { if (e.code === 'Space' && et && !et.fini && et.choix[0] === 'Maintenant') { e.preventDefault(); rep.current?.('Maintenant'); } }; addEventListener('keydown', k); return () => removeEventListener('keydown', k); }, [et]);

  const occupe = !!et && !et.fini;
  return (
    <section className="lb-sec">
      <h2>AUDIO LAB</h2>
      <SecuriteAudio onPret={setPret} />
      <div className="lb-exos">
        <button type="button" className="btn" disabled={!pret || occupe} onClick={() => MOTEUR.ton(1000, 0.6, -1)}>Essai : gauche</button>
        <button type="button" className="btn" disabled={!pret || occupe} onClick={() => MOTEUR.ton(1000, 0.6, 1)}>Essai : droite</button>
        <button type="button" className="btn" disabled={!pret || occupe} onClick={canaux}>AUD-02/03 · Gauche ou droite</button>
        <button type="button" className="btn" disabled={!pret || occupe} onClick={detection}>AUD-01 · Détection (8 fréquences)</button>
        <button type="button" className="btn" disabled={!pret || occupe} onClick={comparaison}>AUD-04 · Comparaison gauche / droite</button>
        <button type="button" className="btn" disabled={!pret || occupe} onClick={frequences}>AUD-05 · Fréquences</button>
        <button type="button" className="btn" disabled={!pret || occupe} onClick={reaction}>AUD-20 · Réaction auditive</button>
      </div>
      {!pret && <p className="lb-note">Les exercices s'activent après les deux confirmations.</p>}
      {et && (
        <div className="lb-essai" aria-live="polite">
          <p className="lb-t">{et.titre} — {et.fini ? 'terminé' : `essai ${et.i} / ${et.n}`}</p>
          {et.fini ? <p>{et.fini}</p> : <><p>{et.question}</p><p className="lb-choix">{et.choix.map((c) => <button key={c} type="button" className="btn" onClick={() => rep.current?.(c)}>{c}</button>)}</p></>}
        </div>
      )}
      <p className="lb-note">Les fréquences 250 à 8 000 Hz sont des stimuli d'exercice, pas un audiogramme. Pour un bilan de l'audition : un professionnel (ORL, audioprothésiste, médecin agréé).</p>
    </section>
  );
}

/* ---------------- REACTION LAB (visuel) ---------------- */
function ReactionLab() {
  const [phase, setPhase] = useState<'' | 'attente' | 'go' | 'fini'>(''), [txt, setTxt] = useState('');
  const t0 = useRef(0), tm = useRef(0), ms = useRef<number[]>([]), ess = useRef<Essai[]>([]), n = useRef(0), anticip = useRef(0);
  const suivant = () => { if (n.current >= 10) return fin(); setPhase('attente'); t0.current = 0; tm.current = window.setTimeout(() => { t0.current = performance.now(); setPhase('go'); }, 1500 + Math.random() * 2500); };
  const fin = () => { const s = stats(ms.current); sauver('REA-01', ess.current, { valides: ms.current.length, 'médiane (ms)': s?.mediane ?? '—', 'moyenne (ms)': s?.moyenne ?? '—', 'écart-type (ms)': s?.ecartType ?? '—', anticipées: anticip.current }); setPhase('fini'); setTxt(s ? `Médiane ${s.mediane} ms, moyenne ${s.moyenne} ms, écart-type ${s.ecartType} ms sur ${s.n} réponses ; ${anticip.current} anticipée(s).` : 'Aucune réponse valide.'); };
  const appui = () => {
    if (phase === 'attente') { clearTimeout(tm.current); anticip.current++; ess.current.push({ stimulus: 'carré vert', reponse: 'anticipée' }); n.current++; setTxt('Trop tôt : attendez le vert.'); suivant(); }
    else if (phase === 'go') { const d = performance.now() - t0.current; ms.current.push(d); ess.current.push({ stimulus: 'carré vert', reponse: 'appui', ms: Math.round(d) }); n.current++; setTxt(`${Math.round(d)} ms`); suivant(); }
  };
  const depart = () => { ms.current = []; ess.current = []; n.current = 0; anticip.current = 0; setTxt(''); suivant(); };
  useEffect(() => { const k = (e: KeyboardEvent) => { if (e.code === 'Space' && (phase === 'attente' || phase === 'go')) { e.preventDefault(); appui(); } }; addEventListener('keydown', k); return () => { removeEventListener('keydown', k); }; }, [phase]);
  useEffect(() => () => clearTimeout(tm.current), []);
  return (
    <section className="lb-sec">
      <h2>REACTION LAB</h2>
      <p>Dix essais. Touchez la zone (ou la barre d'espace) dès qu'elle devient verte. Délais variables pour éviter l'anticipation.</p>
      {phase === '' || phase === 'fini' ? <p><button type="button" className="btn" onClick={depart}>{phase === 'fini' ? 'Recommencer' : 'Commencer'}</button></p> : null}
      {(phase === 'attente' || phase === 'go') && <button type="button" className={'lb-zone ' + phase} onPointerDown={appui} aria-label={phase === 'go' ? 'Maintenant' : 'Attendez'}>{phase === 'go' ? 'MAINTENANT' : 'Attendez le vert…'} <small>essai {Math.min(n.current + 1, 10)} / 10</small></button>}
      {txt && <p aria-live="polite">{txt}</p>}
      <p className="lb-note">Précision limitée par l'écran (≈ 16 ms à 60 Hz), le navigateur et le périphérique : ne comparez que des sessions faites avec le même matériel.</p>
    </section>
  );
}

/* ---------------- VISUAL LAB : VIS-05 E directionnel ---------------- */
const DIRS = ['droite', 'bas', 'gauche', 'haut'] as const;
function VisuelLab() {
  const cal = calibration(), [oeil, setOeil] = useState<Oeil>('deux');
  const [et, setEt] = useState<{ arcmin: number; dir: number; i: number } | null>(null), [fin, setFin] = useState('');
  const essais = useRef<Essai[]>([]), plan = useRef<number[]>([]);
  const pret = !!(cal.pxParMm && cal.distanceCm);
  const TAILLES = [50, 40, 30, 25, 20, 15, 12, 10, 8, 6, 5];   // minutes d'arc (hauteur totale du E)
  const depart = () => { essais.current = []; plan.current = TAILLES.flatMap((t) => [t, t, t, t]); setFin(''); suivant(0); };
  const suivant = (i: number) => { if (i >= plan.current.length) return terminer(); setEt({ arcmin: plan.current[i], dir: Math.floor(Math.random() * 4), i }); };
  const terminer = () => {
    let plusPetit: number | null = null;
    for (const t of TAILLES) { const e = essais.current.filter((x) => x.stimulus.startsWith(t + "'")); if (e.length === 4 && e.filter((x) => x.juste).length >= 3) plusPetit = t; else if (e.length) break; }
    sauver('VIS-05', essais.current, { 'plus petit E reconnu (3 sur 4)': plusPetit ? `${plusPetit}' d'arc` : '—', distance: cal.distanceCm + ' cm' }, { oeil });
    setEt(null); setFin(plusPetit ? `Plus petit E reconnu (au moins 3 sur 4) : ${plusPetit} minutes d'arc, à ${cal.distanceCm} cm, œil : ${oeil}.` : 'Aucune taille reconnue 3 fois sur 4.');
  };
  const repondre = (d: number) => { if (!et) return; const juste = d === et.dir; essais.current.push({ stimulus: `${et.arcmin}' ${DIRS[et.dir]}`, reponse: DIRS[d], juste });
    // on s'arrête dès qu'une taille est manquée deux fois
    const t = essais.current.filter((x) => x.stimulus.startsWith(et.arcmin + "'")); if (t.filter((x) => !x.juste).length >= 2) return terminer();
    suivant(et.i + 1); };
  const mm = et && cal.distanceCm ? mmPourArcmin(et.arcmin, cal.distanceCm) : 0, px = mm * (cal.pxParMm || 0);   // px CSS : la calibration a été faite en px CSS
  return (
    <section className="lb-sec">
      <h2>VISUAL LAB · VIS-05 E directionnel</h2>
      {!pret && <p className="err">Faites d'abord la calibration (carte ID-1 et distance) : sans elle, la taille des E ne peut pas être exprimée en minutes d'arc.</p>}
      <p>Œil : {(['deux', 'gauche', 'droit'] as Oeil[]).map((o) => <label key={o} className="lb-radio"><input type="radio" name="oeil" checked={oeil === o} onChange={() => setOeil(o)} /> {o === 'deux' ? 'les deux yeux' : 'œil ' + o + ' seul (cacher l\'autre sans appuyer)'}</label>)}</p>
      {!et && <p><button type="button" className="btn" disabled={!pret} onClick={depart}>Commencer</button></p>}
      {et && (
        <div className="lb-e">
          <svg width={Math.max(4, px)} height={Math.max(4, px)} viewBox="0 0 5 5" style={{ transform: `rotate(${et.dir * 90}deg)` }} aria-label="E à identifier"><path d="M0 0H5V1H1V2H5V3H1V4H5V5H0Z" fill="currentColor" /></svg>
          <p className="lb-choix">{DIRS.map((d, i) => <button key={d} type="button" className="btn" onClick={() => repondre(i)}>{['→', '↓', '←', '↑'][i]} {d}</button>)}</p>
          <p className="lb-note">Les branches du E pointent vers… · taille {et.arcmin}' d'arc ({mm.toFixed(2)} mm)</p>
        </div>
      )}
      {fin && <p aria-live="polite">{fin}</p>}
      <p className="lb-note">Exercice de perception, pas un examen ophtalmologique : un écran, une distance déclarée et un éclairage variable ne remplacent pas une mesure clinique de l'acuité visuelle.</p>
    </section>
  );
}

/* ---------------- RESULTS LAB ---------------- */
function ResultatsLab() {
  const [l, setL] = useState<Session[]>(sessions);
  return (
    <section className="lb-sec">
      <h2>RESULTS LAB</h2>
      <p>Vos sessions restent sur cet appareil : elles ne sont pas envoyées au serveur et l'administrateur ne les voit pas. Aucun score global, aucune norme, aucune aptitude.</p>
      {!l.length && <p>Aucune session pour l'instant.</p>}
      {l.length > 0 && (
        <ul className="lb-hist">
          {l.map((s) => <li key={s.id}><b>{s.exercice}</b> · {new Date(s.date).toLocaleString()}{s.oeil ? ` · œil : ${s.oeil}` : ''}{s.interrompue ? ' · interrompue' : ''}<br /><span>{Object.entries(s.resume).map(([k, v]) => `${k} : ${v}`).join(' · ')}</span><br /><small>{s.appareil.navigateur}, écran {s.appareil.ecran}, {s.calibration.casque || 'sortie audio non déclarée'}{s.calibration.liaison ? ' ' + s.calibration.liaison : ''}{s.calibration.pxParMm ? '' : ', écran non calibré'}</small></li>)}
        </ul>
      )}
      {l.length > 0 && <p><button type="button" className="btn ghost" onClick={() => { if (confirm('Effacer toutes vos sessions de cet appareil ? Action définitive.')) { effacerTout(); setL([]); } }}>Effacer mes sessions de cet appareil</button></p>}
    </section>
  );
}

export function Labo({ sub }: { sub?: string }) {
  const esp = ESPACES.find((e) => e[0] === sub && e[3]);
  return (
    <section className="page labo">
      <p className="crumb"><a href="#/cours">Cours</a> › <a href="#/cours/labo">AUDIO VISUAL TESTS LAB</a>{esp ? ` › ${esp[1]}` : ''}</p>
      <p className="wp-kicker">Cockpit School · Laboratoire</p>
      <h1>AUDIO VISUAL TESTS LAB</h1>
      <p className="lb-avert"><b>Laboratoire d'exercices, pas un dispositif médical.</b> Il ne délivre aucune aptitude médicale aéronautique et ne remplace aucun examen. Vos résultats sont pour vous seul, sur cet appareil.</p>
      <Arret />
      {!esp && (
        <ul className="lb-espaces">
          {ESPACES.map(([k, t, d, ok]) => <li key={k} className={ok ? '' : 'off'}>{ok ? <a href={'#/cours/labo/' + k}><b>{t}</b><span>{d}</span></a> : <span><b>{t}</b><span>{d}</span><em>À venir</em></span>}</li>)}
        </ul>
      )}
      {sub === 'calibration' && <CalibrationLab />}
      {sub === 'audio' && <AudioLab />}
      {sub === 'reaction' && <ReactionLab />}
      {sub === 'visuel' && <VisuelLab />}
      {sub === 'resultats' && <ResultatsLab />}
      {sub === 'cognitif' && <CognitifLab />}
    </section>
  );
}
