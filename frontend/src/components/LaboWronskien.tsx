// Laboratoire du chapitre « wronskien » : réponse d'un avion simulé après une perturbation, enveloppe et wronskien. Tout ce qui est tracé est calculé par cours/chapitres/oscillateur.ts.
import { useState } from 'react';
import { M } from './Formule';
import { demi, enveloppe, periode, pulsation, regime, reponse, wronskien, type Reglages } from '../cours/chapitres/oscillateur';

const f = (x: number, d = 2) => x.toLocaleString('fr-FR', { minimumFractionDigits: d, maximumFractionDigits: d }).replace('-', '−');
const petit = (x: number) => (x !== 0 && Math.abs(x) < 0.001 ? '< 0,001' : Math.abs(x) > 1e4 ? '> 10 000' : f(x, 3));
const A0: Reglages = { z: 0.2, w: 2, y0: 4, v0: 0 }, B0: Reglages = { z: 0.5, w: 2, y0: 4, v0: 0 };
const REG = { croissant: "L'écart grandit : le modèle est instable.", entretenu: "L'oscillation continue sans diminuer.", oscillant: "L'écart oscille et diminue.", critique: "Retour le plus rapide sans oscillation.", lent: 'Retour sans oscillation, plus lent.' };
type Cle = keyof Reglages;
const CURS: [Cle, string, number, number, number, number, string][] = [['z', "Amortissement ζ", -0.1, 1.5, 0.05, 2, ''], ['w', 'Pulsation propre ωn', 0.5, 5, 0.1, 1, 'rad/s'], ['y0', 'Écart de départ', -10, 10, 0.5, 1, '°'], ['v0', 'Vitesse de départ', -20, 20, 1, 0, '°/s']];
const N = 360, L = 620, H = typeof innerWidth === 'number' && innerWidth < 761 ? 340 : 230, G = 52, D = 10, HB = 12, BB = 30;

function Graphe({ titre, unite, duree, courbes, sym }: { titre: string; unite: string; duree: number; courbes: { y: (t: number) => number | null; k: string }[]; sym?: boolean }) {
  const V = courbes.map((c) => Array.from({ length: N + 1 }, (_, i) => c.y((i / N) * duree))), tout = V.flat().filter((v): v is number => v !== null && Number.isFinite(v));
  const m = Math.max(...tout.map(Math.abs), 1e-9), pas = [1, 2, 2.5, 5, 10].map((q) => q * 10 ** Math.floor(Math.log10(m / 2))).find((q) => m / q <= 3) ?? m, haut = Math.max(pas, Math.ceil(m / pas - 1e-9) * pas), bas = sym ? -haut : 0;
  const X = (t: number) => G + (t / duree) * (L - G - D), Y = (v: number) => HB + ((haut - v) / (haut - bas)) * (H - HB - BB);
  const ty: number[] = []; for (let v = bas; v <= haut + pas / 9; v += pas) ty.push(Math.abs(v) < pas / 9 ? 0 : v);
  const pt = [1, 2, 5, 10].find((q) => duree / q <= 6) ?? 10, tx: number[] = []; for (let t = 0; t <= duree + 1e-9; t += pt) tx.push(t);
  return (
    <figure className="wr-fig"><figcaption>{titre} <small>{unite}</small></figcaption>
      <svg viewBox={`0 0 ${L} ${H}`} role="img" aria-label={titre}>
        {ty.map((v) => <g key={v}><line x1={G} x2={L - D} y1={Y(v)} y2={Y(v)} className={v === 0 ? 'ax' : 'gr'} /><text x={G - 7} y={Y(v) + 4.5} textAnchor="end">{f(v, pas < 0.1 ? 2 : pas < 1 || pas % 1 ? 1 : 0)}</text></g>)}
        {tx.map((t) => <text key={t} x={X(t)} y={H - 8} textAnchor={t === 0 ? 'start' : t > duree - pt / 2 ? 'end' : 'middle'}>{t} s</text>)}
        {courbes.map((c, j) => <path key={j} className={c.k} d={V[j].map((v, i) => (v === null ? '' : `${i && V[j][i - 1] !== null ? 'L' : 'M'}${X((i / N) * duree).toFixed(1)} ${Y(v).toFixed(1)}`)).join('')} />)}
      </svg>
    </figure>);
}
const DEFIS = [
  { q: 'Je double ωn, sans toucher à ζ. Le temps entre deux sommets…', c: ['double', 'est divisé par deux', 'ne change pas'], ok: 1, a: { z: 0.2, w: 1.5, y0: 4, v0: 0 }, b: { z: 0.2, w: 3, y0: 4, v0: 0 }, m: (r: Reglages) => `${f(periode(r.z, r.w)!)} s`, n: 'Temps entre deux sommets', e: 'La période vaut 2π ÷ (ωn·√(1 − ζ²)). Seul ωn a changé.' },
  { q: "Je passe l'écart de départ de 4° à 8°. Le wronskien des deux solutions fondamentales…", c: ['double', 'est multiplié par quatre', 'ne change pas'], ok: 2, a: { z: 0.2, w: 2, y0: 4, v0: 0 }, b: { z: 0.2, w: 2, y0: 8, v0: 0 }, m: (r: Reglages) => petit(wronskien(r.z, r.w, 2)), n: 'W après 2 s', e: "W dépend de l'équation, pas du point de départ choisi. C'est la réponse qui double." },
  { q: 'Je garde le même produit ζ·ωn, avec un autre ωn. Le wronskien…', c: ['change', 'ne change pas'], ok: 1, a: { z: 0.2, w: 3, y0: 4, v0: 0 }, b: { z: 0.4, w: 1.5, y0: 4, v0: 0 }, m: (r: Reglages) => petit(wronskien(r.z, r.w, 2)), n: 'W après 2 s', e: "Deux avions qui répondent très différemment peuvent avoir le même wronskien. Il ne suffit donc pas à décrire un mouvement." },
];

