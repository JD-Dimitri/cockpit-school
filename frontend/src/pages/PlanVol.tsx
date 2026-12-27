// Introduction et table des matières « plan de vol », pages d'étape, bouton « Le faire en simulation » de chaque cours.
import { useEffect, useMemo, useState } from 'react';
import { AC, ZONES, item, type Ac, type Item } from '../cours/aeronef/donnees';
import { allParts, useCourses } from '../courses';
import { DOCS_PILOTE } from '../cours/docsPilote';
import { PHYSIQUE } from '../cours/physique';
import { MATHS } from '../cours/maths';
import { MEDICAL } from '../cours/medical';
import { ANATOMIE, EXTREME } from '../cours/corpsHumain';
import { GEOLOGIE } from '../cours/geologie';
import { GROUPS, PHASES } from '../modules/calc-convert/lib/aviation';
import { CHAP, lien as lienPro, titre } from './CoursPro';
import { PARCOURS, PLAN, REPERES, adresse, adresseSim, choixSur, etape, garderChoix, lieuDe, lireChoix, phaseVers, reperesDe, type Choix, type Etape, type Lien } from '../cours/plan/plan';

export function useChoix(): Choix { const [c, set] = useState(lireChoix); useEffect(() => { const f = () => set(lireChoix()); window.addEventListener('cs-choix', f); return () => window.removeEventListener('cs-choix', f); }, []); return c; }
export function ChoixVol({ court }: { court?: boolean }) {
  const c = useChoix();
  return <div className={'pv-choix' + (court ? ' court' : '')}><label>Appareil<select value={c.ac} onChange={(e) => garderChoix(choixSur(e.target.value, null))}>{Object.keys(PARCOURS).map((a) => <option key={a} value={a}>{AC[a].n}</option>)}</select></label>
    <label>Vol<select value={c.mi} onChange={(e) => garderChoix(choixSur(c.ac, e.target.value))}>{PARCOURS[c.ac].map(([m, n]) => <option key={m} value={m}>{n}</option>)}</select></label></div>;
}
/** Le bouton : ouvre le parcours choisi, directement à l'étape. */
export function EnSimulation({ k, petit, ac }: { k: string; petit?: boolean; ac?: string }) {
  const h = useChoix(), c = ac && ac !== h.ac && PARCOURS[ac] ? { ac, mi: PARCOURS[ac][0][0] } : h, s = etape(c.ac, k); if (!s) return null;
  return <a className={'pv-sim' + (petit ? ' petit' : '')} href={adresseSim(c.ac, c.mi, k)}><b>▶ Le faire en simulation</b><small>{AC[c.ac].n}, étape {s.i} sur {s.n} : {k === 'securite' && s.exact ? 'message de sécurité, pendant le roulage' : s.t}{!s.exact && ' (la plus proche sur cet appareil)'}</small></a>;
}
const TIT: Record<string, string> = {}; for (const [p, c] of Object.entries({ phy: PHYSIQUE, mat: MATHS, med: MEDICAL, ana: ANATOMIE, ext: EXTREME, geo: GEOLOGIE, doc: DOCS_PILOTE })) c.parts.forEach((x) => x.chapters.forEach((h) => { TIT[`${p}:${h.id}`] = h.title; }));
(GROUPS as { id: string; label: string }[]).forEach((g) => { TIT['cal:g-' + g.id] = 'Formules : ' + g.label; }); (PHASES as { id: string; title: string }[]).forEach((g) => { TIT['cal:ph-' + g.id] = 'Calculs : ' + g.title; });
Object.assign(TIT, { 'atl:avion': 'Atelier en grand : l\'avion entier, étape par étape', 'atl:moteurs': 'Atelier en grand : les moteurs en 3D animée', 'atl:souffle': 'Atelier en grand : poussée et souffle, la voiture projetée', 'atl:helice': 'Atelier en grand : hélice ou rotor', 'atl:roues': 'Atelier en grand : les roues et le train', 'aer:vues': 'Les vues de l\'appareil', 'aer:equipements': 'Chaque bouton et chaque écran du poste', 'aer:inverse': 'De la pièce au bouton', 'aer:cabine': 'La cabine', 'aer:coupes': 'Coupes, couches et scanner', 'aer:structures': 'Structures : matériaux, modèle éclaté, accidents', 'aer:ordre': 'Tous les gestes, dans l\'ordre réel' });
function useTitres() { const { cycles } = useCourses(); return useMemo(() => { const M: Record<string, string> = { ...TIT }; if (cycles) allParts(cycles).forEach((p) => p.mods.forEach((m) => { M[`${p.id}/${m.id}`] = m.t; })); return (l: Lien) => l.titre || M[l.cle] || (l.cle.startsWith('pro:') && CHAP[l.cle.slice(4)] ? titre(CHAP[l.cle.slice(4)].ch) : cycles ? l.cle : '…'); }, [cycles]); }
const Cours = ({ l, ac, nom }: { l: Lien; ac: string; nom: (l: Lien) => string }) => <li><a href={adresse(l, ac, lienPro)}>{nom(l)}</a></li>;

