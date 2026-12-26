// Tour de contrôle et entraînement aux communications (auteur, 26/12/2026 17:10 et 17:12), pour chaque aéronef et chaque parcours.
import { useEffect, useMemo, useRef, useState } from 'react';
import { useData } from '../data';
import { SOURCES, scenes, volDe, freqPubliee, ALPHA, type Scene, type Vol } from '../cours/comm/scenes';
import { CHAPITRES, type Bloc } from '../cours/comm/tour';
import { jouer, stop, voixDispo } from '../cours/comm/voix';
import { BoutonsCompris } from '../components/Compris';

type Parc = { ac: string; mi: string; n: string; dep: string; dest: string; altn: string; d: Record<string, number> };
type Doc = { noms: Record<string, string>; parcours: Parc[]; docs: Record<string, { textes: string[] }> };
const CLE = 'cs-comm-choix', RES = 'cs-comm-res';
type Res = Record<string, { ok: number; sur: number; mots: number; de: number; date: string }>;
const lireRes = (): Res => { try { return JSON.parse(localStorage.getItem(RES) || '{}'); } catch { return {}; } };
const garder = (k: string, r: Res[string]) => { const d = lireRes(); d[k] = r; try { localStorage.setItem(RES, JSON.stringify(d)); } catch { /* stockage indisponible */ } };
function useVol(force?: string) {
  const { data: D, error } = useData<Doc>('parcours-doc'), [c, set] = useState<string>(() => { try { return localStorage.getItem(CLE) || 'a350:full-350'; } catch { return 'a350:full-350'; } });
  useEffect(() => { if (force && /^[a-z0-9]+:[a-z0-9-]+$/.test(force)) { set(force); try { localStorage.setItem(CLE, force); } catch { /* stockage indisponible */ } } }, [force]);
  const p = D && (D.parcours.find((x) => `${x.ac}:${x.mi}` === c) || D.parcours[0]), v = useMemo<Vol | null>(() => (D && p ? volDe(p, D.docs) : null), [D, p]), S = useMemo(() => (v ? scenes(v) : []), [v]);
  return { D, error, v, S, choisir: (k: string) => { stop(); set(k); try { localStorage.setItem(CLE, k); } catch { /* stockage indisponible */ } } };
}
function Choix({ D, v, choisir }: { D: Doc; v: Vol; choisir: (k: string) => void }) {
  const AC = [...new Set(D.parcours.map((p) => p.ac))];
  return <div className="pv-choix"><label>Appareil<select value={v.ac} onChange={(e) => { const p = D.parcours.find((x) => x.ac === e.target.value)!; choisir(`${p.ac}:${p.mi}`); }}>{AC.map((a) => <option key={a} value={a}>{D.noms[a]}</option>)}</select></label>
    <label>Parcours<select value={v.mi} onChange={(e) => choisir(`${v.ac}:${e.target.value}`)}>{D.parcours.filter((p) => p.ac === v.ac).map((p) => <option key={p.mi} value={p.mi}>{p.n}</option>)}</select></label></div>;
}
const FAM: [Scene['fam'], string, string][] = [['atc', 'Le contrôle et l\'équipage', 'La plus grosse partie : du parking au parking, puis les imprévus et les incidents.'], ['poste', 'Dans le poste de pilotage', 'Ce que les pilotes se disent entre eux.'], ['cabine', 'La cabine et le poste', 'Ce que l\'équipage de cabine, les pilotes et les passagers se disent.']];

