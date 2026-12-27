/**
 * Bloc COURS (GO_PRO_METEO, 19/12/2026) : 00 préparatoire, 01 météo, 02 mathématiques et calculs, 03 lien maths et météo,
 * 04 autres cours, annexes, glossaire, notes, lecteur PDF. Les cours existants gardent leurs adresses et leur contenu.
 */
import { CalcPanel } from '../components/CalcPanel';
import { MatieresOnglets } from '../components/CoursOnglets';
import { memo, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import DOMPurify from 'dompurify';
import { useUser } from '../auth';
import type { ProBlock, ProChapter, ProCourse } from '../cours/pro/types';
import { PREPARATOIRE } from '../cours/pro/preparatoire';
import { METEO } from '../cours/pro/meteo';
import { LIAISON } from '../cours/pro/liaison';
import { ANNEXES, type Annexe } from '../cours/pro/annexes';
import { SOURCES } from '../cours/pro/sources';
import { SCENARIOS } from '../cours/pro/scenarios';
import { NOTIONS, PAR_ID } from '../cours/pro/notions';
import { Schema } from '../cours/pro/Schema';
import { Activite } from '../cours/pro/Activites';
import { Attitude } from '../cours/ateliers/Attitude';
import { etat, ouvrir, useEtat, type Note } from '../cours/pro/etat';
import { has, plat, t } from '../cours/pro/outils';
import { glossData, makeGlossary, NOTION_DE } from '../glossaire';
import { Entrainement, Preparation, Statuts } from './Preparation';

export const PRO: Record<string, ProCourse> = { preparatoire: PREPARATOIRE, meteo: METEO, liaison: LIAISON };
export const CHAP: Record<string, { c: ProCourse; ch: ProChapter; i: number }> = {};
for (const c of Object.values(PRO)) c.chapters.forEach((ch, i) => { CHAP[ch.id] = { c, ch, i }; });
export const lien = (id: string) => `#/cours/${CHAP[id].c.id}/${id}`;
/** Titre traduit s'il a une clé (c.<id>), sinon celui du chapitre. */
export const titre = (ch: ProChapter) => (has('c.' + ch.id) ? t('c.' + ch.id) : ch.title);
const md = (s: string) => DOMPurify.sanitize(s.replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/(^|[\s(])_(.+?)_(?=[\s).,;]|$)/g, '$1<i>$2</i>'));
/** memo : React 19 réécrit innerHTML à chaque dessin, ce qui effacerait les notions soulignées. */
const H = memo(({ s }: { s: string }) => <span className="gm" dangerouslySetInnerHTML={{ __html: md(s) }} />);

function Bloc({ b }: { b: ProBlock }): ReactNode {
  if ('fig' in b) return <Schema id={b.fig} />;
  if ('attitude' in b) return <Attitude choix />;
  if ('act' in b) return <Activite id={b.act} />;
  if ('err' in b) return <div className="pc-err"><b>{t('u.erreur')}</b><p><H s={b.err} /></p></div>;
  if ('p' in b) return <p><H s={b.p} /></p>;
  if ('h' in b) return <h3>{b.h}</h3>;
  if ('f' in b) return <div className="wp-formula">{b.f.split('\n').map((l, i) => <div key={i}>{l}</div>)}</div>;
  if ('ul' in b) return <ul>{b.ul.map((x, i) => <li key={i}><H s={x} /></li>)}</ul>;
  if ('tb' in b) return <div className="pc-tb"><table className="wp-tb"><tbody>{b.tb.map((r, i) => <tr key={i}>{r.map((c, j) => (b.head && i === 0 ? <th key={j} scope="col">{c}</th> : <td key={j}><H s={c} /></td>))}</tr>)}</tbody></table></div>;
  if ('ex' in b) return <div className="wp-ex"><b>Exemple.</b> <H s={b.ex} /><ol>{b.steps.map((s, i) => <li key={i}><H s={s} /></li>)}</ol></div>;
  if ('note' in b) return <div className="wp-note"><H s={b.note} /></div>;
  if ('code' in b) return <pre className="wp-code notr">{b.code}</pre>;
  return null;
}

/* ---------- notions cliquables : boîte du glossaire complétée (glossaire.ts), même boîte pour tous les cours ---------- */
function useNotions(dep: string, ctx: { course: string; chapter: string }, noter: (n: { concept?: string; text?: string }) => void) {
  const ref = useRef<HTMLDivElement>(null);
  const cb = useRef(noter); cb.current = noter;
  useEffect(() => {
    const root = ref.current; if (!root) return;
    const G = makeGlossary(window, glossData(true)), vus = new Set<string>();
    root.querySelectorAll('.gm').forEach((el) => G.mark(el, { once: vus }));
    const on = (e: Event) => cb.current((e as CustomEvent).detail);
    window.addEventListener('cs-note', on);
    return () => { window.removeEventListener('cs-note', on); G.close(); };
  }, [dep, ctx.chapter]);
  return ref;
}

