import { DansLeVol, PlanVol } from './PlanVol';
import { BoutonsCompris } from '../components/Compris';
import { paresse } from '../paresse';
import { useEffect, useRef, useState } from 'react';
import { WPCourse } from './WPCourse';
import type { Course } from './WPCourse';
import { DOCS_PILOTE } from '../cours/docsPilote';
import { PHYSIQUE } from '../cours/physique';
import { MATHS } from '../cours/maths';
import { enrichHtml } from '../cours-plus';
import { COURANTS, glossData, makeGlossary, notionExtra } from '../glossaire';
import { withFormules } from '../formules';
import { CalcPanel } from '../components/CalcPanel';
import { Accueil, CoursPro, PRO_PARTS } from './CoursPro';
import { etat } from '../cours/pro/etat';
import { MEDICAL } from '../cours/medical';
import { ANATOMIE, EXTREME } from '../cours/corpsHumain';
import { GEOLOGIE } from '../cours/geologie';

(window as any).__GLOSS_EXTRA__ = notionExtra;

// Calculateur version « cours » (24/11/2026) : formules, mini-cours, annexes, exemples et exercices corrigés
import type React from 'react';
import DOMPurify from 'dompurify';
import { type Quiz } from '../data';
import { useCourses, allParts } from '../courses';
import { apiAvailable } from '../auth';

/** Téléchargement PDF : généré par le serveur s'il est joignable, sinon par la fenêtre d'impression du navigateur. */
function PdfButton({ part, mod, label }: { part: string; mod?: string; label: string }) {
  const go = async () => {
    if (await apiAvailable()) location.href = `api/pdf/cours/${part}` + (mod ? '/' + mod : '');
    else location.hash = `#/imprimer/${part}` + (mod ? '/' + mod : '') + '/auto';
  };
  return (
    <button type="button" className="btn ghost" onClick={go}>
      ⬇ {label}
    </button>
  );
}

/**
 * Boutons d'action des cours (ouvrir l'atelier, lancer un mode, ouvrir un document) :
 * ils ouvrent le simulateur directement sur l'action, comme dans l'Académie d'origine.
 */
function courseAction(e: React.MouseEvent<HTMLDivElement>) {
  const b = (e.target as HTMLElement).closest<HTMLElement>('[data-act],[data-docopen]');
  if (!b) return;
  e.preventDefault();
  const k = b.dataset.act ?? 'doc:' + b.dataset.docopen;
  location.hash = '#/simulateur/' + encodeURIComponent(k);
}

/** Le contenu des cours est du HTML rédigé dans le projet ; il est tout de même nettoyé avant affichage. */
const safe = (h: string) => ({ __html: DOMPurify.sanitize(h, { ADD_ATTR: ['target'] }) });

function QuizBlock({ quiz }: { quiz: Quiz[] }) {
  const [ans, setAns] = useState<Record<number, number>>({});
  const done = Object.keys(ans).length;
  const ok = quiz.filter((q, i) => ans[i] === q.c).length;
  return (
    <div className="quiz">
      <h3>Exercices · {quiz.length} questions corrigées</h3>
      {quiz.map((q, i) => (
        <fieldset key={i}>
          <legend>{i + 1}. {q.q}</legend>
          {q.o.map((o, j) => {
            const picked = ans[i] === j, show = ans[i] != null;
            const cls = show ? (j === q.c ? 'good' : picked ? 'bad' : '') : '';
            return (
              <label key={j} className={cls}>
                <input type="radio" name={'q' + i} disabled={show} checked={picked} onChange={() => setAns({ ...ans, [i]: j })} /> {o}
              </label>
            );
          })}
          {ans[i] != null && q.why && <p className="why" dangerouslySetInnerHTML={safe(withFormules(q.q, q.why))} />}
        </fieldset>
      ))}
      {done === quiz.length && <p className="score">{ok} bonne(s) réponse(s) sur {quiz.length} — pour vous seul : le projet ne note pas les élèves, rien n'est enregistré.</p>}
    </div>
  );
}

/** Souligne les termes définis dans le texte des cours et des corrections (contenu inséré en HTML, pas les nœuds React). */
function useGlossary(dep: string) {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    const G = makeGlossary(window, glossData(true));
    const run = () => root.querySelectorAll('.body, .why').forEach((el) => G.mark(el, { skip: COURANTS }));
    run();
    let t = 0;
    const mo = new MutationObserver(() => { clearTimeout(t); t = window.setTimeout(run, 50); });
    mo.observe(root, { childList: true, subtree: true });
    return () => { mo.disconnect(); clearTimeout(t); G.close(); };
  }, [dep]);
  return ref;
}

