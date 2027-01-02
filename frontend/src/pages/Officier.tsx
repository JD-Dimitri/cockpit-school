// Module « Préparation scientifique officier » (auteur, 27/12/2026 08:38) : toutes les matières, chapitre par chapitre,
// avec l'état compris / pas compris et le rapport de compréhension. Contenu : tools/cours_officier.py → data/academy-5.json.
import { useEffect, useState } from 'react';
import { useCourses } from '../courses';
import { lireMarques, marquer } from '../cours/revoir';

export const GROUPE_OFFICIER = 'Préparation supérieure';
const PDF: Record<string, string> = { 'p5-maths': 'officier-maths', 'p5-phys': 'officier-physique', 'p5-chimie': 'officier-chimie', 'p5-si': 'officier-si', 'p5-info': 'officier-si', 'p5-intro': 'officier-si', 'p5-vivant': 'officier-si', 'p5-synth': 'officier-si' };

export function Officier() {
  const { cycles, error } = useCourses(), [M, setM] = useState(lireMarques);
  useEffect(() => { document.title = 'Préparation scientifique officier — Cockpit School'; const f = () => setM(lireMarques()); window.addEventListener('cs-marques', f); return () => window.removeEventListener('cs-marques', f); }, []);
  if (error) return <p className="page err">Données indisponibles : {error}</p>;
  const P = cycles?.find((c) => c.id === 'V')?.parts; if (!P) return <p className="page">Chargement…</p>;
  const T = P.flatMap((p) => p.mods.map((m) => ({ p, m, cle: `${p.id}/${m.id}`, v: M[`${p.id}/${m.id}`]?.v }))), oui = T.filter((x) => x.v === 1 || x.v === 3), non = T.filter((x) => x.v === 0 || x.v === 2), suite = T.find((x) => x.v === undefined);
  const ex = T.reduce((n, x) => n + (x.m.h.match(/class="ex"/g) || []).length, 0), qc = T.reduce((n, x) => n + (x.m.quiz?.length || 0), 0);
  return (
    <section className="page of">
      <p className="crumb"><a href="#/cours">Cours</a> › Préparation scientifique officier</p>
      <h1>Préparation scientifique officier</h1>
      <p className="lead">Le programme de mathématiques, physique, chimie, sciences de l'ingénieur et informatique des deux années de classe préparatoire, expliqué avec des avions.</p>
      <p>{T.length} chapitres, {ex} exercices corrigés, {qc} questions. Chaque chapitre suit le même ordre : le cours, un cas réel, les exercices du plus simple au plus difficile, le questionnaire, puis ton avis : pas compris, à revoir, compris ou acquis.</p>
      {suite && <p><a className="btn" href={'#/cours/' + suite.cle}>{oui.length + non.length ? 'Continuer' : 'Commencer'} : {suite.m.t}</a></p>}
      <div className="of-bilan" id="rapport"><h2>Ton rapport</h2>
        <div className="of-barre" role="img" aria-label={`${oui.length} compris, ${non.length} à revoir, ${T.length - oui.length - non.length} pas encore lus`}><i className="o" style={{ flex: oui.length }} /><i className="n" style={{ flex: non.length }} /><i style={{ flex: T.length - oui.length - non.length }} /></div>
        <p><b>{oui.length} compris</b>, <b>{non.length} à revoir</b>, {T.length - oui.length - non.length} pas encore lus. Aucune note : ce rapport est pour toi seul.</p>
        {non.length > 0 && <><h3>À revoir</h3><ul className="nt-list">{non.map((x) => <li key={x.cle}><a href={'#/cours/' + x.cle}><b>{x.m.t}</b></a> <small>{x.p.n.replace(/^.*— /, '')}, marqué le {new Date(M[x.cle].date).toLocaleDateString('fr-FR')}</small> <button type="button" className="lnk noprint" onClick={() => marquer(x.cle, { v: 1, t: x.m.t, g: GROUPE_OFFICIER, h: '#/cours/' + x.cle })}>✓ C'est compris maintenant</button></li>)}</ul></>}
        {oui.length > 0 && <details><summary>Ce que tu as compris ({oui.length})</summary><ul>{oui.map((x) => <li key={x.cle}><a href={'#/cours/' + x.cle}>{x.m.t}</a></li>)}</ul></details>}
        <p className="noprint"><button type="button" className="nt-imp" onClick={() => window.print()}>Imprimer le rapport ou l'enregistrer en PDF</button> <a href="#/cours/notions">Voir le rapport de tous les cours</a></p></div>
      {P.map((p) => { const L = T.filter((x) => x.p === p); return <section key={p.id} className="of-m"><h2>{p.n.replace(/^Partie \d+ — /, '')} <small>{L.filter((x) => x.v === 1 || x.v === 3).length} / {L.length} compris</small></h2><p>{p.d}</p>
        <ol>{L.map((x) => <li key={x.cle} className={x.v === 1 || x.v === 3 ? 'o' : x.v === 0 || x.v === 2 ? 'n' : ''}><a href={'#/cours/' + x.cle}><b>{x.m.t}</b><small>{x.v === 3 ? '★ Acquis' : x.v === 1 ? '✓ Compris' : x.v === 0 ? '✗ Pas compris' : x.v === 2 ? '↻ À revoir' : `${x.m.quiz?.length || 0} questions`}</small></a></li>)}</ol>
        <p><a href={'#/cours/pdf/' + PDF[p.id]}>Lire cette matière en PDF</a></p></section>; })}
      <p className="note">Ce module suit les programmes officiels publiés au Bulletin officiel, cités au bas de chaque chapitre. Il ne remplace ni ces textes, ni une classe préparatoire, ni la notice du concours.</p>
    </section>);
}
