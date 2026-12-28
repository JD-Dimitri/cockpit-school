// Parcours documentaire (auteur, 26/12/2026 16:55) : un vol entier en texte, document par document, images uniquement, aucun renvoi au simulateur.
import { useEffect, useMemo, useRef, useState } from 'react';
import { useData } from '../data';
import { OngletsDoc } from './PlanVol';
import { expliquer } from '../cours/documentaire/lignes';
import { htmlPropre } from '../securite';
import { BoutonsCompris } from '../components/Compris';

type Quiz = [string, string[], number, string];
type Fiche = { id: string; n: string; pl: string; ou: string; quoi: string; pourquoi: string; quand: string; analyser: string[]; comprendre: string; sigles: [string, string][]; pieges: string[]; quiz: Quiz[] };
type Etape = { id: string; ph: string; n: string; ou: string; texte: string[]; docs: [string, string][] };
type Parc = { ac: string; mi: string; n: string; dep: string; dest: string; altn: string; full: boolean; d: Record<string, number>; c: Record<string, number>; absent: Record<string, string> };
type Doc = { ref: string; noms: Record<string, string>; fiches: Fiche[]; etapes: Etape[]; parcours: Parc[]; docs: Record<string, { textes: string[] }> };
type Images = Record<string, { src: string; alt: string }[]>;
const B = '#/cours/documentaire/';
const gras = (t: string) => t.split(/(\*\*.+?\*\*)/).map((x, i) => (x.startsWith('**') ? <b key={i}>{x.slice(2, -2)}</b> : x));

function Figures({ k, I }: { k: string; I: Images | null }) { const L = I?.[k]; return L?.length ? <div className="dc-figs">{L.map((f) => <figure key={f.alt}><img src={f.src} alt={f.alt} loading="lazy" /><figcaption>{f.alt}</figcaption></figure>)}</div> : null; }
/** Dessin (carte) ou fiche mise en page du document, nettoyé par la porte commune (securite.ts). */
function Carte({ html }: { html?: string }) {
  const d = useRef<HTMLDivElement>(null), h = useMemo(() => (html ? htmlPropre(html) : null), [html]);
  /* image introuvable (hors ligne) : masquée. L'attribut onerror du document est retiré par le nettoyage. */
  useEffect(() => { const e = d.current; if (!e) return; const f = (x: Event) => { if (x.target instanceof HTMLImageElement) x.target.style.display = 'none'; }; e.addEventListener('error', f, true); return () => e.removeEventListener('error', f, true); }, [h]);
  return h ? <div ref={d} className="dc-carte" dangerouslySetInnerHTML={h} /> : null;
}

