// Introduction et table des matières « plan de vol », pages d'étape, bouton « Le faire en simulation » de chaque cours.
import { useEffect, useMemo, useRef, useState } from 'react';
import { AC, ZONES, item, type Item } from '../cours/aeronef/donnees';
import { allParts, useCourses } from '../courses';
import { DOCS_PILOTE } from '../cours/docsPilote';
import { PHYSIQUE } from '../cours/physique';
import { MATHS } from '../cours/maths';
import { MEDICAL } from '../cours/medical';
import { ANATOMIE, EXTREME } from '../cours/corpsHumain';
import { GEOLOGIE } from '../cours/geologie';
import { GROUPS, PHASES } from '../modules/calc-convert/lib/aviation';
import { CHAP, lien as lienPro, titre } from './CoursPro';
import { HORS, PARCOURS, PLAN, REPERES, adresse, adresseSim, choixSur, etape, garderChoix, lieuDe, lireChoix, phaseVers, volEtapes, type Choix, type Etape, type EtapeVol, type Lien, type Sous } from '../cours/plan/plan';

export function useChoix(): Choix { const [c, set] = useState(lireChoix); useEffect(() => { const f = () => set(lireChoix()); window.addEventListener('cs-choix', f); return () => window.removeEventListener('cs-choix', f); }, []); return c; }
export function ChoixVol({ court }: { court?: boolean }) {
  const c = useChoix();
  return <div className={'pv-choix' + (court ? ' court' : '')}><label>Appareil<select value={c.ac} onChange={(e) => garderChoix(choixSur(e.target.value, null))}>{Object.keys(PARCOURS).map((a) => <option key={a} value={a}>{AC[a].n}</option>)}</select></label>
    <label>Vol<select value={c.mi} onChange={(e) => garderChoix(choixSur(c.ac, e.target.value))}>{PARCOURS[c.ac].map(([m, n]) => <option key={m} value={m}>{n}</option>)}</select></label></div>;
}
/** Le bouton : ouvre le parcours choisi, directement à l'étape. */
export function EnSimulation({ k, petit, ac }: { k: string; petit?: boolean; ac?: string }) {
  const h = useChoix(), c = ac && ac !== h.ac && PARCOURS[ac] ? { ac, mi: PARCOURS[ac][0][0] } : h, s = etape(c.ac, k, c.mi); if (!s) return null;
  return <a className={'pv-sim' + (petit ? ' petit' : '')} href={adresseSim(c.ac, c.mi, k)}><b>▶ Le faire en simulation</b><small>{AC[c.ac].n}, étape {s.i} sur {s.n} : {k === 'securite' && s.exact ? 'message de sécurité, pendant le roulage' : s.t}{!s.exact && ' (la plus proche sur cet appareil)'}</small></a>;
}
const TIT: Record<string, string> = {}; for (const [p, c] of Object.entries({ phy: PHYSIQUE, mat: MATHS, med: MEDICAL, ana: ANATOMIE, ext: EXTREME, geo: GEOLOGIE, doc: DOCS_PILOTE })) c.parts.forEach((x) => x.chapters.forEach((h) => { TIT[`${p}:${h.id}`] = h.title; }));
(GROUPS as { id: string; label: string }[]).forEach((g) => { TIT['cal:g-' + g.id] = 'Formules : ' + g.label; }); (PHASES as { id: string; title: string }[]).forEach((g) => { TIT['cal:ph-' + g.id] = 'Calculs : ' + g.title; });
Object.assign(TIT, { 'atl:avion': 'Atelier en grand : l\'avion entier, étape par étape', 'atl:moteurs': 'Atelier en grand : les moteurs en 3D animée', 'atl:souffle': 'Atelier en grand : poussée et souffle, la voiture projetée', 'atl:helice': 'Atelier en grand : hélice ou rotor', 'atl:roues': 'Atelier en grand : les roues et le train', 'aer:vues': 'Les vues de l\'appareil', 'aer:equipements': 'Chaque bouton et chaque écran du poste', 'aer:inverse': 'De la pièce au bouton', 'aer:cabine': 'La cabine', 'aer:coupes': 'Coupes, couches et scanner', 'aer:structures': 'Structures : matériaux, modèle éclaté, accidents', 'aer:ordre': 'Tous les gestes, dans l\'ordre réel' });
function useTitres() { const { cycles } = useCourses(); return useMemo(() => { const M: Record<string, string> = { ...TIT }; if (cycles) allParts(cycles).forEach((p) => p.mods.forEach((m) => { M[`${p.id}/${m.id}`] = m.t; })); return (l: Lien) => l.titre || M[l.cle] || (l.cle.startsWith('pro:') && CHAP[l.cle.slice(4)] ? titre(CHAP[l.cle.slice(4)].ch) : cycles ? l.cle : '…'); }, [cycles]); }
const Cours = ({ l, ac, nom }: { l: Lien; ac: string; nom: (l: Lien) => string }) => <li><a href={adresse(l, ac, lienPro)}>{nom(l)}</a></li>;