/* ---------- notes ---------- */
function EtatNotes() {
  const s = useEtat(), k = s.sync === 'erreur' ? 'u.errnote' : s.sync === 'encours' ? 'u.encours' : s.sync === 'compte' ? 'u.enregc' : 'u.enreg';
  return <span className={'nt-s ' + s.sync} role="status" key={k}>{t(k)}</span>;
}
function UneNote({ n, voir }: { n: Note; voir?: boolean }) {
  const [conf, setConf] = useState(false), c = CHAP[n.chapter];
  return (
    <li className="nt" data-note={n.id}>
      {voir && c && <p className="nt-o"><a href={lien(n.chapter)}><b>{c.ch.code}</b> <span>{titre(c.ch)}</span></a></p>}
      {n.concept && has(`n.${n.concept}.t`) && <p className="nt-o">{t(`n.${n.concept}.t`)}</p>}
      <textarea className="notr" defaultValue={n.text} placeholder={t('u.ecrire')} aria-label={t('u.notes')} rows={4} maxLength={10000} onChange={(e) => etat.ecrire(n.id, e.target.value)} />
      <p className="nt-b"><time className="notr" dateTime={n.updatedAt}>{new Date(n.updatedAt).toLocaleString('fr-FR', { dateStyle: 'short', timeStyle: 'short' })}</time>
        {conf ? <><span>{t('u.confirm')}</span> <button type="button" className="pc-mini danger" onClick={() => etat.supprimer(n.id)}>{t('u.supprimer')}</button> <button type="button" className="pc-mini" onClick={() => setConf(false)}>{t('u.annuler')}</button></>
          : <button type="button" className="pc-mini" onClick={() => setConf(true)}>{t('u.supprimer')}</button>}</p>
    </li>
  );
}
function PanneauNotes({ course, chapter, open, setOpen }: { course: string; chapter: string; open: boolean; setOpen: (x: boolean) => void }) {
  const s = useEtat(), L = s.notes({ chapter });
  return (
    <aside className={'nt-p' + (open ? ' on' : '')} aria-label={t('u.notes')}>
      <button type="button" className="nt-t" aria-expanded={open} onClick={() => setOpen(!open)}><span aria-hidden="true">✎</span> <span>{t('u.notes')}</span> <span className="notr">({L.length})</span></button>
      {open && <div className="nt-c"><EtatNotes />{!s.online && <p className="nt-l">{t('u.local')}</p>}
        <button type="button" className="pc-b" onClick={() => s.ajouter({ course, chapter })}>{t('u.ajnote')}</button>
        {L.length ? <ul>{[...L].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).map((n) => <UneNote key={n.id} n={n} />)}</ul> : <p>{t('u.aucune')}</p>}</div>}
    </aside>
  );
}

/* ---------- questions ---------- */
function Questions({ ch }: { ch: ProChapter }) {
  const [a, setA] = useState<Record<number, number>>({}), fini = useRef(false);
  const choisir = (i: number, j: number) => {
    const b = { ...a, [i]: j }; setA(b);
    if (!fini.current && Object.keys(b).length === ch.quiz.length) { fini.current = true; const d = new Date().toISOString(); etat.essai(ch.id, ch.quiz.filter((q, k) => b[k] === q.c).length, ch.quiz.length, ch.quiz.flatMap((q, k) => (b[k] === q.c ? [] : [{ q: q.q, r: q.o[b[k]], ok: q.o[q.c], at: d }]))); }
  };
  const ok = ch.quiz.filter((q, i) => a[i] === q.c).length;
  return (
    <section className="pc-q"><h3>{t('u.questions')}</h3>
      {ch.quiz.map((q, i) => (
        <fieldset key={i}><legend>{i + 1}. {q.q}</legend>
          {q.o.map((o, j) => <label key={j} className={a[i] == null ? '' : j === q.c ? 'good' : a[i] === j ? 'bad' : ''}><input type="radio" name={ch.id + i} disabled={a[i] != null} checked={a[i] === j} onChange={() => choisir(i, j)} /> <span>{o}</span></label>)}
          {a[i] != null && <p className="why" role="status"><b>{t(a[i] === q.c ? 'u.bonne' : 'u.faux')}</b> <span>{q.why}</span></p>}
        </fieldset>))}
      {Object.keys(a).length === ch.quiz.length && <p className="score">{ok} / {ch.quiz.length} <button type="button" className="pc-mini" onClick={() => { fini.current = false; setA({}); }}>Recommencer</button></p>}
    </section>
  );
}
function Sources({ ids }: { ids?: string[] }) {
  if (!ids?.length) return null;
  return <section className="pc-src"><h3>{t('u.sources')}</h3><ul>{ids.map((s) => <li key={s}><a href={SOURCES[s].u} target="_blank" rel="noopener noreferrer">{SOURCES[s].t}</a> <small>({SOURCES[s].d})</small></li>)}</ul></section>;
}