export function LaboWronskien() {
  const [a, setA] = useState(A0), [b, setB] = useState(B0), [cmp, setCmp] = useState(true), [actif, setActif] = useState<'A' | 'B'>('A'), [T, setT] = useState(10), [df, setDf] = useState(0), [choix, setChoix] = useState<number | null>(null), [vu, setVu] = useState(false);
  const r = actif === 'A' ? a : b, poser = (k: Cle, v: number) => (actif === 'A' ? setA : setB)({ ...r, [k]: v }), d = DEFIS[df];
  const L1: [string, (q: Reglages) => string][] = [
    ['Comportement', (q) => REG[regime(q.z)]],
    ['Pulsation observée ωd', (q) => { const k = pulsation(q.z, q.w); return k ? f(k) + ' rad/s' : "pas d'oscillation"; }],
    ['Temps entre deux sommets', (q) => { const k = periode(q.z, q.w); return k ? f(k) + ' s' : "pas d'oscillation"; }],
    ["Temps pour réduire l'enveloppe de moitié", (q) => { const k = demi(q.z, q.w); return q.z >= 1 ? 'sans objet' : k === null ? "l'écart ne diminue pas" : k < 0 ? `elle double en ${f(-k)} s` : f(k) + ' s'; }],
    [`Écart après ${T} s`, (q) => petit(reponse(q, T)) + ' °'],
    [`Wronskien après ${T} s (sans unité)`, (q) => petit(wronskien(q.z, q.w, T))],
  ];
  return (
    <div className="wr-labo">
      <div className="wr-defi">
        <h3>1. Faites une hypothèse</h3>
        <p><M c={d.q} /></p>
        <div className="wr-l" role="radiogroup" aria-label="Votre hypothèse">{d.c.map((c, i) => <button key={c} type="button" role="radio" aria-checked={choix === i} className="wr-b" disabled={vu} onClick={() => setChoix(i)}>{c}</button>)}</div>
        <p className="wr-l"><button type="button" className="wr-b fort" disabled={choix === null || vu} onClick={() => { setVu(true); setA(d.a); setB(d.b); setCmp(true); setT(10); }}>Vérifier par le calcul</button>{vu && <button type="button" className="wr-b" onClick={() => { setDf((df + 1) % DEFIS.length); setChoix(null); setVu(false); }}>Hypothèse suivante</button>}</p>
        {vu && <p role="status" className="wr-res"><b>{choix === d.ok ? 'Votre hypothèse est confirmée.' : 'Le calcul donne autre chose.'}</b> {d.n} : {d.m(d.a)} pour A, {d.m(d.b)} pour B. <M c={d.e} /></p>}
      </div>
      <h3>2. Changez les réglages</h3>
      <div className="wr-l" role="radiogroup" aria-label="Configuration à régler">{(['A', 'B'] as const).map((k) => <button key={k} type="button" role="radio" aria-checked={actif === k} className={'wr-b cfg-' + k} onClick={() => { setActif(k); if (k === 'B') setCmp(true); }}>Configuration {k}</button>)}<label><input type="checkbox" checked={cmp} onChange={() => { setCmp(!cmp); if (cmp) setActif('A'); }} /> Comparer A et B</label></div>
      <div className="wr-curs">{CURS.map(([k, n, mi, ma, s, dec, u]) => <label key={k}><span><span className="n"><M c={n} /></span><b>{f(r[k], dec)} {u}</b></span><input type="range" min={mi} max={ma} step={s} value={r[k]} aria-valuetext={`${f(r[k], dec)} ${u}`} onChange={(e) => poser(k, +e.target.value)} /></label>)}
        <label><span>Durée observée<b>{T} s</b></span><input type="range" min={2} max={30} step={1} value={T} onChange={(e) => setT(+e.target.value)} /></label></div>
      <h3>3. Observez</h3>
      <p className="wr-leg"><span className="A">A</span>{cmp && <span className="B">B, en tirets</span>}<span className="E">enveloppe de {actif}</span></p>
      <Graphe titre="Écart par rapport à l'équilibre" unite="en degrés" duree={T} sym courbes={[{ y: (t) => enveloppe(r, t), k: 'env' }, { y: (t) => { const e = enveloppe(r, t); return e === null ? null : -e; }, k: 'env' }, ...(cmp ? [{ y: (t: number) => reponse(b, t), k: 'cB' }] : []), { y: (t) => reponse(a, t), k: 'cA' }]} />
      <Graphe titre="Wronskien des deux solutions fondamentales" unite="sans unité, W(0) = 1" duree={T} courbes={[...(cmp ? [{ y: (t: number) => wronskien(b.z, b.w, t), k: 'cB' }] : []), { y: (t) => wronskien(a.z, a.w, t), k: 'cA' }]} />
      <table className="wr-tab"><thead><tr><th scope="col">Résultat</th><th scope="col">A</th>{cmp && <th scope="col">B</th>}</tr></thead><tbody>{L1.map(([n, g]) => <tr key={n}><th scope="row"><M c={n} /></th><td>{g(a)}</td>{cmp && <td>{g(b)}</td>}</tr>)}</tbody></table>
      <p className="wr-aide">Valeurs choisies pour apprendre : elles ne décrivent aucun avion réel. Solutions fondamentales : la première part de 1 sans vitesse, la seconde part de 0 avec une vitesse de 1.</p>
      <button type="button" className="wr-b" onClick={() => { setA(A0); setB(B0); setT(10); setCmp(true); setActif('A'); }}>Revenir aux réglages de départ</button>
    </div>
  );
}
