/** Calculs sans aide, parcours de préparation en 8 niveaux et tableau de bord (GO_PRO_METEO_SUP § 11 à 15, 19/12/2026). */
import { useState, type ReactNode } from 'react';
import { EXOS, type Tirage } from '../cours/pro/exercices';
import { STATUTS, useEtat, type Statut } from '../cours/pro/etat';
import { NOTIONS } from '../cours/pro/notions';
import { t } from '../cours/pro/outils';
import { CHAP, lien, titre } from './CoursPro';

const alea = (a: number, b: number, p: number) => a + p * Math.floor(Math.random() * (Math.floor((b - a) / p) + 1));

export function Entrainement({ id }: { id?: string }) {
  const s = useEtat(), x = EXOS.find((e) => e.id === id) ?? EXOS[0];
  const [T, setT] = useState<Tirage>(() => x.gen(alea)), [v, setV] = useState(''), [r, setR] = useState<null | boolean>(null);
  const num = parseFloat(v.replace(/\s/g, '').replace(',', '.').replace('−', '-')), p = s.prog('x:' + x.id);
  const valider = (e: React.FormEvent) => { e.preventDefault(); if (r != null || !Number.isFinite(num)) return; const ok = Math.abs(num - T.r) <= T.tol; setR(ok); s.exercice(x.id, ok, x.n, ok ? undefined : { q: T.q, r: v, ok: T.r.toLocaleString('fr-FR', { maximumFractionDigits: 2 }) + ' ' + T.u, at: new Date().toISOString() }); };
  return <article className="pc-a solo"><h1>{t('u.entrainement')}</h1><p className="wp-sub">{t('u.entrd')}</p>
    <ul className="ex-l">{EXOS.map((e) => { const q = s.prog('x:' + e.id); return <li key={e.id}><a className="pc-tag" aria-current={e.id === x.id ? 'page' : undefined} href={'#/cours/entrainement/' + e.id}><span>{e.t}</span>{q?.tries ? <span className="notr"> {q.total}/{q.tries}</span> : null}{(q?.best ?? 0) >= 3 ? <span aria-hidden="true"> ✓</span> : null}</a></li>; })}</ul>
    <form className="ac" onSubmit={valider}><h4>{x.t}</h4><p className="ex-q">{T.q}</p>
      <p><input className="ex-i" inputMode="decimal" autoComplete="off" value={v} disabled={r != null} onChange={(e) => setV(e.target.value)} aria-label={x.t} /> <b className="notr">{T.u}</b> {r == null && <button className="pc-b" disabled={!Number.isFinite(num)}>{t('u.valider')}</button>}</p>
      {r != null && <div className="ac-r" role="status"><p><b>{t(r ? 'u.bonne' : 'u.faux')}</b></p><ol>{T.steps.map((y) => <li key={y}>{y}</li>)}</ol><p><button type="button" className="pc-b" onClick={() => { setT(x.gen(alea)); setV(''); setR(null); }}>{t('u.nouveau')}</button> <a className="pc-mini" href={lien(x.ch)}>{t('u.voirchap')}</a></p></div>}
    </form>{p?.tries ? <p className="notr">✓ {p.total} / {p.tries}</p> : null}</article>;
}

