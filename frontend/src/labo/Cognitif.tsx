// COGNITIVE LAB (GO_AUDIO_VISUAL_TESTS_PRO § 16 ; demande de l'auteur du 23/12/2026 05:03 : tests psychotechniques, d'attention et de
// concentration, avec des résultats à la fin pour chaque élève). Exercices INSPIRÉS de paradigmes connus (Stroop, N-back, go/no-go,
// barrage, empan de chiffres) : ce ne sont pas des tests psychométriques validés, il n'y a ni norme ni aptitude. Résultats pour
// l'élève seul, sur son appareil.
import { useEffect, useRef, useState, type ReactElement } from 'react';
import { appareil, calibration, enregistrer, nouvelId, stats, type Essai, type Session } from './session';

type Res = { exo: string; titre: string; resume: Record<string, string | number> };
const melange = <T,>(a: T[]) => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
function sauver(exercice: string, essais: Essai[], resume: Session['resume']) {
  enregistrer({ id: nouvelId(), date: new Date().toISOString(), exercice, mode: 'entraînement', appareil: appareil(null), calibration: calibration(), essais, resume });
}

/* COG-01 Stroop : nommer la couleur de l'encre, pas le mot */
const COUL: [string, string][] = [['ROUGE', '#e8322a'], ['VERT', '#1fae5b'], ['BLEU', '#2f7fe0'], ['JAUNE', '#e6b800']];
function Stroop({ fin }: { fin: (r: Res) => void }) {
  const plan = useRef(melange(Array.from({ length: 24 }, (_, i) => { const m = i % 4, e = i < 12 ? m : (m + 1 + Math.floor(Math.random() * 3)) % 4; return { m, e }; })));
  const [i, setI] = useState(0), t0 = useRef(performance.now()), ess = useRef<Essai[]>([]), rt = useRef<{ c: number[]; n: number[] }>({ c: [], n: [] });
  useEffect(() => { t0.current = performance.now(); }, [i]);
  const rep = (k: number) => { const p = plan.current[i], ms = performance.now() - t0.current, juste = k === p.e, cong = p.m === p.e;
    ess.current.push({ stimulus: `${COUL[p.m][0]} écrit en ${COUL[p.e][0]}`, reponse: COUL[k][0], juste, ms: Math.round(ms) }); if (juste) (cong ? rt.current.c : rt.current.n).push(ms);
    if (i + 1 < plan.current.length) setI(i + 1); else { const sc = stats(rt.current.c), sn = stats(rt.current.n), err = ess.current.filter((x) => !x.juste).length;
      const resume = { 'médiane mot = couleur (ms)': sc?.mediane ?? '—', 'médiane mot ≠ couleur (ms)': sn?.mediane ?? '—', 'écart (effet Stroop, ms)': sc && sn ? sn.mediane - sc.mediane : '—', erreurs: `${err} / ${ess.current.length}` };
      sauver('COG-01', ess.current, resume); fin({ exo: 'COG-01', titre: 'Stroop (attention sélective, inhibition)', resume }); } };
  const p = plan.current[i];
  return (<div className="lb-essai"><p className="lb-t">COG-01 · Stroop — {i + 1} / {plan.current.length}</p><p>Touchez la <b>couleur de l'encre</b>, pas le mot écrit.</p>
    <p className="cg-mot" style={{ color: COUL[p.e][1] }}>{COUL[p.m][0]}</p>
    <p className="lb-choix">{COUL.map(([n, c], k) => <button key={n} type="button" className="btn cg-c" style={{ borderColor: c }} onClick={() => rep(k)}><span style={{ background: c }} /> {n.toLowerCase()}</button>)}</p></div>);
}

/* COG-02 2-back : la lettre est-elle la même que deux lettres avant ? */
function NBack({ fin }: { fin: (r: Res) => void }) {
  const L = 'BCDFGHJKLMNPRSTV';
  const seq = useRef<string[]>((() => { const s: string[] = []; for (let i = 0; i < 26; i++) s.push(i >= 2 && Math.random() < 0.33 ? s[i - 2] : L[Math.floor(Math.random() * L.length)]); return s; })());
  const [i, setI] = useState(-1), appui = useRef(false), c = useRef({ hit: 0, miss: 0, fa: 0, cr: 0 }), ess = useRef<Essai[]>([]);
  useEffect(() => { if (i < 0) { const t = setTimeout(() => setI(0), 800); return () => clearTimeout(t); }
    appui.current = false; const t = setTimeout(() => { const cible = i >= 2 && seq.current[i] === seq.current[i - 2];
      if (cible) { appui.current ? c.current.hit++ : c.current.miss++; } else if (i >= 2) { appui.current ? c.current.fa++ : c.current.cr++; }
      if (i >= 2) ess.current.push({ stimulus: seq.current[i] + (cible ? ' (cible)' : ''), reponse: appui.current ? 'pareil' : '—', juste: cible === appui.current });
      if (i + 1 < seq.current.length) setI(i + 1); else { const r = c.current, resume = { 'cibles trouvées': `${r.hit} / ${r.hit + r.miss}`, 'fausses alertes': r.fa, omissions: r.miss };
        sauver('COG-02', ess.current, resume); fin({ exo: 'COG-02', titre: '2-back (mémoire de travail)', resume }); } }, 2200);
    return () => clearTimeout(t); }, [i]);
  const presser = () => { appui.current = true; };
  useEffect(() => { const k = (e: KeyboardEvent) => { if (e.code === 'Space') { e.preventDefault(); presser(); } }; addEventListener('keydown', k); return () => removeEventListener('keydown', k); }, []);
  return (<div className="lb-essai"><p className="lb-t">COG-02 · 2-back — {Math.max(0, i + 1)} / {seq.current.length}</p><p>Appuyez sur « Pareil » (ou espace) quand la lettre est <b>la même que deux lettres avant</b>.</p>
    <p className="cg-mot">{i >= 0 ? seq.current[i] : '…'}</p><p className="lb-choix"><button type="button" className="btn" onPointerDown={presser}>Pareil</button></p></div>);
}

