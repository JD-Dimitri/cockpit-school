// COURS COMPLET DES CALCULS — pages blanches (demande de l'auteur, 15/12/2026 14:06) :
// « tout ce qui a été fait concernant les calculs dans les calculatrices et les étapes doit être repris dans un cours complet, détaillé,
//  dans des pages blanches comme des cours de mathématiques, bien expliqués, aérés, chapitre par chapitre, afin que je reprenne les
//  cours directement, sans suivre les parcours ».
// Le cours est construit à partir des mêmes données que la calculatrice (formules, mini-cours, annexes, exemples, exercices) et que
// les « étapes du vol » : les résultats des exemples et des corrigés sont calculés par les mêmes fonctions, ils ne peuvent pas diverger.
// Partie I : un chapitre par famille de formules ; Partie II : un chapitre par étape du vol. Corrigés en fin de chapitre. Imprimable.
import { useEffect } from 'react';
import { SimChapitre } from './PlanVol';
import type React from 'react';
import { FORMULAS, FORMULA_BY_ID, GROUPS, PHASES, defaults } from '../modules/calc-convert/lib/aviation';

type V = Record<string, number | string>;
type F = {
  id: string; group: string; title: string; formula?: string; vars?: [string, string][];
  inputs: { k: string; label: string; unit?: string; def: number | string }[];
  mini?: string; course?: string[]; ask?: (v: V) => string; steps?: (v: V) => string[]; ex?: V[];
  specifics?: { avion?: string; helico?: string } | null; aircraft?: string;
};
type Ph = { id: string; title: string; intro?: string; formulas?: string[]; examples?: { f: string; v: V; s?: string }[]; exercises?: { f: string; v: V; s?: string }[]; specifics?: { avion?: string; helico?: string } | null };

const safe = <T,>(fn: () => T, d: T): T => { try { return fn(); } catch { return d; } };
const L = FORMULAS as unknown as F[];
const P = PHASES as unknown as Ph[];
const BY = FORMULA_BY_ID as unknown as Record<string, F>;

function num(f: F): string {
  const g = GROUPS.findIndex((x) => x.id === f.group) + 1;
  const k = L.filter((x) => x.group === f.group).indexOf(f) + 1;
  return `${g}.${k}`;
}

function Formula({ f }: { f: F }) {
  if (!f.formula) return null;
  return <div className="wp-formula">{f.formula.split('\n').map((l, i) => <div key={i}>{l}</div>)}</div>;
}

function Section({ f }: { f: F }) {
  const ex = f.ex || [];
  const ex0 = ex[0] || (defaults as (x: F) => V)(f);
  const paras = f.course && f.course.length ? f.course : f.mini ? [f.mini] : [];
  return (
    <section className="wp-sec" id={'f-' + f.id}>
      <h3><span className="wp-n">{num(f)}</span> {f.title}</h3>
      {f.mini && f.course && f.course.length ? <p className="wp-lead">{f.mini}</p> : null}
      <h4>La formule</h4>
      <Formula f={f} />
      {f.vars && f.vars.length ? (
        <>
          <h4>Les grandeurs</h4>
          <table className="wp-vars"><tbody>
            {f.vars.map(([s, d]) => <tr key={s}><td className="s">{s}</td><td>{d}</td></tr>)}
            {f.inputs.filter((i) => !(f.vars || []).length && !(f.vars || []).some(([s]) => s.toLowerCase() === i.k.toLowerCase())).map((i) => <tr key={i.k}><td className="s">{i.k}</td><td>{i.label}{i.unit ? ` (${i.unit})` : ''}</td></tr>)}
          </tbody></table>
        </>
      ) : null}
      {paras.length ? (<><h4>Comprendre</h4>{paras.map((p, i) => <p key={i}>{p}</p>)}</>) : null}
      {f.specifics && (f.specifics.avion || f.specifics.helico) ? (
        <div className="wp-note">
          {f.specifics.avion ? <p><b>Avion :</b> {f.specifics.avion}</p> : null}
          {f.specifics.helico ? <p><b>Hélicoptère :</b> {f.specifics.helico}</p> : null}
        </div>
      ) : null}
      {f.ask && f.steps ? (
        <div className="wp-ex">
          <h4>Exemple résolu</h4>
          <p className="wp-q">{safe(() => f.ask!(ex0), '')}</p>
          <ol>{safe(() => f.steps!(ex0), [] as string[]).map((s, i) => <li key={i}>{s}</li>)}</ol>
        </div>
      ) : null}
      {f.ask && ex.length > 1 ? (
        <div className="wp-train">
          <h4>Exercices</h4>
          <ol>{ex.slice(1, 4).map((v, i) => <li key={i}>{safe(() => f.ask!(v), '')}</li>)}</ol>
        </div>
      ) : null}
    </section>
  );
}

function Corriges({ list }: { list: F[] }) {
  const items = list.filter((f) => f.ask && f.steps && (f.ex || []).length > 1);
  if (!items.length) return null;
  return (
    <section className="wp-cor">
      <h3>Corrigés du chapitre</h3>
      {items.map((f) => (
        <div key={f.id}>
          <h5>{num(f)} {f.title}</h5>
          {(f.ex || []).slice(1, 4).map((v, i) => (
            <div key={i} className="wp-c"><b>Exercice {i + 1}.</b> <ol>{safe(() => f.steps!(v), [] as string[]).map((s, j) => <li key={j}>{s}</li>)}</ol></div>
          ))}
        </div>
      ))}
    </section>
  );
}

