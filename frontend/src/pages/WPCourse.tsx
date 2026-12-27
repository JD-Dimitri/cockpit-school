// COURS EN PAGES BLANCHES (16/12/2026 07:13, demande de l'auteur) : « dans COURS, comme pour le cours des calculs, ajouter un chapitre
// les documents du pilote, avec des explications détaillées ; ajouter les cours de physique, mathématiques, etc. ; les cours PDF sont
// plus lisibles ». Même présentation que le cours des calculs (feuilles blanches, chapitres, exemples, exercices, corrigés, impression PDF).
import { paresse } from '../paresse';
const CorpsExplore = paresse(() => import('../cours/ateliers/Milieu'), 'CorpsExplore'), SousG = paresse(() => import('../cours/ateliers/Milieu'), 'SousG'), VitreBrisee = paresse(() => import('../cours/ateliers/Milieu'), 'VitreBrisee');
import { useEffect } from 'react';
import { SimChapitre } from './PlanVol';
import type React from 'react';
import DOMPurify from 'dompurify';

export type Block =
  | { p: string }
  | { h: string }
  | { f: string }                          // formule encadrée
  | { ul: string[] }
  | { tb: string[][]; head?: boolean }      // tableau (1re ligne en en-tête si head)
  | { ex: string; steps: string[] }        // exemple résolu
  | { note: string }
  | { at: string }                         // atelier interactif (corps humain)
  | { code: string };                      // exemple de document (METAR, OFP…)
export type Chapter = { id: string; title: string; intro?: string; blocks: Block[]; exercises?: { q: string; a: string[] }[] };
export type Course = { id: string; kicker: string; title: string; sub: string; small: string; parts: { title: string; chapters: Chapter[] }[] };

const md = (s: string) => DOMPurify.sanitize(s.replace(/\[([^\]]+)\]\(((?:https:\/\/|#\/)(?:[^\s()]|\([^\s()]*\))+)\)/g, (_m, t: string, u: string) => `<a href="${u.replace(/_/g, '%5F')}"${u[0] === '#' ? '' : ' rel="noreferrer"'}>${t}</a>`).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/_(.+?)_/g, '<i>$1</i>'));
const H = ({ s }: { s: string }) => <span dangerouslySetInnerHTML={{ __html: md(s) }} />;

function B({ b }: { b: Block }) {
  if ('at' in b) return b.at === 'vitre' ? <VitreBrisee /> : b.at === 'g' ? <SousG /> : <CorpsExplore quoi={b.at === 'extreme' ? 'extreme' : 'anatomie'} />;
  if ('p' in b) return <p><H s={b.p} /></p>;
  if ('h' in b) return <h3>{b.h}</h3>;
  if ('f' in b) return <div className="wp-formula">{b.f.split('\n').map((l, i) => <div key={i}>{l}</div>)}</div>;
  if ('ul' in b) return <ul>{b.ul.map((x, i) => <li key={i}><H s={x} /></li>)}</ul>;
  if ('tb' in b) return (
    <table className="wp-tb"><tbody>{b.tb.map((r, i) => <tr key={i}>{r.map((c, j) => (b.head && i === 0) ? <th key={j}><H s={c} /></th> : <td key={j}><H s={c} /></td>)}</tr>)}</tbody></table>
  );
  if ('ex' in b) return <div className="wp-ex"><b>Exemple.</b> <H s={b.ex} /><ol>{b.steps.map((s, i) => <li key={i}><H s={s} /></li>)}</ol></div>;
  if ('note' in b) return <div className="wp-note"><H s={b.note} /></div>;
  if ('code' in b) return <pre className="wp-code">{b.code}</pre>;
  return null;
}

export function WPCourse({ c, ch: cible }: { c: Course; ch?: string }) {
  useEffect(() => { document.title = c.title + ' — Cockpit School'; window.scrollTo(0, 0); if (cible) document.getElementById('c-' + cible)?.scrollIntoView(); }, [c, cible]);
  const go = (id: string) => (e: React.MouseEvent) => { e.preventDefault(); document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' }); };
  let n = 0;
  return (
    <div className="wp-wrap">
      <div className="wp-bar">
        <a href="#/cours">← Cours</a>
        <button type="button" onClick={() => window.print()}>🖨 Imprimer / PDF</button>
      </div>
      <article className="wp-page">
        <header className="wp-cover">
          <p className="wp-kicker">{c.kicker}</p>
          <h1>{c.title}</h1>
          <p className="wp-sub">{c.sub}</p>
          <p className="wp-small">{c.small}</p>
        </header>
        <nav className="wp-toc" id="sommaire">
          <h2>Sommaire</h2>
          {(() => { let k = 0; return c.parts.map((p, i) => (
            <div key={i}>
              <p className="wp-part">{p.title}</p>
              <ol start={k + 1}>{p.chapters.map((ch) => { k++; return <li key={ch.id}><a href={'#c-' + ch.id} onClick={go('c-' + ch.id)}>Chapitre {k} · {ch.title}</a></li>; })}</ol>
            </div>
          )); })()}
        </nav>
        {c.parts.map((p, i) => (
          <div key={i}>
            <h2 className="wp-partt">{p.title}</h2>
            {p.chapters.map((ch) => { n++; return (
              <section className="wp-ch" id={'c-' + ch.id} key={ch.id}>
                <h2><span className="wp-n">Chapitre {n}</span> {ch.title}</h2>
                <p className="wp-ret"><a href="#sommaire">Retour au sommaire</a></p>
                {ch.intro ? <p className="wp-intro"><H s={ch.intro} /></p> : null}
                {ch.blocks.map((b, j) => <B b={b} key={j} />)}
                <SimChapitre chemin={[c.id, ch.id]} />
                {ch.exercises && ch.exercises.length ? <div className="wp-train"><h4>Exercices</h4><ol>{ch.exercises.map((e, j) => <li key={j}><H s={e.q} /></li>)}</ol></div> : null}
                {ch.exercises && ch.exercises.length ? (
                  <section className="wp-cor"><h3>Corrigés du chapitre</h3>
                    {ch.exercises.map((e, j) => <div key={j} className="wp-c"><b>Exercice {j + 1}.</b><ol>{e.a.map((s, k) => <li key={k}><H s={s} /></li>)}</ol></div>)}
                  </section>
                ) : null}
              </section>
            ); })}
          </div>
        ))}
      </article>
    </div>
  );
}