/* COG-03 attention soutenue (go / no-go) : appuyer pour tout sauf X */
function GoNoGo({ fin }: { fin: (r: Res) => void }) {
  const seq = useRef(melange([...Array(32).fill('go'), ...Array(8).fill('X')]).map((t) => t === 'X' ? 'X' : 'AEOUHKMT'[Math.floor(Math.random() * 8)]));
  const [i, setI] = useState(-1), t0 = useRef(0), rep = useRef(false), ms = useRef<number[]>([]), c = useRef({ om: 0, com: 0 }), ess = useRef<Essai[]>([]);
  useEffect(() => { if (i < 0) { const t = setTimeout(() => setI(0), 800); return () => clearTimeout(t); }
    rep.current = false; t0.current = performance.now(); const t = setTimeout(() => { const x = seq.current[i] === 'X';
      if (x && rep.current) c.current.com++; if (!x && !rep.current) c.current.om++;
      ess.current.push({ stimulus: seq.current[i], reponse: rep.current ? 'appui' : '—', juste: x !== rep.current });
      if (i + 1 < seq.current.length) setI(i + 1); else { const s = stats(ms.current), resume = { 'médiane (ms)': s?.mediane ?? '—', 'écart-type (ms)': s?.ecartType ?? '—', 'omissions (lettre manquée)': c.current.om, 'erreurs (appui sur X)': c.current.com };
        sauver('COG-03', ess.current, resume); fin({ exo: 'COG-03', titre: 'Go / no-go (attention soutenue, inhibition)', resume }); } }, 1100);
    return () => clearTimeout(t); }, [i]);
  const presser = () => { if (rep.current || i < 0) return; rep.current = true; if (seq.current[i] !== 'X') ms.current.push(performance.now() - t0.current); };
  useEffect(() => { const k = (e: KeyboardEvent) => { if (e.code === 'Space') { e.preventDefault(); presser(); } }; addEventListener('keydown', k); return () => removeEventListener('keydown', k); }, [i]);
  return (<div className="lb-essai"><p className="lb-t">COG-03 · Go / no-go — {Math.max(0, i + 1)} / {seq.current.length}</p><p>Appuyez (ou espace) pour <b>chaque lettre, sauf X</b>.</p>
    <p className="cg-mot">{i >= 0 ? seq.current[i] : '…'}</p><p className="lb-choix"><button type="button" className="btn" onPointerDown={presser}>Appuyer</button></p></div>);
}

