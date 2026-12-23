// « Mes notions à revoir » (23/12/2026) : toutes les étapes marquées « pas compris » dans les parcours, avec les cours conseillés et
// la demande d'éclaircissement. Lu sur l'appareil (localStorage « cs-compris », écrit par le simulateur). Aucune note.
import { useState } from 'react';

type Etape = { v: 0 | 1; t: string; ph: string; date: string };
type Parcours = { n: string; etapes: Record<string, Etape> };

function cours(ph: string, ac: string): [string, string][] {
  if (/Préparation|Au sol|Parking|Fin/.test(ph)) return [['Les documents du pilote', '#/cours/documents'], ['Cours complet des calculs', '#/cours/calculs']];
  if (/Cockpit|Mise en route|Avant/.test(ph)) return [['Atelier des systèmes', '#/simulateur/sys:' + ac], ['QCM', '#/simulateur/qcm']];
  if (/Roulage/.test(ph)) return [['QCM (roulage)', '#/simulateur/qcm'], ['Les documents du pilote', '#/cours/documents']];
  if (/Météo|Croisière/.test(ph)) return [['Météorologie', '#/cours/meteo'], ['Physique du vol', '#/cours/physique']];
  return [['Physique du vol', '#/cours/physique'], ['Météorologie', '#/cours/meteo'], ['Mathématiques du pilote', '#/cours/maths']];
}

export function Notions() {
  const [d] = useState<Record<string, Parcours>>(() => { try { return JSON.parse(localStorage.getItem('cs-compris') || '{}'); } catch { return {}; } });
  const lignes = Object.entries(d).flatMap(([k, p]) => Object.entries(p.etapes).filter(([, e]) => e.v === 0).map(([i, e]) => ({ k, p, i, e })));
  const compris = Object.values(d).reduce((n, p) => n + Object.values(p.etapes).filter((e) => e.v === 1).length, 0);
  const eclaircir = (p: Parcours, i: string, e: Etape) => {
    try { sessionStorage.setItem('cs-contact-prefill', JSON.stringify({ nature: "Demande d'éclaircissement", message: `Parcours : ${p.n}\nÉtape ${i} (${e.ph}) : « ${e.t} »\nToujours pas compris après le cours conseillé. Ce que je ne comprends pas : ` })); } catch { /* rien */ }
    location.hash = '#/contact';
  };
  return (
    <section className="page notions">
      <p className="crumb"><a href="#/cours">Cours</a> › Mes notions à revoir</p>
      <h1>Mes notions à revoir</h1>
      <p className="lead">Les étapes des parcours que vous avez marquées « ✗ Pas compris ». Pour chacune : le cours conseillé, puis, si c'est toujours flou, une demande d'éclaircissement à l'auteur, qui ajoutera de la matière. Pour vous seul : aucune note.</p>
      <p className="sub">{lignes.length} notion(s) à revoir · {compris} étape(s) marquée(s) comprise(s).</p>
      {!lignes.length && <p>Rien à revoir pour l'instant. Dans un parcours, chaque étape propose « ✓ Compris » ou « ✗ Pas compris ».</p>}
      <ol className="nt-list">
        {lignes.map(({ k, p, i, e }) => (
          <li key={k + i}><b>{p.n}</b> — étape {i} · {e.ph} : {e.t}
            <br />Cours : {cours(e.ph, k.split('@')[1] || 'a320').map(([n, h], j) => <span key={h}>{j ? ' · ' : ''}<a href={h}>{n}</a></span>)}
            <br /><a href={'#/simulateur/go:' + (k.split('@')[1] || 'a320') + ':' + k.split('@')[0] + ':guide'}>↺ Refaire le parcours</a> · <button type="button" className="lnk" onClick={() => eclaircir(p, i, e)}>✉ Toujours pas compris : demander un éclaircissement</button>
          </li>
        ))}
      </ol>
    </section>
  );
}
