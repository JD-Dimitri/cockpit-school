// Histoire (26/12/2026 12:27 et 12:29) : tous les accidents et incidents, année par année, et les décisions qui ont changé les équipements.
// Données : data/accidents-<année>.json (NTSB, domaine public), data/accidents-monde.json (Wikidata, CC0), construites par tools/histoire/accidents.py.
// Aucun nom de personne ; une année n'est chargée qu'à la demande (téléphone).
import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { load, useData } from '../data';
import { ORIGINES } from '../cours/aeronef/origines';
import { AC, items } from '../cours/aeronef/donnees';
import { EVTS, nomVol } from '../cours/history';

type Ligne = [number, string, string, string, string, string, number, number, number, number[], number, number, number, string, string];
type Monde = [string, string, string, string, string, string, string, number, number, number, string, string, string];
type Index = { extrait: string; types: string[]; phases: string[]; annees: [number, number, number, number, number, number][]; monde: number };
const nf = (n: number) => n.toLocaleString('fr-FR');
const MOIS = ['janv.', 'févr.', 'mars', 'avr.', 'mai', 'juin', 'juil.', 'août', 'sept.', 'oct.', 'nov.', 'déc.'];
const DEG = ['', 'dégâts mineurs', 'dégâts importants', 'aéronef détruit'];
const REG: Record<string, string> = { Europe: 'Europe', Asia: 'Asie', Africa: 'Afrique', 'South America': 'Amérique du Sud', 'Central America': 'Amérique centrale', Iceland: 'Islande', Greenland: 'Groenland', 'Unknown/Not Reported': 'lieu non précisé' };
let NP: Intl.DisplayNames | null = null; try { NP = new Intl.DisplayNames(['fr'], { type: 'region' }); } catch { /* navigateur ancien : code du pays */ }
const pays = (p: string) => { if (!p) return ''; if (p[0] !== '=') return REG[p] || (p.length === 2 ? `${p}, États-Unis` : /Ocean/.test(p) ? p.replace('Atlantic Ocean', 'océan Atlantique').replace('Pacific Ocean', 'océan Pacifique').replace(/ (North|South) Lat.*$/, (_m, x) => (x === 'North' ? ' nord' : ' sud')) : p.replace(/^Other-.*Waters$/, 'eaux internationales').replace(/^Other-Foreign.*$/, 'étranger')); const c = p.slice(1); try { return c.length === 2 && NP ? NP.of(c) || c : c; } catch { return c; } };
const norm = (s: string) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');