/** Les huit niveaux : uniquement des renvois vers les cours, calculs et parcours existants. */
interface Niveau { t: string; l: [string, string][]; n: string[]; x?: string[] }
export const NIVEAUX: Niveau[] = [
  { t: 'Comprendre l\'avion', l: [['#/cours/preparatoire/p-aeronef', 'Qu\'est-ce qu\'un aéronef ?'], ['#/cours/p1/avion', 'L\'avion et ses parties'], ['#/cours/preparatoire/p-forces', 'Les quatre forces'], ['#/cours/preparatoire/p-mouvements', 'Les axes et les mouvements'], ['#/cours/p1/instr', 'Les instruments de bord'], ['#/cours/glossaire', 'Vocabulaire : le glossaire']], n: ['aeronef', 'portance', 'trainee', 'cap', 'pression'] },
  { t: 'Bases mathématiques', l: [['#/cours/preparatoire/p-nombres', 'Les nombres indispensables'], ['#/cours/maths', 'Calcul mental, proportions, angles, trigonométrie, vecteurs, graphiques']], n: ['kt', 'nm', 'ft', 'hpa'], x: ['kmh', 'metres'] },
  { t: 'Météorologie', l: [['#/cours/meteo', 'Les seize chapitres de météorologie'], ['#/cours/liaison', 'Lien mathématiques et météo']], n: ['isa', 'temperature', 'densite', 'rosee', 'vent', 'cumulus', 'cumulonimbus', 'brouillard', 'turbulence', 'givrage', 'metar', 'taf'], x: ['isa', 'base', 'densite'] },
  { t: 'Calculs aéronautiques', l: [['#/cours/p7/c4', 'Navigation : temps, distance, vent'], ['#/cours/p7/c5', 'Carburant et autonomie'], ['#/cours/p7/c6', 'Masse et centrage'], ['#/cours/liaison/l-travers', 'Vent de face et de travers']], n: ['tas', 'gs', 'derive', 'ventdetravers', 'degagement'], x: ['temps', 'conso', 'travers', 'derive'] },
  { t: 'Préparation du vol', l: [['#/cours/documents', 'Les documents du pilote'], ['#/cours/preparatoire/p-observer', 'Lire les instruments'], ['#/cours/meteo/m14', 'Préparation météorologique'], ['#/cours/v-b/doc-route', 'Étude de route'], ['#/cours/v-b/doc-checklist', 'Les check-lists'], ['#/cours/p8', 'Sécurité des vols'], ['#/cours/p3/lic', 'Les licences et leurs limites']], n: ['qnh', 'qfe', 'plafond', 'vmc', 'vfr', 'temsi', 'wintem'], x: ['hauteur', 'couche'] },
  { t: 'Pratique sur simulateur', l: [['#/simulateur', 'Ouvrir le simulateur'], ['#/appareils/c172', 'Le Cessna 172, avion école'], ['#/cours/p2/sim3', 'Apprendre avec le simulateur']], n: ['agl', 'amsl', 'fl'] },
  { t: 'Communications', l: [['#/cours/p6/p090', 'Communications : alphabet et messages'], ['#/cours/p8/s_phr', 'Phraséologie'], ['#/cours/e1/e4-anglais', 'Anglais : entraînement']], n: ['utc'] },
  { t: 'Révision et évaluation', l: [['#/cours/entrainement', 'Calculs sans aide'], ['#/cours/meteo/m15', 'Études de situations'], ['#/cours/notes', 'Reprendre mes notes']], n: [] },
];
const QI = ['Comment se déroule un vol découverte ? Que pourrai-je faire moi-même ?', 'Quels sont le budget et la durée réalistes d\'une formation ici ?', 'Quel certificat médical faut-il, et à quel moment ?', 'Quelles sont les limites de vent et de visibilité pour un débutant ?', 'Comment décidez-vous d\'annuler un vol à cause de la météo ?'];