/* COG-04 barrage (concentration) : trouver tous les ▲ en 60 secondes */
function Barrage({ fin }: { fin: (r: Res) => void }) {
  const SYM = ['▲', '▼', '◀', '▶', '◆', '●'];
  const grille = useRef(Array.from({ length: 96 }, () => (Math.random() < 0.22 ? '▲' : SYM[1 + Math.floor(Math.random() * 5)])));
  const [pris, setPris] = useState<Set<number>>(new Set()), [reste, setReste] = useState(60), fini = useRef(false);
  const terminer = (p: Set<number>) => { if (fini.current) return; fini.current = true; const cibles = grille.current.filter((s) => s === '▲').length, bons = [...p].filter((k) => grille.current[k] === '▲').length, faux = p.size - bons;
    const resume = { 'cibles barrées': `${bons} / ${cibles}`, omissions: cibles - bons, 'erreurs (mauvais symbole)': faux, 'temps (s)': 60 - reste };
    sauver('COG-04', [...p].map((k) => ({ stimulus: grille.current[k], reponse: 'barré', juste: grille.current[k] === '▲' })), resume); fin({ exo: 'COG-04', titre: 'Barrage (concentration)', resume }); };
  useEffect(() => { if (reste <= 0) { terminer(pris); return; } const t = setTimeout(() => setReste(reste - 1), 1000); return () => clearTimeout(t); }, [reste]);
  return (<div className="lb-essai"><p className="lb-t">COG-04 · Barrage — {reste} s</p><p>Touchez tous les <b>▲</b> (pointe en haut), le plus vite possible, sans vous tromper.</p>
    <div className="cg-grille">{grille.current.map((s, k) => <button key={k} type="button" className={pris.has(k) ? 'on' : ''} onClick={() => { const n = new Set(pris); n.add(k); setPris(n); }} aria-label={s}>{s}</button>)}</div>
    <p><button type="button" className="btn ghost" onClick={() => terminer(pris)}>J'ai fini</button></p></div>);
}

/* COG-05 empan de chiffres (mémoire de travail) */
function Empan({ fin }: { fin: (r: Res) => void }) {
  const [n, setN] = useState(3), [seq, setSeq] = useState<string>(''), [k, setK] = useState(-1), [saisie, setSaisie] = useState(''), echec = useRef(0), meilleur = useRef(0), ess = useRef<Essai[]>([]);
  useEffect(() => { const s = Array.from({ length: n }, () => String(Math.floor(Math.random() * 10))).join(''); setSeq(s); setK(0); setSaisie(''); }, [n]);
  useEffect(() => { if (k < 0 || k > seq.length) return; const t = setTimeout(() => setK(k + 1), k === 0 ? 700 : 1000); return () => clearTimeout(t); }, [k, seq]);
  const valider = () => { const juste = saisie.trim() === seq; ess.current.push({ stimulus: seq, reponse: saisie.trim(), juste });
    if (juste) { meilleur.current = n; echec.current = 0; if (n < 10) return setN(n + 1); }
    else echec.current++;
    if (echec.current < 2 && !juste) { const s = Array.from({ length: n }, () => String(Math.floor(Math.random() * 10))).join(''); setSeq(s); setK(0); setSaisie(''); return; }
    const resume = { 'plus longue suite restituée': meilleur.current || '—' }; sauver('COG-05', ess.current, resume); fin({ exo: 'COG-05', titre: 'Empan de chiffres (mémoire de travail)', resume }); };
  const montre = k >= 1 && k <= seq.length;
  return (<div className="lb-essai"><p className="lb-t">COG-05 · Empan de chiffres — suite de {n}</p><p>Mémorisez les chiffres, puis tapez-les dans l'ordre.</p>
    <p className="cg-mot">{montre ? seq[k - 1] : k > seq.length ? '?' : '…'}</p>
    {k > seq.length && <p><input className="cg-in" inputMode="numeric" autoFocus value={saisie} onChange={(e) => setSaisie(e.target.value.replace(/\D/g, ''))} onKeyDown={(e) => { if (e.key === 'Enter') valider(); }} aria-label="Chiffres retenus" /> <button type="button" className="btn" onClick={valider}>Valider</button></p>}</div>);
}

const EXOS: [string, string, (p: { fin: (r: Res) => void }) => ReactElement][] = [
  ['COG-01', 'Stroop : attention sélective', Stroop], ['COG-02', '2-back : mémoire de travail', NBack], ['COG-03', 'Go / no-go : attention soutenue', GoNoGo],
  ['COG-04', 'Barrage : concentration', Barrage], ['COG-05', 'Empan de chiffres : mémoire', Empan],
];

export function CognitifLab() {
  const [cur, setCur] = useState<number | null>(null), [serie, setSerie] = useState(false), [res, setRes] = useState<Res[]>([]);
  const fin = (r: Res) => { const l = [...res, r]; setRes(l); if (serie && cur !== null && cur + 1 < EXOS.length) setCur(cur + 1); else { setCur(null); setSerie(false); } };
  const C = cur !== null ? EXOS[cur][2] : null;
  return (
    <section className="lb-sec">
      <h2>COGNITIVE LAB · attention, concentration, mémoire</h2>
      <p className="lb-note">Exercices inspirés de paradigmes scientifiques connus (Stroop, N-back, go/no-go, barrage, empan). Ce ne sont pas des tests psychométriques validés : pas de norme, pas de « niveau », pas d'aptitude. Les résultats dépendent de la fatigue, du matériel et de l'entraînement.</p>
      {cur === null && (<>
        <p><button type="button" className="btn" onClick={() => { setRes([]); setSerie(true); setCur(0); }}>▶ Session complète (5 exercices, ≈ 6 min)</button></p>
        <div className="lb-exos">{EXOS.map(([k, t], j) => <button key={k} type="button" className="btn" onClick={() => { setRes([]); setSerie(false); setCur(j); }}>{k} · {t}</button>)}</div>
      </>)}
      {C && <C key={cur} fin={fin} />}
      {cur === null && res.length > 0 && (
        <div className="lb-essai cg-bilan" aria-live="polite">
          <p className="lb-t">Résultats de fin de session (pour vous seul)</p>
          <ul>{res.map((r) => <li key={r.exo}><b>{r.exo} · {r.titre}</b> — {Object.entries(r.resume).map(([k, v]) => `${k} : ${v}`).join(' · ')}</li>)}</ul>
          <p className="lb-note">Retrouvez l'historique dans RESULTS LAB. Pour suivre une évolution, refaites les exercices dans des conditions comparables (même heure, même matériel, même fatigue).</p>
        </div>
      )}
    </section>
  );
}