/** Équipements du cours nés d'une décision : regroupés par année de l'événement. */
const PAR_EQ = (() => { const m = new Map<string, { k: string; ac: string; id: string; n: string }[]>(); Object.values(AC).forEach((a) => items(a).forEach((i) => { if (i.orig) { const l = m.get(i.orig) || []; l.push({ k: i.orig, ac: a.id, id: i.id, n: i.n }); m.set(i.orig, l); } })); return m; })();
export const DECISIONS = Object.entries(ORIGINES).map(([k, o]) => ({ k, o, eq: PAR_EQ.get(k) || [] })).sort((a, b) => +a.o.an.slice(0, 4) - +b.o.an.slice(0, 4));
export function DecisionsAnnee({ an }: { an: number }) {
  const l = DECISIONS.filter((d) => +d.o.an.slice(0, 4) === an);
  if (!l.length) return null;
  return (
    <section className="ha-dec"><h3>Équipements ajoutés, modifiés ou retirés après cette année</h3>
      {l.map(({ k, o, eq }) => (
        <article key={k}><p><b>{o.quoi}.</b> Décision : {o.dec} ({o.qui}). {o.evt ? <a href={'#/cours/histoire/' + o.evt}>Fiche de l'événement</a> : <a href={o.url} target="_blank" rel="noreferrer">Document officiel</a>}</p>
          {eq.length > 0 && <details><summary>Voir l'équipement dans le cours ({eq.length})</summary><p className="ha-eq">{eq.map((e) => <a key={e.ac + e.id} href={`#/cours/aeronef/${e.ac}/equipements:${e.id}`}>{AC[e.ac].n} : {e.n}</a>)}</p></details>}
        </article>))}
    </section>
  );
}

/** Grille des années : point d'entrée, avec les totaux. */
export function Annees() {
  const { data, error } = useData<Index>('accidents-index'); const { data: M } = useData<Monde[]>('accidents-monde');
  const L = useMemo(() => { const m = new Map<number, { n: number; w: number; d: number }>(); const g = (a: number) => { if (!m.has(a)) m.set(a, { n: 0, w: 0, d: 0 }); return m.get(a)!; }; data?.annees.forEach((a) => { g(a[0]).n = a[1]; }); M?.forEach((x) => { g(+x[1].slice(0, 4)).w++; }); DECISIONS.forEach((d) => { g(+d.o.an.slice(0, 4)).d++; }); EVTS.forEach((e) => g(+e.date.slice(0, 4))); return [...m.entries()].sort((a, b) => b[0] - a[0]); }, [data, M]);
  if (error) return <p className="hi-note">Liste des accidents indisponible : {error}</p>;
  if (!data || !M) return <p className="sub">Chargement de la liste des accidents…</p>;
  const tot = data.annees.reduce((s, a) => s + a[1], 0), inc = data.annees.reduce((s, a) => s + a[2], 0), dec = [...new Set(L.map(([a]) => Math.floor(a / 10) * 10))];
  return (
    <section className="ha" id="tous">
      <h2>Tous les accidents et incidents, année par année</h2>
      <p>{nf(tot - inc)} accidents et {nf(inc)} incidents des bases du NTSB (États-Unis, et enquêtes à l'étranger auxquelles il participe), plus {nf(M.length)} événements du monde entier recensés par Wikidata.</p>
      <p><a className="btn" href="#/cours/histoire/recherche">🔍 Chercher dans toutes les années</a> <a className="btn ghost" href="#/cours/histoire/decisions">🔧 Décisions et équipements</a></p>
      {dec.map((d) => (
        <div key={d} className="ha-dc"><b>{d}</b><div>{L.filter(([a]) => Math.floor(a / 10) * 10 === d).map(([a, x]) => <a key={a} href={'#/cours/histoire/annee-' + a} aria-label={`${a} : ${x.n + x.w} événements`}><b>{a}</b><small>{nf(x.n + x.w)}{x.d ? ' · 🔧' : ''}</small></a>)}</div></div>
      ))}
      <Sources ex={data.extrait} />
    </section>
  );
}
function Sources({ ex }: { ex: string }) {
  return <details className="ha-src"><summary>Sources et limites</summary>
    <p>NTSB : bases publiques de 1962 à aujourd'hui (domaine public), extraites le {ex.split('-').reverse().join('/')}. Les dossiers récents peuvent encore changer. Les chiffres sont ceux enregistrés par le NTSB : pour une collision, ils peuvent différer du rapport final. Les types d'événement sont traduits des codes officiels ; les textes d'enquête restent en anglais, tels quels.</p>
    <p>Monde : Wikidata (CC0), qui ne recense que les événements ayant une fiche ; cette liste n'est donc pas complète. Un même accident peut figurer dans les deux listes. Aucune liste mondiale complète n'est libre de droits.</p>
    <p>Enquêtes officielles : <a href="https://data.ntsb.gov/carol-main-public/basic-search" target="_blank" rel="noreferrer">NTSB (CAROL)</a>, <a href="https://bea.aero/" target="_blank" rel="noreferrer">BEA (France)</a>, <a href="https://www.gov.uk/aaib-reports" target="_blank" rel="noreferrer">AAIB (Royaume-Uni)</a>.</p>
    <p>Aucun nom de victime ni de pilote n'est repris. L'exploitant n'est cité que pour le transport commercial.</p>
  </details>;
}
const Bilan = ({ m, g, l }: { m: number; g: number; l: number }) => <span className={'ha-b' + (m ? ' m' : '')}>{m ? `${nf(m)} mort${m > 1 ? 's' : ''}` : 'aucun mort'}{g ? `, ${nf(g)} blessé${g > 1 ? 's' : ''} grave${g > 1 ? 's' : ''}` : ''}{l ? `, ${nf(l)} léger${l > 1 ? 's' : ''}` : ''}</span>;
function Carte({ r, ix, an }: { r: Ligne; ix: Index; an: number }) {
  const j = +r[1].slice(2), d = `${j === 1 ? '1er' : j} ${MOIS[+r[1].slice(0, 2) - 1]} ${an}`;
  return <article className="ha-l"><p><span className={'ha-t' + (r[0] ? ' i' : '')}>{r[0] ? 'Incident' : 'Accident'}</span> <b>{r[4] || 'Aéronef non précisé'}</b>{r[5] ? ` · ${r[5]}` : ''}</p>
    <p className="ha-m">{d} · {[r[2], pays(r[3])].filter(Boolean).join(', ')} · <Bilan m={r[6]} g={r[7]} l={r[8]} />{r[11] ? ` · ${DEG[r[11]]}` : ''}</p>
    {r[9].length > 0 && <p>{r[9].map((t) => ix.types[t]).join(' → ')}{r[10] >= 0 ? ` (phase : ${ix.phases[r[10]].toLowerCase()})` : ''}</p>}
    {r[14] && <details><summary>Texte du NTSB (anglais)</summary><p lang="en">{r[14]}</p></details>}
    <p className="ha-ref">Dossier NTSB {r[13]}</p></article>;
}
function CarteMonde({ r }: { r: Monde }) {
  const [a, m, j] = r[1].split('-'), t = r[2] || r[3];
  return <article className="ha-l"><p><span className="ha-t w">Monde</span> <b>{t}</b></p>
    <p className="ha-m">{+j} {MOIS[+m - 1]} {a} · {[r[4], r[5], r[6]].filter(Boolean).join(' · ')}{r[7] >= 0 ? <> · <Bilan m={r[7]} g={0} l={0} />{r[9] > 0 ? `, ${nf(r[9])} survivants` : ''}</> : ''}</p>
    {r[12] && <p>{r[12]}</p>}
    <p className="ha-ref">{r[10] && <a href={'https://fr.wikipedia.org/wiki/' + encodeURIComponent(r[10])} target="_blank" rel="noreferrer">Wikipédia</a>} {r[11] && <a href={'https://en.wikipedia.org/wiki/' + encodeURIComponent(r[11])} target="_blank" rel="noreferrer">Wikipedia (anglais)</a>} <a href={'https://www.wikidata.org/wiki/' + r[0]} target="_blank" rel="noreferrer">Wikidata</a></p></article>;
}
type F = { t: string; u: string; m: boolean; q: string };
const F0: F = { t: '', u: '', m: false, q: '' };
const garde = (r: Ligne, f: F, ix: Index, q: string[]) => (!f.t || r[0] === +f.t) && (!f.u || r[12] === +f.u) && (!f.m || r[6] > 0) && (!q.length || (() => { const s = norm([r[2], pays(r[3]), r[4], r[5], r[13], r[9].map((t) => ix.types[t]).join(' '), r[14]].join(' ')); return q.every((w) => s.includes(w)); })());
const gardeM = (r: Monde, f: F, q: string[]) => !f.t && f.u !== '0' && (!f.m || r[7] > 0) && (!q.length || (() => { const s = norm(r.join(' ')); return q.every((w) => s.includes(w)); })());
const mots = (q: string) => norm(q).split(/\s+/).filter(Boolean);
function Filtres({ f, set }: { f: F; set: (f: F) => void }) {
  const B = (o: Partial<F>, on: boolean, t: string) => <button type="button" className={'chip' + (on ? ' on' : '')} aria-pressed={on} onClick={() => set({ ...f, ...o })}>{t}</button>;
  return <div className="hi-filtres">{B({ t: '' }, !f.t, 'Tout')}{B({ t: '0' }, f.t === '0', 'Accidents')}{B({ t: '1' }, f.t === '1', 'Incidents')}{B({ u: f.u === '1' ? '' : '1' }, f.u === '1', 'Transport commercial')}{B({ u: f.u === '0' ? '' : '0' }, f.u === '0', 'Aviation générale')}{B({ m: !f.m }, f.m, 'Mortels')}<input type="search" placeholder="Avion, lieu, compagnie, cause" aria-label="Rechercher" value={f.q} onChange={(e) => set({ ...f, q: e.target.value })} /></div>;
}
function Suite<T>({ l, c }: { l: T[]; c: (x: T, i: number) => ReactNode }) { const [n, setN] = useState(30); useEffect(() => setN(30), [l]); return <>{l.slice(0, n).map(c)}{l.length > n && <button type="button" className="btn" onClick={() => setN(n + 60)}>Afficher la suite ({nf(l.length - n)})</button>}</>; }

export function Annee({ an }: { an: number }) {
  const ix = useData<Index>('accidents-index').data, M = useData<Monde[]>('accidents-monde').data; const [R, setR] = useState<Ligne[] | null>(null); const [err, setErr] = useState(''); const [f, setF] = useState(F0);
  useEffect(() => { let v = true; setR(null); setErr(''); setF(F0); if (ix) { if (ix.annees.some((a) => a[0] === an)) load<Ligne[]>('accidents-' + an).then((r) => v && setR(r), (e) => v && setErr(e.message)); else setR([]); } return () => { v = false; }; }, [an, ix]);
  const q = useMemo(() => mots(f.q), [f.q]), A = useMemo(() => (R && ix ? R.filter((r) => garde(r, f, ix, q)) : []), [R, ix, f, q]), W = useMemo(() => (M || []).filter((r) => +r[1].slice(0, 4) === an && gardeM(r, f, q)), [M, an, f, q]);
  const faa = EVTS.filter((e) => +e.date.slice(0, 4) === an), s = ix?.annees.find((a) => a[0] === an);
  return (
    <section className="page hi ha">
      <p className="crumb"><a href="#/cours">Cours</a> › <a href="#/cours/histoire">Histoire de l'aviation</a> › {an}</p>
      <h1>{an} : accidents et incidents</h1>
      {s && <p className="lead">NTSB : {nf(s[1] - s[2])} accidents et {nf(s[2])} incidents, dont {nf(s[3])} mortels ({nf(s[4])} morts enregistrés). Transport commercial : {nf(s[5])}.</p>}
      <nav className="pager"><a href={'#/cours/histoire/annee-' + (an - 1)}>← {an - 1}</a><a href={'#/cours/histoire/annee-' + (an + 1)}>{an + 1} →</a></nav>
      <DecisionsAnnee an={an} />
      {faa.length > 0 && <section className="ha-dec"><h3>Fiches de leçons (FAA)</h3>{faa.map((e) => <p key={e.id}><a href={'#/cours/histoire/' + e.id}>{nomVol(e)} · {e.aeronef}, {e.lieu}</a></p>)}</section>}
      <Filtres f={f} set={setF} />
      {err && <p className="hi-note">Données de l'année indisponibles : {err}</p>}
      {(!R || !ix) && !err ? <p className="sub">Chargement…</p> : ix && <>
        {W.length > 0 && <><h2>Dans le monde ({nf(W.length)})</h2><Suite l={W} c={(r) => <CarteMonde key={r[0]} r={r} />} /></>}
        {(R || []).length > 0 && <h2>Base du NTSB ({nf(A.length)})</h2>}<Suite l={A} c={(r, i) => <Carte key={r[13] + i} r={r} ix={ix} an={an} />} />
        {!A.length && !W.length && <p className="sub">Aucun événement recensé pour cette année avec ces critères.</p>}
        <Sources ex={ix.extrait} /></>}
    </section>
  );
}
export function Recherche() {
  const ix = useData<Index>('accidents-index').data, M = useData<Monde[]>('accidents-monde').data; const [f, setF] = useState(F0); const [res, setRes] = useState<{ an: number; r: Ligne }[] | null>(null); const [W, setW] = useState<Monde[]>([]); const [pas, setPas] = useState(''); const MAX = 500;
  const go = async () => { if (!ix || !M) return; const q = mots(f.q), out: { an: number; r: Ligne }[] = []; if (!q.length) { setPas('Écris au moins un mot.'); return; } setRes(null); setW(M.filter((r) => gardeM(r, f, q)).reverse());
    try { for (const a of [...ix.annees].reverse()) { setPas(`Lecture de ${a[0]}… ${nf(out.length)} trouvé(s)`); const R = await load<Ligne[]>('accidents-' + a[0]); for (let i = R.length - 1; i >= 0; i--) if (garde(R[i], f, ix, q)) out.push({ an: a[0], r: R[i] }); if (out.length >= MAX) break; } setPas(out.length >= MAX ? `Les plus récents d'abord ; recherche arrêtée après ${nf(out.length)} résultats. Ajoute un mot pour préciser.` : ''); setRes(out); } catch (e) { setPas('Recherche interrompue : ' + (e as Error).message); } };
  return (
    <section className="page hi ha">
      <p className="crumb"><a href="#/cours">Cours</a> › <a href="#/cours/histoire">Histoire de l'aviation</a> › Recherche</p>
      <h1>Chercher dans toutes les années</h1>
      <form onSubmit={(e) => { e.preventDefault(); void go(); }}><Filtres f={f} set={setF} /><button className="btn" type="submit" disabled={!ix || !M}>Chercher</button></form>
      <p className="sub" role="status">{pas}</p>
      {res && ix && <><h2>Dans le monde ({nf(W.length)})</h2><Suite l={W} c={(r) => <CarteMonde key={r[0]} r={r} />} /><h2>Base du NTSB ({nf(res.length)})</h2><Suite l={res} c={(x, i) => <Carte key={x.r[13] + i} r={x.r} ix={ix} an={x.an} />} /></>}
    </section>
  );
}
export function Decisions() {
  const A = [...new Set(DECISIONS.map((d) => +d.o.an.slice(0, 4)))];
  return (
    <section className="page hi ha">
      <p className="crumb"><a href="#/cours">Cours</a> › <a href="#/cours/histoire">Histoire de l'aviation</a> › Décisions et équipements</p>
      <h1>Ce que chaque année a changé à bord</h1>
      <p className="lead">{DECISIONS.length} décisions officielles, classées par année de l'événement, avec les équipements concernés dans le cours « Présentation générale de l'aéronef ».</p>
      {A.map((a) => <div key={a} className="hi-an"><h2><span><a href={'#/cours/histoire/annee-' + a}>{a}</a></span></h2><DecisionsAnnee an={a} /></div>)}
    </section>
  );
}
