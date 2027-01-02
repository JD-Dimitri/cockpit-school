/** Encyclopédie des aéronefs : registre mondial, recherche, filtres, fiches et jauges (directive GO_GLOBAL_AVIATION_UNIVERSE de l'auteur, 27/12/2026).
 *  #/cours/aeronefs · #/cours/aeronefs/<identifiant>. Données : tools/registre_aeronefs.py. Un aéronef recensé n'est jamais présenté comme modélisé. */
import { useMemo, useState } from 'react';
import { useData } from '../data';
import { AIRCRAFT_IMAGES, imageCredit } from '../aircraftImages';
import { BoutonFiche } from '../components/BoutonFiche';
import { VOLS } from '../cours/vols/vols';
type A = { id: string; n: string; f: string; v: string; p: string; c: string; a: number | null; m: [number | null, string]; s: string; ac?: string; val?: string | null; suite?: number; k?: { c: [string, string][]; u: [string, string][] } };
type R = { releve: string; categories: [string, string][]; sources: Record<string, [string, string, string]>; aeronefs: A[] };
const plat = (t: string) => t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
const ETATS: [string, string, string][] = [['', 'Tous', ''], ['fonctionnel', 'Pilotables ici', 'Modèle 3D, poste, cabine et modèle de vol dans le simulateur'], ...(VOLS.length ? [['vol', 'À voir en vol historique', ''] as [string, string, string]] : []), ['recense', 'Recensés seulement', 'Dans le registre ; pas encore de modèle']];
const vol = (a: A) => VOLS.filter((v) => v.avion === a.id);
export const etat = (a: A) => (a.ac ? 'fonctionnel' : vol(a).length ? 'vol' : 'recense');
const NOM: Record<string, string> = { fonctionnel: 'Pilotable ici', vol: 'À voir en vol', recense: 'Recensé' };
const SOL = /^(lanceur|spatial|drone)$/;
const moteur = (a: A) => (a.m[1] === 'non relevée' ? 'Non relevée' : a.m[0] === 0 ? 'Sans moteur' : `${a.m[0] ?? '—'} ${a.m[0] === 1 ? 'moteur' : 'moteurs'}, ${a.m[1]}`);

function Fiche({ a, d }: { a: A; d: R }) {
  const cat = d.categories.find((c) => c[0] === a.c)![1], V = vol(a), im = a.ac && AIRCRAFT_IMAGES[a.ac];
  const etapes: [string, string][] = [['Recensement', 'fait'], ['Modèle extérieur', a.ac || V.length ? 'fait' : 'à faire'], [SOL.test(a.c) ? 'Poste ou station de contrôle' : 'Poste de pilotage et cabine', a.ac ? 'fait' : 'à faire'], ['Modèle de vol pilotable', a.ac ? 'fait' : 'à faire'], ['Validation visuelle par une personne', a.val ? 'faite : ' + a.val : a.ac || V.length ? 'en attente' : 'à faire'], ['Validation scientifique', 'à faire']];
  return (
    <article className="page reg-f">
      <p className="crumb"><a href="#/cours">Cours</a> › <a href="#/cours/aeronefs">Encyclopédie des aéronefs</a></p>
      <h1>{a.n}</h1><p className={'reg-e ' + etat(a)}>{NOM[etat(a)]}</p>
      {im && <figure><img src={im} alt={a.n} /><figcaption>{imageCredit(a.ac!)}</figcaption></figure>}
      <table className="kv"><tbody>{([['Constructeur', a.f], ['Variante', a.v], ['Pays', a.p], ['Catégorie', cat], [a.c === 'spatial' ? 'Premier lancement' : 'Premier vol', a.a ? `${a.a} [À CONFIRMER]` : 'Non relevé'], ['Motorisation', moteur(a) + (a.m[0] === 0 || a.m[1] === 'non relevée' ? '' : ' [À CONFIRMER]')]] as [string, string][]).map(([x, y]) => <tr key={x}><th scope="row">{x}</th><td>{y}</td></tr>)}</tbody></table>
      {a.k && <><h2>Caractéristiques sourcées</h2><table className="kv"><tbody>{a.k.c.map(([x, y]) => <tr key={x}><th scope="row">{x}</th><td>{y}</td></tr>)}</tbody></table><p>Sources : {a.k.u.map(([t, u], i) => <span key={u}>{i > 0 && ' · '}<a href={u} target="_blank" rel="noopener">{t}</a></span>)}</p></>}
      <p><BoutonFiche a={a.id} /></p>
      {a.ac && <p><a className="btn" href={'#/simulateur/ac:' + a.ac}>Ouvrir dans le simulateur</a> <a className="btn ghost" href={'#/cours/aeronef/' + a.ac}>Sa présentation complète</a></p>}
      {V.map((v) => <p key={v.id}><a className="btn" href={'#/cours/vols/' + v.id}>Vivre le vol : {v.titre}</a></p>)}
      <h2>Avancement dans Cockpit School</h2>
      <ul className="reg-av">{etapes.map(([x, y]) => <li key={x} className={/^fait/.test(y) ? 'o' : ''}><b>{x}</b><span>{y}</span></li>)}</ul>
      <h2>Où il existe déjà</h2>
      <ul>{[...a.s].map((s) => <li key={s}>{d.sources[s][1] ? <a href={d.sources[s][1]} target="_blank" rel="noopener">{d.sources[s][0]}</a> : d.sources[s][0]} <small>({d.sources[s][2]})</small></li>)}</ul>
      <p className="note">« À confirmer » : donnée de connaissance générale, pas encore comparée à une source du constructeur ou d'un musée. Relevé du {d.releve}. Les marques et les noms appartiennent à leurs propriétaires ; aucun modèle de ces logiciels n'est repris ici.</p>
    </article>
  );
}

