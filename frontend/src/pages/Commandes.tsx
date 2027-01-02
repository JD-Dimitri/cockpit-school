/**
 * COURS « Boutons, manettes et écrans » (demande de l'auteur, 28/12/2026 08:23) : retenir chaque commande du poste, quand s'en servir et quand ne pas y toucher.
 *  Ligne du vol → zone (1 plafonnier, 2 pylône, 3 côtés, 4 face, 5 pieds) → commande → fiche : encadré vert (quand et dans quel ordre), encadré rouge (ce qu'il ne faut pas faire), autres appareils.
 *  Puis « Check-list et documents », « Organigramme » et « Vol automatique ». Dix appareils, une seule source : cours/aeronef.
 */
import { BoutonFiche } from '../components/BoutonFiche';
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { AC, FAMILLES, TYPES, item, lieu, type Ac, type Item } from '../cours/aeronef/donnees';
import { ECRANS, VOLS, docs, type Doc } from '../cours/aeronef/ordre';
import { AVANT, Z5, autres, etat, ou, pareil, planche, sansUsage, toutes, usages, vol, zone5, type Pas } from '../cours/aeronef/fonctions';
import { NIV, PORTE, PROT, garde } from '../cours/aeronef/gardes';
import { say, stopSay } from '../cours/pro/outils';
import { AIRCRAFT_IMAGES } from '../aircraftImages';

const MODES: [string, string][] = [['zones', 'Zones et commandes'], ['checklist', 'Check-list et documents'], ['organigramme', 'Organigramme'], ['auto', 'Vol automatique']];
const url = (a: string, m = 'zones', x?: string | number) => `#/cours/commandes/${a}/${m}${x != null ? ':' + x : ''}`;
const du = (a: Ac) => (/^[AEIOUH]/.test(a.n) ? `de l'${a.n}` : `du ${a.n}`), dans = (a: Ac) => (/^[AEIOUH]/.test(a.n) ? `dans l'${a.n}` : `dans le ${a.n}`), et = (a: Ac) => (/^[AEIOUH]/.test(a.n) ? `l'${a.n}` : `le ${a.n}`);
const noms = (L: Item[]) => L.map((i) => i.n).join(', ');

