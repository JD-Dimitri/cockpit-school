// STRUCTURES : vue éclatée (curseur), puis détail de chaque structure avec ses pièces numérotées.
import { useCallback, useMemo, useState } from 'react';
import { CORPS3, DECOR, MAT, NAT, PEINT, SRC, dansZone, matiere, structures, type Piece, type Struct } from './structuresDonnees';
import { Eclate3D, leModele, webgl, type Niv } from './Eclate3D';
import { CasMateriaux, ListeMateriaux } from './Materiaux';
import type { Ac } from './donnees';

const C = ['#2f5f86', '#8a5a22', '#2f7a55', '#77458a', '#8a343b', '#56682f', '#3c5c92', '#8a7228'];
const formes = (p: Piece, k: string) => p.g.split(';').map((f0, i) => { const f = f0.trim(), a = f.slice(1).trim(), n = a.split(' ').map(Number), key = k + i; return f[0] === 'r' ? <rect key={key} x={n[0]} y={n[1]} width={n[2]} height={n[3]} rx="3" /> : f[0] === 'c' ? <circle key={key} cx={n[0]} cy={n[1]} r={n[2]} /> : <path key={key} d={a} />; });
const aire = (p: Piece) => { if (p.t === 'l') return 0; const f = p.g.split(';')[0].trim(), n = (f.match(/-?[\d.]+/g) || []).map(Number); if (f[0] === 'r') return n[2] * n[3]; if (f[0] === 'c') return 3.14 * n[2] * n[2]; const X = n.filter((_, i) => !(i % 2)), Y = n.filter((_, i) => i % 2); return (Math.max(...X) - Math.min(...X)) * (Math.max(...Y) - Math.min(...Y)) * 0.8; };
/** Le dessin d'une structure. */
type Vue = 'piece' | 'nature' | 'matiere';
const coul = (ac: string, s: Struct, p: Piece, i: number, v: Vue) => (v === 'matiere' ? MAT[matiere(ac, s.id, i, p.m)].c : v === 'nature' ? NAT[p.k].c : C[i % C.length]);
const garde = (ac: string, s: Struct, p: Piece, i: number, v: Vue, f: string) => !f || (v === 'matiere' ? (f[0] === '=' ? matiere(ac, s.id, i, p.m) === f.slice(1) : MAT[matiere(ac, s.id, i, p.m)].f === f) : f === 'vu' ? p.vu : f === 'cache' ? !p.vu : p.k === f);
function Dessin({ s, sel, choisir, ac, v, f }: { s: Struct; sel?: number; choisir?: (i: number) => void; ac: string; v: Vue; f: string }) {
  /* les grandes pièces d'abord, les traits en dernier : aucune pièce n'est cachée par une plus grande */
  const L = s.p.map((p, i) => ({ p, i, a: aire(p) })).sort((x, y) => y.a - x.a);
  return <>{L.map(({ p, i }) => <g key={i} className={'st-p' + (p.t === 'l' ? ' trait' : '') + (sel === i ? ' sel' : '') + (garde(ac, s, p, i, v, f) ? '' : ' eteint')} style={p.t === 'l' ? { stroke: coul(ac, s, p, i, v) } : { fill: coul(ac, s, p, i, v) }} onClick={choisir && (() => choisir(i))}>{formes(p, 'f')}</g>)}</>;
}
function Eclate({ a, L, t, sel, choisir, v, f }: { v: Vue; f: string; a: Ac; L: ReturnType<typeof structures>; t: number; sel: number; choisir: (i: number) => void }) {
  /* les pièces hautes partent vers le haut, les basses vers le bas, rangées de gauche à droite : les traits ne se croisent presque pas */
  const pos = useMemo(() => { const ord = L.map((q, i) => ({ i, x: q.x, y: q.y })).sort((p, q) => p.y - q.y), m = Math.ceil(L.length / 2), R: [number, number][] = []; [ord.slice(0, m), ord.slice(m)].forEach((l, k) => { l.sort((p, q) => p.x - q.x).forEach((q, j) => { const pas = 1300 / l.length; R[q.i] = [pas * (j + 0.5), k ? 690 + (j % 2) * 96 : 128 - (j % 2) * 96]; }); }); return R; }, [L]);
  const teinte = (g: number, i: number) => { const r = PEINT[a.sil][g][i]; if (!r || v === 'piece') return undefined; const [id, n] = r.split(' '), q = L.find((x) => x.s.id === id)?.s; if (!q) return undefined; const c = a.id === 's76' && r === 'patins 0' ? MAT.ca.c : coul(a.id, q, q.p[+n], +n, v); return garde(a.id, q, q.p[+n], +n, v, f) ? { fill: c } : { fill: '#eef2f5', opacity: 0.6 }; };
  const e = t / 100;
  return <div className="cx-wrap"><svg className="st-svg" viewBox="-45 -45 1390 890" role="img" aria-label={`Vue éclatée : ${a.n}`}>
    {CORPS3[a.sil].split('|').map((d, i) => <path key={i} className="cx-corps" style={teinte(0, i)} d={d.trim()} />)}{DECOR[a.sil].map((d, i) => (a.id === 's76' && i === 2 ? 'M300 424 a18 18 0 1 0 36 0 M560 424 a22 22 0 1 0 44 0' : d)).map((d, i) => <path key={'d' + i} className="st-dec" style={teinte(1, i)} d={d} />)}
    {L.map((q, i) => { const X = q.x + (pos[i][0] - q.x) * e, Y = q.y + (pos[i][1] - q.y) * e; return e > 0.02 && <path key={i} className={'st-l' + (sel === i ? ' sel' : '')} d={`M${q.x} ${q.y} L${X} ${Y}`} />; })}
    {L.map((q, i) => { const X = q.x + (pos[i][0] - q.x) * e, Y = q.y + (pos[i][1] - q.y) * e, z = 0.05 + 0.13 * e; return <g key={i} className={'st-e' + (sel === i ? ' sel' : '') + (q.s.p.some((x, j) => garde(a.id, q.s, x, j, v, f)) ? '' : ' eteint')} transform={`translate(${X} ${Y})`} onClick={() => choisir(i)}><title>{q.s.n}</title><circle r={16 + 34 * e} className="st-f" /><g transform={`scale(${z}) translate(-250 -180)`}><Dessin s={q.s} ac={a.id} v={v} f={f} /></g><circle cx={0} cy={-(18 + 34 * e)} r="13" className="st-n" /><text x={0} y={-(13 + 34 * e)} textAnchor="middle" fontSize="15">{i + 1}</text></g>; })}
  </svg></div>;
}
function Legende({ ac, L, v, f, setF, ouvrir }: { ac: string; L: Struct[]; v: Vue; f: string; setF: (f: string) => void; ouvrir: (i: number, j: number) => void }) {
  const tout = L.flatMap((s, i) => s.p.map((p, j) => ({ s, i, p, j }))), nb = (x: string) => tout.filter((q) => garde(ac, q.s, q.p, q.j, v, x)).length, B = (x: string, n: string, c?: string) => <button key={x} type="button" aria-pressed={f === x} onClick={() => setF(f === x ? '' : x)}>{c && <i style={{ background: c }} />}{n} ({nb(x)})</button>;
  const fam = [...new Set(Object.values(MAT).map((m) => m.f))], m = f[0] === '=' ? MAT[f.slice(1)] : undefined, pris = tout.filter((q) => garde(ac, q.s, q.p, q.j, v, f));
  return <section className="ae-cadre st-leg">{v === 'nature' ? <div className="ae-puces">{Object.entries(NAT).map(([k, n]) => B(k, n.n, n.c))}{B('vu', 'Visibles')}{B('cache', 'Cachées')}</div>
    : fam.map((n) => { const L1 = Object.entries(MAT).filter(([k, q]) => q.f === n && nb('=' + k)); return L1.length > 0 && <div key={n} className="ae-puces">{B(n, n)}{L1.length > 1 && L1.map(([k, q]) => B('=' + k, q.n, q.c))}{L1.length === 1 && L1.map(([k, q]) => <i key={k} className="st-pt" style={{ background: q.c }} />)}</div>; })}
    {m && <p>{m.d}</p>}{f && <details><summary>Voir les {pris.length} pièces</summary><ul className="st-pieces">{pris.map((q) => <li key={q.i + '-' + q.j}><button type="button" onClick={() => ouvrir(q.i, q.j)}>{q.s.n} : {q.p.n}</button></li>)}</ul></details>}
    {v === 'matiere' && <p className="cx-av">[À CONFIRMER] Matériau le plus courant pour ce type de pièce. Il peut changer selon la version de l'appareil.</p>}</section>;
}
/** Le détail d'une zone au scanner : la cuisine, les WC, le repos… avec leurs pièces. */
export function Dedans({ a, zone }: { a: Ac; zone: string }) {
  const L = useMemo(() => { const T = structures(a.id, a.sil); return dansZone(zone).map((id) => T.find((q) => q.s.id === id)).filter((q) => !!q); }, [a.id, a.sil, zone]), [p, setP] = useState('');
  return <>{L.map((q) => { const s = q!.s, i = p.startsWith(s.id + ' ') ? +p.split(' ')[1] : 0, c = s.p[i] || s.p[0];
    return <section key={s.id} className="ae-cadre st-ded"><h3>À l'intérieur : {s.n}</h3><div className="st-duo"><div className="cx-wrap"><svg className="st-gd" viewBox="0 0 500 360" role="img" aria-label={s.n}><Dessin s={s} sel={i} choisir={(j) => setP(s.id + ' ' + j)} ac={a.id} v="piece" f="" />{s.p.map((r, j) => <g key={j} className={'st-num' + (i === j ? ' sel' : '')} onClick={() => setP(s.id + ' ' + j)}><circle cx={r.x} cy={r.y} r="14" /><text x={r.x} y={r.y + 6} textAnchor="middle" fontSize="17">{j + 1}</text></g>)}</svg></div>
      <ol className="cx-liste">{s.p.map((r, j) => <li key={j}><button type="button" aria-pressed={i === j} onClick={() => setP(s.id + ' ' + j)}>{j + 1}. {r.n}</button></li>)}</ol></div><p role="status"><b>{c.n}</b> : {c.d}{!c.v && ' [À CONFIRMER]'}</p></section>; })}</>;
}
export function Structures({ a, dep }: { a: Ac; dep?: string }) {
  const L = useMemo(() => structures(a.id, a.sil), [a.id, a.sil]), [t, setT] = useState(100), [k, setK] = useState(Math.max(0, L.findIndex((q) => q.s.id === dep))), [p, setP] = useState(0), [v, setVue] = useState<Vue>('piece'), [f, setF] = useState(''), s = L[k].s, src = SRC[s.src], c = s.p[Math.min(p, s.p.length - 1)], mat = matiere(a.id, s.id, Math.min(p, s.p.length - 1), c.m);
  const LS = useMemo(() => L.map((q) => q.s), [L]), [niv, setNiv] = useState<Niv>({ t: 'avion' }), ok = useCallback((q: Struct, j: number) => garde(a.id, q, q.p[j], j, v, f), [a.id, v, f]);
  const ouvrir = (i: number) => { const n = (i + L.length) % L.length; setK(n); setP(0); if (webgl()) { const T = leModele(a, LS.map((q) => q.id)).parts.filter((q) => q.s === L[n].s.id), m = T.find((q) => !q.i.includes('/lot') && T.filter((x) => x.i === q.i).length > 2) || T[0]; if (m) setNiv({ t: 'struct', i: m.i }); } };
  const voir = (i: number, j: number) => { ouvrir(i); setP(j); document.getElementById('st-eclate')?.scrollIntoView({ behavior: 'smooth' }); };
  return <div className="cx st-ch"><nav className="ae-f" aria-label="Chapitre Structures">{[['st-liste', '1. Matériaux'], ['st-eclate', '2. Vue éclatée'], ['st-cas', '3. Accidents liés aux matériaux']].map(([id, n]) => <button key={id} type="button" onClick={() => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' })}>{n}</button>)}</nav>
    <ListeMateriaux a={a} L={LS} ouvrir={voir} />
    <section id="st-eclate" className="mt"><h2><b>2.</b> Vue éclatée</h2><p className="ae-aide">Pars de l'appareil entier. Touche une partie, puis une structure, puis une pièce : à chaque fois, elle se sépare.</p>
    <div className="ae-f" role="group" aria-label="Couleurs">{([['piece', 'Par pièce'], ['nature', 'Par nature'], ['matiere', 'Par matériau']] as [Vue, string][]).map(([k0, n]) => <button key={k0} type="button" aria-pressed={v === k0} onClick={() => { setVue(k0); setF(''); }}>{n}</button>)}</div>
    {v !== 'piece' && <Legende ac={a.id} L={L.map((q) => q.s)} v={v} f={f} setF={setF} ouvrir={(i, j) => { ouvrir(i); setP(j); }} />}
    {webgl() ? <Eclate3D key={a.id} a={a} L={LS} v={v} garde={ok} k={k} p={p} niv={niv} setNiv={setNiv} choisir={(i, j) => { setK(i); setP(j); }} /> : <><label className="cx-cur">{t < 3 ? 'Appareil monté' : t > 97 ? 'Vue éclatée' : `Écarté à ${t} %`}<input type="range" min="0" max="100" value={t} onChange={(e) => setT(+e.target.value)} /></label>
    <Eclate a={a} L={L} t={t} sel={k} choisir={ouvrir} v={v} f={f} /></>}
    <div className="ae-puces">{L.map((q, i) => <button key={i} type="button" aria-pressed={i === k} onClick={() => ouvrir(i)}>{i + 1}. {q.s.n}</button>)}</div>
    <section className="ae-cadre st-detail"><h2><b>Structure {k + 1} sur {L.length}</b> {s.n}</h2><p>{s.r}</p>
      <div className="st-duo"><div className="cx-wrap"><svg className="st-gd" viewBox="0 0 500 360" role="img" aria-label={s.n}><Dessin s={s} sel={p} choisir={setP} ac={a.id} v={v} f={f} />{s.p.map((q, i) => <g key={i} className={'st-num' + (i === p ? ' sel' : '')} onClick={() => setP(i)}><circle cx={q.x} cy={q.y} r="14" /><text x={q.x} y={q.y + 6} textAnchor="middle" fontSize="17">{i + 1}</text></g>)}</svg></div>
        <ol className="cx-liste">{s.p.map((q, i) => <li key={i}><button type="button" aria-pressed={i === p} onClick={() => setP(i)}>{i + 1}. {q.n}</button></li>)}</ol></div>
      <div className="cx-fiche" role="status"><h3>{c.n}</h3><p>{c.d}</p><p className="st-et"><span style={{ background: NAT[c.k].c }}>{NAT[c.k].n}</span><span style={{ background: MAT[mat].c }}>{MAT[mat].n}</span><span className="n">{c.vu ? 'Visible sans démonter' : 'Cachée, visible à la maintenance'}</span></p>{!c.v && <p className="cx-av">[À CONFIRMER] Connaissance générale, pas encore retrouvée dans une source officielle lue.</p>}</div>
      <p className="cx-src">{src[1] ? <>Source : <a href={src[1]} target="_blank" rel="noreferrer">{src[0]}</a>. {s.p.filter((q) => q.v).length} pièces sur {s.p.length} confirmées.</> : 'Source officielle encore à lire pour cette structure.'}</p>
      <p className="ae-pager"><button type="button" onClick={() => ouvrir(k - 1)}>← Structure précédente</button><button type="button" onClick={() => ouvrir(k + 1)}>Structure suivante →</button></p></section></section>
    <CasMateriaux a={a} /></div>;
}
