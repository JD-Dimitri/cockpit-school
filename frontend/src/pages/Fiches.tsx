/** Fiches descriptives des aéronefs (auteur, 28/12/2026 16:46) : #/cours/fiches · #/cours/fiches/<identifiant du registre> · #/cours/fiches/historiques (papier et encre d'autrefois).
 *  Données : cours/fiches/modernes.ts, cours/fiches/anciens.ts, data/fiches-openap.json, registre. Plans : tools/fiches/plans.py. */
import { useEffect, useMemo, useState, type CSSProperties, type ReactNode } from 'react';
import { useData, type Aircraft } from '../data';
import { AIRCRAFT_CREDITS, AIRCRAFT_IMAGES, imageCredit } from '../aircraftImages';
import { MODERNES, type FicheM, type Ligne } from '../cours/fiches/modernes';
import { ANCIENS, type FicheA } from '../cours/fiches/anciens';
import { PLANS, type Plan } from '../cours/fiches/plans';
import { DUREE_DEMO, PHASES, jouerDemo, taire } from '../components/reacteur';
import { VOLS } from '../cours/vols/vols';
type Reg = { categories: [string, string][]; aeronefs: { id: string; n: string; f: string; v: string; p: string; c: string; a: number | null; m: [number | null, string]; ac?: string }[] };
type Oap = Record<string, { mtow?: number; mlw?: number; oew?: number; fuel?: number; vmo?: number; mmo?: number; plafond?: number; pax?: (number | null)[]; l?: number; larg?: number; e?: number; s?: number; fl?: number; mach?: number; dist?: number; nb?: number; mot?: string }>;
const nf = (x: number, d = 0) => x.toLocaleString('fr-FR', { maximumFractionDigits: d }), plat = (t: string) => t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
const HISTO = '#/cours/fiches/historiques', ROMAIN = (n: number) => { let r = ''; for (const [v, s] of [[10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I']] as [number, string][]) while (n >= v) { r += s; n -= v; } return r; };
/** nombres et unités jamais séparés en fin de ligne */
const ins = (t: string) => t.replace(/(\d) (?=\d|[a-zA-Z%°²³])/g, '$1\u00a0');
const NV: Record<string, string> = { profil: 'De profil', face: 'De face', dessus: 'De dessus' };

/* ---------- plans à l'encre, trois vues à la même échelle, cotés ---------- */
const Encre = ({ p, v, alt }: { p: Plan; v: 'profil' | 'face' | 'dessus'; alt: string }) => <div className="fi-encre" role="img" aria-label={alt} style={{ aspectRatio: `${p.v[v].w} / ${p.v[v].h}`, WebkitMaskImage: `url(${p.v[v].src})`, maskImage: `url(${p.v[v].src})` } as CSSProperties} />;
/** cotes : longueur, envergure ou rotor, hauteur, telles que publiées. */
function Vues({ p, nom, l, e, h, rotor, children }: { p: Plan; nom: string; l: string; e: string; h: string; rotor?: boolean; children?: ReactNode }) {
  const G = Math.max(p.v.profil.w, p.v.dessus.w), S = { '--duo': G + p.v.face.w * 1.04, '--seul': Math.max(G, p.v.face.w) } as CSSProperties;
  const V = (v: 'profil' | 'face' | 'dessus', cote: string) => <figure style={{ '--m': p.v[v].w } as CSSProperties} className={'v-' + v}><div className="fi-cad"><Encre p={p} v={v} alt={`${nom}, ${NV[v].toLowerCase()}`} />{v === 'profil' && <span className="fi-coth"><b>{h}</b></span>}</div><span className="fi-cote"><b>{cote}</b></span><figcaption>{NV[v]}</figcaption></figure>;
  return <div className="fi-vues" style={S}>{V('profil', l)}{V('face', rotor ? 'rotor ' + e : e)}{V('dessus', l)}{children && <div className="fi-cote2">{children}</div>}</div>;
}
/** Deux appareils et une personne de 1,75 m, à la même échelle. */
function Echelle({ id, defaut }: { id: string; defaut: string }) {
  const [b, setB] = useState(defaut === id ? 'c172' : defaut), P = PLANS[id], Q = PLANS[b], N = useMemo(() => [...MODERNES.map((f) => [f.ac, f.n] as const), ...ANCIENS.map((f) => [f.id, `${f.n} (${f.an})`] as const)].filter(([k]) => PLANS[k] && k !== id), [id]); if (!P || !Q) return null;
  const nom = (k: string) => MODERNES.find((f) => f.ac === k)?.n || ANCIENS.find((f) => f.id === k)?.n || k, t = P.v.profil.w + Q.v.profil.w + 3.2, bar = [20, 10, 5, 2].find((x) => x < t / 4) || 1;
  return <section className="fi-ech"><h3>À la même échelle</h3><label>Comparer avec <select value={b} onChange={(x) => setB(x.target.value)}>{N.map(([k, n]) => <option key={k} value={k}>{n}</option>)}</select></label>
    <div className="fi-sol" style={{ '--seul': t } as CSSProperties}>{([id, 'moi', b] as const).map((k) => (k === 'moi' ? <div key={k} className="moi" style={{ '--m': 0.62 } as CSSProperties}><svg viewBox="0 0 62 175" role="img" aria-label="Une personne de 1,75 m"><path d="M31 0a13 13 0 0 1 0 26a13 13 0 0 1 0-26M18 30h26q9 2 10 14l6 44-9 2-7-38v36l-2 87H33l-2-70-2 70H20l-2-87V52l-7 38-9-2 6-44q1-12 10-14z" /></svg></div> : <div key={k} style={{ '--m': PLANS[k].v.profil.w } as CSSProperties}><Encre p={PLANS[k]} v="profil" alt={nom(k)} /></div>))}</div>
    <p className="fi-bar"><i style={{ '--m': bar, '--seul': t } as CSSProperties} /> {bar} m. À gauche, {nom(id)} ; au milieu, une personne de 1,75 m ; à droite, {nom(b)}.</p></section>;
}
const Src = ({ l }: { l: [string, string][] }) => <ul>{l.map(([n, u]) => <li key={u}><a href={u} target="_blank" rel="noopener">{n}</a></li>)}</ul>;
const st = (s: Ligne['s']) => (s === '?' ? <small className="fi-st" title="Connaissance générale, pas encore comparée à une source">à confirmer</small> : s === '=' ? <small className="fi-st" title="Calculé ici à partir des chiffres de la fiche">calculé</small> : null);
const Table = ({ l }: { l: Ligne[] }) => <table className="kv"><tbody>{l.map((x) => <tr key={x.n}><th scope="row">{x.n}</th><td>{ins(x.v)} {st(x.s)}</td></tr>)}</tbody></table>;

/** Le bruit du réacteur, du ralenti à la pleine postcombustion : fabriqué par le code, ce n'est pas un enregistrement (auteur, 28/12/2026 19:24). */
function Reacteur() {
  const [t, setT] = useState(-1); useEffect(() => { if (t < 0) return; const i = setInterval(() => setT((x) => (x < 0 ? x : x + 0.25 >= DUREE_DEMO ? -1 : x + 0.25)), 250); return () => clearInterval(i); }, [t < 0]); useEffect(() => taire, []);
  const k = t < 0 ? -1 : PHASES.reduce((m, p, i) => (t >= p[0] ? i : m), 0);
  return <section className="fi-son"><h2>Écouter le réacteur</h2><p>Du ralenti à la pleine postcombustion : du carburant brûle alors derrière la turbine, et le bruit se met à crépiter.</p>
    <p><button type="button" className="btn" onClick={() => { if (t < 0) { jouerDemo(); setT(0); } else { taire(); setT(-1); } }}>{t < 0 ? 'Écouter la postcombustion' : 'Arrêter le son'}</button></p>
    <ol aria-label="Étapes du son">{PHASES.map(([q, n], i) => <li key={q} className={k === i ? 'ici' : ''} aria-current={k === i ? 'step' : undefined}>{n}</li>)}</ol>
    <p className="note">Son fabriqué par le projet [SIMULÉ] : ce n'est pas l'enregistrement d'un vrai Rafale. Baisse le volume avant d'écouter au casque.</p></section>;
}
/* ---------- fiche moderne ---------- */
function Moderne({ f }: { f: FicheM }) {
  const { data } = useData<Record<string, Aircraft>>('aircraft'), a = data?.[f.ac], P = PLANS[f.ac], cote = (n: RegExp) => { const l = f.sec.flatMap((s) => s.l).find((x) => n.test(x.n)); return l ? ins(l.v.match(/^[\d,]+ m/)?.[0] || '') : ''; }, k = MODERNES.indexOf(f), av = MODERNES[k - 1], ap = MODERNES[k + 1], hel = f.cles.some(([n]) => n === 'Rotor');
  const S: [string, string][] = a ? [['Masse utilisée par le modèle', `${nf(a.m)} kg`], ...(a.kind === 'fw' ? [['Surface de l\'aile', `${nf(a.S || 0, 1)} m²`], ['Poussée ou traction totale', `${nf((a.Tmax || 0) / 1000)} kN`], ['VR et V2', `${a.Vr} kt et ${a.V2} kt`], ['Volets', (a.flaps || []).map((x) => x.n).join(', ')]] as [string, string][] : [['VNE', `${a.Vne} kt`]] as [string, string][])] : [];
  return <article className="page fi"><p className="crumb"><a href="#/cours">Cours</a> › <a href="#/cours/fiches">Fiches descriptives des aéronefs</a> › {f.n}</p>
    <h1>{f.n}</h1><p className="lead">{f.d}</p>
    <dl className="fi-cles">{f.cles.map(([n, v]) => <div key={n}><dt>{n}</dt><dd>{ins(v)}</dd></div>)}</dl>
    {P && <section className="fi-plan"><h2>Plan trois vues</h2><Vues p={P} nom={f.n} l={cote(hel ? /^Longueur, rotors/ : /^Longueur$/)} e={cote(hel ? /^Rotor principal/ : /^Envergure/)} h={cote(/^Hauteur/)} rotor={hel}><Echelle id={f.ac} defaut="a320" /></Vues><p className="note">Dessin tiré du modèle 3D du simulateur ; cotes publiées. Ce n'est pas un plan du constructeur.{f.ac === 'c172' && ' Notre modèle est environ 7 % plus long que le vrai avion.'}</p></section>}
    <nav className="fi-som" aria-label="Sommaire de la fiche">{f.sec.map((s) => <button key={s.n} type="button" onClick={() => document.getElementById('fi-' + plat(s.n).replace(/\W+/g, '-'))?.scrollIntoView({ behavior: 'smooth', block: 'start' })}>{s.n}</button>)}</nav>
    <div className="fi-sec">{f.sec.map((s) => <section key={s.n} id={'fi-' + plat(s.n).replace(/\W+/g, '-')}><h2>{s.n}</h2><Table l={s.l} /></section>)}
      {S.length > 0 && <section><h2>Dans notre simulateur</h2><table className="kv"><tbody>{S.map(([n, v]) => <tr key={n}><th scope="row">{n}</th><td>{v} <small className="fi-st">simulé</small></td></tr>)}</tbody></table><p className="note">Le modèle de vol est simplifié. Quand ces valeurs diffèrent de la fiche, c'est la fiche qui décrit le vrai appareil.</p></section>}</div>
    {f.ac === 'rafale' && <Reacteur />}
    {AIRCRAFT_IMAGES[f.ac] && <figure className="fi-photo"><img src={AIRCRAFT_IMAGES[f.ac]} alt={AIRCRAFT_CREDITS[f.ac]?.alt ?? f.n} loading="lazy" /><figcaption>{AIRCRAFT_CREDITS[f.ac]?.url ? <a href={AIRCRAFT_CREDITS[f.ac].url} target="_blank" rel="noopener">{imageCredit(f.ac)}</a> : imageCredit(f.ac)}</figcaption></figure>}
    <h2>Continuer</h2><p className="fi-suite"><a className="btn" href={'#/simulateur/ac:' + f.ac}>Le piloter dans le simulateur</a> <a className="btn ghost" href={'#/cours/aeronef/' + f.ac}>Ses boutons et ses pièces</a> <a className="btn ghost" href={'#/cours/ateliers/' + f.ac}>Son atelier en 3D</a></p>
    <h2>Sources</h2><Src l={f.sources} /><p className="note">Relevé du 28/12/2026. Les chiffres changent avec la version, les moteurs et la compagnie. « À confirmer » : connaissance générale, pas encore comparée à une source. « Calculé » : obtenu ici à partir des autres lignes. Ne pas utiliser pour un vrai vol.</p>
    <nav className="pager" aria-label="Fiches">{av ? <a href={'#/cours/fiches/' + av.id}>← {av.n}</a> : <a href="#/cours/fiches">← Toutes les fiches</a>}{ap ? <a href={'#/cours/fiches/' + ap.id}>{ap.n} →</a> : <a href={HISTO}>Aéronefs historiques →</a>}</nav></article>;
}

/* ---------- papier et encre d'autrefois ---------- */
const Manchette = ({ petit }: { petit?: boolean }) => <header className={'fa-man' + (petit ? ' petit' : '')}><p>De 1783 à 1936</p><b>Le Carnet du Ciel</b><p>Machines volantes, dessinées et décrites</p></header>;
function Histos() {
  const E: [string, (a: FicheA) => boolean][] = [['Les premiers envols', (a) => a.an < 1909], ['L\'âge des pionniers', (a) => a.an >= 1909 && a.an < 1914], ['La Grande Guerre', (a) => a.an >= 1914 && a.an < 1919], ['Les grandes traversées', (a) => a.an >= 1919 && a.an < 1935], ['Le métal et la vitesse', (a) => a.an >= 1935]];
  return <section className="fa"><div className="fa-in"><p className="crumb"><a href="#/cours">Cours</a> › <a href="#/cours/fiches">Fiches descriptives des aéronefs</a></p><Manchette />
    <h1>Fiches des aéronefs historiques</h1><p className="fa-ch">Vingt machines, du ballon de papier au chasseur de métal. Pour chacune : son histoire, son dessin à l'encre, ses mesures et ce qu'elle a laissé aux avions d'aujourd'hui.</p>
    {E.map(([t, f]) => <section key={t}><h2>{t}</h2><ul className="fa-l">{ANCIENS.filter(f).map((a) => <li key={a.id}><a href={'#/cours/fiches/' + a.id}><span className="fa-an">{a.an}</span>{PLANS[a.id] && <span className="fa-des"><Encre p={PLANS[a.id]} v={a.an === 1783 ? 'face' : 'profil'} alt="" /></span>}<b>{a.n}</b><small>{a.titre}</small></a></li>)}</ul></section>)}
    <p className="fa-note">Dessins faits pour ce projet. <a href="#/cours/vols">Certains de ces avions se revivent en vol</a>. Pour les avions modernes : <a href="#/cours/fiches">toutes les fiches</a>.</p></div></section>;
}
function Ancienne({ a }: { a: FicheA }) {
  const k = ANCIENS.indexOf(a), av = ANCIENS[k - 1], ap = ANCIENS[k + 1], V = VOLS.filter((v) => v.avion === a.id), P = PLANS[a.id], m = (x: number) => `${nf(x, 2)} m`, pub = (n: RegExp) => a.t.some((x) => n.test(x.n)), ballon = a.an === 1783;
  return <article className="fa"><div className="fa-in"><p className="crumb"><a href="#/cours/fiches">Fiches descriptives des aéronefs</a> › <a href={HISTO}>Aéronefs historiques</a> › {a.n}</p><Manchette petit />
    <div className="fa-tete"><p className="fa-date">{a.an}</p><div><h1>{a.n}</h1><p className="fa-ss">{a.titre}</p><p className="fa-par">{a.par}. {a.lieu}.</p></div></div>
    {P && <figure className="fa-pl"><p className="fa-no">Planche {ROMAIN(k + 1)}</p><Vues p={P} nom={a.n} l={ballon ? 'diamètre ' + m(a.e) : m(a.l)} e={ballon ? 'diamètre ' + m(a.e) : m(a.e)} h={pub(/^Hauteur/) && a.id !== 'latecoere-late-28' ? m(a.h) : ''}><Echelle id={a.id} defaut="a320" /></Vues><figcaption>{a.dessin ? 'Dessin simplifié, fait pour cette fiche aux dimensions publiées. Les détails ne sont pas garantis.' : 'Dessin tiré du modèle 3D du vol historique.'}</figcaption></figure>}
    <div className="fa-cols"><div className="fa-rec"><h2>Son histoire</h2>{a.recit.map((t, i) => <p key={i} className={i ? '' : 'let'}>{t}</p>)}<h2>Comment on le pilote</h2><p>{a.piloter}</p><h2>Ce qu'il nous a laissé</h2><p>{a.reste}</p>{V.map((v) => <p key={v.id}><a className="fa-btn" href={'#/cours/vols/' + v.id}>Revivre le vol : {v.titre}</a></p>)}</div>
      <section className="fa-car"><h2>Caractéristiques</h2><dl>{a.t.map((x) => <div key={x.n}><dt>{x.n}</dt><dd>{ins(x.v)} {st(x.s)}</dd></div>)}</dl></section></div>
    <h2>Sources</h2><Src l={a.sources} /><p className="fa-note">Chiffres relevés le 28/12/2026 ; ils varient d'une source à l'autre pour les appareils anciens. Récit écrit pour ce projet, à relire par un historien.</p>
    <nav className="fa-pager" aria-label="Fiches historiques">{av ? <a href={'#/cours/fiches/' + av.id}>← {av.an}, {av.n}</a> : <a href={HISTO}>← Toutes les machines</a>}{ap ? <a href={'#/cours/fiches/' + ap.id}>{ap.an}, {ap.n} →</a> : <a href={HISTO}>Toutes les machines →</a>}</nav></div></article>;
}

/* ---------- les autres : ce que le registre et OpenAP savent, sans inventer le reste ---------- */
function Simple({ a, d, o }: { a: Reg['aeronefs'][0]; d: Reg; o?: Oap[string] }) {
  const V = VOLS.filter((v) => v.avion === a.id), P = PLANS[a.id], L: Ligne[] = o ? ([['Longueur', o.l && `${nf(o.l, 2)} m`], ['Envergure', o.e && `${nf(o.e, 2)} m`], ['Largeur du fuselage', o.larg && `${nf(o.larg, 2)} m`], ['Surface de l\'aile', o.s && `${nf(o.s, 1)} m²`], ['Flèche de l\'aile', o.fl && `${nf(o.fl, 1)}°`], ['Masse maximale au décollage', o.mtow && `${nf(o.mtow)} kg`], ['Masse maximale à l\'atterrissage', o.mlw && `${nf(o.mlw)} kg`], ['Masse à vide, équipé', o.oew && `${nf(o.oew)} kg`], ['Carburant', o.fuel && `${nf(o.fuel)} L`], ['Moteurs', o.mot && `${o.nb || ''} ${o.mot}`], ['Croisière', o.mach && `Mach ${nf(o.mach, 2)}`], ['Distance franchissable', o.dist && `${nf(o.dist)} km`], ['Plafond', o.plafond && `${nf(o.plafond)} m`], ['VMO', o.vmo && `${nf(o.vmo)} kt`], ['MMO', o.mmo && `Mach ${nf(o.mmo, 2)}`], ['Passagers', o.pax && (o.pax[2] ? `${o.pax[0] ? `${o.pax[0]} à ${o.pax[1]}, ` : ''}${o.pax[2]} au plus` : '')]] as [string, string | undefined][]).filter((x) => x[1]).map(([n, v]) => ({ n, v: v!, s: '' as const })) : [];
  return <article className="page fi"><p className="crumb"><a href="#/cours">Cours</a> › <a href="#/cours/fiches">Fiches descriptives des aéronefs</a> › {a.n}</p><h1>{a.n}</h1>
    <p className="lead">{o ? 'Fiche technique courte : les principales mesures sont relevées, le reste viendra.' : 'Fiche de base : ses mesures ne sont pas encore relevées dans une source. Nous préférons le dire plutôt que les inventer.'}</p>
    {P && <section className="fi-plan"><h2>Plan trois vues</h2><Vues p={P} nom={a.n} l="" e="" h="" /><p className="note">Dessin tiré du modèle 3D du vol historique, sans cote.</p></section>}
    <div className="fi-sec"><section><h2>Identité</h2><Table l={[{ n: 'Constructeur', v: a.f, s: '' }, { n: 'Version', v: a.v, s: '' }, { n: 'Pays', v: a.p, s: '' }, { n: 'Catégorie', v: d.categories.find((c) => c[0] === a.c)?.[1] || '', s: '' }, { n: 'Premier vol', v: a.a ? String(a.a) : 'non relevé', s: a.a ? '?' : '' }, { n: 'Motorisation', v: a.m[0] === 0 ? 'sans moteur' : `${a.m[0] ?? '—'}, ${a.m[1]}`, s: '?' }]} /></section>{L.length > 0 && <section><h2>Mesures et performances</h2><Table l={L} /></section>}</div>
    <p className="fi-suite">{V.map((v) => <a key={v.id} className="btn" href={'#/cours/vols/' + v.id}>Vivre le vol : {v.titre}</a>)} <a className="btn ghost" href={'#/cours/aeronefs/' + a.id}>Sa page dans l'encyclopédie</a></p>
    <h2>Sources</h2><Src l={[...(o ? [['OpenAP, université de Delft (données libres, LGPL v3)', 'https://github.com/TUDelft-CNS-ATM/openap'] as [string, string]] : [])]} />{!o && <p>Registre du projet : année et motorisation de connaissance générale, à confirmer.</p>}</article>;
}

export function Fiches({ id }: { id?: string }) {
  const { data: d, error } = useData<Reg>('aeronefs-monde'), { data: o } = useData<Oap>('fiches-openap'), [q, setQ] = useState(''), [n, setN] = useState(24);
  const L = useMemo(() => { const m = plat(q).split(/\s+/).filter(Boolean), r = (i: string) => (o?.[i] ? 0 : 1); return (d?.aeronefs || []).filter((a) => !a.ac && !ANCIENS.some((x) => x.id === a.id) && m.every((x) => plat(`${a.n} ${a.p} ${a.a}`).includes(x))).sort((a, b) => r(a.id) - r(b.id) || a.n.localeCompare(b.n, 'fr', { numeric: true })); }, [d, o, q]);
  if (id === 'historiques') return <Histos />; const f = MODERNES.find((x) => x.id === id || x.ac === id), h = ANCIENS.find((x) => x.id === id); if (f) return <Moderne key={f.id} f={f} />; if (h) return <Ancienne key={h.id} a={h} />;
  if (error) return <p className="page err">Fiches indisponibles : {error}</p>; if (!d || !o) return <p className="page">Chargement…</p>;
  if (id) { const a = d.aeronefs.find((x) => x.id === id); return a ? <Simple key={id} a={a} d={d} o={o[id]} /> : <section className="page"><h1>Fiche introuvable</h1><p><a href="#/cours/fiches">Toutes les fiches</a></p></section>; }
  return <section className="page fi"><p className="crumb"><a href="#/cours">Cours</a> › Aéronautique</p><h1>Fiches descriptives des aéronefs</h1>
    <p className="lead">Tout ce qu'il faut savoir d'un appareil sur une page : ses mesures, ses masses, ses moteurs, ce qu'il sait faire, et son plan.</p>
    <h2>Les dix appareils que tu peux piloter</h2><ul className="fi-l">{MODERNES.map((x) => <li key={x.id}><a href={'#/cours/fiches/' + x.id}>{PLANS[x.ac] && <span><Encre p={PLANS[x.ac]} v="profil" alt="" /></span>}<b>{x.n}</b><small>{x.cles.slice(0, 3).map(([a, b]) => `${a.toLowerCase()} ${ins(b)}`).join(', ')}</small></a></li>)}</ul>
    <a className="fa-porte" href={HISTO}><small>De 1783 à 1936</small><b>Fiches des aéronefs historiques</b><span>Montgolfier, Wright, Blériot, Lindbergh… vingt machines dessinées à l'encre, sur papier d'autrefois</span>{PLANS['bleriot-bleriot-xi'] && <i><Encre p={PLANS['bleriot-bleriot-xi']} v="profil" alt="" /></i>}</a>
    <h2>Tous les autres</h2><p>{Object.keys(o).length} avions de ligne et d'affaires ont une fiche technique courte. Les autres ont une fiche de base, à compléter.</p>
    <label className="fi-q">Rechercher<input type="search" value={q} onChange={(x) => { setQ(x.target.value); setN(24); }} placeholder="A380, 737, Suède…" /></label>
    <p role="status">{L.length ? `${L.length} fiche${L.length > 1 ? 's' : ''}` : 'Aucune fiche ne correspond. Essaie un mot plus court.'}</p>
    <ul className="reg-l">{L.slice(0, n).map((a) => <li key={a.id}><a href={'#/cours/fiches/' + a.id}><b>{a.n}</b><small>{a.a ?? '—'} · {a.p}</small><em className={o[a.id] ? 'fonctionnel' : 'recense'}>{o[a.id] ? 'Technique' : 'De base'}</em></a></li>)}</ul>
    {L.length > n && <p><button type="button" className="btn ghost" onClick={() => setN(n + 96)}>Afficher la suite ({L.length - n})</button></p>}</section>;
}