/** Un geste vu de près : le morceau d'image où se trouve la commande. */
function Mini({ a, i, grand }: { a: Ac; i: Item; grand?: boolean }) {
  const o = ou(a, i), P = o && planche(a, o.z), p = o?.p; if (!p || !P) return <span className={'bm-mini sans t-' + i.type} aria-hidden="true"><span className="ae-ic" /></span>;
  const cote = Math.max(p.w * P.w, p.h * P.h, 40) * 1.7, w = Math.min(1, cote / P.w), h = Math.min(1, cote / P.h), x = Math.min(1 - w, Math.max(0, p.x + p.w / 2 - w / 2)), y = Math.min(1 - h, Math.max(0, p.y + p.h / 2 - h / 2));
  return <span className={'bm-mini' + (grand ? ' grand' : '')} aria-hidden="true" style={{ backgroundImage: `url(${P.src})`, backgroundSize: `${100 / w}% ${100 / h}%`, backgroundPosition: `${w < 1 ? (x / (1 - w)) * 100 : 0}% ${h < 1 ? (y / (1 - h)) * 100 : 0}%` }} />;
}
/** Image d'une zone ; chaque commande dont la place est connue se touche sur l'image. */
function Image({ a, z, sel, choisir, faits }: { a: Ac; z: number; sel?: string[]; choisir?: (id: string) => void; faits?: Set<string> }) {
  const P = planche(a, z), box = useRef<HTMLDivElement>(null), s0 = sel?.join();
  useEffect(() => { const c = box.current, b = c?.querySelector<HTMLElement>('.bm-pt.sel'); if (c && b && c.scrollWidth > c.clientWidth) c.scrollTo({ left: b.offsetLeft - c.clientWidth / 2, behavior: 'smooth' }); }, [s0, z, a.id]);
  if (!P) return <p className="ae-vide">Image en préparation pour cette zone.</p>;
  return <div className="bm-imgs" ref={box} tabIndex={0} aria-label={`${Z5[z][0]} : image à faire glisser`}><div className={'bm-img z' + z}><img src={P.src} width={P.w} height={P.h} alt={`${Z5[z][0]} ${du(a)}`} />
    {P.pts.map((p, k) => { const i = item(a, p.id); if (!i) return null; const on = sel?.includes(p.id); return <button key={k} type="button" tabIndex={-1} className={'bm-pt' + (on ? ' sel' : '') + (faits?.has(p.id) ? ' fait' : '')} style={{ left: p.x * 100 + '%', top: p.y * 100 + '%', width: p.w * 100 + '%', height: p.h * 100 + '%' }} title={i.n} aria-label={i.n} onClick={() => choisir?.(p.id)} />; })}</div></div>;
}
/** Le poste déplié : les cinq zones d'un coup d'œil. */
function Deplie({ a, z, setZ }: { a: Ac; z: number; setZ: (z: number) => void }) {
  return <div className="bm-dep" role="group" aria-label="Les cinq zones du poste">{[1, 3, 4, 2, 5].map((k) => { const P = planche(a, k), n = toutes(a).filter((i) => zone5(i) === k).length; return <button key={k} type="button" className={'bm-dz d' + k} aria-pressed={z === k} onClick={() => setZ(k)}>{P && <img src={P.src} alt="" loading="lazy" />}<span><b>{k}</b> {Z5[k][0]} <small>{n}</small></span></button>; })}</div>;
}
/** La ligne du vol : tout en haut du chapitre, de la salle de préparation au parking. */
function Ligne({ a, f, setF, id, choisir }: { a: Ac; f: number; setF: (f: number) => void; id?: string; choisir: (id: string, n: number) => void }) {
  const V = vol(a), bande = useRef<HTMLDivElement>(null);
  useEffect(() => { const b = bande.current?.querySelector<HTMLElement>('[aria-pressed=true]'), c = bande.current; if (b && c) c.scrollTo({ left: b.offsetLeft - 40, behavior: 'smooth' }); }, [f, a.id]);
  return <section className="bm-ligne" aria-label="La ligne du vol"><h2>La ligne du vol</h2><div className="bm-bande" ref={bande}>
      {AVANT.map((p, k) => <button key={p.n} type="button" className="av" aria-pressed={f === -2 + k} onClick={() => setF(-2 + k)}>{p.n}</button>)}
      {a.ordre.map((p, k) => <button key={k} type="button" aria-pressed={f === k} onClick={() => setF(k)}><b>{k + 1}</b> {p.n}</button>)}</div>
    {f < 0 ? <ul className="bm-docs">{AVANT[f + 2].l.map(([n, d, h]) => <li key={n}><a href={h}><b>{n}</b> <small>{d}</small></a></li>)}</ul>
      : <><p className="bm-pq">{a.ordre[f].pq}</p><ol className="bm-gestes">{V.filter((p) => p.f === f).map((p, k) => <li key={p.n}><button type="button" className={p.L.some((i) => i.id === id) ? 'sel' : ''} onClick={() => choisir(p.L[0].id, p.n)}><b>{k + 1}</b><Mini a={a} i={p.L[0]} /><span>{noms(p.L)}</span></button></li>)}</ol></>}</section>;
}
function Ecran({ e, D, jusqua, V }: { e: Pas; D: Record<string, Doc>; jusqua: number; V: Pas[] }) {
  const ec = e.e.ecr && ECRANS[e.e.ecr[0]]; if (!ec) return null;
  const R = Object.fromEntries(V.slice(0, jusqua + 1).filter((q) => q.e.ecr?.[0] === e.e.ecr![0] && q.e.doc).map((q) => [q.e.ecr![1], D[q.e.doc![0]].l.find((l) => l[0] === q.e.doc![1])?.[2] || '']));
  return <div className="ae-ecr"><h4>{ec.t}</h4><table><tbody>{ec.c.map(([k, l]) => <tr key={k} className={e.e.ecr![1] === k ? 'sel' : ''}><th>{l}</th><td>{R[k] || '□□□□'}</td></tr>)}</tbody></table></div>;
}
const champ = (D: Record<string, Doc>, p: Pas) => { const d = p.e.doc && D[p.e.doc[0]], l = d && d.l.find((x) => x[0] === p.e.doc![1]); return d && l ? { d, l } : undefined; };
/** Le geste d'avant, celui d'après, et les deux plus loin. */
function Suite({ a, p, choisir }: { a: Ac; p: Pas; choisir: (id: string, n: number) => void }) {
  const V = vol(a), D = docs(VOLS[a.id]);
  const ol = useRef<HTMLOListElement>(null); useEffect(() => { const c = ol.current, b = c?.querySelector<HTMLElement>('.ici'); if (c && b) c.scrollLeft = b.offsetLeft - c.offsetLeft - (c.clientWidth - b.offsetWidth) / 2; }, [p.n]);
  return <ol className="bm-suite" ref={ol}>{([[-2, 'Encore avant'], [-1, 'Juste avant'], [0, 'Maintenant'], [1, 'Juste après'], [2, 'Ensuite']] as [number, string][]).map(([d, t]) => { const q = V[p.n + d]; if (!q) return <li key={d} className="vide"><small>{t}</small><span>{d < 0 ? 'Début du vol' : 'Fin du vol'}</span></li>; const i = q.L[0], c = champ(D, q);
    return <li key={d} className={d ? '' : 'ici'}><button type="button" onClick={() => choisir(i.id, q.n)} disabled={!d}><small>{t}{q.f !== p.f && ` · ${q.phase}`}</small><Mini a={a} i={i} /><b>{noms(q.L)}</b><span>{q.e.geste}</span>{q.e.ecr && <em>Écran à remplir : {ECRANS[q.e.ecr[0]]?.t}</em>}{c && <em>Document : {c.d.t}</em>}</button></li>; })}</ol>;
}
function Fiche({ a, i, pas, choisir }: { a: Ac; i: Item; pas?: number; choisir: (id: string, n?: number) => void }) {
  const U = usages(a, i.id), p = U.find((q) => q.n === pas) || U[0], g = garde(a.id, i.id), sans = sansUsage(a, i.id), D = docs(VOLS[a.id]), V = vol(a), c = p && champ(D, p);
  const S = p ? sans : a.ordre.map((x, f) => ({ n: x.n, f }));
  const [tente, setTente] = useState(false);
  return <article className="bm-fiche" aria-live="polite">
    <header><Mini a={a} i={i} grand /><div><h3>{i.n}</h3><p>{TYPES[i.type]} · zone {zone5(i)}, {Z5[zone5(i)][0].toLowerCase()} · panneau « {i.pan} »{i.deux && ' · le même des deux côtés'}</p></div></header>
    <p className="bm-sert"><b>À quoi ça sert :</b> {i.sert}. {i.act && <><b>Action :</b> {i.act}{i.eff && <> → {i.eff}</>}.</>}</p>
    <section className="bm-vert"><h4>Procédure officielle, simplifiée : quand s'en servir</h4>
      {p ? <><p>Tu l'utilises pendant la phase <b>« {p.phase} »</b> ({p.e.qui}) : {p.e.geste}.</p>
        {U.length > 1 && <div className="ae-f" role="group" aria-label="Autres moments">{U.map((q) => <button key={q.n} type="button" aria-pressed={q.n === p.n} onClick={() => choisir(i.id, q.n)}>{q.phase}{U.filter((x) => x.f === q.f).length > 1 && ` ${U.filter((x) => x.f === q.f).indexOf(q) + 1}`}</button>)}</div>}
        {c && <p className="bm-lie"><b>Document lié :</b> {c.d.t} ({c.d.de}). On y lit <b>{c.l[1]} : {c.l[2]}</b>{p.e.ecr ? ', à recopier dans l\'écran.' : '.'}</p>}
        <Ecran e={p} D={D} V={V} jusqua={p.n} /><Suite a={a} p={p} choisir={choisir} /></>
        : <p>Il ne sert pas dans un vol normal. On n'y touche que si une alarme, une check-list ou un essai au sol le demande.</p>}</section>
    {g && <section className={'bm-rouge n' + g.niv}><h4>À ne pas faire <small>{NIV[g.niv]}</small></h4><p><b>Quand ne pas y toucher :</b> {g.quand}.</p>
      {S.length > 0 && <p className="bm-ph">Étapes où l'on n'y touche pas : {S.map((x) => <span key={x.f}>{x.n}</span>)}</p>}
      {!tente ? <button type="button" className="bm-tente" onClick={() => setTente(true)}>Et si tu y touchais quand même ?</button> : <dl><dt>Ce qui se passe</dt><dd>{g.si}.</dd><dt>{PROT[g.prot]}</dt>{g.protTxt !== 'Aucun blocage' && <dd>{g.protTxt}.</dd>}<dt>Et si c'était possible jusqu'au bout ?</dt><dd>{g.maisSi}.</dd></dl>}</section>}
    <section className="bm-comp"><h4>Et dans les autres appareils ?</h4><ul>{autres(a).map((b) => { const r = pareil(a, i, b); return <li key={b.id} className={r.sorte}><b>{b.n}</b> {r.sorte === 'meme' ? 'le même.' : r.sorte === 'absent' ? 'n\'existe pas.' : <>ici tu utiliserais plutôt {r.L.map((x, n) => <a key={x.id} href={url(b.id, 'zones', x.id)}>{n > 0 && ', '}{x.n}</a>)}.</>}</li>; })}</ul></section>
    <p className="bm-bas"><a href={`#/cours/aeronef/${a.id}/equipements:${i.id}`}>Voir la pièce qui bouge</a> <span>{lieu(i)}</span></p>
  </article>;
}
/** Deux appareils côte à côte : ce qui est propre à l'un, ce qui change, ce qui est propre à l'autre. */
function Comparer({ a }: { a: Ac }) {
  const [b, setB] = useState(''), B = b ? AC[b] : undefined;
  const R = useMemo(() => (B ? { seul: toutes(a).filter((i) => pareil(a, i, B).sorte === 'absent'), autre: toutes(a).filter((i) => pareil(a, i, B).sorte === 'autre'), seulB: toutes(B).filter((i) => pareil(B, i, a).sorte === 'absent') } : null), [a, B]);
  return <section className="bm-cmp"><h2>Ce qui change d'un appareil à l'autre</h2><label>Comparer {et(a)} avec <select value={b} onChange={(e) => setB(e.target.value)}><option value="">Choisir un appareil</option>{autres(a).map((x) => <option key={x.id} value={x.id}>{x.n}</option>)}</select></label>
    {R && B && <div className="bm-3"><section className="absent"><h3>Seulement {dans(a)} <b>{R.seul.length}</b></h3><ul>{R.seul.map((i) => <li key={i.id}><a href={url(a.id, 'zones', i.id)}>{i.n}</a></li>)}</ul></section>
      <section className="autre"><h3>Même travail, autre commande <b>{R.autre.length}</b></h3><ul>{R.autre.map((i) => <li key={i.id}><a href={url(a.id, 'zones', i.id)}>{i.n}</a> → {pareil(a, i, B).L.map((x) => x.n).join(', ')}</li>)}</ul></section>
      <section className="seulb"><h3>Seulement {dans(B)} <b>{R.seulB.length}</b></h3><ul>{R.seulB.map((i) => <li key={i.id}><a href={url(B.id, 'zones', i.id)}>{i.n}</a></li>)}</ul></section></div>}</section>;
}
function Zones({ a, dep }: { a: Ac; dep?: string }) {
  const i0 = dep ? item(a, dep) : undefined, [z, setZ] = useState(i0 ? zone5(i0) : 1), [id, setId] = useState(i0?.id || ''), [pas, setPas] = useState<number | undefined>(i0 && usages(a, i0.id)[0]?.n), [f, setF] = useState(i0 ? usages(a, i0.id)[0]?.f ?? 0 : 0), fi = useRef<HTMLDivElement>(null), i = id ? item(a, id) : undefined;
  const choisir = (x: string, n?: number) => { const q = item(a, x); if (!q) return; setId(x); setZ(zone5(q)); const u = n ?? usages(a, x)[0]?.n; setPas(u); if (u != null) setF(vol(a)[u].f); if (n == null || innerWidth < 1000) setTimeout(() => fi.current?.scrollIntoView({ block: 'start', behavior: 'smooth' }), 60); };
  useEffect(() => { if (i0) setTimeout(() => fi.current?.scrollIntoView({ block: 'start' }), 200); }, []);   // eslint-disable-line react-hooks/exhaustive-deps
  const Pn = a.pans.map((p) => ({ n: p.n, L: p.items.filter((x) => x.zone < 6 && zone5(x) === z) })).filter((p) => p.L.length);
  return <><Ligne a={a} f={f} setF={setF} id={id} choisir={choisir} />
    <Deplie a={a} z={z} setZ={(k) => { setZ(k); setId(''); }} />
    <div className="bm-duo z"><section className="bm-zone"><h2><b>{z}</b> {Z5[z][0]} {du(a)} <small>{Z5[z][1]}</small></h2>
        <Image a={a} z={z} sel={id ? [id] : undefined} choisir={choisir} /><p className="ae-aide">{planche(a, z)?.pts.length ? 'Touche une commande sur l\'image, ou choisis son nom.' : 'Choisis une commande par son nom.'}</p>
</section>
      <details className="bm-noms" open={innerWidth > 900 || !planche(a, z)?.pts.length}><summary>Toutes les commandes de cette zone, par leur nom</summary>{Pn.map((p) => <section key={p.n} className="ae-pan"><h4>{p.n}</h4><div className="ae-g">{p.L.map((x) => <button key={x.id} type="button" className={`ae-b t-${x.type}${x.id === id ? ' sel' : ''}`} aria-pressed={x.id === id} onClick={() => choisir(x.id)}><span className="ae-ic" aria-hidden="true" /><span>{x.n}</span></button>)}</div></section>)}</details>
      <div className="bm-dr" ref={fi}>{i ? <Fiche key={i.id} a={a} i={i} pas={pas} choisir={choisir} /> : <p className="ae-vide">Choisis un bouton, une manette ou un écran : sa fiche s'ouvre ici.</p>}</div></div>
    <Comparer a={a} /></>;
}
/** Un document à gauche, les commandes et les écrans qui en dépendent à droite. */
function Checklist({ a, dep }: { a: Ac; dep?: number }) {
  const [f, setF] = useState(dep || 0), [n, setN] = useState(0), V = vol(a), P = V.filter((p) => p.f === f), D = docs(VOLS[a.id]), p = P[Math.min(n, P.length - 1)], c = champ(D, p), T = [...new Set(P.filter((q) => q.e.doc).map((q) => q.e.doc![0]))], [vu, setVu] = useState<Set<number>>(new Set());
  const faire = (k: number) => { setN(k); setVu(new Set([...vu, P[k].n])); };
  return <><p className="ae-aide">Pour chaque étape : le document, puis le bouton, la manette ou l'écran qui va avec. Vol d'exemple : {VOLS[a.id].deN} → {VOLS[a.id].aN}. À ne pas utiliser en vol réel.</p>
    <nav className="ae-ph-n" aria-label="Étapes du vol">{a.ordre.map((q, k) => <button key={k} type="button" aria-pressed={k === f} onClick={() => { setF(k); setN(0); }}><b>{k + 1}</b> {q.n}</button>)}</nav>
    <div className="bm-duo ck"><section className="bm-papier"><h2>{c ? c.d.t : 'Check-list'}</h2>
        {c ? <div className="ae-doc"><header><b>{c.d.t}</b><small>{c.d.de}</small></header><table><tbody>{c.d.l.map(([k, l, v]) => <tr key={k} className={k === c.l[0] ? 'sel' : ''}><th>{l}</th><td>{v}</td></tr>)}</tbody></table><small>Exemple pédagogique</small></div> : <p className="ae-vide">Ce geste se fait de mémoire. La check-list sert à vérifier ensuite qu'il a été fait.</p>}
        <p className="bm-dt">{T.length ? <>Documents de cette étape : {T.map((t) => D[t].t).join(', ')}.</> : 'Aucune valeur à recopier dans cette étape.'}</p></section>
      <section><h2>{noms(p.L)}</h2><Ecran e={p} D={D} V={V} jusqua={p.n} /><Image a={a} z={ou(a, p.L[0])?.z || zone5(p.L[0])} sel={p.L.map((i) => i.id)} /><p className="bm-lie"><b>À faire :</b> {p.e.geste}{c && <> → <b>{c.l[2]}</b></>}. <a href={url(a.id, 'zones', p.L[0].id)}>Quand ne pas y toucher ?</a></p></section></div>
    <table className="bm-tab"><caption>Check-list : {a.ordre[f].n}</caption><thead><tr><th>Fait</th><th>Document</th><th aria-label="relié à">⟷</th><th>Commande ou écran</th><th>Geste</th></tr></thead><tbody>{P.map((q, k) => { const x = champ(D, q); return <tr key={q.n} className={(k === n ? 'sel' : '') + (vu.has(q.n) ? ' fait' : '')} onClick={() => faire(k)}><td className="n"><button type="button" aria-label={`Geste ${k + 1}`} aria-pressed={vu.has(q.n)}>{vu.has(q.n) ? '✓' : k + 1}</button></td><td data-l="Document">{x ? <><b>{x.d.t}</b><small>{x.l[1]} : {x.l[2]}</small></> : <small>de mémoire</small>}</td><td className="f">⟷</td><td className="bm-c" data-l="Commande ou écran"><Mini a={a} i={q.L[0]} /><span><b>{noms(q.L)}</b>{q.e.ecr && <small>{ECRANS[q.e.ecr[0]]?.t}</small>}</span></td><td data-l="Geste">{q.e.geste}</td></tr>; })}</tbody></table></>;
}
/** Qui va avec quoi : document ↔ information ↔ commande ↔ étape. */
function Organigramme({ a }: { a: Ac }) {
  const V = vol(a), D = docs(VOLS[a.id]), Dl = useMemo(() => V.filter((p) => p.e.doc && champ(D, p)), [a]), [s, setS] = useState<{ t: 'd' | 'c' | 'e'; v: string }>({ t: 'd', v: Dl[0]?.e.doc![0] || '' }), box = useRef<HTMLDivElement>(null), [tr, setTr] = useState<string[]>([]);   // eslint-disable-line react-hooks/exhaustive-deps
  const de = (p: Pas) => ({ d: p.e.doc![0], c: p.L[0].id, e: String(p.f) }), S = Dl.filter((p) => de(p)[s.t] === s.v), on = (t: 'd' | 'c' | 'e', v: string) => S.some((p) => de(p)[t] === v), uni = (L: string[]) => [...new Set(L)];
  useLayoutEffect(() => { const c = box.current; if (!c) return; const calc = () => { const o = c.getBoundingClientRect(), pos = (t: string, v: string) => c.querySelector(`[data-${t}="${v}"]`)?.getBoundingClientRect(), L = new Set<string>(); S.forEach((p) => { const q = de(p), A = pos('d', q.d), B = pos('c', q.c), E = pos('e', q.e); ([[A, B], [B, E]] as const).forEach(([x, y]) => { if (!x || !y) return; const x1 = x.right - o.left, y1 = x.top + x.height / 2 - o.top, x2 = y.left - o.left, y2 = y.top + y.height / 2 - o.top, m = (x1 + x2) / 2; L.add(`M${x1} ${y1} C ${m} ${y1}, ${m} ${y2}, ${x2} ${y2}`); }); }); setTr([...L]); }; calc(); const r = new ResizeObserver(calc); r.observe(c); return () => r.disconnect(); }, [s, a.id]);   // eslint-disable-line react-hooks/exhaustive-deps
  const B = ({ t, v, n }: { t: 'd' | 'c' | 'e'; v: string; n: string }) => <button type="button" data-d={t === 'd' ? v : undefined} data-c={t === 'c' ? v : undefined} data-e={t === 'e' ? v : undefined} className={on(t, v) ? 'on' : ''} aria-pressed={s.t === t && s.v === v} onClick={() => setS({ t, v })}>{n}</button>;
  return <><p className="ae-aide">Touche un document, une commande ou une étape : les liens s'allument. Le tableau dessous dit quoi faire, quand, et quand ne pas y toucher.</p>
    <div className="bm-org" ref={box}><div><h2>Document</h2>{uni(Dl.map((p) => p.e.doc![0])).map((d) => <B key={d} t="d" v={d} n={D[d].t} />)}</div><div><h2>Commande ou écran</h2>{uni(Dl.map((p) => p.L[0].id)).map((c) => <B key={c} t="c" v={c} n={item(a, c)!.n} />)}</div><div><h2>Étape du vol</h2>{uni(Dl.map((p) => String(p.f))).map((e) => <B key={e} t="e" v={e} n={a.ordre[+e].n} />)}</div><svg aria-hidden="true">{tr.map((d) => <path key={d} d={d} />)}</svg></div>
    <div className="bm-dfl"><table className="bm-tab"><thead><tr><th>Document</th><th>Information</th><th>Commande ou écran</th><th>Étape</th><th>Quand le faire</th><th>Quand ne pas y toucher</th></tr></thead><tbody>{S.map((p) => { const c = champ(D, p)!; return <tr key={p.n}><td data-l="Document">{c.d.t}</td><td data-l="Information"><b>{c.l[1]}</b><small>{c.l[2]}</small></td><td data-l="Commande ou écran"><a href={url(a.id, 'zones', p.L[0].id)}>{noms(p.L)}</a>{p.e.ecr && <small>{ECRANS[p.e.ecr[0]]?.t}</small>}</td><td data-l="Étape">{p.phase}</td><td className="v" data-l="Quand le faire">{p.e.geste}</td><td className="r" data-l="Quand ne pas y toucher">{garde(a.id, p.L[0].id)?.quand}</td></tr>; })}</tbody></table></div></>;
}
let ctx: AudioContext | null = null;
/** Un déclic pour un bouton, un bruit plus grave pour une manette, un petit « bip » pour un écran. */
function bruit(i: Item) { try { ctx ||= new AudioContext(); const t = ctx.currentTime, o = ctx.createOscillator(), g = ctx.createGain(), e = i.type === 'e' || i.type === 'v', l = i.type === 'l' || i.type === 'c'; o.type = e ? 'sine' : 'square'; o.frequency.setValueAtTime(e ? 880 : l ? 90 : 210, t); o.frequency.exponentialRampToValueAtTime(e ? 860 : 55, t + (l ? 0.22 : 0.05)); g.gain.setValueAtTime(e ? 0.06 : 0.12, t); g.gain.exponentialRampToValueAtTime(0.0001, t + (e ? 0.14 : l ? 0.26 : 0.07)); o.connect(g).connect(ctx.destination); o.start(t); o.stop(t + 0.3); } catch { /* pas de son */ } }
const PISTE = [[4, 74, 0], [22, 74, 0], [34, 66, -14], [46, 40, -16], [58, 24, 0], [72, 42, 12], [86, 74, 0], [96, 74, 0]];
function Auto({ a }: { a: Ac }) {
  const V = vol(a), [n, setN] = useState(0), [joue, setJoue] = useState(false), [vit, setVit] = useState(1), [son, setSon] = useState(true), p = V[n], z = ou(a, p.L[0])?.z || zone5(p.L[0]), D = docs(VOLS[a.id]), c = champ(D, p), [et, k] = etat(p.phase), fini = n === V.length - 1, ann = `${p.phase}. ${p.L[0].type === 'e' || p.L[0].type === 'v' ? 'Regarde' : p.L[0].type === 'l' || p.L[0].type === 'c' ? 'Actionne' : 'Appuie sur'} ${noms(p.L.slice(0, 2))}`;
  const faits = useMemo(() => new Set(V.slice(0, n).flatMap((q) => q.e.ids)), [V, n]), zones = [1, 2, 3, 4, 5].map((q) => { const T = new Set(V.filter((x) => zone5(x.L[0]) === q).flatMap((x) => x.e.ids)); return { q, t: T.size, f: [...T].filter((x) => faits.has(x)).length }; });
  useEffect(() => { if (!joue) return; let fin = false; const m: ReturnType<typeof setTimeout>[] = []; const min = 3200 / vit; bruit(p.L[0]); const suite = () => { if (fin) return; fin = true; if (fini) setJoue(false); else setN(n + 1); };
    if (son) { const t0 = Date.now(); say([ann], () => { m.push(setTimeout(suite, Math.max(300, min - (Date.now() - t0)))); }); m.push(setTimeout(suite, 14000 / vit)); } else m.push(setTimeout(suite, min));
    return () => { fin = true; m.forEach(clearTimeout); stopSay(); }; }, [joue, n, vit, son]);   // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => () => stopSay(), []);
  const [x, y, r] = PISTE[k], hel = a.fam === 'helico';
  return <section className="bm-auto"><p className="ae-aide">Tout le vol, geste après geste, sans simulateur. Appuie sur Lancer et regarde.</p>
    <div className="bm-cmd"><button type="button" className="p" onClick={() => { if (fini && !joue) setN(0); setJoue(!joue); }}>{joue ? '❚❚ Pause' : fini ? '↺ Recommencer' : '▶ Lancer la procédure automatique'}</button><button type="button" onClick={() => setN(Math.max(0, n - 1))} aria-label="Geste précédent">←</button><button type="button" onClick={() => setN(Math.min(V.length - 1, n + 1))} aria-label="Geste suivant">→</button><button type="button" aria-pressed={son} onClick={() => setSon(!son)}>{son ? '🔊 Voix' : '🔇 Muet'}</button><label>Vitesse <select value={vit} onChange={(e) => setVit(+e.target.value)}><option value={0.7}>Lente</option><option value={1}>Normale</option><option value={2}>Rapide</option></select></label></div>
    <div className="bm-ciel" role="img" aria-label={et}><i className="sol" /><span className={'av' + (joue ? ' va' : '')} style={{ left: x + '%', top: y + '%', transform: `translate(-50%,-50%) rotate(${r}deg)` }}>{hel ? '🚁' : '✈'}</span><b>{p.phase}</b></div>
    <progress max={V.length} value={n + 1} aria-label="Avancement du vol" /><p className="bm-ann" aria-live="polite"><small>{p.phase.toUpperCase()} · geste {n + 1} sur {V.length} · {p.e.qui}</small><strong>{p.L[0].type === 'e' || p.L[0].type === 'v' ? 'REGARDER' : p.L[0].type === 'l' || p.L[0].type === 'c' ? 'ACTIONNER' : 'POUSSER LE BOUTON'} « {noms(p.L)} »</strong><span>{p.e.geste}</span></p>
    <div className="bm-duo ck"><div key={p.n + a.id} className="bm-vif"><Image a={a} z={z} sel={p.L.map((i) => i.id)} faits={faits} /></div><div><div className="bm-gros"><Mini a={a} i={p.L[0]} grand /><b>{p.L[0].n}</b></div><Ecran e={p} D={D} V={V} jusqua={n} />{c && <p className="bm-lie"><b>{c.d.t}</b> : {c.l[1]} = <b>{c.l[2]}</b></p>}<p className="bm-okv" role="status">✓ {nomFait(p)}. {et}.</p></div></div>
    <ul className="bm-prog">{zones.map((q) => <li key={q.q} className={q.f === q.t ? 'ok' : ''}><b>{q.q}</b> {Z5[q.q][0]} <small>{q.f}/{q.t}</small></li>)}</ul>
    {fini && <p className="bm-fin">Vol terminé. Les autres commandes du poste ne servent qu'en cas de panne ou d'essai : tu les retrouves, avec leur mise en garde, dans « Zones et commandes ».</p>}</section>;
}
const nomFait = (p: Pas) => { const i = p.L[0], m = i.act.split(/[ ,(]/)[0]; return i.eff && m && m === m.toUpperCase() && m.length > 1 && p.e.geste.includes(m) ? `${i.n} : ${i.eff}` : 'C\'est fait'; };

export function Commandes({ ac, mode }: { ac?: string; mode?: string }) {
  const a = ac ? AC[ac] : undefined, [m, dep] = (mode ? decodeURIComponent(mode) : 'zones').split(':');
  useEffect(() => { document.title = (a ? a.n + ' : ' : '') + 'boutons, manettes et écrans — Cockpit School'; }, [a]);
  if (!a) return <section className="page ae bm"><p className="crumb"><a href="#/cours">Cours</a> › Boutons, manettes et écrans</p><h1>Boutons, manettes et écrans</h1>
    <p className="lead">Chaque commande du poste : à quoi elle sert, à quel moment on s'en sert, ce qu'on a touché avant, ce qu'on touchera après. Et surtout : quand il ne faut pas y toucher.</p>
    <section className="bm-porte"><h2>{PORTE.q}</h2><p className="b">{PORTE.bloc}</p><p className="r">{PORTE.mais}</p><p>{PORTE.vrai} <small>Sources : {PORTE.src.map(([t, u], k) => <span key={u}>{k > 0 && ', '}<a href={u} target="_blank" rel="noopener noreferrer">{t}</a></span>)}.</small></p><p>Dans ce chapitre, chaque commande a sa réponse à la même question : « et si je la touchais au mauvais moment ? »</p></section>
    {FAMILLES.map(([f, t, d]) => <section key={f} className="ae-fam"><h2>{t}</h2><p>{d}</p><div className="ae-cartes">{Object.values(AC).filter((x) => x.fam === f).map((x) => <a key={x.id} href={url(x.id)}><img src={planche(x, 4)?.src || AIRCRAFT_IMAGES[x.id]} alt="" loading="lazy" /><b>{x.n}</b><small>{toutes(x).length} commandes et écrans, {vol(x).length} gestes</small></a>)}</div></section>)}</section>;
  return <section className="page ae bm" key={a.id}><p className="crumb"><a href="#/cours">Cours</a> › <a href="#/cours/commandes">Boutons, manettes et écrans</a> › {a.n}</p><h1>{a.n} : boutons, manettes et écrans</h1><p><BoutonFiche a={a.id} /></p>
    <nav className="bm-ac" aria-label="Choisir l'appareil">{Object.values(AC).map((x) => <a key={x.id} href={url(x.id, m)} aria-current={x.id === a.id ? 'page' : undefined}>{x.n}</a>)}</nav>
    <nav className="ae-m" aria-label="Parties du chapitre">{MODES.map(([k, t]) => <a key={k} href={url(a.id, k)} aria-current={m === k ? 'page' : undefined}>{t}</a>)}</nav>
    {m === 'checklist' ? <Checklist key={'k' + dep} a={a} dep={+(dep || 0)} /> : m === 'organigramme' ? <Organigramme a={a} /> : m === 'auto' ? <Auto a={a} /> : <Zones key={'z' + dep} a={a} dep={dep} />}
    <p className="bm-src">Fonctions décrites d'après les principes publics de chaque appareil. Vol d'exemple simulé. Les détails changent selon la version et la compagnie : avant tout vol réel, seul le manuel de l'appareil fait foi.</p></section>;
}