/* ---------- le trajet dessiné : les vraies étapes du vol choisi ---------- */
const useVol = () => { const c = useChoix(); return { c, V: useMemo(() => volEtapes(c.ac, c.mi), [c.ac, c.mi]) }; };
const lienE = (k: string) => '#/cours/plan/etape-' + k;
function Trajet({ V, ici }: { V: EtapeVol[]; ici?: number }) {
  const box = useRef<HTMLDivElement>(null), n = V.length, P = Math.max(46, Math.min(150, 960 / n)), W = P * n, X = (i: number) => P * (i + 0.5), Y = (i: number) => 148 - V[i].h * 1.3, u = P / 2, d = V.map((_, i) => (i ? `C ${X(i) - u} ${Y(i - 1)}, ${X(i) - u} ${Y(i)}, ${X(i)} ${Y(i)}` : `M${X(0)} ${Y(0)}`)).join(' ');
  useEffect(() => { const b = box.current; if (b && ici !== undefined) b.scrollLeft = (X(ici) / W) * b.scrollWidth - b.clientWidth / 2; }, [ici, n]);
  return <div className="pv-trajs" ref={box} tabIndex={0} role="group" aria-label="Le trajet, à faire glisser"><svg className="pv-traj" style={{ minWidth: n * 32 }} viewBox={`0 0 ${W} 186`} role="img" aria-label={`Le vol en ${n} étapes : ${V.map((v) => v.t).join(', ')}`}><path className="sol" d={`M10 170 H${W - 10}`} /><path className="route" d={d} />
    {V.map((v, i) => <a key={i} href={lienE(v.k)} aria-label={v.t}><title>{v.t}</title><circle className={ici === i ? 'ici' : ''} cx={X(i)} cy={Y(i)} r="17" /><text x={X(i)} y={Y(i) + 5.5} textAnchor="middle">{i}</text></a>)}</svg></div>;
}
/** Documentation de vol (auteur, 27/12/2026 19:22) : une page, deux onglets. */
export const OngletsDoc = ({ ici }: { ici: 'plan' | 'documentaire' }) => <nav className="mat-o doc-o" aria-label="Documentation de vol"><a href="#/cours/plan" aria-current={ici === 'plan' ? 'page' : undefined}>Les étapes du vol</a><a href="#/cours/documentaire" aria-current={ici === 'documentaire' ? 'page' : undefined}>Les 23 documents</a></nav>;
/** Adresses : plan/etape-<repère> pour une étape du vol choisi ; les anciennes adresses de chapitre mènent à leur première étape. */
export function PlanVol({ id }: { id?: string }) {
  useEffect(() => { window.scrollTo(0, 0); }, [id]);
  if (id && HORS[id]) return <PageHors e={PLAN.find((e) => e.id === id)!} />;
  const k = id?.startsWith('etape-') ? id.slice(6) : PLAN.find((e) => e.id === id)?.s[0].k;
  return k && Object.hasOwn(REPERES, k) ? <PageEtape k={k} /> : <Intro />;
}
function Chapitre({ e, ac, nom }: { e: Etape; ac: string; nom: (l: Lien) => string }) {
  return <li><details><summary><span className="pv-no pv-pt" aria-hidden="true">•</span><span><b>{e.n}</b><small>{e.ou}</small></span></summary><p>{e.d}</p><p><a className="pv-ouvrir" href={'#/cours/plan/' + e.id}>Ouvrir cette page</a></p>
    {e.s.map((s) => <details key={s.id} className="pv-ss"><summary>{s.n} <small>{s.l.length} cours</small></summary><p>{s.d}</p>{s.l.length > 0 && <ol>{s.l.map((l) => <Cours key={l.cle} l={l} ac={ac} nom={nom} />)}</ol>}</details>)}</details></li>;
}
function Intro() {
  const { c, V } = useVol(), nom = useTitres(), nb = new Set(PLAN.flatMap((e) => e.s.flatMap((s) => s.l.map((l) => l.cle)))).size, hors = (t: string) => PLAN.filter((e) => HORS[e.id] === t);
  return <section className="page pv"><p className="crumb"><a href="#/cours">Tous les cours</a></p><h1>Documentation de vol</h1><OngletsDoc ici="plan" />
    <p className="lead">Ici, tu apprends à voler en suivant un vol, du premier pas dans l'aéroport jusqu'au dernier interrupteur éteint.</p>
    <ul className="pv-cle"><li><b>Tu lis.</b> Chaque étape explique ce qui se passe et pourquoi.</li><li><b>Tu repères.</b> Tu trouves chaque bouton dans le poste, puis tu vois dans quel ordre on les touche.</li><li><b>Tu fais.</b> Un bouton t'emmène à la même étape dans la simulation.</li></ul>
    <p>Aucune connaissance n'est demandée au départ. Rien n'est noté. Ce projet ne remplace pas une école de pilotage : il t'y prépare.</p>
    <h2>Avant le vol</h2><ol className="pv-table">{hors('Avant le vol').map((e) => <Chapitre key={e.id} e={e} ac={c.ac} nom={nom} />)}</ol>
    <h2>Choisis ton vol</h2><p>Chaque appareil et chaque trajet a ses propres étapes. Tu débutes ? Prends le Cessna 172, le plus simple.</p><ChoixVol />
    <h2 aria-live="polite">{AC[c.ac].n} : le vol en {V.length} étapes</h2>{V[0]?.k === 'poste' && <p>Ce vol commence au poste, moteurs prêts : la préparation et la visite extérieure n'y sont pas encore. Leurs cours sont rangés dans la première étape.</p>}<Trajet V={V} />
    <ol className="pv-table" start={0}>{V.map((v, n) => <li key={c.ac + c.mi + n}><details><summary><span className="pv-no">{n}</span><span><b>{v.t}</b><small>{v.ph}</small></span></summary><p>{v.d}</p>
      <p><a className="pv-ouvrir" href={lienE(v.k)}>Ouvrir l'étape {n}</a></p>
      {v.s.map(({ s }, j) => <details key={s.id} className="pv-ss"><summary><b>{n}.{j + 1}</b> {s.n} <small>{s.l.length} cours</small></summary><p>{s.d}</p>{s.l.length > 0 && <ol>{s.l.map((l) => <Cours key={l.cle} l={l} ac={c.ac} nom={nom} />)}</ol>}</details>)}<EnSimulation k={v.k} petit /></details></li>)}</ol>
    <h2>À tout moment</h2><ol className="pv-table">{hors('À tout moment').map((e) => <Chapitre key={e.id} e={e} ac={c.ac} nom={nom} />)}</ol>
    <h2>Après le vol</h2><ol className="pv-table">{hors('Après le vol').map((e) => <Chapitre key={e.id} e={e} ac={c.ac} nom={nom} />)}</ol>
    <p className="note">{nb} cours, rangés à l'endroit du vol où ils servent. Tu préfères les voir par matière ? <a href="#/cours">Tous les cours</a>.</p></section>;
}
const Blocs = ({ L, n, ac, nom }: { L: Sous[]; n?: number; ac: string; nom: (l: Lien) => string }) => <>{L.map((s, j) => <section key={s.id} className="pv-bloc" id={s.id}><h3>{n !== undefined && `${n}.${j + 1} `}{s.n}</h3><p>{s.d}</p>{s.l.length > 0 && <ol>{s.l.map((l) => <Cours key={l.cle} l={l} ac={ac} nom={nom} />)}</ol>}</section>)}</>;
/** Chapitre qui n'est pas une étape du vol : avant, à tout moment ou après. */
function PageHors({ e }: { e: Etape }) { const { c, V } = useVol(), nom = useTitres();
  return <section className="page pv"><p className="crumb"><a href="#/cours/plan">Documentation de vol</a> › {HORS[e.id]}</p><h1>{e.n}</h1><p className="lead">{e.ou}. {e.d}</p><Blocs L={e.s} ac={c.ac} nom={nom} /><EnSimulation k={e.s[0].k} /><nav className="pager" aria-label="Étapes"><a href="#/cours/plan">← Toutes les étapes</a>{HORS[e.id] === 'Avant le vol' && V[0] && <a href={lienE(V[0].k)}>0. {V[0].t} →</a>}</nav></section>; }
function PageEtape({ k }: { k: string }) {
  const { c, V } = useVol(), a = AC[c.ac], nom = useTitres(), i = etape(c.ac, k, c.mi)!.i, v = V[i];
  /* gestes du poste dont la phase tombe sur cette étape, pour cet appareil et ce trajet */
  const P = a.ordre.map((p, n) => ({ p, i: n })).filter(({ p }) => { const x = phaseVers(p.n); return !!x && etape(c.ac, x.k, c.mi)?.i === i; }), ids = [...new Set(P.flatMap(({ p }) => p.etapes.flatMap((x) => x.ids)))], eq = ids.map((x) => item(a, x)).filter(Boolean) as Item[], Z = [1, 2, 3, 4, 5].map((z) => ({ z, l: a.pans.filter((p) => p.zone === z).flatMap((p) => p.items).filter((x) => eq.some((q) => q.id === x.id)) })).filter((q) => q.l.length);
  const S = [k !== 'securite' && etape(c.ac, k, c.mi)!.exact ? k : v.k, ...(etape(c.ac, 'securite', c.mi)?.exact && etape(c.ac, 'securite', c.mi)!.i === i ? ['securite'] : [])].filter((x, n, T) => T.indexOf(x) === n);
  const av = V[i - 1], ap = V[i + 1]; let g = 0, no = 0;
  const pager = <nav className="pager" aria-label="Étapes">{av ? <a href={lienE(av.k)}>← {i - 1}. {av.t}</a> : <a href="#/cours/plan">← Toutes les étapes</a>}{ap ? <a href={lienE(ap.k)}>{i + 1}. {ap.t} →</a> : <a href="#/cours/plan">Revoir toutes les étapes →</a>}</nav>;
  return <section className="page pv"><p className="crumb"><a href="#/cours/plan">Documentation de vol</a> › {a.n} › Étape {i} sur {V.length - 1}</p><h1><span className="pv-no">{i}</span> {v.t}</h1><p className="lead">{v.d}</p><Trajet V={V} ici={i} /><ChoixVol court />
    {v.s.length > 0 && <><h2>{++no}. Comprendre</h2><Blocs L={v.s.map((x) => x.s)} n={i} ac={c.ac} nom={nom} /></>}
    {P.length > 0 && <><h2>{++no}. Trouver les boutons</h2><p>Rangés par endroit du poste, pour les retrouver. Ce n'est pas l'ordre des gestes.</p>{Z.map((q) => <div key={q.z} className="pv-z"><h3>{ZONES[q.z]}</h3><div className="ae-puces">{q.l.map((x) => <a key={x.id} className="pv-bt" href={`#/cours/aeronef/${a.id}/equipements:${x.id}`} title={x.sert}>{x.n}</a>)}</div></div>)}
      <h2>{++no}. Les toucher dans l'ordre</h2><p>Les mêmes boutons, dans l'ordre d'un vol sur {a.n}.</p>{P.map(({ p, i: n }) => <div key={n} className="pv-ph"><h3>{p.n}</h3><ol start={g + 1}>{p.etapes.map((x, q) => { g++; return <li key={q}><small>{x.qui}</small> {x.geste}</li>; })}</ol><p><a href={`#/cours/aeronef/${a.id}/ordre:${n}`}>Voir ces gestes avec l'écran et le document</a></p></div>)}</>}
    <h2>{++no}. Le faire</h2><p>{S.length > 1 ? 'Chaque bouton ouvre' : 'Ce bouton ouvre'} la simulation directement à cette étape. Les gestes d'avant sont déjà faits.</p><div className="pv-sims">{S.map((q) => <EnSimulation key={q} k={q} />)}</div>{pager}</section>;
}
/** Une page qui parle d'un appareil précis (présentation, atelier) mène à la simulation de cet appareil, pas à celle du dernier choix. */
/** Chapitres écrits pour un seul appareil, sans son nom dans l'adresse (auteur, 27/12/2026 20:00 : « un autre vol s'est mis en route » depuis un cours sur le Rafale). */
const PROPRE: Record<string, string> = { 'g-rafale': 'rafale', catapulte: 'rafale' };
const appareilDe = (chemin: string[]) => chemin.map((x) => x.split(':')[0]).map((x) => (Object.prototype.hasOwnProperty.call(PROPRE, x) ? PROPRE[x] : x)).find((x) => Object.prototype.hasOwnProperty.call(PARCOURS, x));
/** Bandeau posé sur chaque page de cours : où ce cours sert, et le bouton vers l'étape. */
export function DansLeVol({ chemin }: { chemin: string[] }) {
  const c = useChoix(), L = lieuDe(chemin), x = L[0]; if (!x) return null; const q = HORS[x.e.id] ? null : etape(c.ac, x.s.k, c.mi);
  return <aside className="pv-band" aria-label="Dans le vol"><p><small>{q ? `Ce cours sert à l'étape ${q.i} du vol (${AC[c.ac].n})` : `Ce cours sert ${HORS[x.e.id].toLowerCase()}`}</small><a href={q ? lienE(x.s.k) : `#/cours/plan/${x.e.id}`}><b>{q ? q.t.replace(/ \(calcul papier\)$/, '') : x.e.n}</b></a> › {x.s.n}</p><EnSimulation k={x.s.k} petit ac={appareilDe(chemin)} /></aside>;
}
/** Le même bouton sous un chapitre d'un cours en pages blanches ou sous une phase du poste. */
export const SimChapitre = ({ chemin }: { chemin: string[] }) => { const x = lieuDe(chemin)[0]; return x ? <EnSimulation k={x.s.k} petit ac={appareilDe(chemin)} /> : null; };
export const SimPhase = ({ nom, ac }: { nom: string; ac: string }) => { const x = phaseVers(nom); return x ? <EnSimulation k={x.k} petit ac={ac} /> : null; };
