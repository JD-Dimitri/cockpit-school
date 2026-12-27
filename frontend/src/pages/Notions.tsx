// « Mes notions à revoir » (23/12/2026) : toutes les étapes marquées « pas compris » dans les parcours, avec les cours conseillés et
// la demande d'éclaircissement. Lu sur l'appareil (localStorage « cs-compris », écrit par le simulateur). Aucune note.
import { useEffect, useState } from 'react';
import { lireMarques, marquer } from '../cours/revoir';
import { pageSure } from '../liens';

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
  const [M, setM] = useState(lireMarques); useEffect(() => { const f = () => setM(lireMarques()); window.addEventListener('cs-marques', f); return () => window.removeEventListener('cs-marques', f); }, []);
  const non = Object.entries(M).filter(([, m]) => m.v === 0 || m.v === 2).sort((a, b) => a[1].v - b[1].v), oui = Object.values(M).filter((m) => m.v === 1 || m.v === 3).length, G = [...new Set(non.map(([, m]) => m.g))];
  const lignes = Object.entries(d).flatMap(([k, p]) => Object.entries(p.etapes).filter(([, e]) => e.v === 0).map(([i, e]) => ({ k, p, i, e })));
  const compris = Object.values(d).reduce((n, p) => n + Object.values(p.etapes).filter((e) => e.v === 1).length, 0);
  const eclaircir = (p: Parcours, i: string, e: Etape) => {
    try { sessionStorage.setItem('cs-contact-prefill', JSON.stringify({ nature: "Demande d'éclaircissement", message: `Vol : ${p.n}\nÉtape ${i} (${e.ph}) : « ${e.t} »\nToujours pas compris après le cours conseillé. Ce que je ne comprends pas : ` })); } catch { /* rien */ }
    location.hash = '#/contact';
  };
  return (
    <section className="page notions">
      <p className="crumb"><a href="#/cours">Cours</a> › Mon rapport</p>
      <h1>Ton rapport</h1>
      <p className="lead">Ici arrive tout ce que tu as marqué au bas d'un chapitre, dans les cours et dans les vols. Ce rapport est pour toi seul : aucune note.</p>
      <p><b>{non.length + lignes.length} point{non.length + lignes.length > 1 ? 's' : ''} à revoir</b>, {oui + compris} compris. {non.length + lignes.length > 0 && <button type="button" className="noprint nt-imp" onClick={() => window.print()}>Imprimer ou enregistrer en PDF</button>}</p>
      <h2>Dans les cours</h2>{!non.length && <p>Rien à revoir. Au bas de chaque chapitre, quatre boutons : « Pas compris », « À revoir », « Compris » et « Acquis ».</p>}
      {G.map((g) => <section key={g}><h3>{g} ({non.filter(([, m]) => m.g === g).length})</h3><ul className="nt-list">{non.filter(([, m]) => m.g === g).map(([k, m]) => <li key={k}><a href={pageSure(m.h, "#/cours")}><b>{m.t}</b></a> <small>{m.v === 0 ? 'pas compris' : 'à revoir'}, marqué le {new Date(m.date).toLocaleDateString('fr-FR')}</small> <button type="button" className="lnk noprint" onClick={() => marquer(k, { v: 1, t: m.t, g: m.g, h: m.h })}>✓ C'est compris maintenant</button></li>)}</ul></section>)}
      {oui > 0 && <details className="nt-oui"><summary>Ce que tu as compris dans les cours ({oui})</summary><ul>{Object.entries(M).filter(([, m]) => m.v === 1 || m.v === 3).map(([k, m]) => <li key={k}><a href={pageSure(m.h, "#/cours")}>{m.t}</a> <small>{m.v === 3 ? 'acquis · ' : ''}{m.g}</small></li>)}</ul></details>}
      <h2>Dans les vols</h2>
      {!lignes.length && <p>Rien à revoir pour l'instant. Dans un vol, chaque étape propose « Compris » ou « Pas compris ».</p>}
      <ol className="nt-list">
        {lignes.map(({ k, p, i, e }) => (
          <li key={k + i}><b>{p.n}</b> — étape {i} · {e.ph} : {e.t}
            <br />Cours : {cours(e.ph, k.split('@')[1] || 'a320').map(([n, h], j) => <span key={h}>{j ? ' · ' : ''}<a href={h}>{n}</a></span>)}
            <br /><a href={'#/simulateur/go:' + (k.split('@')[1] || 'a320') + ':' + k.split('@')[0] + ':guide'}>↺ Refaire le vol</a> · <button type="button" className="lnk" onClick={() => eclaircir(p, i, e)}>✉ Toujours pas compris : demander un éclaircissement</button>
          </li>
        ))}
      </ol>
    </section>
  );
}