export function Preparation() {
  const s = useEtat();
  const part = (a: number, b: number) => (b ? Math.round((a / b) * 100) : 0);
  const chap = (ids: string[]) => part(ids.filter((k) => { const p = s.prog(k); return p?.read && p.total && (p.best ?? 0) / p.total >= 0.7; }).length, ids.length);
  const solide = (n: string) => ['comprise', 'demontree'].includes(s.statutDe(n));
  const tous = Object.keys(CHAP), meteo = tous.filter((k) => CHAP[k].c.id === 'meteo'), exoOk = EXOS.filter((e) => (s.prog('x:' + e.id)?.best ?? 0) >= 3).length, ins = ['qnh', 'qfe', 'agl', 'amsl', 'fl', 'cap', 'tas', 'gs'];
  const J: [string, number, string][] = [
    ['Progression théorique', chap(tous), 'Chapitres lus et réussis à 70 % ou plus.'],
    ['Maîtrise des calculs', part(exoOk, EXOS.length), 'Calculs réussis trois fois de suite, sans aide.'],
    ['Compréhension météorologique', chap(meteo), 'Chapitres M01 à M16 lus et réussis à 70 % ou plus.'],
    ['Connaissance des instruments', part(ins.filter(solide).length, ins.length), 'Notions d\'instruments comprises ou démontrées.'],
  ];
  const faibles = NOTIONS.filter((n) => ['revoir', 'encours'].includes(s.statutDe(n.id))), suiv = tous.find((k) => !s.prog(k)?.read);
  const bar = (v: number): ReactNode => <><progress max={100} value={v} /> <b className="notr">{v} %</b></>;
  return <article className="pc-a solo pc-prep"><h1>{t('u.preparation')}</h1><p className="wp-sub">{t('u.preparationd')}</p>
    <section className="pc-sum"><h2>{t('u.suisje')}</h2><p className="pc-av">{t('u.jamais')}</p>
      <ul className="pr-j">{J.map(([n, v, d]) => <li key={n}><span><b>{n}</b><small>{d}</small></span><span>{bar(v)}</span></li>)}
        <li><span><b>Exercices dans le simulateur</b><small>Les vols et leurs bilans sont dans le carnet du simulateur. Ils ne sont pas encore reliés à ce tableau.</small></span><span>—</span></li></ul>
      <p><b>{t('u.prochain')}</b> {suiv ? <a className="pc-b" href={lien(suiv)}><span>{CHAP[suiv].ch.code}</span> <span>{titre(CHAP[suiv].ch)}</span></a> : <a className="pc-b" href="#/cours/entrainement">{t('u.entrainement')}</a>}</p>
      <h3>{t('u.aconsolider')}</h3>{faibles.length ? <p>{faibles.map((n) => <a key={n.id} className="pc-tag" href={'#/cours/glossaire/' + n.id}><span>{t(`n.${n.id}.t`)}</span> · <span>{t('st.' + s.statutDe(n.id))}</span></a>)}</p> : <p>—</p>}
      <h3>{t('u.instructeur')}</h3><ul>{QI.map((q) => <li key={q}>{q}</li>)}</ul></section>
    {NIVEAUX.map((N, i) => { const tot = N.n.length + (N.x?.length ?? 0), f = N.n.filter(solide).length + (N.x ?? []).filter((e) => (s.prog('x:' + e)?.best ?? 0) >= 3).length;
      return <section key={N.t} className="pr-n"><h2><span className="pc-num">{String(i + 1).padStart(2, '0')}</span> <span>{N.t}</span></h2>{tot > 0 && <p>{bar(part(f, tot))}</p>}<ul>{N.l.map(([u, x]) => <li key={u}><a href={u}>{x}</a></li>)}{N.x?.map((e) => <li key={e}><a href={'#/cours/entrainement/' + e}>{EXOS.find((y) => y.id === e)!.t}</a></li>)}</ul>
        {i === 5 && <p className="pc-av">Les gestes réels s'apprennent avec un instructeur qualifié. Le simulateur aide à comprendre, pas à remplacer cet apprentissage.</p>}</section>; })}
  </article>;
}

/** Statut de chaque notion d'un chapitre ; « démontrée » ne se choisit pas, elle se gagne par les exercices sans aide. */
export function Statuts({ ids }: { ids: string[] }) {
  const s = useEtat(); if (!ids.length) return null;
  return <section className="pc-st"><h3>{t('u.statut')}</h3><ul>{ids.map((n) => { const v = s.statutDe(n), x = EXOS.find((e) => e.n.includes(n)); return <li key={n}><a className="pc-tag" href={`#/cours/glossaire/${n}`}>{t(`n.${n}.t`)}</a>
    {v === 'demontree' ? <b className="st-d">✓ <span>{t('st.demontree')}</span></b> : <span className="st-c" role="group" aria-label={t(`n.${n}.t`)}>{STATUTS.slice(0, 5).map((k: Statut) => <button type="button" key={k} aria-pressed={v === k} onClick={() => s.statut(n, k)}>{t('st.' + k)}</button>)}</span>}
    {x && <a className="pc-mini" href={'#/cours/entrainement/' + x.id}>{t('u.entrainement')}</a>}</li>; })}</ul></section>;
}
