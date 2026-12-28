/**
 * COURS « Présentation générale de l'aéronef » (schéma et consignes de l'auteur, 26/12/2026, 12 h 02 à 12 h 27).
 *  Vues (générale, avant, milieu, arrière, gauche, droite, dessus, dessous) → Partie 1 : poste (cadre 1 équipements, cadre 2 visualisateur, cadre 3 sens inverse)
 *  → Partie 2 : cabine → Dernière partie : « Dans l'ordre réel », avec le document à côté de l'écran. Les zones 1 à 5 sont un ordre de présentation, pas un ordre d'action.
 */
import { BoutonFiche } from '../components/BoutonFiche';
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { AC, FAMILLES, TYPES, ZONES, item, items, lieu, parPiece, type Ac, type Item } from '../cours/aeronef/donnees';
import { ORIGINES } from '../cours/aeronef/origines';
import { ECRANS, VOLS, volParcours, docs } from '../cours/aeronef/ordre';
import { SimPhase } from './PlanVol';
import { Structures } from '../cours/aeronef/Structures';
import { Coupes } from '../cours/aeronef/Coupes';
import { Visualisateur } from '../cours/aeronef/Visualisateur';
import { AIRCRAFT_IMAGES } from '../aircraftImages';

const MODES: [string, string][] = [['vues', 'Vues de l\'appareil'], ['equipements', 'Partie 1 · Poste de pilotage'], ['inverse', 'De la pièce au bouton'], ['cabine', 'Partie 2 · Cabine'], ['coupes', 'Coupes, couches et scanner'], ['structures', 'Structures, vue éclatée'], ['ordre', 'Dans l\'ordre réel']];
const cle = (a: string) => 'cs-aeronef-' + a;
const lus = (a: string): string[] => { try { return JSON.parse(localStorage.getItem(cle(a)) || '[]'); } catch { return []; } };