/* ---------- écoute ---------- */
function Lecteur({ s, montre }: { s: Scene; montre: boolean }) {
  const en = s.l.some((l) => l.en), [langue, setLangue] = useState(en), [vite, setVite] = useState(0.9), [bruit, setBruit] = useState(true), [i, setI] = useState(-1), [joue, setJoue] = useState(false), [muet, setMuet] = useState(false), vu = useRef(true);
  useEffect(() => { vu.current = true; return () => { vu.current = false; stop(); }; }, [s.id]);
  const go = async () => { setJoue(true); const ok = await jouer(s.l, { en: langue, vite, bruit }, (x) => { if (vu.current) { setI(x); if (x < 0) setJoue(false); } }); if (!ok && vu.current) { setMuet(true); setJoue(false); } };
  return <div className="cm-lec"><button type="button" className="cm-play" onClick={() => { if (joue) { stop(); setJoue(false); setI(-1); } else void go(); }}>{joue ? '■ Arrêter' : '▶ Écouter'}</button>
    <div className="cm-ondes" aria-hidden="true" data-on={joue || undefined}>{Array.from({ length: 28 }, (_, k) => <i key={k} style={{ height: 6 + ((k * 37) % 22), animationDelay: (k % 7) * 0.09 + 's' }} />)}</div>
    <p className="cm-qui" role="status">{joue && i >= 0 ? `Parle : ${s.l[i].q}${s.l[i].f && s.l[i].f !== 'exercice' ? ', ' + s.l[i].f + ' MHz' : ''}` : `${s.l.length} message${s.l.length > 1 ? 's' : ''}`}</p>
    <div className="cm-reg">{en && <label><input type="checkbox" checked={langue} onChange={(e) => setLangue(e.target.checked)} /> En anglais</label>}<label><input type="checkbox" checked={bruit} onChange={(e) => setBruit(e.target.checked)} /> Bruit de radio</label><label>Vitesse <select value={vite} onChange={(e) => setVite(+e.target.value)}><option value={0.7}>Lente</option><option value={0.9}>Normale</option><option value={1.1}>Rapide, comme en vrai</option></select></label></div>
    {(muet || !voixDispo()) && <p className="note">Cet appareil n'a pas de voix de synthèse. Tu peux lire les messages ci-dessous.</p>}
    {(montre || muet) && <ol className="cm-txt">{s.l.map((l, k) => <li key={k} className={joue && i === k ? 'ici' : ''}><b>{l.q}</b>{l.f && <small> {l.f === 'exercice' ? '' : l.f + ' MHz'}</small>}{l.en && <p lang="en">{l.en}</p>}<p className={l.en ? 'fr' : ''}>{l.fr}</p></li>)}</ol>}</div>;
}
function Exercice({ v, s, prec, suiv }: { v: Vol; s: Scene; prec?: Scene; suiv?: Scene }) {
  const [r, setR] = useState<Record<number, number>>({}), [txt, setTxt] = useState(''), [corr, setCorr] = useState(false), cle = `ecoute/${v.ac}:${v.mi}/${s.id}`;
  const mots = s.cle.map(([m, x]) => ({ m, ok: x.test(txt) })), n = mots.filter((x) => x.ok).length, juste = s.q.filter((q, i) => r[i] === q.ok).length, fini = s.q.every((_, i) => r[i] !== undefined);
  const voir = () => { setCorr(true); garder(cle, { ok: juste, sur: s.q.length, mots: n, de: s.cle.length, date: new Date().toISOString() }); };
  return <><p className="crumb"><a href="#/cours/ecoute">Communications</a> › {s.ph}</p><h1>{s.t}</h1><p className="lead">{v.n}. Écoute d'abord, sans lire. Tu peux écouter autant de fois que tu veux.</p>
    <Lecteur s={s} montre={corr} />
    <h2>1. Réponds</h2>{s.q.map((q, i) => <fieldset key={i} className="dc-q"><legend>{q.t}</legend>{q.ch.map((c, j) => <label key={j} className={!corr ? '' : j === q.ok ? 'ok' : r[i] === j ? 'ko' : ''}><input type="radio" name={'cq' + i} checked={r[i] === j} disabled={corr} onChange={() => setR({ ...r, [i]: j })} /> {c}</label>)}{corr && <p role="status"><b>{r[i] === q.ok ? 'Juste.' : r[i] === undefined ? 'Sans réponse.' : 'Non.'}</b> {q.why}</p>}</fieldset>)}
    <h2>2. Écris ce que tu as compris</h2><label className="cm-ecr">En français, avec tes mots. Les chiffres comptent.<textarea rows={4} value={txt} readOnly={corr} onChange={(e) => setTxt(e.target.value)} /></label>
    {!corr ? <p><button type="button" className="cm-corr" onClick={voir}>Voir la correction</button>{!fini && <small> Tu peux aussi le faire sans avoir tout rempli.</small>}</p>
      : <><h2>La correction</h2><p><b>Questions :</b> {juste} sur {s.q.length}. <b>Éléments écrits :</b> {n} sur {s.cle.length}.</p><ul className="cm-cles">{mots.map((x) => <li key={x.m} className={x.ok ? 'ok' : 'ko'}>{x.ok ? '✓' : '✗'} {x.m}</li>)}</ul><p className="note">La recherche se fait par mots-clés. Si tu as dit la même chose autrement, c'est bon : juge toi-même.</p>{s.note && <p className="dc-image">{s.note}</p>}<p><button type="button" className="cm-corr" onClick={() => { setCorr(false); setR({}); setTxt(''); }}>Recommencer</button></p></>}
    <BoutonsCompris cle={cle} titre={`${s.t} (${v.n})`} groupe="Communications" href={`#/cours/ecoute/${s.id}/${v.ac}:${v.mi}`} />
    <nav className="pager" aria-label="Exercices">{prec ? <a href={'#/cours/ecoute/' + prec.id}>← {prec.t}</a> : <a href="#/cours/ecoute">← Tous les exercices</a>}{suiv ? <a href={'#/cours/ecoute/' + suiv.id}>{suiv.t} →</a> : <a href="#/cours/notions">Voir mon rapport →</a>}</nav></>;
}
export function Ecoute({ sub, vol }: { sub?: string; vol?: string }) {
  const { D, error, v, S, choisir } = useVol(vol); useEffect(() => { window.scrollTo(0, 0); }, [sub]);
  if (error) return <p className="page err">Données indisponibles : {error}</p>; if (!D || !v) return <p className="page">Chargement…</p>;
  const i = S.findIndex((s) => s.id === sub), R = lireRes();
  if (sub && i >= 0) return <section className="page pv dc cm"><Exercice key={v.ac + v.mi + sub} v={v} s={S[i]} prec={S[i - 1]} suiv={S[i + 1]} /></section>;
  const faits = S.filter((s) => R[`ecoute/${v.ac}:${v.mi}/${s.id}`]).length;
  return <section className="page pv dc cm"><p className="crumb"><a href="#/cours">Tous les cours</a></p><h1>Entraînement aux communications</h1><p className="lead">Tu écoutes un message. Tu réponds. Tu écris ce que tu as compris. Puis tu vérifies.</p>
    {sub && <p className="dc-image">Cet exercice n'existe pas pour ce vol. Choisis-en un autre dans la liste.</p>}
    <h2>Choisis ton vol</h2><p>Les pistes, les fréquences, les niveaux et les noms changent avec chaque parcours.</p><Choix D={D} v={v} choisir={choisir} /><p>{S.length} exercices pour ce vol, {faits} déjà fait{faits > 1 ? 's' : ''}. Jamais entendu parler de radio ? Commence par le chapitre <a href="#/cours/tour">Tour de contrôle</a>.</p>
    {FAM.map(([f, t, d]) => { const L = S.filter((s) => s.fam === f); let ph = ''; return L.length > 0 && <section key={f}><h2>{t} <small className="cm-nb">{L.length}</small></h2><p>{d}</p><ul className="cm-list">{L.map((s) => { const x = R[`ecoute/${v.ac}:${v.mi}/${s.id}`], h = s.ph !== ph; ph = s.ph; return <li key={s.id}>{h && <h3>{s.ph}</h3>}<a href={'#/cours/ecoute/' + s.id}><b>{s.t}</b><small>{x ? `Fait : ${x.ok} sur ${x.sur}` : `${s.l.length} message${s.l.length > 1 ? 's' : ''}`}</small></a></li>; })}</ul></section>; })}
    <h2>L'alphabet de la radio</h2><ul className="cm-alpha">{ALPHA.map((a) => <li key={a}><b>{a[0]}</b> {a}</li>)}</ul><Sources /></section>;
}
const Sources = () => <><h2>Sources</h2><p>Les messages sont écrits pour ce projet [SIMULÉ], selon les règles publiées ici. Aucun enregistrement réel n'est repris. Pour un vrai vol, seuls les documents officiels font foi.</p><ul>{SOURCES.map(([n, d, h]) => <li key={h}><a href={h} target="_blank" rel="noopener noreferrer">{n}</a><br /><small>{d}</small></li>)}</ul></>;

/* ---------- tour de contrôle ---------- */
function BlocVue({ b }: { b: Bloc }) {
  if (b.p) return <p>{b.p}</p>; if (b.note) return <p className="dc-image">{b.note}</p>; if (b.l) return <ul>{b.l.map((x) => <li key={x}>{x}</li>)}</ul>; if (b.o) return <ol className="dc-ana">{b.o.map((x) => <li key={x}>{x}</li>)}</ol>;
  if (b.t) return <div className="cm-tab"><table><thead><tr>{b.t[0].map((x) => <th key={x}>{x}</th>)}</tr></thead><tbody>{b.t.slice(1).map((r) => <tr key={r.join()}>{r.map((x, j) => <td key={j} data-l={b.t![0][j]}>{x}</td>)}</tr>)}</tbody></table></div>; return null;
}
function QuizTour({ q }: { q: [string, string[], number, string][] }) { const [r, setR] = useState<Record<number, number>>({}); return q.length ? <><h2>Vérifie que tu as compris</h2>{q.map(([t, ch, ok, w], i) => <fieldset key={t} className="dc-q"><legend>{t}</legend>{ch.map((c, j) => <label key={c} className={r[i] === undefined ? '' : j === ok ? 'ok' : r[i] === j ? 'ko' : ''}><input type="radio" name={'tq' + i} checked={r[i] === j} onChange={() => setR({ ...r, [i]: j })} /> {c}</label>)}{r[i] !== undefined && <p role="status"><b>{r[i] === ok ? 'Juste.' : 'Non.'}</b> {w}</p>}</fieldset>)}</> : null; }
function Echanges({ v, S }: { v: Vol; S: Scene[] }) { let ph = ''; return <>{S.map((s) => { const t = s.ph !== ph; ph = s.ph; return <div key={s.id}>{t && <h2>{s.ph}</h2>}<details className="dc-vol"><summary><b>{s.t}</b><small>{s.l[0].f && s.l[0].f !== 'exercice' ? s.l[0].f + ' MHz' : 'Échange direct'}</small></summary><Lecteur s={s} montre /><p><a href={'#/cours/ecoute/' + s.id}>S'entraîner sur cet échange</a></p></details></div>; })}<p className="note">{['twr', 'gnd'].every((k) => freqPubliee(v.dep, k)) ? 'Fréquences de départ : valeurs publiées relevées pour ce projet.' : 'Fréquences de départ : valeurs d\'exercice [SIMULÉ].'} {['twr', 'app'].every((k) => freqPubliee(v.dest, k)) ? 'Fréquences d\'arrivée : valeurs publiées.' : 'Fréquences d\'arrivée : valeurs d\'exercice [SIMULÉ].'} Elles changent : vérifie toujours la carte du jour.</p></>; }
export function Tour({ sub }: { sub?: string }) {
  const { D, error, v, S, choisir } = useVol(); useEffect(() => { window.scrollTo(0, 0); }, [sub]);
  const i = CHAPITRES.findIndex((c) => c.id === sub), c = CHAPITRES[i];
  if (!c) return <section className="page pv dc cm"><p className="crumb"><a href="#/cours">Tous les cours</a></p><h1>La tour de contrôle</h1><p className="lead">Un vol se fait à deux : l'équipage et le contrôle. Ici, tu apprends qui parle, quand, et avec quels mots.</p>
    <ol className="dc-etapes">{CHAPITRES.map((x, n) => <li key={x.id}><a href={'#/cours/tour/' + x.id}><span className="pv-no">{n + 1}</span><span><b>{x.n}</b><small>{x.d}</small></span></a></li>)}</ol><p><a className="pv-ouvrir" href="#/cours/ecoute">Ensuite : l'entraînement à l'écoute</a></p><Sources /></section>;
  const vol = c.id === 'vol' || c.id === 'imprevus' || c.id === 'cas', L = S.filter((s) => s.fam === 'atc' && (c.id === 'imprevus' ? s.imp : c.id === 'cas' ? s.id === S[0].id : !s.imp)), av = CHAPITRES[i - 1], ap = CHAPITRES[i + 1];
  return <section className="page pv dc cm"><p className="crumb"><a href="#/cours/tour">Tour de contrôle</a> › Chapitre {i + 1} sur {CHAPITRES.length}</p><h1>{c.n}</h1><p className="lead">{c.d}</p>{c.b.map((b, n) => <BlocVue key={n} b={b} />)}
    {vol && (error ? <p className="err">Données indisponibles : {error}</p> : D && v ? <>{c.id === 'imprevus' && <h2>Écoute-les, vol par vol</h2>}{c.id === 'cas' && <h2>Entends la différence</h2>}<Choix D={D} v={v} choisir={choisir} /><Echanges key={v.ac + v.mi + c.id} v={v} S={L} /></> : <p>Chargement…</p>)}
    <QuizTour key={c.id} q={c.q} /><BoutonsCompris cle={'tour/' + c.id} titre={c.n} groupe="Tour de contrôle" href={'#/cours/tour/' + c.id} />
    <nav className="pager" aria-label="Chapitres">{av ? <a href={'#/cours/tour/' + av.id}>← {av.n}</a> : <a href="#/cours/tour">← Les chapitres</a>}{ap ? <a href={'#/cours/tour/' + ap.id}>{ap.n} →</a> : <a href="#/cours/ecoute">S'entraîner à l'écoute →</a>}</nav></section>;
}