function PhaseChapter({ ph, n }: { ph: Ph; n: number }) {
  const one = (e: { f: string; v: V; s?: string }) => { const f = BY[e.f]; return f && f.ask ? safe(() => f.ask!(e.v), '') : ''; };
  const sol = (e: { f: string; v: V }) => { const f = BY[e.f]; return f && f.steps ? safe(() => f.steps!(e.v), [] as string[]) : []; };
  return (
    <section className="wp-ch" id={'ph-' + ph.id}>
      <h2><span className="wp-n">Chapitre {GROUPS.length + n}</span> {ph.title}</h2>
      {ph.intro ? <p className="wp-lead">{ph.intro}</p> : null}
      <SimChapitre chemin={['calculs', 'ph-' + ph.id]} />
      {ph.formulas && ph.formulas.length ? (
        <>
          <h4>Les calculs de cette étape</h4>
          <ul className="wp-refs">{ph.formulas.filter((id) => BY[id]).map((id) => <li key={id}><a href={'#f-' + id} onClick={(e) => { e.preventDefault(); document.getElementById('f-' + id)?.scrollIntoView({ behavior: 'smooth' }); }}>{num(BY[id])} {BY[id].title}</a></li>)}</ul>
        </>
      ) : null}
      {ph.specifics && (ph.specifics.avion || ph.specifics.helico) ? (
        <div className="wp-note">{ph.specifics.avion ? <p><b>Avion :</b> {ph.specifics.avion}</p> : null}{ph.specifics.helico ? <p><b>Hélicoptère :</b> {ph.specifics.helico}</p> : null}</div>
      ) : null}
      {(ph.examples || []).map((e, i) => (
        <div className="wp-ex" key={i}>
          <h4>Exemple {i + 1} — {BY[e.f]?.title}</h4>
          <p className="wp-q">{e.s ? e.s + ' ' : ''}{one(e)}</p>
          <ol>{sol(e).map((s, j) => <li key={j}>{s}</li>)}</ol>
        </div>
      ))}
      {(ph.exercises || []).length ? (
        <div className="wp-train"><h4>Exercices</h4><ol>{(ph.exercises || []).map((e, i) => <li key={i}>{e.s ? e.s + ' ' : ''}{one(e)}</li>)}</ol></div>
      ) : null}
      {(ph.exercises || []).length ? (
        <section className="wp-cor"><h3>Corrigés du chapitre</h3>
          {(ph.exercises || []).map((e, i) => <div key={i} className="wp-c"><b>Exercice {i + 1}</b> ({BY[e.f]?.title}). <ol>{sol(e).map((s, j) => <li key={j}>{s}</li>)}</ol></div>)}
        </section>
      ) : null}
    </section>
  );
}

export function CalcCourse({ ch }: { ch?: string }) {
  useEffect(() => { if (ch) document.getElementById(ch)?.scrollIntoView(); }, [ch]);
  useEffect(() => { document.title = 'Cours complet des calculs — Cockpit School'; window.scrollTo(0, 0); }, []);
  const go = (id: string) => (e: React.MouseEvent) => { e.preventDefault(); document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' }); };
  return (
    <div className="wp-wrap">
      <div className="wp-bar">
        <a href="#/cours">← Cours</a>
        <button type="button" onClick={() => window.print()}>🖨 Imprimer / PDF</button>
      </div>
      <article className="wp-page">
        <header className="wp-cover">
          <p className="wp-kicker">Cockpit School · Cours de calcul</p>
          <h1>Les calculs du pilote</h1>
          <p className="wp-sub">Toutes les formules de la calculatrice et tous les calculs des étapes du vol, expliqués pas à pas, avec exemples résolus, exercices et corrigés.</p>
          <p className="wp-small">Valeurs des exemples calculées par les mêmes fonctions que la calculatrice du simulateur. Modèles simplifiés à but pédagogique : ne pas utiliser pour la navigation réelle.</p>
        </header>
        <nav className="wp-toc">
          <h2>Sommaire</h2>
          <p className="wp-part">Partie I — Les formules</p>
          <ol>
            {GROUPS.map((g, i) => {
              const fs = L.filter((f) => f.group === g.id);
              if (!fs.length) return null;
              return (
                <li key={g.id}>
                  <a href={'#g-' + g.id} onClick={go('g-' + g.id)}>Chapitre {i + 1} · {g.label}</a>
                  <span className="wp-tocf">{fs.map((f) => f.title).join(' · ')}</span>
                </li>
              );
            })}
          </ol>
          <p className="wp-part">Partie II — Les calculs, étape par étape du vol</p>
          <ol start={GROUPS.length + 1}>
            {P.map((ph, i) => <li key={ph.id}><a href={'#ph-' + ph.id} onClick={go('ph-' + ph.id)}>Chapitre {GROUPS.length + i + 1} · {ph.title}</a></li>)}
          </ol>
        </nav>
        <h2 className="wp-partt">Partie I — Les formules</h2>
        {GROUPS.map((g, i) => {
          const fs = L.filter((f) => f.group === g.id);
          if (!fs.length) return null;
          return (
            <section className="wp-ch" id={'g-' + g.id} key={g.id}>
              <h2><span className="wp-n">Chapitre {i + 1}</span> {g.label}</h2>
              <SimChapitre chemin={['calculs', 'g-' + g.id]} />
              {fs.map((f) => <Section f={f} key={f.id} />)}
              <Corriges list={fs} />
            </section>
          );
        })}
        <h2 className="wp-partt">Partie II — Les calculs, étape par étape du vol</h2>
        {P.map((ph, i) => <PhaseChapter ph={ph} n={i + 1} key={ph.id} />)}
      </article>
    </div>
  );
}