/* ---------- le trajet dessiné : du parking au parking ---------- */
const HAUT = [0, 0, 0, 0, 0, 0, 0, 0, 34, 78, 70, 30, 0, 0];
function Trajet({ ici }: { ici?: number }) {
  const X = (i: number) => 40 + i * (920 / (PLAN.length - 1)), Yy = (i: number) => 150 - (HAUT[i] || 0) * 1.35, d = PLAN.map((_, i) => (i ? `C ${X(i) - 33} ${Yy(i - 1)}, ${X(i) - 33} ${Yy(i)}, ${X(i)} ${Yy(i)}` : `M${X(0)} ${Yy(0)}`)).join(' ');
  return <svg className="pv-traj" viewBox="0 0 1000 200" role="img" aria-label={'Le vol en ' + PLAN.length + ' étapes : ' + PLAN.map((e) => e.n).join(', ')}><path className="sol" d="M10 168 H990" /><path className="route" d={d} />
    {PLAN.map((e, i) => <a key={e.id} href={'#/cours/plan/' + e.id} aria-label={e.n}><circle className={ici === i ? 'ici' : ''} cx={X(i)} cy={Yy(i)} r="19" /><text x={X(i)} y={Yy(i) + 6} textAnchor="middle">{i}</text></a>)}</svg>;
}
/** Documentation de vol (auteur, 27/12/2026 19:22) : une page, deux onglets. */
export const OngletsDoc = ({ ici }: { ici: 'plan' | 'documentaire' }) => <nav className="mat-o doc-o" aria-label="Documentation de vol"><a href="#/cours/plan" aria-current={ici === 'plan' ? 'page' : undefined}>Les 14 étapes du vol</a><a href="#/cours/documentaire" aria-current={ici === 'documentaire' ? 'page' : undefined}>Les 23 documents</a></nav>;
export function PlanVol({ id }: { id?: string }) {
  const i = PLAN.findIndex((e) => e.id === id); useEffect(() => { window.scrollTo(0, 0); }, [id]);
  return i >= 0 ? <PageEtape key={id} i={i} /> : <Intro />;
}
function Intro() {
  const c = useChoix(), nom = useTitres(), nb = new Set(PLAN.flatMap((e) => e.s.flatMap((s) => s.l.map((l) => l.cle)))).size;
  return <section className="page pv"><p className="crumb"><a href="#/cours">Tous les cours</a></p><h1>Documentation de vol</h1><OngletsDoc ici="plan" />
    <p className="lead">Ici, tu apprends à voler en suivant un vol, du premier pas dans l'aéroport jusqu'au dernier interrupteur éteint.</p>
    <ul className="pv-cle"><li><b>Tu lis.</b> Chaque étape explique ce qui se passe et pourquoi.</li><li><b>Tu repères.</b> Tu trouves chaque bouton dans le poste, puis tu vois dans quel ordre on les touche.</li><li><b>Tu fais.</b> Un bouton t'emmène à la même étape dans la simulation.</li></ul>
    <p>Aucune connaissance n'est demandée au départ. Rien n'est noté. Ce projet ne remplace pas une école de pilotage : il t'y prépare.</p>
    <h2>Choisis ton vol</h2><p>Toute la table s'adapte. Tu débutes ? Prends le Cessna 172, le plus simple.</p><ChoixVol />
    <h2>Le vol en {PLAN.length} étapes</h2><Trajet />
    <ol className="pv-table" start={0}>{PLAN.map((e, n) => <li key={e.id}><details open={n === 0}><summary><span className="pv-no">{n}</span><span><b>{e.n}</b><small>{e.ou}</small></span></summary><p>{e.d}</p>
      <p><a className="pv-ouvrir" href={'#/cours/plan/' + e.id}>Ouvrir l'étape {n}</a></p>
      {e.s.map((s, j) => <details key={s.id} className="pv-ss"><summary><b>{n}.{j + 1}</b> {s.n} <small>{s.l.length} cours</small></summary><p>{s.d}</p>{s.l.length > 0 && <ol>{s.l.map((l) => <Cours key={l.cle} l={l} ac={c.ac} nom={nom} />)}</ol>}<EnSimulation k={s.k} petit /></details>)}</details></li>)}</ol>
    <p className="note">{nb} cours, rangés à l'endroit du vol où ils servent. Tu préfères les voir par matière ? <a href="#/cours">Tous les cours</a>.</p></section>;
}
/** Phases de « Dans l'ordre réel » qui appartiennent à une étape du plan. */
const phases = (a: Ac, e: Etape) => a.ordre.map((p, i) => ({ p, i })).filter(({ p }) => phaseVers(p.n)?.e.id === e.id);
function PageEtape({ i }: { i: number }) {
  const e = PLAN[i], c = useChoix(), a = AC[c.ac], nom = useTitres(), P = phases(a, e), ids = [...new Set(P.flatMap(({ p }) => p.etapes.flatMap((x) => x.ids)))], eq = ids.map((x) => item(a, x)).filter(Boolean) as Item[], Z = [1, 2, 3, 4, 5].map((z) => ({ z, l: a.pans.filter((p) => p.zone === z).flatMap((p) => p.items).filter((x) => eq.some((q) => q.id === x.id)) })).filter((q) => q.l.length);
  const S0 = reperesDe(e).map((k) => ({ k, s: etape(c.ac, k)! })).filter((q) => q.s), S1 = S0.filter((q) => q.s.exact), S = (S1.length ? S1 : S0.slice(0, 1)).filter((q, n, T) => T.findIndex((r) => r.s.i === q.s.i && (q.k === 'securite') === (r.k === 'securite')) === n).sort((q, r) => q.s.i - r.s.i);
  const av = PLAN[i - 1], ap = PLAN[i + 1]; let g = 0;
  const pager = <nav className="pager" aria-label="Étapes">{av ? <a href={'#/cours/plan/' + av.id}>← {i - 1}. {av.n}</a> : <a href="#/cours/plan">← Les 14 étapes</a>}{ap ? <a href={'#/cours/plan/' + ap.id}>{i + 1}. {ap.n} →</a> : <a href="#/cours/plan">Revoir les 14 étapes →</a>}</nav>;
  return <section className="page pv"><p className="crumb"><a href="#/cours/plan">Documentation de vol</a> › Étape {i}</p><h1><span className="pv-no">{i}</span> {e.n}</h1><p className="lead">{e.ou}. {e.d}</p><Trajet ici={i} /><ChoixVol court />
    <h2>1. Comprendre</h2>{e.s.map((s, j) => <section key={s.id} className="pv-bloc" id={s.id}><h3>{i}.{j + 1} {s.n}</h3><p>{s.d}</p>{s.l.length > 0 && <ol>{s.l.map((l) => <Cours key={l.cle} l={l} ac={c.ac} nom={nom} />)}</ol>}<EnSimulation k={s.k} petit /></section>)}
    {P.length > 0 && <><h2>2. Trouver les boutons</h2><p>Rangés par endroit du poste, pour les retrouver. Ce n'est pas l'ordre des gestes.</p>{Z.map((q) => <div key={q.z} className="pv-z"><h3>{ZONES[q.z]}</h3><div className="ae-puces">{q.l.map((x) => <a key={x.id} className="pv-bt" href={`#/cours/aeronef/${a.id}/equipements:${x.id}`} title={x.sert}>{x.n}</a>)}</div></div>)}
      <h2>3. Les toucher dans l'ordre</h2><p>Les mêmes boutons, dans l'ordre d'un vol sur {a.n}.</p>{P.map(({ p, i: n }) => <div key={n} className="pv-ph"><h3>{p.n}</h3><ol start={g + 1}>{p.etapes.map((x, q) => { g++; return <li key={q}><small>{x.qui}</small> {x.geste}</li>; })}</ol><p><a href={`#/cours/aeronef/${a.id}/ordre:${n}`}>Voir ces gestes avec l'écran et le document</a></p></div>)}</>}
    <h2>{P.length ? 4 : 2}. Le faire</h2><p>{S.length > 1 ? 'Chaque bouton ouvre la simulation directement à cette étape. Les gestes d\'avant sont déjà faits.' : 'Ce bouton ouvre la simulation directement à cette étape. Les gestes d\'avant sont déjà faits.'}</p><div className="pv-sims">{S.map((q) => <EnSimulation key={q.k} k={q.k} />)}</div>{pager}</section>;
}
/** Une page qui parle d'un appareil précis (présentation, atelier) mène à la simulation de cet appareil, pas à celle du dernier choix. */
/** Chapitres écrits pour un seul appareil, sans son nom dans l'adresse (auteur, 27/12/2026 20:00 : « un autre vol s'est mis en route » depuis un cours sur le Rafale). */
const PROPRE: Record<string, string> = { 'g-rafale': 'rafale', catapulte: 'rafale' };
const appareilDe = (chemin: string[]) => chemin.map((x) => x.split(':')[0]).map((x) => (Object.prototype.hasOwnProperty.call(PROPRE, x) ? PROPRE[x] : x)).find((x) => Object.prototype.hasOwnProperty.call(PARCOURS, x));
/** Bandeau posé sur chaque page de cours : où ce cours sert, et le bouton vers l'étape. */
export function DansLeVol({ chemin }: { chemin: string[] }) {
  const L = lieuDe(chemin), x = L[0]; if (!x) return null; const n = PLAN.indexOf(x.e);
  return <aside className="pv-band" aria-label="Dans le vol"><p><small>Ce cours sert à l'étape {n} du vol</small><a href={`#/cours/plan/${x.e.id}`}><b>{x.e.n}</b></a> › {x.s.n}</p><EnSimulation k={x.s.k} petit ac={appareilDe(chemin)} /></aside>;
}
/** Le même bouton sous un chapitre d'un cours en pages blanches ou sous une phase du poste. */
export const SimChapitre = ({ chemin }: { chemin: string[] }) => { const x = lieuDe(chemin)[0]; return x ? <EnSimulation k={x.s.k} petit ac={appareilDe(chemin)} /> : null; };
export const SimPhase = ({ nom, ac }: { nom: string; ac: string }) => { const x = phaseVers(nom); return x ? <EnSimulation k={x.k} petit ac={ac} /> : null; };
