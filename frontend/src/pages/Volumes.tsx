// Volumes imprimables ajoutés au lecteur PDF (auteur, 27/12/2026 08:35 : « il faut ajouter tous les autres cours »).
// Même contenu que l'écran ; page source de tools/cours_pro/pdf.py, adresse #/cours/volume/<id>.
import { useEffect, type ReactNode } from 'react';
import DOMPurify from 'dompurify';
import { enrichHtml } from '../cours-plus';
import { withFormules } from '../formules';
import { useCourses } from '../courses';
import { useData, type Module } from '../data';
import { AC, TYPES, ZONES } from '../cours/aeronef/donnees';
import { CHAPITRES } from '../cours/comm/tour';
import { SOURCES } from '../cours/comm/scenes';
import { expliquer } from '../cours/documentaire/lignes';
import { EVTS, FICHE, THEMES, dateFr, nomVol, synthese, type Theme } from '../cours/history';

type Chap = { id: string; t: string; c: ReactNode };
type Vol = { t: string; s: string; ch: Chap[] };
const safe = (h: string) => ({ __html: DOMPurify.sanitize(h.replace(/<details(?![^>]*\bopen)/g, '<details open')) });
const gras = (t: string) => t.split(/(\*\*.+?\*\*)/).map((x, i) => (x.startsWith('**') ? <b key={i}>{x.slice(2, -2)}</b> : x));
const Questions = ({ q }: { q: [string, string[], number, string][] }) => (q.length ? <><h3>Questions</h3><ol>{q.map(([t, o]) => <li key={t}>{t}<ul className="pv-q">{o.map((x, k) => <li key={k}>{'ABCDEF'[k]}. {x}</li>)}</ul></li>)}</ol><div className="wp-cor"><h3>Corrigé</h3><ol>{q.map(([t, , k, w]) => <li key={t}><b>{'ABCDEF'[k]}.</b> <span dangerouslySetInnerHTML={safe(withFormules(t, w || ''))} /></li>)}</ol></div></> : null);

/** Lignes du document : une explication n'est écrite qu'une fois ; une longue suite de lignes de même sorte (liste des passagers) est coupée. */
function lignesUtiles(id: string, T: string[]): [string, string][] {
  const R: [string, string][] = []; let avant = '', n = 0;
  T.forEach((l, i) => { if (!l.trim()) return; const x = expliquer(id, T, i) || ''; if (x && x === avant) { n++; if (n < 4) R.push([l, '']); else if (n === 4) R.push(['…', 'Les lignes suivantes se lisent de la même façon.']); } else { avant = x; n = 0; R.push([l, x]); } });
  return R;
}
/** Académie : cycles 0 à IV, et cycle V découpé par matière. */
const ACAD: Record<string, [string, string, string[] | null]> = {
  'academie-0': ['0', 'Académie · Cours 0 · Préparation scientifique', null], 'academie-1': ['I', 'Académie · Cours I · Initiation', null], 'academie-2': ['II', 'Académie · Cours II · Confirmé', null],
  'academie-3': ['III', 'Académie · Cours III · Sélection ENAC', null], 'academie-4': ['IV', 'Académie · Cours IV · Le vol de A à Z', null],
  'officier-maths': ['V', 'Préparation officier · Mathématiques', ['p5-maths']], 'officier-physique': ['V', 'Préparation officier · Physique', ['p5-phys']], 'officier-chimie': ['V', 'Préparation officier · Chimie', ['p5-chimie']],
  'officier-si': ['V', 'Préparation officier · Méthode, ingénieur, informatique, vivant, synthèse', ['p5-intro', 'p5-si', 'p5-info', 'p5-vivant', 'p5-synth']],
};
const module = (m: Module) => <><div className="pv-b" dangerouslySetInnerHTML={safe(enrichHtml(m.id, m.h))} /><Questions q={(m.quiz ?? []).map((q) => [q.q, q.o, q.c, q.why || ''])} /></>;