function Bouton({ i, sel, rouge, num, vu, onClick }: { i: Item; sel?: boolean; rouge?: boolean; num?: number[]; vu?: boolean; onClick?: () => void }) {
  return (
    <button type="button" className={`ae-b t-${i.type}${sel ? ' sel' : ''}${rouge ? ' rouge' : ''}${vu ? ' vu' : ''}`} data-id={i.id} aria-pressed={!!sel} onClick={onClick}>
      <span className="ae-ic" aria-hidden="true" /><span className="ae-n">{i.n}</span>{num && num.length > 0 && <b className="ae-num">{num.join(' · ')}</b>}
    </button>);
}
function Zone({ a, z, sel, rouge, nums, vus, choisir, filtre }: { a: Ac; z: number; sel?: string; rouge?: Set<string>; nums?: Record<string, number[]>; vus?: Set<string>; choisir?: (id: string) => void; filtre?: (i: Item) => boolean }) {
  const pans = a.pans.filter((p) => p.zone === z).map((p) => ({ ...p, items: filtre ? p.items.filter(filtre) : p.items })).filter((p) => p.items.length);
  if (!pans.length) return <p className="ae-vide">Aucun équipement de ce type dans cette zone.</p>;
  return <div className={'ae-zone z' + z}>{pans.map((p) => (
    <section key={p.n} className="ae-pan"><h4>{p.n}{p.deux && <small> commandant et copilote</small>}</h4><div className="ae-g">{p.items.map((i) => <Bouton key={i.id} i={i} sel={sel === i.id} rouge={rouge?.has(i.id)} num={nums?.[i.id]} vu={vus?.has(i.id)} onClick={choisir ? () => choisir(i.id) : undefined} />)}</div></section>))}</div>;
}
/** Photo du poste avec les zones 1 à 5 ; sans photo libre, plan dessiné. */
function Poste({ a, z, setZ, rouges }: { a: Ac; z: number; setZ: (z: number) => void; rouges?: Set<number> }) {
  const [ko, setKo] = useState(false), ph = a.photo;
  return (
    <figure className="ae-poste">
      <div className={'ae-ph' + (ph && !ko ? '' : ' plan')}>
        {ph && !ko ? <img src={ph.src} alt={`Poste de pilotage du ${a.n}`} onError={() => setKo(true)} /> : null}
        {(ph && !ko ? ph.z : ([[1, 25, 2, 50, 20], [2, 18, 26, 64, 10], [3, 14, 40, 72, 24], [4, 0, 46, 12, 34], [4, 88, 46, 12, 34], [5, 38, 68, 24, 30]] as [number, number, number, number, number][])).map(([k, x, y, l, h], n) => (
          <button key={n} type="button" className={'ae-hz' + (k === z ? ' sel' : '') + (rouges?.has(k) ? ' rouge' : '')} style={{ left: x + '%', top: y + '%', width: l + '%', height: h + '%' }} aria-label={`Zone ${k} : ${ZONES[k]}`} onClick={() => setZ(k)}><b>{k}</b></button>))}
      </div>
      <figcaption>{ph && !ko ? <>Photo : {ph.auteur}, <a href={ph.url} target="_blank" rel="noreferrer">{ph.lic}, Wikimedia Commons</a>, réduite. {ph.note}</> : <>Plan dessiné : aucune photo libre de droits trouvée pour ce poste.</>}</figcaption>
    </figure>);
}
function Fiche({ a, i, on, agir }: { a: Ac; i: Item; on: boolean; agir: () => void }) {
  const o = i.orig ? ORIGINES[i.orig] : undefined;
  return (
    <article className="ae-fiche" aria-live="polite">
      <h3>{i.n}</h3><p className="ae-type">{TYPES[i.type]}</p>
      <dl>
        <dt>Placé où</dt><dd>{lieu(i)}</dd>
        <dt>Sert à</dt><dd>{i.sert}</dd>
        <dt>Action</dt><dd>{i.act}{i.eff && <> <b className="ae-fl">→</b> {i.eff}</>}</dd>
        <dt>Agit sur</dt><dd>{i.pieces.map((p) => a.pieces[p]).filter(Boolean).map((p) => `${p.n} (${p.vis ? 'visible' : 'caché'})`).join(', ') || '—'}</dd>
        <dt>Pourquoi</dt><dd>{i.pq || 'Fonction de base de l\'appareil.'}</dd>
        <dt>Origine</dt><dd>{o ? <><b>{o.an}</b> · {o.quoi}. <b>Décision :</b> {o.dec} ({o.qui}). {o.evt ? <a href={`#/cours/histoire/${o.evt}`}>Voir l'année {o.an} dans l'Histoire</a> : <><a href={'#/cours/histoire/annee-' + o.an.slice(0, 4)}>Histoire, {o.an}</a> · <a href={o.url} target="_blank" rel="noreferrer">document officiel</a></>}</> : <span className="ae-mute">Aucun lien avec un accident établi par un rapport officiel dans nos sources.</span>}</dd>
      </dl>
      <button type="button" className="ae-agir" aria-pressed={on} onClick={agir}>{on ? '↺ Revenir en arrière' : '▶ Agir et voir l\'effet'}</button>
    </article>);
}
function Equipements({ a, zones, dep }: { a: Ac; zones: number[]; dep?: string }) {
  const [z, setZ] = useState((dep && item(a, dep)?.zone) || zones[0]), [sel, setSel] = useState<string>(dep || ''), [on, setOn] = useState(!!dep), [quoi, setQuoi] = useState<'tout' | 'b' | 'e'>('tout'), [vus, setVus] = useState<string[]>(() => lus(a.id)), fi = useRef<HTMLDivElement>(null);
  const tous = items(a).filter((i) => zones.includes(i.zone)), i = sel ? item(a, sel) : undefined, V = useMemo(() => new Set(vus), [vus]);
  const filtre = quoi === 'tout' ? undefined : (x: Item) => (quoi === 'e' ? x.type === 'e' || x.type === 'v' : x.type !== 'e' && x.type !== 'v');
  const choisir = (id: string) => { setSel(id); setOn(false); const n = [...new Set([...lus(a.id), id])]; setVus(n); try { localStorage.setItem(cle(a.id), JSON.stringify(n)); } catch { /* lecture privée */ } setTimeout(() => { setOn(true); if (innerWidth < 900) fi.current?.scrollIntoView({ block: 'start', behavior: 'smooth' }); }, 250); };
  const L = tous.filter((x) => !filtre || filtre(x)), k = L.findIndex((x) => x.id === sel), aller = (d: number) => { const n = L[(k + d + L.length) % L.length]; setZ(n.zone); choisir(n.id); };
  return (
    <>
      <p className="ae-aide">Touche une zone, puis un équipement. L'ordre des zones sert à présenter : ce n'est pas l'ordre des actions en vol.</p>
      <div className="ae-duo">
        <section className="ae-cadre"><h2><b>Cadre 1</b> Équipements</h2>
          {zones[0] < 6 && <Poste a={a} z={z} setZ={setZ} />}
          {zones.length > 1 && <nav className="ae-zs" aria-label="Zones">{zones.map((n) => { const T = tous.filter((x) => x.zone === n); return <button key={n} type="button" aria-pressed={z === n} onClick={() => setZ(n)}><b>{n}</b> {ZONES[n]} <small>{T.filter((x) => V.has(x.id)).length}/{T.length}</small></button>; })}</nav>}
          <div className="ae-f" role="group" aria-label="Exploration"><button type="button" aria-pressed={quoi === 'tout'} onClick={() => setQuoi('tout')}>Tout</button><button type="button" aria-pressed={quoi === 'b'} onClick={() => setQuoi('b')}>Bouton par bouton</button><button type="button" aria-pressed={quoi === 'e'} onClick={() => setQuoi('e')}>Écran par écran</button></div>
          <Zone a={a} z={z} sel={sel} vus={V} choisir={choisir} filtre={filtre} />
        </section>
        <div className="ae-dr" ref={fi}>
          {i ? <><Fiche a={a} i={i} on={on} agir={() => setOn(!on)} /><p className="ae-pager"><button type="button" onClick={() => aller(-1)}>← Précédent</button><span>{k + 1} / {L.length}</span><button type="button" onClick={() => aller(1)}>Suivant →</button></p><p className="ae-fleche" aria-hidden="true">⬇</p></> : <p className="ae-vide">Choisis un équipement : sa fiche s'ouvre ici.</p>}
          <section className="ae-cadre"><h2><b>Cadre 2</b> Visualisateur</h2><Visualisateur a={a} actives={i ? i.pieces.filter((p) => a.pieces[p]) : []} on={on} />
            <ul className="ae-pl">{(i?.pieces || []).map((p) => a.pieces[p] && <li key={p}><b>{a.pieces[p].n}</b> <small>{a.pieces[p].vis ? 'visible' : 'caché'}</small> : {a.pieces[p].d} <a href={`#/cours/aeronef/${a.id}/inverse:${p}`}>Qui la commande ?</a></li>)}</ul></section>
        </div>
      </div>
      <p className="ae-total">{tous.filter((x) => V.has(x.id)).length} équipements vus sur {tous.length}.</p>
    </>);
}
function Inverse({ a, dep }: { a: Ac; dep?: string }) {
  const cmd = Object.keys(a.pieces).filter((p) => parPiece(a, p).length), [p, setP] = useState(dep && a.pieces[dep] ? dep : ''), R = p ? parPiece(a, p) : [], zs = [...new Set(R.map((i) => i.zone))].sort(), [z, setZ] = useState(zs[0] || 1), ref = useRef<HTMLDivElement>(null);
  const ch = (k: string) => { setP(k); const q = parPiece(a, k); setZ(q.length ? Math.min(...q.map((i) => i.zone)) : 1); setTimeout(() => { if (innerWidth < 900) ref.current?.scrollIntoView({ block: 'start', behavior: 'smooth' }); }, 60); };
  const suite = p ? a.ordre.flatMap((f) => f.etapes.filter((e) => e.ids.some((x) => R.some((i) => i.id === x))).map((e) => ({ f: f.n, e }))) : [];
  return (
    <><p className="ae-aide">Touche une pièce, dehors ou cachée à l'intérieur. Le poste montre en rouge tout ce qui la commande.</p>
      <div className="ae-duo">
        <section className="ae-cadre"><h2><b>Cadre 3</b> L'appareil</h2><Visualisateur a={a} actives={p ? [p] : []} on={!!p} choisir={ch} />
          <div className="ae-puces">{cmd.map((k) => <button key={k} type="button" aria-pressed={p === k} className={a.pieces[k].vis ? '' : 'cache'} onClick={() => ch(k)}>{a.pieces[k].n}</button>)}</div><p className="ae-lég"><span className="p" /> visible <span className="p c" /> caché à l'intérieur</p></section>
        <section className="ae-cadre" ref={ref}><h2><b>Dans le poste</b> {p ? a.pieces[p].n : ''}</h2>
          {p ? <><p>{a.pieces[p].d} <b>{R.length} commande{R.length > 1 ? 's' : ''} ou écran{R.length > 1 ? 's' : ''}.</b></p>
            {zs.some((n) => n < 6) && <Poste a={a} z={z} setZ={setZ} rouges={new Set(zs)} />}
            {zs.map((n) => <div key={n}><h3 className="ae-zt"><b>{n}</b> {ZONES[n]}</h3><Zone a={a} z={n} rouge={new Set(R.map((i) => i.id))} filtre={(i) => a.pans.find((q) => q.zone === n && q.n === i.pan)!.items.some((x) => R.includes(x))} choisir={(id) => { location.hash = `#/cours/aeronef/${a.id}/${n === 6 ? 'cabine' : 'equipements'}:${id}`; }} /></div>)}
            {suite.length > 0 && <><h3>Combinaison, dans l'ordre d'un vol</h3><ol className="ae-comb">{suite.slice(0, 14).map((s, n) => <li key={n}><small>{s.f}</small> {s.e.geste}</li>)}</ol><SimPhase nom={suite[0].f} ac={a.id} /></>}</> : <p className="ae-vide">Aucune pièce choisie.</p>}
        </section>
      </div></>);
}
const VUES: [string, string][] = [['g', 'Générale'], ['av', 'Avant'], ['mi', 'Milieu'], ['ar', 'Arrière'], ['ga', 'Côté gauche'], ['dr', 'Côté droit'], ['de', 'Dessus'], ['so', 'Dessous']];
function Vues({ a }: { a: Ac }) {
  const [v, setV] = useState('g'), [p, setP] = useState(''), bx: Record<string, [number, number]> = { av: [0, 340], mi: [300, 680], ar: [640, 1000] };
  const L = Object.entries(a.pieces).filter(([k, x]) => parPiece(a, k).length && (bx[v] ? x.pos[0] >= bx[v][0] && x.pos[0] <= bx[v][1] : v === 'de' || v === 'so' ? !!x.haut : true));
  return (
    <><p className="ae-aide">Avant d'entrer dans le poste : où sont les choses ? Touche un point ou un nom.</p>
      <div className="ae-f" role="group" aria-label="Vues">{VUES.map(([k, n]) => <button key={k} type="button" aria-pressed={v === k} onClick={() => setV(k)}>{n}</button>)}</div>
      <section className="ae-cadre"><Visualisateur a={a} actives={p ? [p] : []} on={!!p} choisir={setP} vue={v} etiq={v === 'g' || v === 'dr'} />
        {p && a.pieces[p] && <p className="ae-desc"><b>{a.pieces[p].n}</b> ({a.pieces[p].vis ? 'visible' : 'caché'}) : {a.pieces[p].d} <a href={`#/cours/aeronef/${a.id}/inverse:${p}`}>Voir les commandes</a></p>}
        <div className="ae-puces">{L.map(([k, x]) => <button key={k} type="button" aria-pressed={p === k} className={x.vis ? '' : 'cache'} onClick={() => setP(k)}>{x.n}</button>)}</div></section>
      <p><a className="ae-suite" href={`#/cours/aeronef/${a.id}/equipements`}>Entrer dans le poste de pilotage →</a></p></>);
}
type Dossier = { ac: string; n: string; v: Record<string, string>; maj?: string[] };
const lireDossier = (ac: string): Dossier | null => { try { const d = JSON.parse(localStorage.getItem('ps-ordre-vol') || 'null') as Dossier | null; return d && d.ac === ac && d.v ? d : null; } catch { return null; } };
function Ordre({ a, dep, dossier }: { a: Ac; dep?: number; dossier?: boolean }) {
  const [dos] = useState(() => lireDossier(a.id)), [perso, setPerso] = useState(!!dossier && !!dos);
  const [f, setF] = useState(dep || 0), [n, setN] = useState(0), ph = a.ordre[f], e = ph.etapes[n], D = docs(perso && dos ? volParcours(a.id, dos.v) : VOLS[a.id]), it = e.ids.map((x) => item(a, x)).filter(Boolean) as Item[], z = it[0]?.zone || 3, box = useRef<HTMLDivElement>(null), [tr, setTr] = useState('');
  const nums: Record<string, number[]> = {}; ph.etapes.forEach((q, k) => q.ids.forEach((x) => { (nums[x] = nums[x] || []).push(k + 1); }));
  const doc = e.doc && D[e.doc[0]], val = doc && doc.l.find((l) => l[0] === e.doc![1]), ec = e.ecr && ECRANS[e.ecr[0]];
  const remplies = ec ? Object.fromEntries(ph.etapes.slice(0, n + 1).filter((q) => q.ecr && q.ecr[0] === e.ecr![0] && q.doc).map((q) => [q.ecr![1], D[q.doc![0]].l.find((l) => l[0] === q.doc![1])?.[2] || ''])) : {};
  const aller = (d: number) => { let k = n + d, g = f; if (k < 0) { if (!g) return; g--; k = a.ordre[g].etapes.length - 1; } else if (k >= ph.etapes.length) { if (g === a.ordre.length - 1) return; g++; k = 0; } setF(g); setN(k); };
  /* flèche du document vers la case de l'écran, ou vers le bouton à toucher */
  useLayoutEffect(() => { const c = box.current; if (!c) return; const calc = () => { const s = c.querySelector('.ae-doc tr.sel'), t = c.querySelector('.ae-ecr tr.sel') || c.querySelector('.ae-b.rouge'); if (!s || !t) { setTr(''); return; } const o = c.getBoundingClientRect(), p = s.getBoundingClientRect(), q = t.getBoundingClientRect(), cote = q.right < p.left + 8; const x1 = cote ? p.left - o.left : p.left + p.width / 2 - o.left, y1 = cote ? p.top + p.height / 2 - o.top : (q.top > p.top ? p.bottom : p.top) - o.top, x2 = cote ? q.right - o.left + 4 : q.left + q.width / 2 - o.left, y2 = cote ? q.top + q.height / 2 - o.top : (q.top > p.top ? q.top - 4 : q.bottom + 4) - o.top; setTr(cote ? `M${x1} ${y1} C ${x1 - 40} ${y1}, ${x2 + 40} ${y2}, ${x2} ${y2}` : `M${x1} ${y1} C ${x1 + 30} ${(y1 + y2) / 2}, ${x2 + 30} ${(y1 + y2) / 2}, ${x2} ${y2}`); }; calc(); const ro = new ResizeObserver(calc); ro.observe(c); return () => ro.disconnect(); }, [f, n, a.id]);
  return (
    <><p className="ae-aide">Ici, l'ordre compte : ce sont les gestes d'un vol complet, avec le document qui donne chaque valeur. À ne pas utiliser en vol réel.</p>
      <p className="ae-vol"><b>{perso && dos ? 'Dossier de ton parcours' : "Vol d'exemple"}</b> : {perso && dos ? dos.n : `${VOLS[a.id].deN} → ${VOLS[a.id].aN}`} {dos && <button type="button" onClick={() => setPerso(!perso)}>{perso ? "Voir le vol d'exemple" : `Reprendre mon parcours (${dos.v.de} → ${dos.v.a})`}</button>}{!dos && <small> Pour avoir les valeurs d'un parcours, ouvre cette partie depuis sa salle de préparation.</small>}</p>
      {perso && !!dos?.maj?.length && <div className="ae-vol"><b>Arrivé pendant ce vol (fiche des imprévus et incidents)</b><ul>{dos.maj.map((x, i) => <li key={i}>{x}</li>)}</ul></div>}
      <nav className="ae-ph-n" aria-label="Phases">{a.ordre.map((p, k) => <button key={k} type="button" aria-pressed={k === f} onClick={() => { setF(k); setN(0); }}><b>{k + 1}</b> {p.n}</button>)}</nav>
      {ph.pq && <p className="ae-pq">{ph.pq}</p>}<SimPhase nom={ph.n} ac={a.id} />
      <div className="ae-geste"><button type="button" onClick={() => aller(-1)} aria-label="Geste précédent">←</button><p><small>Geste {n + 1} sur {ph.etapes.length} · {e.qui}</small><strong>{e.geste}</strong>{val && <em>{val[1]} : {val[2]}</em>}</p><button type="button" onClick={() => aller(1)} aria-label="Geste suivant">→</button></div>
      <div className="ae-duo ordre" ref={box}>
        <section className="ae-cadre"><h2><b>Poste</b> Zone {z} · {ZONES[z]}</h2>
          {ec && <div className="ae-ecr"><h4>{ec.t}</h4><table><tbody>{ec.c.map(([k, l]) => <tr key={k} className={e.ecr![1] === k ? 'sel' : ''}><th>{l}</th><td>{remplies[k] || '□□□□'}</td></tr>)}</tbody></table></div>}
          <Zone a={a} z={z} rouge={new Set(e.ids)} nums={nums} filtre={(i) => a.pans.find((q) => q.zone === z && q.n === i.pan)!.items.some((x) => nums[x.id])} />
          <details className="ae-rap"><summary>Rappel des noms</summary><ul>{it.map((i) => <li key={i.id}><b>{i.n}</b> : {i.sert}. <a href={`#/cours/aeronef/${a.id}/equipements:${i.id}`}>Fiche</a></li>)}</ul></details>
        </section>
        <section className="ae-cadre"><h2><b>Document</b> {doc ? doc.t : 'aucun pour ce geste'}</h2>
          {doc ? <div className="ae-doc"><header><b>{doc.t}</b><small>{doc.de}</small></header><table><tbody>{doc.l.map(([k, l, v]) => <tr key={k} className={e.doc![1] === k ? 'sel' : ''}><th>{l}</th><td>{v}</td></tr>)}</tbody></table><small>Exemple pédagogique</small></div> : <p className="ae-vide">Ce geste ne dépend d'aucune valeur écrite. Il se fait de mémoire, puis la check-list le confirme.</p>}
          <Visualisateur a={a} actives={[...new Set(it.flatMap((i) => i.pieces))].filter((p) => a.pieces[p]).slice(0, 5)} on />
        </section>
        {tr && <svg className="ae-lien" aria-hidden="true"><defs><marker id="ae-pte" markerWidth="8" markerHeight="8" refX="5" refY="4" orient="auto"><path d="M0 0 L8 4 L0 8 Z" /></marker></defs><path d={tr} markerEnd="url(#ae-pte)" /></svg>}
      </div>
      <ol className="ae-liste">{ph.etapes.map((q, k) => <li key={k} className={k === n ? 'sel' : k < n ? 'fait' : ''}><button type="button" onClick={() => setN(k)}><small>{q.qui}</small> {q.geste}{q.doc && <i> · {D[q.doc[0]].t}</i>}</button></li>)}</ol></>);
}
export function Aeronef({ ac, mode }: { ac?: string; mode?: string }) {
  const a = ac ? AC[ac] : undefined, [m, dep, src] = (mode ? decodeURIComponent(mode) : 'vues').split(':');
  useEffect(() => { document.title = (a ? a.n + ' — ' : '') + 'Présentation générale de l\'aéronef — Cockpit School'; }, [a]);
  if (!a) return (
    <section className="page ae"><p className="crumb"><a href="#/cours">Cours</a> › Présentation générale</p><h1>Présentation générale de l'aéronef</h1>
      <p className="lead">On regarde l'appareil dehors, on entre dans le poste, on touche chaque bouton et chaque écran, et on voit ce qui bouge. À la fin, on refait tout dans l'ordre réel d'un vol.</p>
      {FAMILLES.map(([f, t, d]) => <section key={f} className="ae-fam"><h2>{t}</h2><p>{d}</p><div className="ae-cartes">{Object.values(AC).filter((x) => x.fam === f).map((x) => <a key={x.id} href={`#/cours/aeronef/${x.id}`}><img src={AIRCRAFT_IMAGES[x.id]} alt="" loading="lazy" /><b>{x.n}</b><small>{items(x).length} équipements · {x.ordre.reduce((s, p) => s + p.etapes.length, 0)} gestes dans l'ordre</small></a>)}</div></section>)}
    </section>);
  return (
    <section className="page ae" key={a.id}><p className="crumb"><a href="#/cours">Cours</a> › <a href="#/cours/aeronef">Présentation générale</a> › {a.n}</p><h1>{a.n}</h1><p><BoutonFiche a={a.id} /></p>
      <nav className="ae-m" aria-label="Parties du cours">{MODES.map(([k, t]) => <a key={k} href={`#/cours/aeronef/${a.id}/${k}`} aria-current={m === k ? 'page' : undefined}>{t}</a>)}</nav>
      {m === 'equipements' ? <Equipements key={'e' + dep} a={a} zones={[1, 2, 3, 4, 5].filter((z) => a.pans.some((p) => p.zone === z))} dep={dep} /> : m === 'inverse' ? <Inverse key={'i' + dep} a={a} dep={dep} /> : m === 'cabine' ? <Equipements key={'c' + dep} a={a} zones={[6]} dep={dep} /> : m === 'coupes' ? <Coupes key={'x' + dep + src} a={a} dep={dep} quoi={src} /> : m === 'structures' ? <Structures key={'s' + dep} a={a} dep={dep} /> : m === 'ordre' ? <Ordre key={'o' + src} a={a} dep={+(dep || 0)} dossier={src === 'dossier'} /> : <Vues a={a} />}
    </section>);
}
