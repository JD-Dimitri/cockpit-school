// Début du chapitre : la liste des matériaux, partie par partie. Fin du chapitre : les accidents liés aux matériaux.
import { useMemo, useState } from 'react';
import type { Ac } from './donnees';
import { CAS, DEFAUTS, RIEN, type Cas } from './materiauxCas';
import { MAT, PARTIES, cote, matiere, partiesDe, type Struct } from './structuresDonnees';

const COTES = [['dehors', 'À l\'extérieur'], ['dedans', 'À l\'intérieur'], ['elec', 'Matériel électrique et avionique']] as const;
const Pastille = ({ m }: { m: string }) => <span className="mt-m"><i style={{ background: MAT[m].c }} />{MAT[m].n}</span>;
export function ListeMateriaux({ a, L, ouvrir }: { a: Ac; L: Struct[]; ouvrir: (k: number, p: number) => void }) {
  const P = useMemo(() => PARTIES.map(([id, n]) => ({ id, n, G: COTES.map(([c, t]) => ({ c, t, l: L.map((s, k) => ({ s, k, q: s.p.map((p, i) => ({ p, i, m: matiere(a.id, s.id, i, p.m) })).filter((x) => x.m !== 'xx' && cote(s.id, x.p) === c) })).filter((x) => x.q.length && partiesDe(x.s.id, a.sil).includes(id)) })).filter((g) => g.l.length) })).filter((x) => x.G.length), [a, L]);
  const [o, setO] = useState(P[0].id), x = P.find((q) => q.id === o) || P[0], tot = x.G.flatMap((g) => g.l.flatMap((s) => s.q)), par = Object.entries(tot.reduce<Record<string, number>>((r, q) => ({ ...r, [q.m]: (r[q.m] || 0) + 1 }), {})).sort((p, q) => q[1] - p[1]);
  return <section className="mt" id="st-liste"><h2><b>1.</b> Les matériaux, partie par partie</h2><p>Avant d'ouvrir l'appareil, regarde de quoi il est fait.</p>
    <div className="ae-f" role="group" aria-label="Partie">{P.map((q) => <button key={q.id} type="button" aria-pressed={q.id === x.id} onClick={() => setO(q.id)}>{q.n}</button>)}</div>
    <div className="mt-b" role="img" aria-label={par.map(([m, n]) => `${MAT[m].n} : ${n} pièces`).join(', ')}>{par.map(([m, n]) => <span key={m} style={{ flexGrow: n, background: MAT[m].c }} title={`${MAT[m].n} : ${n}`} />)}</div><p className="mt-l">{par.map(([m, n]) => <span key={m} className="mt-m"><i style={{ background: MAT[m].c }} />{MAT[m].n} ({n})</span>)}</p>
    {x.G.map((g) => <div key={g.c} className="mt-g"><h3>{g.t}</h3><div className="mt-t">{g.l.map((s) => <div key={s.s.id} className="mt-s"><h4>{s.s.n}</h4><ul>{s.q.map((q) => <li key={q.i}><button type="button" onClick={() => ouvrir(s.k, q.i)}>{q.p.n}</button><Pastille m={q.m} /></li>)}</ul></div>)}</div></div>)}
    <p className="cx-av">[À CONFIRMER] Matériau le plus courant pour ce type de pièce. Il peut changer selon la version de l'appareil.</p></section>;
}
const Fiche = ({ c }: { c: Cas }) => <details className="mt-c"><summary><b>{c.an}</b> {c.t}<small>{c.av}</small></summary>
  <p className="mt-l">{c.m.map((m) => <Pastille key={m} m={m} />)}<span className="mt-d">{DEFAUTS[c.d]}</span></p><p><b>{c.type || 'Accident'}, {c.date}.</b> {c.quoi}</p><p><b>Pourquoi :</b> {c.cause}</p><p><b>Ce que ça a changé :</b> {c.lecon}</p><p><b>Bilan :</b> {c.bilan}.</p>{c.note && <p className="cx-av">[À CONFIRMER] {c.note}</p>}<p className="cx-src">Source : <a href={c.src[1]} target="_blank" rel="noreferrer">{c.src[0]}</a></p></details>;
export function CasMateriaux({ a }: { a: Ac }) {
  const [f, setF] = useState(''), ici = CAS.filter((c) => c.ac.includes(a.id)), fam = [...new Set(CAS.flatMap((c) => c.m.map((m) => MAT[m].f)))], L = CAS.filter((c) => !c.ac.includes(a.id) && (!f || c.m.some((m) => MAT[m].f === f)));
  return <section className="mt" id="st-cas"><h2><b>3.</b> Quand un matériau lâche : accidents et incidents</h2><p>Beaucoup de règles d'entretien viennent d'un cas réel. Ouvre une ligne pour voir la cause et ce qu'elle a changé.</p>
    <h3>Sur ton appareil ou sa famille</h3>{ici.length ? ici.map((c) => <Fiche key={c.t} c={c} />) : <p>{RIEN[a.id]}</p>}
    <h3>Les cas qui ont changé les règles pour tous</h3><div className="ae-puces"><button type="button" aria-pressed={!f} onClick={() => setF('')}>Tous</button>{fam.map((x) => <button key={x} type="button" aria-pressed={f === x} onClick={() => setF(f === x ? '' : x)}>{x}</button>)}</div>{L.map((c) => <Fiche key={c.t} c={c} />)}</section>;
}