export function Registre({ id }: { id?: string }) {
  const { data: d, error } = useData<R>('aeronefs-monde'); const [q, setQ] = useState(''), [c, setC] = useState(''), [e, setE] = useState(''), [s, setS] = useState(''), [tri, setTri] = useState('nom'), [n, setN] = useState(60);
  const L = useMemo(() => { if (!d) return []; const m = plat(q).split(/\s+/).filter(Boolean); return d.aeronefs.filter((a) => (!c || a.c === c) && (!e || etat(a) === e) && (!s || (s === 'S' ? /[SDPA]/.test(a.s) : a.s.includes(s))) && m.every((x) => plat(`${a.n} ${a.p} ${a.a}`).includes(x))).sort((a, b) => (tri === 'an' ? (a.a ?? 9999) - (b.a ?? 9999) : 0) || a.n.localeCompare(b.n, 'fr', { numeric: true })); }, [d, q, c, e, s, tri]);
  if (error) return <p className="page err">Registre indisponible : {error}</p>; if (!d) return <p className="page">Chargement…</p>;
  if (id) { const a = d.aeronefs.find((x) => x.id === id); return a ? <Fiche a={a} d={d} /> : <section className="page"><h1>Aéronef introuvable</h1><p><a href="#/cours/aeronefs">Retour à l'encyclopédie</a></p></section>; }
  const T = d.aeronefs.length, F = d.aeronefs.filter((a) => a.ac).length, H = d.aeronefs.filter((a) => a.ac || vol(a).length).length, V = d.aeronefs.filter((a) => a.val).length;
  const J: [string, number, number, string][] = [['Recensés', T, T, 'dans les catalogues déjà relevés'], ['Caractéristiques sourcées', d.aeronefs.filter((a) => a.k).length, T, 'avec leurs sources, sur la fiche'], ['Modèle extérieur', H, T, 'visibles en 3D ici'], ['Poste, cabine et pilotage', F, T, 'pilotables dans le simulateur'], ['Validés à l\'œil par une personne', V, F, 'parmi les appareils pilotables'], ['Validés scientifiquement', 0, F, 'comparaison à des données de référence']];
  const pct = (a: number, b: number) => (a === b ? '100' : ((100 * a) / b).toLocaleString('fr-FR', { maximumFractionDigits: 1 }));
  return (
    <section className="page reg">
      <p className="crumb"><a href="#/cours">Cours</a> › Encyclopédie des aéronefs</p>
      <h1>Encyclopédie des aéronefs</h1>
      <p className="lead">{T} aéronefs et variantes, de la montgolfière aux fusées, satellites et drones. Cherche un nom, un pays ou une année ; ouvre une fiche pour voir ce qui existe déjà ici.</p>
      <div className="reg-j">{J.map(([t, a, b, x]) => <div key={t}><b>{t}</b><span>{a} / {b}</span><i role="img" aria-label={`${pct(a, b)} %`}><u style={{ width: (100 * a) / b + '%' }} /></i><small>{x}</small></div>)}</div>
      <div className="reg-o">
        <label>Rechercher<input type="search" value={q} onChange={(x) => { setQ(x.target.value); setN(60); }} placeholder="Concorde, 1927, Suède…" /></label>
        <label>Catégorie<select value={c} onChange={(x) => { setC(x.target.value); setN(60); }}><option value="">Toutes</option>{d.categories.map(([k, t]) => <option key={k} value={k}>{t} ({d.aeronefs.filter((a) => a.c === k).length})</option>)}</select></label>
        <label>Dans Cockpit School<select value={e} onChange={(x) => { setE(x.target.value); setN(60); }}>{ETATS.map(([k, t]) => <option key={k} value={k}>{t}</option>)}</select></label>
        <label>Simulateur de référence<select value={s} onChange={(x) => { setS(x.target.value); setN(60); }}><option value="">Tous</option>{[['S', 'MSFS 2024'], ['0', 'MSFS 2020'], ['F', 'Flight Simulator X'], ['4', 'Flight Simulator 2004'], ['X', 'X-Plane 12'], ['C', 'DCS World'], ['I', 'IL-2 — Flying Circus'], ['G', 'FlightGear']].map(([k, t]) => <option key={k} value={k}>{t}</option>)}</select></label>
        <label>Trier par<select value={tri} onChange={(x) => setTri(x.target.value)}><option value="nom">Nom</option><option value="an">Premier vol</option></select></label>
      </div>
      <p className="reg-n" role="status">{L.length === 0 ? 'Aucun aéronef ne correspond. Essaie un mot plus court ou enlève un filtre.' : `${L.length} aéronef${L.length > 1 ? 's' : ''}`}</p>
      <ul className="reg-l">{L.slice(0, n).map((a) => <li key={a.id}><a href={'#/cours/aeronefs/' + a.id}><b>{a.n}</b><small>{a.a ?? '—'} · {a.p}</small><em className={etat(a)}>{NOM[etat(a)]}</em></a></li>)}</ul>
      {L.length > n && <p><button type="button" className="btn ghost" onClick={() => setN(n + 120)}>Afficher la suite ({L.length - n})</button></p>}
      <p className="note">Relevé du {d.releve}. Encore incomplet : IL-2 (Seconde Guerre mondiale), Flight Simulator X Deluxe et Acceleration, extensions payantes, et une partie de la table de FlightGear. Années et motorisations : à confirmer fiche par fiche.</p>
    </section>
  );
}