function useVolume(id: string): Vol | null {
  const { cycles } = useCourses(), { data: D } = useData<any>('parcours-doc');
  if (ACAD[id]) { const [c, t, P] = ACAD[id], C = cycles?.find((x) => x.id === c); return C ? { t, s: C.d, ch: C.parts.filter((p) => !P || P.includes(p.id)).flatMap((p) => p.mods.map((m) => ({ id: m.id, t: m.t, c: module(m) }))) } : null; }
  if (id === 'tour') return { t: 'La tour de contrôle', s: 'Qui parle à l\'avion, quand, et avec quels mots.', ch: [...CHAPITRES.map((c) => ({ id: c.id, t: c.n, c: <><p>{c.d}</p>{c.b.map((b, i) => (b.p ? <p key={i}>{b.p}</p> : b.note ? <p key={i} className="wp-note">{b.note}</p> : b.l ? <ul key={i}>{b.l.map((x) => <li key={x}>{x}</li>)}</ul> : b.o ? <ol key={i}>{b.o.map((x) => <li key={x}>{x}</li>)}</ol> : b.t ? <table key={i} className="wp-tb"><tbody>{b.t.map((r, k) => <tr key={k}>{r.map((x, j) => (k ? <td key={j}>{x}</td> : <th key={j}>{x}</th>))}</tr>)}</tbody></table> : null))}<Questions q={c.q} /></> })), { id: 'sources', t: 'Sources', c: <ul>{SOURCES.map(([n, d, h]) => <li key={h}><a href={h}>{n}</a> : {d}</li>)}</ul> }] };
  if (id === 'aeronef') return { t: 'L\'aéronef : équipements et gestes des dix appareils', s: 'Chaque bouton, chaque écran, ce qu\'il commande et pourquoi. Puis tous les gestes d\'un vol, dans l\'ordre. À ne pas utiliser en vol réel.', ch: Object.values(AC).map((a) => ({ id: a.id, t: a.n, c: <>{[1, 2, 3, 4, 5, 6].map((z) => { const L = a.pans.filter((p) => p.zone === z); return L.length ? <div key={z}><h3>{z}. {ZONES[z]}</h3>{L.map((p) => <table key={p.n} className="wp-tb"><tbody><tr><th colSpan={3}>{p.n}</th></tr>{p.items.map((i) => <tr key={i.id}><td><b>{i.n}</b><br /><small>{TYPES[i.type]}</small></td><td>{i.sert}</td><td>{i.act}{i.eff && ' → ' + i.eff}</td></tr>)}</tbody></table>)}</div> : null; })}<h3>Dans l'ordre d'un vol</h3>{a.ordre.map((p) => <div key={p.n}><p><b>{p.n}</b>{p.pq && '. ' + p.pq}</p><ol>{p.etapes.map((e, k) => <li key={k}><b>{e.qui}</b> : {e.geste}</li>)}</ol></div>)}</> })) };
  if (id === 'histoire') return { t: 'Histoire de l\'aviation : les leçons des accidents', s: `${EVTS.length} accidents de la bibliothèque publique de la FAA, rangés par famille. Aucun nom de victime n'est cité.`, ch: (Object.keys(THEMES) as Theme[]).map((t) => ({ id: t, t: THEMES[t].n, c: <><p><b>Leçon :</b> {FICHE[t].lecon}</p><p><b>Mesures adoptées :</b> {FICHE[t].mesures}</p><p><b>Pour le pilote :</b> {FICHE[t].pilote}</p>{EVTS.filter((e) => e.theme === t).map((e) => <div key={e.id} className="pv-e"><h3>{dateFr(e.date)} · {nomVol(e)}, {e.aeronef}</h3><p>{e.lieu}. {e.bilan}</p><p>{synthese(e)}</p>{e.lecons?.length ? <><p><b>Leçons</b></p><ul>{e.lecons.map((x) => <li key={x}>{x}</li>)}</ul></> : null}<p><b>Mesures</b></p><ul>{e.mesures_adoptees.map((x) => <li key={x}>{x}</li>)}</ul><p><small>Source : <a href={e.source.url}>FAA Lessons Learned, {e.id}</a></small></p></div>)}</> })) };
  if (id === 'documentaire') {
    if (!D) return null; const R = D.parcours.find((p: any) => `${p.ac}:${p.mi}` === D.ref), nom = (k: string) => D.fiches.find((f: any) => f.id === k).n;
    return { t: 'Le parcours documentaire', s: `Un vol entier raconté par ses papiers : ${D.noms[R.ac]}, de Paris-Orly à La Réunion. Documents fabriqués pour apprendre [SIMULÉ].`, ch: [
      ...D.etapes.map((e: any, i: number) => ({ id: 'e-' + e.id, t: `Étape ${i + 1} · ${e.n}`, c: <><p><i>{e.ou}.</i></p>{e.texte.map((x: string, j: number) => <p key={j}>{x}</p>)}{e.docs.map(([k, x]: [string, string]) => <p key={k}><b><a href={'#c-d-' + k}>{nom(k)}</a></b> : {x}</p>)}</> })),
      ...D.fiches.map((f: any) => { const T: string[] = R.d[f.id] != null ? (D.docs[f.id]?.textes?.[R.d[f.id]] || '').split('\n') : []; return { id: 'd-' + f.id, t: f.n, c: <><p>{f.quoi}</p><p><b>Pourquoi il existe :</b> {f.pourquoi}</p><p><b>Quand on s'en sert :</b> {f.quand}</p><h3>Comment l'analyser</h3><ol>{f.analyser.map((x: string) => <li key={x}>{x}</li>)}</ol><p className="wp-note">{f.comprendre}</p>{T.length > 0 && <><h3>Ligne par ligne</h3><ul className="pv-l">{lignesUtiles(f.id, T).map(([l, x], i) => <li key={i}><code>{l}</code>{x && <span>{gras(x)}</span>}</li>)}</ul></>}{f.sigles.length > 0 && <><h3>Les sigles</h3><ul>{f.sigles.map(([a, b]: [string, string]) => <li key={a}><b>{a}</b> : {b}</li>)}</ul></>}{f.pieges.length > 0 && <><h3>Les pièges</h3><ul>{f.pieges.map((x: string) => <li key={x}>{x}</li>)}</ul></>}<Questions q={f.quiz} /></> }; })] };
  }
  return null;
}
export const VOLUMES = new Set([...Object.keys(ACAD), 'tour', 'aeronef', 'histoire', 'documentaire']);
export function Volumes({ id }: { id: string }) {
  const V = useVolume(id);
  useEffect(() => { if (!V) return; document.title = 'COCKPIT SCHOOL - ' + V.t; const r = document.querySelector<HTMLElement>('.pv.vol')!;
    r.querySelectorAll<HTMLAnchorElement>('a[href^="#/"]').forEach((a) => { const k = 'c-' + a.getAttribute('href')!.split('/').pop(); if (document.getElementById(k)) a.setAttribute('href', '#' + k); else { const s = document.createElement('span'); s.innerHTML = a.innerHTML; a.replaceWith(s); } });
    r.dataset.pret = '1'; }, [!!V, id]);
  if (!V) return <p className="page">Chargement…</p>;
  return <article className="pv vol"><header className="pv-t"><p className="wp-kicker">COCKPIT SCHOOL SIMULATOR</p><h1>{V.t}</h1><p className="wp-sub">{V.s}</p><p className="pc-av">Document pédagogique. Il ne remplace ni un instructeur, ni une école agréée, ni les documents officiels.</p></header>
    <nav className="pv-s" id="sommaire"><h2>Sommaire</h2><ol>{V.ch.map((c) => <li key={c.id}><a href={'#c-' + c.id}>{c.t}</a></li>)}</ol></nav>
    {V.ch.map((c, i) => <section className="pv-c" key={c.id} id={'c-' + c.id}><h2>{i + 1}. {c.t}</h2><p className="pv-r"><a href="#sommaire">Retour au sommaire</a></p>{c.c}</section>)}</article>;
}