// cours complet des calculs, pages blanches (15/12/2026) : composant à part (ses propres hooks)
// cours en pages blanches ajoutés le 16/12/2026 : documents du pilote, physique, mathématiques
// HISTORY (frise FAA) et bloc MÉDICAL intégrés à COURS le 22/12/2026
const Ecoute = paresse(() => import('./Communications'), 'Ecoute'), Tour = paresse(() => import('./Communications'), 'Tour');
const Documentaire = paresse(() => import('./Documentaire'), 'Documentaire');
const Ateliers = paresse(() => import('./Ateliers'), 'Ateliers');
const CalcCourse = paresse(() => import('./CalcCourse'), 'CalcCourse');
const LecteurPdf = paresse(() => import('./LecteurPdf'), 'LecteurPdf');
const CoursHistory = paresse(() => import('./CoursHistory'), 'CoursHistory');
const Labo = paresse(() => import('./Labo'), 'Labo');
const Aeronef = paresse(() => import('./Aeronef'), 'Aeronef');
const Officier = paresse(() => import('./Officier'), 'Officier'), Volumes = paresse(() => import('./Volumes'), 'Volumes');
const Registre = paresse(() => import('./Registre'), 'Registre');
const VolsHistoriques = paresse(() => import('./VolsHistoriques'), 'VolsHistoriques');
const VOLUME = /^(academie-|officier-|tour$|aeronef$|histoire$|documentaire$)/;
const Notions = paresse(() => import('./Notions'), 'Notions');
const WP: Record<string, Course> = { documents: DOCS_PILOTE, physique: PHYSIQUE, maths: MATHS, medical: MEDICAL, anatomie: ANATOMIE, extreme: EXTREME, geologie: GEOLOGIE };
const SANS_MARQUE = new Set(['aeronefs', 'vols', 'notes', 'glossaire', 'notions', 'officier', 'volume', 'pdf', 'labo', 'annexes', 'entrainement', 'developpeur', 'preparation']);
const GROUPE: Record<string, string> = { preparatoire: 'Cours préparatoire', meteo: 'Météorologie', liaison: 'Mathématiques et météo', aeronef: 'L\'aéronef', maths: 'Mathématiques', physique: 'Physique du vol', medical: 'Médecine aéronautique', anatomie: 'Le pilote et l\'anatomie humaine', extreme: 'Corps humain en milieu extrême', geologie: 'Géologie', documents: 'Documents du pilote', calculs: 'Calculs du pilote', histoire: 'Histoire', tour: 'Tour de contrôle', ecoute: 'Communications', ateliers: 'Ateliers en grand' };
/** Chaque page de cours porte son bandeau « dans le vol » (26/12/2026). */
export function Courses(q: { part?: string; mod?: string; sec?: string }) {
  if (q.part === 'plan') { etat.voir(); return <PlanVol id={q.mod} />; }
  if (q.part === 'documentaire') { etat.voir(); return <Documentaire sub={q.mod} />; }   // strictement documentaire : aucun bouton vers la simulation
  if (q.part === 'tour') { etat.voir(); return <><DansLeVol chemin={['tour', q.mod || '']} /><Tour sub={q.mod} /></>; }
  if (q.part === 'ecoute') { etat.voir(); return <><DansLeVol chemin={['ecoute', q.mod || '']} /><Ecoute sub={q.mod} vol={q.sec} /></>; }
  return <>{q.part && <DansLeVol chemin={[q.part, q.mod || '', q.sec || '']} />}<CoursesPage {...q} />{q.part && q.mod && !SANS_MARQUE.has(q.part) && <div className="page cpq-p"><BoutonsCompris cle={[q.part, q.mod, q.sec].filter(Boolean).join('/').replace(/:.*$/, '')} groupe={GROUPE[q.part] || (q.part.startsWith('p5-') ? 'Préparation scientifique officier' : 'Cours')} href={'#/cours/' + [q.part, q.mod, q.sec].filter(Boolean).join('/')} /></div>}</>;
}
function CoursesPage({ part, mod, sec }: { part?: string; mod?: string; sec?: string }) {
  // première ouverture de COURS : le parcours documentaire, premier de tous les blocs (auteur, 26/12/2026 16:55) ; ensuite l'accueil et la reprise
  const premiere = !part && !etat.seen();
  useEffect(() => { if (premiere) { etat.voir(); location.replace('#/cours/documentaire'); } }, [premiere]);
  // 24/12/2026 : le cours développeur est dans Admin → Documentation ; l'ancienne adresse y renvoie
  const dev = part === 'developpeur';
  useEffect(() => { if (dev) location.replace('#/admin/documentation/cours' + (mod ? '/' + encodeURIComponent([mod, sec].filter(Boolean).join('/')) : '')); }, [dev, mod, sec]);
  if (premiere) return <p className="page">Chargement…</p>;
  if (dev) return <p className="page">Chargement…</p>;
  if (part === 'pdf') return <LecteurPdf vol={mod} code={sec} />;
  if (part === 'officier') return <Officier />;
  if (part === 'vols') return <VolsHistoriques id={mod} />;
  if (part === 'aeronefs') return <Registre id={mod} />;
  if (part === 'volume' && mod && VOLUME.test(mod)) return <Volumes id={mod} />;
  if (part && PRO_PARTS.has(part)) return <CoursPro part={part} sub={mod} />;
  if (part === 'calculs') return <CalcCourse ch={mod} />;
  if (part === 'histoire') return <CoursHistory sub={mod} />;
  if (part === 'aeronef') return <Aeronef ac={mod} mode={sec} />;
  if (part === 'ateliers') return <Ateliers ac={mod} chap={sec} />;
  if (part === 'labo') return <Labo sub={mod} />;
  if (part === 'notions') return <Notions />;
  if (part && WP[part]) return <WPCourse c={WP[part]} ch={mod} />;
  return <CoursesMain part={part} mod={mod} />;
}
function CoursesMain({ part, mod }: { part?: string; mod?: string }) {
  const { cycles, error } = useCourses();
  const gref = useGlossary((part || '') + '/' + (mod || '') + (cycles ? '+' : '-'));
  if (error) return <p className="page err">Données indisponibles : {error}</p>;
  if (!cycles) return <p className="page">Chargement…</p>;
  const data = allParts(cycles);
  const P = data.find((p) => p.id === part);
  const M = P?.mods.find((m) => m.id === mod);
  if (P && M) {
    const i = P.mods.indexOf(M), prev = P.mods[i - 1], next = P.mods[i + 1];
    return (
      <article className="page course" ref={gref}>
        <p className="crumb"><a href="#/cours">Cours</a> › {P.id.startsWith('p5-') && <><a href="#/cours/officier">Préparation officier</a> › </>}<a href={'#/cours/' + P.id}>{P.n}</a></p>
        <div className="titlebar">
          <h1>{M.t}</h1>
          <PdfButton part={P.id} mod={M.id} label="PDF du module" />
        </div>
        <div className="body" onClick={courseAction} dangerouslySetInnerHTML={safe(enrichHtml(M.id, M.h))} />
        {M.quiz && M.quiz.length > 0 && <QuizBlock key={M.id} quiz={M.quiz} />}
        <nav className="pager" aria-label="Modules">
          {prev ? <a href={`#/cours/${P.id}/${prev.id}`}>← {prev.t}</a> : <span />}
          {next ? <a href={`#/cours/${P.id}/${next.id}`}>{next.t} →</a> : <span />}
        </nav>
      </article>
    );
  }
  const partBlock = (p: (typeof data)[number]) => (
    <div key={p.id}>
      <div className="titlebar">
        <h3><a href={'#/cours/' + p.id}>{p.n}</a></h3>
        <PdfButton part={p.id} label="PDF de la partie" />
      </div>
      <p className="sub" dangerouslySetInnerHTML={safe(p.d)} />
      <ol className="mods">
        {p.mods.map((m) => (
          <li key={m.id}>
            <a href={`#/cours/${p.id}/${m.id}`}>{m.t}</a>
            {m.quiz?.length ? <small> · {m.quiz.length} exercices</small> : null}
          </li>
        ))}
      </ol>
    </div>
  );
  const autres = (
    <div className="pc-autres">
      <p className="lead">Six cycles, du plus simple au plus exigeant, jusqu'aux concours les plus sélectifs. Chaque module et chaque partie se téléchargent en PDF, avec les exercices et leurs corrigés.</p>
      {/* 24/12/2026 11:53 (auteur) : plus de boutons rouges dans les parties ; les matières sont en onglets en tête du COURS */}
      {P ? partBlock(P) : cycles.map((c) => (
        <section key={c.id} className="cycle" aria-labelledby={'cycle-' + c.id}>
          <h2 id={'cycle-' + c.id}>{c.title}</h2>
          <p className="sub">{c.d}</p>
          {c.parts.length ? c.parts.map(partBlock) : <p className="note">En cours de rédaction.</p>}
        </section>
      ))}
    </div>
  );
  if (P) {
    /* partie « développée » (auteur, 24/12/2026) : le contenu de chaque module est affiché dans la page, le premier ouvert */
    return (
      <section className="page course" ref={gref}>
        <p className="crumb"><a href="#/cours">Cours</a></p>
        <div className="titlebar"><h1>{P.n}</h1><PdfButton part={P.id} label="PDF de la partie" /></div>
        <p className="sub" dangerouslySetInnerHTML={safe(P.d)} />
        {P.mods.map((m, i) => (
          <details key={m.id} className="mod-dev" open={i === 0}>
            <summary><span className="pc-num">{String(i + 1).padStart(2, '0')}</span> {m.t}{m.quiz?.length ? <small> · {m.quiz.length} exercices</small> : null}</summary>
            <div className="body" onClick={courseAction} dangerouslySetInnerHTML={safe(enrichHtml(m.id, m.h))} />
            {m.quiz && m.quiz.length > 0 && <QuizBlock key={m.id} quiz={m.quiz} />}
            <p className="mod-dev-l"><a href={`#/cours/${P.id}/${m.id}`}>Ouvrir ce module seul →</a></p>
            <BoutonsCompris cle={`${P.id}/${m.id}`} titre={m.t} groupe={P.id.startsWith('p5-') ? 'Préparation scientifique officier' : 'Cours'} href={`#/cours/${P.id}/${m.id}`} />
          </details>
        ))}
      </section>
    );
  }
  return <Accueil autres={autres} />;
}