/** Le document, ligne par ligne. « ouvert » : toutes les explications sont visibles ; sinon, on touche une ligne. */
function Lignes({ doc, texte, ouvert, court }: { doc: string; texte: string; ouvert?: boolean; court?: boolean }) {
  const [tout, setTout] = useState(!!ouvert), [une, setUne] = useState(-1), [long, setLong] = useState(false), T = useMemo(() => texte.split('\n'), [texte]);
  useEffect(() => { setUne(-1); setLong(false); }, [texte]);
  const max = court || long ? T.length : 60, vus = T.slice(0, max);
  return <div className="dc-papier"><p className="dc-outils"><button type="button" aria-pressed={tout} onClick={() => setTout(!tout)}>{tout ? 'Cacher les explications' : 'Montrer toutes les explications'}</button>{!tout && <small>Ou touche une ligne.</small>}</p>
    <ol>{vus.map((l, i) => { const x = expliquer(doc, T, i); if (!l.trim()) return <li key={i} className="vide" aria-hidden="true" />; const o = tout || une === i;
      return <li key={i} className={o ? 'o' : ''}>{tout ? <code>{l}</code> : <button type="button" aria-expanded={o} onClick={() => setUne(o ? -1 : i)}><code>{l}</code></button>}{o && x && <p>{gras(x)}</p>}</li>; })}</ol>
    {T.length > max && <button type="button" className="dc-suite" onClick={() => setLong(true)}>Voir les {T.length - max} lignes suivantes</button>}</div>;
}
function Questions({ q }: { q: Quiz[] }) {
  const [r, setR] = useState<Record<number, number>>({}); if (!q.length) return null;
  return <><h2>Vérifie que tu as compris</h2>{q.map(([t, ch, ok, why], i) => <fieldset key={i} className="dc-q"><legend>{t}</legend>{ch.map((c, j) => <label key={j} className={r[i] === undefined ? '' : j === ok ? 'ok' : r[i] === j ? 'ko' : ''}><input type="radio" name={'dq' + i} checked={r[i] === j} onChange={() => setR({ ...r, [i]: j })} /> {c}</label>)}{r[i] !== undefined && <p role="status"><b>{r[i] === ok ? 'Juste.' : 'Non.'}</b> {why}</p>}</fieldset>)}</>;
}
function Accueil({ D, I }: { D: Doc; I: Images | null }) {
  const R = D.parcours.find((p) => `${p.ac}:${p.mi}` === D.ref)!, nom = (k: string) => D.fiches.find((f) => f.id === k)!.n; let ph = '';
  return <><p className="crumb"><a href="#/cours">Tous les cours</a></p><h1>Documentation de vol</h1><OngletsDoc ici="documentaire" /><p className="lead">Un vol entier, raconté par ses papiers. Tu lis, tu regardes, tu apprends à comprendre chaque document. Pas besoin du simulateur.</p>
    <Figures k="accueil" I={I} />
    <h2>Trois façons d'étudier, dans cet ordre</h2><ol className="dc-trois"><li><b>Les documents.</b> Tu y es. Tu comprends ce que le pilote lit, et pourquoi.</li><li><b><a href="#/cours/plan">Les étapes du vol</a>.</b> Tu découvres l'appareil, ses pièces et ses boutons, étape par étape.</li><li><b>Le simulateur.</b> Tu fais le vol toi-même.</li></ol>
    <h2>Le vol, étape par étape</h2><p>Vol d'exemple : {D.noms[R.ac]}, de Paris-Orly à La Réunion. Les images viennent toutes de ce vol.</p>
    <ol className="dc-etapes">{D.etapes.map((e, i) => { const t = e.ph !== ph; ph = e.ph; return <li key={e.id}>{t && <h3>{e.ph}</h3>}<a href={B + 'etape-' + e.id}><span className="pv-no">{i + 1}</span><span><b>{e.n}</b><small>{e.docs.map(([k]) => nom(k)).join(' · ')}</small></span></a></li>; })}</ol>
    <h2>Les {D.fiches.length} documents</h2><p>Chaque chapitre explique un document ligne par ligne, puis le montre pour les {D.parcours.length} vols du projet, sur {new Set(D.parcours.map((p) => p.ac)).size} appareils.</p>
    <ul className="dc-docs">{D.fiches.map((f) => <li key={f.id}><a href={B + f.id}><b>{f.n}</b><small>{f.quoi}</small></a></li>)}</ul>
    <p className="note">Tous les documents sont fabriqués pour apprendre [SIMULÉ]. Noms, compagnie et numéros de vol sont inventés. Ils ne servent pas à un vrai vol.</p></>;
}
function PageEtape({ D, I, id }: { D: Doc; I: Images | null; id: string }) {
  const i = D.etapes.findIndex((e) => e.id === id), e = D.etapes[i]; if (!e) return <p>Étape inconnue. <a href="#/cours/documentaire">Revenir aux documents</a></p>;
  const av = D.etapes[i - 1], ap = D.etapes[i + 1], R = D.parcours.find((p) => `${p.ac}:${p.mi}` === D.ref)!, f = (k: string) => D.fiches.find((x) => x.id === k)!;
  return <><p className="crumb"><a href="#/cours/documentaire">Documentation de vol</a> › Étape {i + 1} sur {D.etapes.length}</p><h1><span className="pv-no">{i + 1}</span> {e.n}</h1><p className="lead">{e.ou}.</p>
    {e.texte.map((t, j) => <p key={j}>{t}</p>)}<Figures k={'e-' + e.id} I={I} />
    <h2>{e.docs.length > 1 ? 'Les documents de cette étape' : 'Le document de cette étape'}</h2>
    {e.docs.map(([k, t]) => <section key={k} className="dc-usage"><h3>{f(k).n}</h3><p><b>À ce moment :</b> {t}</p><p>{f(k).quoi}</p>{R.d[k] != null && D.docs[k].textes[R.d[k]] && <details><summary>Ouvrir le document de ce vol</summary><Lignes doc={k} texte={D.docs[k].textes[R.d[k]]} /></details>}<p><a className="pv-ouvrir" href={B + k}>Étudier ce document en détail</a></p></section>)}
    <BoutonsCompris cle={'documentaire/etape-' + e.id} titre={e.n} groupe="Documentation de vol" href={B + 'etape-' + e.id} />
    <nav className="pager" aria-label="Étapes">{av ? <a href={B + 'etape-' + av.id}>← {i}. {av.n}</a> : <a href="#/cours/documentaire">← Les documents</a>}{ap ? <a href={B + 'etape-' + ap.id}>{i + 2}. {ap.n} →</a> : <a href="#/cours/plan">Suite : les étapes du vol →</a>}</nav></>;
}
function UnParcours({ D, C, k, p }: { D: Doc; C: Record<string, string[]> | null; k: string; p: Parc }) {
  const [o, setO] = useState(false), t = p.d[k] != null ? D.docs[k].textes[p.d[k]] : '';
  return <details className="dc-vol" onToggle={(e) => setO((e.target as HTMLDetailsElement).open)}><summary><b>{p.n}</b><small>{p.dep} → {p.dest}{p.absent[k] ? ' · pas de document' : ''}</small></summary>{o && (p.absent[k] ? <p>{p.absent[k]}</p> : <>{t && <Lignes doc={k} texte={t} />}{p.c[k] != null && <Carte html={C?.[k]?.[p.c[k]]} />}</>)}</details>;
}
function PageDoc({ D, I, id }: { D: Doc; I: Images | null; id: string }) {
  const i = D.fiches.findIndex((f) => f.id === id), f = D.fiches[i], { data: C } = useData<Record<string, string[]>>('parcours-doc-cartes'); if (!f) return <p>Document inconnu. <a href="#/cours/documentaire">Revenir aux documents</a></p>;
  const R = D.parcours.find((p) => `${p.ac}:${p.mi}` === D.ref)!, t = R.d[f.id] != null ? D.docs[f.id].textes[R.d[f.id]] : '', E = D.etapes.map((e, n) => ({ e, n })).filter(({ e }) => e.docs.some(([k]) => k === f.id)), av = D.fiches[i - 1], ap = D.fiches[i + 1], AC = [...new Set(D.parcours.map((p) => p.ac))];
  return <><p className="crumb"><a href="#/cours/documentaire">Documentation de vol</a> › Document {i + 1} sur {D.fiches.length}</p><h1>{f.n}</h1><p className="lead">{f.quoi}</p>
    <h2>Pourquoi ce document existe</h2><p>{f.pourquoi}</p><p><b>Quand on s'en sert :</b> {f.quand}</p>
    <p><b>Dans le vol :</b> {E.map(({ e, n }, j) => <span key={e.id}>{j ? ', ' : ''}<a href={B + 'etape-' + e.id}>étape {n + 1}, {e.n.toLowerCase()}</a></span>)}.</p>
    <Figures k={'d-' + f.id} I={I} />
    <h2>Comment l'analyser</h2><ol className="dc-ana">{f.analyser.map((x) => <li key={x}>{x}</li>)}</ol>
    <h2>Comment le comprendre</h2><p className="dc-image">{f.comprendre}</p>
    <h2>{t ? 'Le document, ligne par ligne' : 'Le document'}</h2><p>Vol d'exemple : {D.noms[R.ac]}, {R.dep} → {R.dest}.</p>
    {R.c[f.id] != null && <Carte html={C?.[f.id]?.[R.c[f.id]]} />}{t && <Lignes key={f.id} doc={f.id} texte={t} ouvert />}
    {f.sigles.length > 0 && <><h2>Les sigles</h2><dl className="dc-sig">{f.sigles.map(([a, b]) => <div key={a}><dt>{a}</dt><dd>{b}</dd></div>)}</dl></>}
    {f.pieges.length > 0 && <><h2>Les pièges</h2><ul>{f.pieges.map((x) => <li key={x}>{x}</li>)}</ul></>}
    <Questions key={'q' + f.id} q={f.quiz} />
    <h2 className="dc-tous">{f.pl}</h2><p>Les {D.parcours.length} vols du projet. Ouvre un vol, puis touche une ligne pour la comprendre.</p>
    {AC.map((a) => { const L = D.parcours.filter((p) => p.ac === a); return <section key={a} className="dc-ac"><h3>{D.noms[a]}</h3>{L.map((p) => <UnParcours key={p.mi + f.id} D={D} C={C} k={f.id} p={p} />)}</section>; })}
    <BoutonsCompris cle={'documentaire/' + f.id} titre={f.n} groupe="Documentation de vol" href={B + f.id} />
    <nav className="pager" aria-label="Documents">{av ? <a href={B + av.id}>← {av.n}</a> : <a href="#/cours/documentaire">← Les documents</a>}{ap ? <a href={B + ap.id}>{ap.n} →</a> : <a href="#/cours/documentaire">Revenir aux documents →</a>}</nav></>;
}
export function Documentaire({ sub }: { sub?: string }) {
  const { data: D, error } = useData<Doc>('parcours-doc'), { data: I } = useData<Images>('parcours-doc-images');
  useEffect(() => { window.scrollTo(0, 0); }, [sub]);
  if (error) return <p className="page err">Données indisponibles : {error}</p>; if (!D) return <p className="page">Chargement…</p>;
  return <section className="page pv dc">{!sub ? <Accueil D={D} I={I} /> : sub.startsWith('etape-') ? <PageEtape key={sub} D={D} I={I} id={sub.slice(6)} /> : <PageDoc key={sub} D={D} I={I} id={sub} />}</section>;
}