/* ---------- lecture d'un chapitre ---------- */
function Chapitre({ id }: { id: string }) {
  const { c, ch, i } = CHAP[id], s = useEtat(), p = s.prog(id), [open, setOpen] = useState(false), prev = c.chapters[i - 1], next = c.chapters[i + 1];
  const ref = useNotions(id, { course: c.id, chapter: id }, (n) => { s.ajouter({ course: c.id, chapter: id, concept: n.concept, text: n.text }); setOpen(true); });
  useEffect(() => { etat.ouvrirChapitre(id); document.title = `${ch.code} ${ch.title} — Cockpit School`; }, [id]);
  return (
    <div className="pc">
      <Barre c={c} />
      <div className="pc-l">
        <nav className="pc-n" aria-label={t('u.chapitres')}><details open={innerWidth > 1000}><summary>{t('u.chapitres')}</summary><ol>{c.chapters.map((x) => <li key={x.id} aria-current={x.id === id ? 'page' : undefined} className={s.prog(x.id)?.read ? 'lu' : ''}><a href={lien(x.id)}><b>{x.code}</b> <span>{titre(x)}</span></a></li>)}</ol></details></nav>
        <article className="pc-a" key={id} ref={ref as never}>
          <p className="wp-kicker"><span>{c.num}</span> · <span>{ch.code}</span></p>
          <h1>{titre(ch)}</h1>
          <p className="pc-o">
            <button type="button" className="pc-mini" aria-pressed={!!p?.fav} onClick={() => s.marquer(id, { fav: !p?.fav })}><span aria-hidden="true">{p?.fav ? '★' : '☆'}</span> <span>{t(p?.fav ? 'u.defavori' : 'u.favori')}</span></button>
            <a className="pc-mini" href={`#/cours/pdf/${c.id}/${ch.code}`}>{t('u.lirepdf')}</a>
            {ch.sim && <a className="pc-mini sim" href={`#/simulateur/scn:${ch.sim}:${id}`}>{t('u.sim')}</a>}
          </p>
          <section className="pc-obj"><h3>{t('u.objectifs')}</h3><ul>{ch.obj.map((o) => <li key={o}>{o}</li>)}</ul>
            {ch.pre?.length ? <p><b>{t('u.prerequis')}</b> {ch.pre.filter((x) => CHAP[x]).map((x) => <a key={x} className="pc-tag" href={lien(x)}><span>{CHAP[x].ch.code}</span> <span>{titre(CHAP[x].ch)}</span></a>)}</p> : null}</section>
          {ch.blocks.map((b, j) => <Bloc key={j} b={b} />)}
          <section className="pc-sum"><h3>{t('u.resume')}</h3><ul>{ch.sum.map((x) => <li key={x}>{x}</li>)}</ul></section>
          <Questions key={id} ch={ch} />
          {ch.sim && <section className="pc-sim"><h3>{t('u.sim')}</h3><p><b>{SCENARIOS[ch.sim].t}</b></p><p>{SCENARIOS[ch.sim].obs}</p><a className="pc-b" href={`#/simulateur/scn:${ch.sim}:${id}`}>{t('u.sim')}</a></section>}
          <Statuts ids={ch.gl} />
          {ch.links?.length ? <section><h3>{t('u.liens')}</h3><ul>{ch.links.map(([u, x]) => <li key={u}><a href={u}>{x}</a></li>)}</ul></section> : null}
          <Sources ids={ch.src} />
          <p className="pc-fin"><button type="button" className="pc-b" aria-pressed={!!p?.read} onClick={() => s.marquer(id, { read: !p?.read })}><span aria-hidden="true">{p?.read ? '✓' : '○'}</span> <span>{t(p?.read ? 'u.dejalu' : 'u.lu')}</span></button></p>
          <nav className="pc-pn">{prev ? <a href={lien(prev.id)}><small>{t('u.precedent')}</small><span>{titre(prev)}</span></a> : <span />}{next ? <a href={lien(next.id)}><small>{t('u.suivant')}</small><span>{titre(next)}</span></a> : <span />}</nav>
          <p className="pc-av">{t('u.avertir')}</p>
        </article>
        <PanneauNotes course={c.id} chapter={id} open={open} setOpen={setOpen} />
      </div>
    </div>
  );
}
function Barre({ c }: { c?: ProCourse }) {
  return <nav className="pc-bar" aria-label={t('u.cours')}><a href="#/cours">← <span>{t('u.cours')}</span></a>{c && <a href={`#/cours/${c.id}`}><span>{c.num}</span> · <span>{t('u.c' + c.num)}</span></a>}<span className="pc-sp" /><a href="#/cours/glossaire">{t('u.glossaire')}</a><a href="#/cours/annexes">{t('u.annexes')}</a><a href="#/cours/notes">{t('u.notes')}</a><a href={`#/cours/pdf${c ? '/' + c.id : ''}`}>{t('u.pdf')}</a></nav>;
}
function Sommaire({ c }: { c: ProCourse }) {
  const s = useEtat();
  return <div className="pc"><Barre /><article className="pc-a solo"><p className="wp-kicker">{c.num}</p><h1>{t('u.c' + c.num)}</h1><p className="wp-sub">{t(`u.c${c.num}d`)}</p>
    <ol className="pc-ch">{c.chapters.map((x) => { const p = s.prog(x.id); return <li key={x.id} className={p?.read ? 'lu' : ''}><a href={lien(x.id)}><b>{x.code}</b> <span>{titre(x)}</span></a>{p?.fav && <span aria-hidden="true"> ★</span>}{p?.total ? <small className="notr"> {p.best}/{p.total}</small> : null}{p?.read && <small> {t('u.dejalu')}</small>}</li>; })}</ol>
    <p><a className="pc-b" href={`#/cours/pdf/${c.id}`}>{t('u.lirepdf')}</a></p></article></div>;
}

