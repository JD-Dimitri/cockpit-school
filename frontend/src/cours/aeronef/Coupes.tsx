// Coupes, couches en oignon et scanner (26/12/2026). Une zone touchée s'allume et ouvre sa fiche ; les puces servent quand la zone est trop petite pour le doigt.
import { useEffect, useState } from 'react';
import { VUES, contour, coupe, objets, tranche, type Objet, type Z } from './coupesDonnees';
import { Dedans } from './Structures';
import type { Ac } from './donnees';

const COUL = ['#2f5f86', '#7a4a21', '#2f6b4c', '#6b3d73', '#7a2f35', '#4c5a2a', '#35507a', '#7a6426'];
const mince = (z: Z) => z.w < 34 || z.h < 20;
function Dessin({ a, vue, L, sel, choisir, x }: { a: Ac; vue: string; L: Z[]; sel?: string; choisir: (id: string) => void; x?: number }) {
  const c = contour(a.sil, vue), long = vue === 'milieu' || vue === 'roues', id = `cp-${a.id}-${vue}`;
  return (
    <div className="cx-wrap"><svg className="cx-svg" viewBox="0 0 1000 300" role="img" aria-label={`Coupe de ${a.n}`}>
      <defs>{c && <clipPath id={id}><path d={c} /></clipPath>}</defs>
      {long && a.sil !== 'helico' && a.sil !== 'chasse' && <path className="cx-ext" d={a.sil === 'ligne' ? 'M800 77 L880 8 L945 8 L938 92Z' : a.sil === 'lear' ? 'M830 95 L900 20 L985 20 L950 118Z M880 14 L998 14 L998 24 L880 24Z' : 'M850 122 L910 40 L965 40 L970 135Z'} />}
      {long && a.sil === 'chasse' && <path className="cx-ext" d="M700 108 L820 15 L880 15 L870 108Z" />}
      {long && a.sil === 'helico' && <path className="cx-ext" d="M20 6 L640 6 L640 14 L20 14Z" />}
      {vue === 'largeur' && a.sil !== 'helico' && <path className="cx-ext" d={a.sil === 'cessna' ? 'M30 70 L970 70 L970 94 L30 94Z' : 'M20 120 L440 140 L440 178 L20 152Z M980 120 L560 140 L560 178 L980 152Z'} />}
      {vue === 'largeur' && a.sil !== 'helico' && <ellipse className="cx-corps" cx="500" cy="145" rx="74" ry="66" />}
      {vue === 'queue' && <ellipse className="cx-corps" cx="500" cy="195" rx="70" ry="55" />}
      {c && <path className="cx-corps" d={c} />}
      {L.map((z, k) => <g key={z.id} className={'cx-z' + (sel === z.id ? ' sel' : '')} onClick={() => choisir(z.id)}>
        <rect x={z.x} y={z.y} width={z.w} height={z.h} rx="3" fill={COUL[k % COUL.length]} clipPath={undefined} />
        <text x={z.x + z.w / 2} y={z.y + z.h / 2 + (mince(z) ? 5 : 7)} fontSize={mince(z) ? 14 : 20} textAnchor="middle">{k + 1}</text></g>)}
      {x != null && <path className="cx-scan" d={`M${x} 0 V300`} />}
    </svg></div>);
}
const Fiche = ({ z }: { z?: Z }) => (z ? <div className="cx-fiche" role="status"><h3>{z.n}</h3><p>{z.d}</p></div> : null);
function CoupeVue({ a, vue }: { a: Ac; vue: string }) {
  const L = coupe(a.id, vue), [s, setS] = useState(L[0].id), k = L.findIndex((z) => z.id === s); useEffect(() => setS(coupe(a.id, vue)[0].id), [a.id, vue]);
  const aller = (d: number) => setS(L[(k + d + L.length) % L.length].id);
  return <><Dessin a={a} vue={vue} L={L} sel={s} choisir={setS} />
    <Fiche z={L[k]} /><p className="ae-pager"><button type="button" onClick={() => aller(-1)}>← Précédent</button><span>{k + 1} / {L.length}</span><button type="button" onClick={() => aller(1)}>Suivant →</button></p>
    <div className="ae-puces">{L.map((z, i) => <button key={z.id} type="button" aria-pressed={s === z.id} onClick={() => setS(z.id)}>{i + 1}. {z.n}</button>)}</div></>;
}
/* ---------- oignon ---------- */
const profil = (e: number) => { const c = 500 + e * 0.2, w = 460 - e * 4.2, h = 112 - e; return `M${c - w} 150 C${c - w} ${150 - h * 1.25}, ${c - w * 0.2} ${150 - h * 1.2}, ${c + w} 150 C${c + w * 0.2} ${150 + h * 0.75}, ${c - w} ${150 + h * 0.85}, ${c - w} 150Z`; };
function Couches({ o, n }: { o: Objet; n: number }) {
  const N = o.c.length;
  return <div className="cx-wrap"><svg className="cx-svg cx-oi" viewBox="0 0 1000 300" role="img" aria-label={`${o.n} : couche ${n}, ${o.c[n].n}`}>
    {o.c.map((c, i) => { const cl = 'cx-c' + (i < n ? ' ote' : i === n ? ' sel' : ''), f = COUL[i % COUL.length], pas = 118 / N;
      return o.f === 'rond' ? <circle key={i} className={cl} cx="500" cy="150" r={142 - i * pas} fill={f} /> : o.f === 'profil' ? <path key={i} className={cl} d={profil(i * (92 / N))} fill={f} /> : <rect key={i} className={cl} x={110 + i * (780 / N)} y={i < n ? 30 : 40} width={780 / N - 10} height="220" rx="6" fill={f} />; })}
    {o.f === 'plat' && o.c.map((_, i) => <text key={i} x={105 + i * (780 / N) + 390 / N} y="285" textAnchor="middle" fontSize="20">{i}</text>)}
    {o.f === 'plat' && <><text x="55" y="155" fontSize="17" textAnchor="middle">dehors</text><text x="945" y="155" fontSize="17" textAnchor="middle">dedans</text></>}
  </svg></div>;
}
function Oignon({ a, dep }: { a: Ac; dep?: string }) {
  const O = objets(a.id, a.sil), [id, setId] = useState(dep && O.some((o) => o.id === dep) ? dep : O[0].id), [n, setN] = useState(0), o = O.find((q) => q.id === id) || O[0], c = o.c[Math.min(n, o.c.length - 1)], k = Math.min(n, o.c.length - 1);
  return <><p className="ae-aide">On retire les couches une par une, de l'extérieur vers l'intérieur.</p>
    <div className="ae-puces">{O.map((q) => <button key={q.id} type="button" aria-pressed={q.id === o.id} onClick={() => { setId(q.id); setN(0); }}>{q.n}</button>)}</div>
    <Couches o={o} n={k} /><div className="cx-fiche" role="status"><h3>Couche {k} : {c.n}</h3><p>{c.d}</p>{!c.v && <p className="cx-av">[À CONFIRMER] Connaissance générale, pas encore retrouvée dans une source officielle lue.</p>}</div>
    <p className="cx-src">{o.src.length ? <>Sources : {o.src.map(([t, u], i) => <span key={u}>{i > 0 && ', '}<a href={u} target="_blank" rel="noreferrer">{t}</a></span>)}. {o.c.filter((q) => q.v).length} couches sur {o.c.length} confirmées.</> : 'Aucune source officielle lue pour cet objet : tout est à confirmer.'}</p>
    <p className="ae-pager"><button type="button" disabled={!k} onClick={() => setN(k - 1)}>← Remettre</button><span>{k} / {o.c.length - 1}</span><button type="button" disabled={k === o.c.length - 1} onClick={() => setN(k + 1)}>Retirer la couche →</button></p>
    <ol className="cx-liste" start={0}>{o.c.map((q, i) => <li key={i} value={i}><button type="button" aria-pressed={i === k} onClick={() => setN(i)}>Couche {i} : {q.n}</button></li>)}</ol></>;
}
/* ---------- scanner ---------- */
function Scanner({ a }: { a: Ac }) {
  const T = [...coupe(a.id, 'milieu'), ...coupe(a.id, 'roues')], x0 = Math.min(...T.map((z) => z.x)) + 2, x1 = Math.max(...T.map((z) => z.x + z.w)) - 2, [x, setX] = useState(Math.round((x0 + x1) / 3)), [s, setS] = useState(''), L = tranche(a.id, x), z = L.find((q) => q.id === s) || L[0];
  const B = [...new Set(T.flatMap((q) => [q.x, q.x + q.w]))].sort((p, q) => p - q), saut = (d: number) => { const t = d > 0 ? B.find((b) => b > x + 1) : [...B].reverse().find((b) => b < x - 1); if (t != null) setX(Math.max(x0, Math.min(x1, t + (d > 0 ? 2 : -2)))); };
  const M = coupe(a.id, 'milieu'), haut = 262 / Math.max(1, L.length);
  return <><p className="ae-aide">Fais glisser le curseur du nez à la queue. Chaque tranche montre, du haut vers le bas, ce qui se trouve à cet endroit.</p>
    <Dessin a={a} vue="milieu" L={M} sel={z && M.some((q) => q.id === z.id) ? z.id : undefined} choisir={(id) => { const q = M.find((r) => r.id === id)!; setX(q.x + q.w / 2); setS(id); }} x={x} />
    <label className="cx-cur">Position : {Math.round(((x - x0) / (x1 - x0)) * 100)} % de la longueur<input type="range" min={x0} max={x1} value={x} onChange={(e) => setX(+e.target.value)} /></label>
    <p className="ae-pager"><button type="button" onClick={() => saut(-1)}>← Tranche précédente</button><span>nez → queue</span><button type="button" onClick={() => saut(1)}>Tranche suivante →</button></p>
    {L.length ? <div className="cx-tr"><svg className="cx-coupe" viewBox="0 0 300 300" role="img" aria-label={`Tranche : ${L.map((q) => q.n).join(', ')}`}><defs><clipPath id="cx-rond"><circle cx="150" cy="150" r="138" /></clipPath></defs><g clipPath="url(#cx-rond)">{L.map((q, i) => <g key={q.id} className={'cx-z' + (z?.id === q.id ? ' sel' : '')} onClick={() => setS(q.id)}><rect x="8" y={19 + i * haut} width="284" height={haut - 3} fill={COUL[i % COUL.length]} /><text x="150" y={19 + i * haut + haut / 2 + 7} fontSize="22" textAnchor="middle">{i + 1}</text></g>)}</g><circle className="cx-corps vide" cx="150" cy="150" r="138" /></svg>
      <div><div className="ae-puces">{L.map((q, i) => <button key={q.id} type="button" aria-pressed={z?.id === q.id} onClick={() => setS(q.id)}>{i + 1}. {q.n}</button>)}</div><Fiche z={z} /></div>{z && <Dedans a={a} zone={z.n} />}</div> : <p className="ae-vide">Rien de décrit à cet endroit précis : passe à la tranche suivante.</p>}</>;
}
export function Coupes({ a, dep, quoi }: { a: Ac; dep?: string; quoi?: string }) {
  const V: [string, string][] = [...VUES, ['oignon', 'Couches en oignon'], ['scanner', 'Scanner, du nez à la queue']], [v, setV] = useState(V.some((x) => x[0] === dep) ? dep! : 'milieu');
  return <div className="cx"><nav className="ae-f" aria-label="Coupes">{V.map(([k, t]) => <button key={k} type="button" aria-pressed={v === k} onClick={() => setV(k)}>{t}</button>)}</nav>
    {v === 'oignon' ? <Oignon key={a.id} a={a} dep={quoi} /> : v === 'scanner' ? <Scanner key={a.id} a={a} /> : <CoupeVue key={a.id + v} a={a} vue={v} />}
    <p className="ae-aide">Schéma pédagogique, pas à l'échelle. Les emplacements des cuisines, des WC et des classes changent selon la compagnie. Les descriptions des zones viennent de connaissances générales : leur vérification dans les documents officiels est en cours.</p></div>;
}