/* ---------- annexes et glossaire ---------- */
function UneAnnexe({ a }: { a: Annexe }) {
  return <section className="pc-ax" id={a.id}><h2>{a.title}</h2>{a.blocks.map((b, i) => <Bloc key={i} b={b} />)}<p>{a.ch.map((x) => <a key={x} className="pc-tag" href={lien(x)}><span>{CHAP[x].ch.code}</span> <span>{titre(CHAP[x].ch)}</span></a>)}</p><Sources ids={a.src} /></section>;
}
function Annexes({ id }: { id?: string }) {
  const a = ANNEXES.find((x) => x.id === id), ref = useNotions('ax' + id, { course: 'annexes', chapter: id || 'annexes' }, (n) => { if (a) etat.ajouter({ course: CHAP[a.ch[0]].c.id, chapter: a.ch[0], concept: n.concept, text: n.text }); });
  return <div className="pc"><Barre /><article className="pc-a solo" key={id} ref={ref as never}><h1>{t('u.annexes')}</h1>{a ? <><UneAnnexe a={a} /><p><a href="#/cours/annexes">← <span>{t('u.annexes')}</span></a></p></> : <ol className="pc-ch">{ANNEXES.map((x) => <li key={x.id}><a href={'#/cours/annexes/' + x.id}>{x.title}</a></li>)}</ol>}</article></div>;
}
interface Entree { k: string; t: string; d: string; n?: string; ch?: string; steps?: string[] }
function entrees(): Entree[] {
  const G = glossData(false), pris = new Set(NOTIONS.flatMap((n) => n.terms));
  const L: Entree[] = NOTIONS.map((n) => ({ k: n.id, t: t(`n.${n.id}.t`), d: t(`n.${n.id}.d`), n: n.id, ch: n.ch }));
  for (const [k, v] of Object.entries(G)) if (!pris.has(k) && !/^[\d×]/.test(k)) L.push({ k, t: v[0], d: v[1], steps: v[2] });
  return L.sort((a, b) => plat(a.t).localeCompare(plat(b.t)));
}
function Glossaire({ id }: { id?: string }) {
  const L = useMemo(entrees, []), [q, setQ] = useState(''), [f, setF] = useState('');
  useEffect(() => { if (id) document.getElementById('g-' + id)?.scrollIntoView({ block: 'center' }); }, [id]);
  const m = plat(q.trim()), R = L.filter((e) => (!m || plat(e.t + ' ' + e.d + ' ' + e.k).includes(m)) && (!f || (e.n && (PAR_ID[e.n].ch === f || CHAP[f].ch.gl.includes(e.n)))));
  let l = '';
  return <div className="pc"><Barre /><article className="pc-a solo"><h1>{t('u.glossaire')}</h1>
    <p className="pc-f"><label><span>{t('u.chercher')}</span> <input type="search" value={q} onChange={(e) => setQ(e.target.value)} /></label> <select className="pc-sel" aria-label={t('u.chapitres')} value={f} onChange={(e) => setF(e.target.value)}><option value="">{t('u.tous')}</option>{Object.values(CHAP).map(({ ch }) => <option key={ch.id} value={ch.id}>{ch.code} · {ch.title}</option>)}</select> <output className="notr">{R.length}</output></p>
    <nav className="pc-az" aria-label="A–Z">{'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('').map((x) => { const e = R.find((y) => plat(y.t)[0]?.toUpperCase() === x); return e ? <button type="button" key={x} onClick={() => document.getElementById('g-' + e.k)?.scrollIntoView({ block: 'start' })}>{x}</button> : <span key={x}>{x}</span>; })}</nav>
    <dl className="pc-gl">{R.map((e) => { const i = plat(e.t)[0]?.toUpperCase() ?? '', tete = i !== l && /[A-Z]/.test(i); if (tete) l = i; return <div key={e.k} id={'g-' + e.k} className={id === e.k ? 'ici' : ''}>{tete && <p className="pc-let" aria-hidden="true">{i}</p>}<dt>{e.t}</dt><dd><p>{e.d}</p>{e.steps && <ol>{e.steps.map((x) => <li key={x}>{x}</li>)}</ol>}{e.n && <p>{<a className="pc-tag" href={lien(PAR_ID[e.n].ch)}><span>{CHAP[PAR_ID[e.n].ch].ch.code}</span> <span>{t('u.voirchap')}</span></a>}{PAR_ID[e.n].ax && <a className="pc-tag" href={'#/cours/annexes/' + PAR_ID[e.n].ax}>{t('u.approfondir')}</a>}</p>}</dd></div>; })}</dl></article></div>;
}
function Notes() {
  const s = useEtat(), [q, setQ] = useState(''), m = plat(q.trim()), L = s.notes().filter((n) => !m || plat(n.text + ' ' + (CHAP[n.chapter]?.ch.title ?? '') + ' ' + (n.concept ? t(`n.${n.concept}.t`) : '')).includes(m));
  const F = Object.keys(CHAP).filter((k) => s.prog(k)?.fav);
  return <div className="pc"><Barre /><article className="pc-a solo pc-notes"><h1>{t('u.notes')}</h1><p><EtatNotes /></p>{!s.online && <p className="nt-l">{t('u.local')}</p>}
    <p className="pc-f noprint"><label><span>{t('u.chercher')}</span> <input type="search" value={q} onChange={(e) => setQ(e.target.value)} /></label> <button type="button" className="pc-mini" onClick={() => window.print()}>{t('u.exporter')}</button></p>
    {L.length ? <ul className="nt-g">{L.map((n) => <UneNote key={n.id} n={n} voir />)}</ul> : <p>{t('u.aucune')}</p>}
    {F.length > 0 && <section className="noprint"><h2>{t('u.favoris')}</h2><ul>{F.map((k) => <li key={k}><a href={lien(k)}><b>{CHAP[k].ch.code}</b> <span>{titre(CHAP[k].ch)}</span></a></li>)}</ul></section>}</article></div>;
}

/* ---------- 02 : mathématiques et calculs existants, rangés ---------- */
const MATHS_PLAN: [string, [string, string][]][] = [
  ['1. Nombres et unités', [['#/cours/preparatoire/p-nombres', 'P08 · Les nombres indispensables'], ['#/cours/p0/m0-unites', 'Unités et conversions de l\'aéronautique'], ['#/cours/p7/c1', 'Calculs : unités et conversions'], ['#/cours/annexes/a-unites', 'Annexe : table des unités']]],
  ['2. Calcul, proportions, pourcentages', [['#/cours/maths', 'Mathématiques du pilote (cours complet)'], ['#/cours/p0/m0-maths', 'Mathématiques utiles au pilote']]],
  ['3. Angles, trigonométrie, vecteurs', [['#/cours/p0/m0-trigo', 'Géométrie et trigonométrie du vol'], ['#/cours/p9/L4', 'Formule 4 : triangle des vitesses'], ['#/cours/p9/L9', 'Formule 9 : vent sur la piste']]],
  ['4. Atmosphère, altitude, vitesses', [['#/cours/physique', 'Physique du vol (cours complet)'], ['#/cours/p7/c2', 'Atmosphère, pression et altimétrie'], ['#/cours/p7/c3', 'Les vitesses : IAS, CAS, TAS, Mach, sol'], ['#/cours/p9/L2', 'Formule 2 : ISA et altimétrie'], ['#/cours/p9/L3', 'Formule 3 : vitesses']]],
  ['5. Distance, temps, carburant', [['#/cours/p7/c4', 'Navigation : temps, distance, vent'], ['#/cours/p7/c5', 'Carburant : bilan et réserves'], ['#/cours/p9/L5', 'Formule 5 : temps, distance, consommation'], ['#/cours/p9/L13', 'Formule 13 : PET et PNR']]],
  ['6. Masse, performances, trajectoires', [['#/cours/p7/c6', 'Masse et centrage'], ['#/cours/p7/c7', 'Performances'], ['#/cours/p7/c8', 'Montée, descente et virage'], ['#/cours/p9', 'Partie 9 : calculs du pilote de ligne']]],
  ['7. Tout le recueil de calculs', [['#/cours/calculs', 'Cours complet des calculs et calculatrice'], ['#/cours/p7', 'Partie 7 : calculs pour remplir les documents']]],
];
function Maths() {
  return <div className="pc"><Barre /><article className="pc-a solo"><p className="wp-kicker">02</p><h1>{t('u.c02')}</h1><p className="wp-sub">{t('u.c02d')}</p>{MATHS_PLAN.map(([h, l]) => <section key={h}><h2>{h}</h2><ul>{l.map(([u, x]) => <li key={u}><a href={u}>{x}</a></li>)}</ul></section>)}<p><a className="pc-b" href="#/cours/liaison">{t('u.c03')}</a></p></article></div>;
}

/* ---------- accueil du bloc COURS ---------- */
function Rubrique({ id, t: titre, children }: { id: string; t: string; children: ReactNode }) {
  return <section className="pc-rub" aria-labelledby={id}><h2 id={id}>{titre}</h2><ul className="pc-ks">{children}</ul></section>;
}
function Lien({ h, b, d }: { h: string; b: string; d: string }) {
  return <li className="pc-k"><a href={h}><b>{b}</b><span>{d}</span></a></li>;
}

export function Accueil({ autres }: { autres: ReactNode }) {
  const s = useEtat(), last = s.last(), user = useUser();
  const [calc, setCalc] = useState(false);
  useEffect(() => { void ouvrir(); }, [user?.email]);
  const fait = (c: ProCourse) => c.chapters.filter((x) => s.prog(x.id)?.read).length;
  const carte = (n: string, href: string, c?: ProCourse) => <li className={'pc-k k' + n}><a href={href}><span className="pc-num">{n}</span><b>{t('u.c' + n)}</b><span>{t(`u.c${n}d`)}</span>{c && <span className="pc-pr"><progress max={c.chapters.length} value={fait(c)} aria-label={t('u.c' + n)} /><small className="notr">{fait(c)} / {c.chapters.length}</small></span>}</a></li>;
  return (
    <section className="page pc-home">
      <MatieresOnglets />
      {/* 25/12/2026 11:50 : « Réinitialiser » à côté du titre. On clique : la lecture revient à zéro et « Reprendre ma lecture » disparaît. On ne clique pas : on reprend où l'on s'est arrêté.
          Demande confirmation ; les notes et favoris restent. */}
      <div className="pc-tete"><h1>{t('u.cours')}</h1>{last && CHAP[last] && <button type="button" className="pc-raz"
        onClick={() => { if (confirm('Remettre la progression des cours à zéro ?\n\nLa lecture en cours, les chapitres lus, les exercices et les statuts seront effacés. Vos notes et favoris sont gardés.')) etat.remiseAZero(); }}><span aria-hidden="true">↻</span> <span>Réinitialiser</span></button>}</div>
      <p className="lead">{t('u.lead')}</p>
      <p className="dc-voies"><a className="pv-sim" href="#/cours/documentaire"><b>1. 📑 Le parcours documentaire</b><small>Un vol entier en texte et en images, document par document</small></a><a className="pv-sim" href="#/cours/plan"><b>2. 🛫 Ton plan de vol</b><small>Tous les cours, rangés dans l'ordre d'un vol</small></a><a className="pv-sim" href="#/simulateur"><b>3. ✈ Le simulateur</b><small>Faire le vol soi-même</small></a></p>
      <p className="pc-reprise">{last && CHAP[last] ? <a className="pc-b" href={lien(last)}><span>{t('u.reprendre')}</span> · <span>{CHAP[last].ch.code}</span> <span>{titre(CHAP[last].ch)}</span></a> : <a className="pc-b" href="#/cours/preparatoire">{t('u.commencer')}</a>}</p>
      {/* Classement des cours (demande de l'auteur, 22/12/2026 21:54) : préparatoire, météorologie, géologie, mathématiques,
          histoire de l'aviation, médecine aéronautique, aéronautique, outils, documents annexes ; puis les autres cours. */}
      <Rubrique id="r-prep" t="Préparatoire">
        {carte('00', '#/cours/preparatoire', PREPARATOIRE)}
        <Lien h="#/cours/aeronef" b="✈ Présentation générale de l'aéronef" d="Vues de l'appareil, chaque bouton et chaque écran, la pièce qui bouge, puis tout dans l'ordre réel d'un vol. Avions de ligne, petits avions, hélicoptères." />
        <Lien h="#/cours/preparation" b={t('u.preparation')} d={t('u.preparationd')} />
        <Lien h="#/cours/officier" b={t('u.officier')} d={t('u.officierd')} />
        <Lien h="#/cours/aeronefs" b={t('u.registre')} d={t('u.registred')} />
        <Lien h="#/simulateur/niveau" b="🎯 Test de niveau" d="60 questions, du facile au difficile (≈ 25 min) : indique par quoi commencer. Facultatif, ne bloque rien, aucune note." />
        <Lien h="#/simulateur/acad" b="🎓 Académie : commencer par le cours" d="Débutant ? L'avion, le vol, le pilote, puis le cours du simulateur, le brevet et la reconversion professionnelle." />
        <Lien h="#/simulateur/intro" b="📘 Introduction au projet" d="La présentation complète du simulateur et de la méthode d'étude (aussi dans ENTRÉE)." />
      </Rubrique>
      <Rubrique id="r-comm" t="Communications">
        <Lien h="#/cours/tour" b="🗼 Tour de contrôle" d="Qui parle à l'avion, quand et avec quels mots. Tous les échanges de chaque vol, et ce que fait le contrôle en cas d'incident." />
        <Lien h="#/cours/ecoute" b="🎧 Entraînement aux communications" d="Écoute un message, réponds, écris ce que tu as compris, puis vérifie. Contrôle, poste de pilotage et cabine, pour chaque appareil et chaque parcours." />
      </Rubrique>
      <Rubrique id="r-meteo" t="Météorologie">{carte('01', '#/cours/meteo', METEO)}</Rubrique>
      <Rubrique id="r-geo" t="Géologie"><Lien h="#/cours/geologie" b="🪨 Géologie pour l'aéronautique" d="Les terrains et leur physique : herbe, sable, argile, marécage, neige, lac salé, gravier ; pistes et portance ; volcans, relief, sols sous les aéroports." /></Rubrique>
      <Rubrique id="r-maths" t="Mathématiques">
        {carte('02', '#/cours/mathematiques')}
        <Lien h="#/cours/calculs" b="📘 Cours complet des calculs" d="Toutes les formules du pilote, exemples et exercices corrigés, avec la calculatrice." />
        {carte('03', '#/cours/liaison', LIAISON)}
        <Lien h="#/cours/maths" b="📐 Mathématiques du pilote" d="Proportions, pourcentages, angles, trigonométrie, vecteurs : le cours complet." />
        <Lien h="#/cours/entrainement" b={t('u.entrainement')} d="S'entraîner aux calculs sans calculatrice." />
      </Rubrique>
      <Rubrique id="r-hist" t="Histoire de l'aviation"><Lien h="#/cours/histoire" b="🕰 Histoire de l'aviation" d="Histoire de la sécurité aérienne : 86 accidents FAA, année par année, leçons et fiche de synthèse." /></Rubrique>
      <Rubrique id="r-med" t="Médecine aéronautique"><Lien h="#/cours/medical" b="🩺 Médecine aéronautique" d="Hypoxie, pression, désorientation, fatigue, vision, aptitude." /><Lien h="#/cours/anatomie" b="🫀 Le pilote et l'anatomie humaine" d="Squelette, cerveau, nerfs, sang, organes, sens, membres : le corps entier en 3D." /><Lien h="#/cours/extreme" b="🧊 Corps humain en milieu extrême" d="Altitude, vitre brisée à 20 000 m, plusieurs g en Rafale : 3D et calculateurs." /></Rubrique>
      <Rubrique id="r-aero" t="Aéronautique">
        <Lien h="#/cours/documents" b="📄 Les documents du pilote" d="Dossier de vol, devis de masse, carburant, log de navigation, manifeste." />
        <Lien h="#/cours/physique" b="⚛ Physique du vol" d="L'air, les forces, les vitesses, les moteurs, l'électricité et les ondes." />
        <Lien h="#/cours/ateliers" b="🔍 Ateliers en grand : moteurs, hélices, roues" d="L'avion de l'atelier agrandi, étape par étape. Moteurs, hélices et trains en 3D animée, et la voiture projetée par le souffle." />
        <Lien h="#/simulateur/sys" b="⚙ Atelier des systèmes" d="Un bouton → la pièce qu'il actionne : électricité, carburant, hydraulique, air, gouvernes, appareil par appareil." />
        <Lien h="#/simulateur/qcm" b="✔ QCM : séries de questions" d="Procédures, masse et centrage, carburant, navigation, roulage, appareil ; correction expliquée." />
      </Rubrique>
      <Rubrique id="r-labo" t="Laboratoire"><Lien h="#/cours/labo" b="🎧 AUDIO VISUAL TESTS LAB" d="Exercices visuels, auditifs (casque) et de réaction ; calibration ; résultats pour vous seul. Pas un examen médical." /></Rubrique>
      <Rubrique id="r-outils" t="Outils">
        <li className="pc-k"><a href="#/cours" onClick={(e) => { e.preventDefault(); setCalc(true); }}><b>🧮 Calculatrice et formules</b><span>La calculatrice du pilote, avec ses formules et mini-cours.</span></a></li>
        <Lien h="#/cours/notes" b={'🗒 ' + t('u.notes')} d="Bloc-notes persistant : vos notes et favoris sont gardés sur cet appareil (et sur votre compte en ligne)." />
        <Lien h="#/cours/pdf" b={t('u.pdf')} d="Lire les volumes en PDF." />
        <Lien h="#/cours/notions" b="✗ Mes notions à revoir" d="Tout ce que tu as marqué « pas compris », dans les cours et dans les parcours. Le rapport s'imprime." />
      </Rubrique>
      <Rubrique id="r-annexes" t="Documents annexes">
        <Lien h="#/cours/annexes" b={t('u.annexes')} d="Tables, unités et compléments communs à tous les cours." />
        <Lien h="#/cours/glossaire" b={t('u.glossaire')} d="Les définitions de tous les termes." />
      </Rubrique>
      {calc && <CalcPanel variant="cours" onClose={() => setCalc(false)} />}
      <h2 id="autres"><span className="pc-num">04</span> <span>{t('u.c04')}</span></h2><p className="sub">{t('u.c04d')}</p>
      {autres}
    </section>
  );
}

/* ---------- volume imprimable : source des PDF (tools/cours_pro/pdf.py) ---------- */
function Volume({ id }: { id: string }) {
  const c = PRO[id], axes = c ? [] : ANNEXES, ref = useRef<HTMLElement>(null);
  const gl = c ? [...new Set(c.chapters.flatMap((x) => x.gl))] : NOTIONS.map((n) => n.id);
  const T = c ? c.title : 'Annexes et glossaire';
  useEffect(() => {
    document.title = `COCKPIT SCHOOL - ${T}`;
    const root = ref.current!, G = makeGlossary(window, glossData(true));
    root.querySelectorAll('.pv-c').forEach((s) => { const vus = new Set<string>(); s.querySelectorAll('.gm').forEach((el) => G.mark(el, { once: vus })); });
    // dans le PDF, une notion mène à sa définition en fin de volume ; un lien vers un autre chapitre mène à ce chapitre s'il est dans le volume
    root.querySelectorAll<HTMLElement>('.gl').forEach((el) => { const n = NOTION_DE(el.dataset.g!); if (!n || !gl.includes(n)) { el.replaceWith(el.textContent || ''); return; } const a = document.createElement('a'); a.href = '#g-' + n; a.className = 'pv-g'; a.textContent = el.textContent; el.replaceWith(a); });
    root.querySelectorAll<HTMLAnchorElement>('a[href^="#/"]').forEach((a) => { const k = a.getAttribute('href')!.split('/').pop()!, i = document.getElementById('c-' + k) ? 'c-' + k : document.getElementById('a-' + k.replace(/^a-/, '')) ? k : ''; if (i) a.setAttribute('href', '#' + i); else { const s = document.createElement('span'); s.className = a.className; s.innerHTML = a.innerHTML; a.replaceWith(s); } });
    root.dataset.pret = '1';
  }, [id]);
  return (
    <article className="pv" ref={ref}>
      <header className="pv-t"><p className="wp-kicker">COCKPIT SCHOOL SIMULATOR</p><h1>{T}</h1><p className="wp-sub">{c ? c.sub : 'Explications détaillées et définitions, communes à tous les volumes.'}</p><p>Version {c ? c.version : PREPARATOIRE.version}</p><p className="pc-av">Document pédagogique. Il ne remplace ni un instructeur, ni une école agréée, ni les documents officiels. Exemples fictifs.</p></header>
      <nav className="pv-s" id="sommaire"><h2>Sommaire</h2><ol>{(c ? c.chapters.map((x) => ['c-' + x.id, `${x.code} · ${x.title}`]) : axes.map((a) => [a.id, a.title])).concat([['glossaire', 'Glossaire']]).map(([h, x]) => <li key={h}><a href={'#' + h}>{x}</a></li>)}</ol></nav>
      {c?.chapters.map((ch) => <section className="pv-c" key={ch.id} id={'c-' + ch.id}><h2>{ch.code} · {ch.title}</h2><p className="pv-r"><a href="#sommaire">Retour au sommaire</a></p>
        <h3>Objectifs</h3><ul>{ch.obj.map((o) => <li key={o}>{o}</li>)}</ul>{ch.pre?.length ? <p><b>À lire avant :</b> {ch.pre.map((x) => <a key={x} className="pc-tag" href={'#/' + x}>{CHAP[x].ch.code} · {CHAP[x].ch.title}</a>)}</p> : null}
        {ch.blocks.map((b, j) => <Bloc key={j} b={b} />)}
        <h3>À retenir</h3><ul>{ch.sum.map((x) => <li key={x}>{x}</li>)}</ul>
        <h3>Questions</h3><ol>{ch.quiz.map((q, j) => <li key={j}>{q.q}<ul className="pv-q">{q.o.map((o, k) => <li key={k}>{'ABCD'[k]}. {o}</li>)}</ul></li>)}</ol>
        <div className="wp-cor"><h3>Corrigé</h3><ol>{ch.quiz.map((q, j) => <li key={j}><b>{'ABCD'[q.c]}.</b> {q.why}</li>)}</ol></div>
        <Sources ids={ch.src} /></section>)}
      {axes.map((a) => <div className="pv-c" key={a.id}><UneAnnexe a={a} /></div>)}
      <section className="pv-c" id="glossaire"><h2>Glossaire</h2><p className="pv-r"><a href="#sommaire">Retour au sommaire</a></p><dl className="pc-gl">{gl.map((g) => ({ g, n: t(`n.${g}.t`) })).sort((a, b) => plat(a.n).localeCompare(plat(b.n))).map(({ g, n }) => <div key={g} id={'g-' + g}><dt>{n}</dt><dd>{t(`n.${g}.d`)}</dd></div>)}</dl></section>
    </article>
  );
}

export function CoursPro({ part, sub }: { part: string; sub?: string }) {
  const user = useUser();
  useEffect(() => { void ouvrir(); }, [user?.email]);
  useEffect(() => { window.scrollTo(0, 0); }, [part, sub]);
  if (part === 'volume' && sub) return <Volume id={sub} />;
  if (part === 'annexes') return <Annexes id={sub} />;
  if (part === 'glossaire') return <Glossaire id={sub} />;
  if (part === 'notes') return <Notes />;
  if (part === 'mathematiques') return <Maths />;
  if (part === 'preparation') return <div className="pc"><Barre /><Preparation /></div>;
  if (part === 'entrainement') return <div className="pc"><Barre /><Entrainement key={sub} id={sub} /></div>;
  const c = PRO[part];
  if (sub && CHAP[sub]) return <Chapitre key={sub} id={sub} />;
  return <Sommaire c={c} />;
}
export const PRO_PARTS = new Set([...Object.keys(PRO), 'annexes', 'glossaire', 'notes', 'mathematiques', 'volume', 'preparation', 'entrainement']);
