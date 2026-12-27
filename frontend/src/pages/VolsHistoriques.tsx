/** Parcours historiques (demande de l'auteur, 27/12/2026 10:15 et 10:38) : observation seule, aucune procédure.
 *  #/cours/vols · #/cours/vols/<identifiant>. Faits et sources : cours/vols/vols.ts. */
import { useEffect, useRef, useState } from 'react';
import { NOM_MARQUE, VOLS, point, volDe, type Vol, type Vue } from '../cours/vols/vols';
import type { Etat, SceneVol } from '../cours/vols/scene3d';
import { jouer, stop, voixDispo } from '../cours/comm/voix';
import TERRE from '../assets/terre.webp';
const nf = (x: number, d = 0) => x.toLocaleString('fr-FR', { maximumFractionDigits: d });
const heures = (m: number, court: boolean) => (court ? `${nf(m * 60)} s` : m < 60 ? `${Math.floor(m)} min ${String(Math.floor((m % 1) * 60)).padStart(2, '0')} s` : `${Math.floor(m / 60)} h ${String(Math.floor(m % 60)).padStart(2, '0')}`);
const hauteur = (a: number) => (a < 20 ? nf(a, 1) : a < 1000 ? nf(Math.round(a / 5) * 5) : nf(Math.round(a / 50) * 50)) + ' m';
/** Côtes de la Manche, tracé simplifié (points relevés sur une carte, à 1 km près). */
const MANCHE: [number, number][][] = [[[50.7, 1.9], [50.73, 1.59], [50.82, 1.6], [50.87, 1.58], [50.925, 1.71], [50.955, 1.8], [50.98, 1.9], [51.03, 2.15], [50.7, 2.15]], [[51.25, 0.95], [50.92, 0.97], [51.03, 1.05], [51.075, 1.18], [51.11, 1.29], [51.125, 1.34], [51.145, 1.375], [51.22, 1.405], [51.25, 1.4]]];
function Carte({ v, p }: { v: Vol; p: number }) {
  const la = v.route.map((r) => r[0]), lo = v.route.map((r) => r[1]), m = (Math.max(...la) + Math.min(...la)) / 2, k = Math.cos(m * Math.PI / 180), X = (o: number) => o * k, Y = (a: number) => -a, dx = (Math.max(...lo) - Math.min(...lo)) * k, dy = Math.max(...la) - Math.min(...la), petit = Math.max(dx, dy) < 2;
  const W = Math.max(dx * 1.35, dy * 2.6, 1e-4), H = W / 1.9, x0 = X((Math.max(...lo) + Math.min(...lo)) / 2) - W / 2, y0 = -m - H / 2, u = W / 100, [a, o] = point(v, p), P = v.route.map((r) => `${X(r[1])},${Y(r[0])}`).join(' '), fait = Array.from({ length: 61 }, (_, i) => point(v, p * i / 60)).map((q) => `${X(q[1])},${Y(q[0])}`).join(' '), manche = v.id === 'bleriot-1909';
  const N = v.route.filter((_, i) => i === 0 || i === v.route.length - 1).filter((r, i, L) => i === 0 || r[2] !== L[0][2]);
  return (
    <figure className="vh-carte"><svg viewBox={`${x0} ${y0} ${W} ${H}`} role="img" aria-label={`Carte du trajet : ${v.route[0][2]} vers ${v.route[v.route.length - 1][2]}`}>
      <rect x={x0} y={y0} width={W} height={H} fill={petit && !manche ? '#6f7a5c' : '#214862'} />
      {!petit && <image href={TERRE} x={-180 * k} y={-90} width={360 * k} height={180} preserveAspectRatio="none" />}
      {manche && MANCHE.map((c, i) => <polygon key={i} points={c.map((q) => `${X(q[1])},${Y(q[0])}`).join(' ')} fill="#96a480" />)}
      <polyline points={P} fill="none" stroke="#fff" strokeWidth={u * 0.6} strokeDasharray={`${u * 1.4} ${u * 1.2}`} opacity=".75" /><polyline points={fait} fill="none" stroke="#ffb347" strokeWidth={u * 1.1} strokeLinecap="round" />
      {N.map((r, i) => { const d = X(r[1]) > x0 + W * 0.7, g = X(r[1]) < x0 + W * 0.3; return <g key={i}><circle cx={X(r[1])} cy={Y(r[0])} r={u * 1.2} fill="#fff" stroke="#13202b" strokeWidth={u * 0.4} /><text x={X(r[1])} y={Y(r[0]) + (Y(r[0]) > y0 + H * 0.75 ? -u * 3 : u * 6)} fontSize={u * 4.6} fontWeight="700" textAnchor={d ? 'end' : g ? 'start' : 'middle'} fill="#fff" stroke="#0f1b24" strokeWidth={u * 0.9} paintOrder="stroke" style={{ letterSpacing: 0 }}>{r[2]}</text></g>; })}
      <circle cx={X(o)} cy={Y(a)} r={u * 1.7} fill="#e8322a" stroke="#fff" strokeWidth={u * 0.6} />
    </svg><figcaption>{petit && !manche ? 'Trajet schématique.' : manche ? 'Côtes simplifiées.' : 'Contours simplifiés. Route reconstituée entre les points connus.'}</figcaption></figure>
  );
}
const VUES: [Vue | '', string][] = [['', 'Vue du récit'], ['place', 'À la place du pilote'], ['autour', 'Autour de l\'appareil'], ['cote', 'De côté'], ['avant', 'De face'], ['sol', 'Depuis le sol']];

function Vivre({ v }: { v: Vol }) {
  const el = useRef<HTMLDivElement>(null), cadre = useRef<HTMLDivElement>(null), S = useRef<SceneVol | null>(null); const [e, setE] = useState<Etat>({ i: 0, k: 0, t: 0, h: 0, p: 0, alt: 0, v: 0 }), [joue, setJoue] = useState(false), [parti, setParti] = useState(false), [vue, setVue] = useState<Vue | ''>(''), [vite, setVite] = useState(1), [voix, setVoix] = useState(voixDispo()), [err, setErr] = useState(''), [fini, setFini] = useState(false);
  useEffect(() => { let ok = true; setE({ i: 0, k: 0, t: 0, h: 0, p: 0, alt: 0, v: 0 }); setJoue(false); setParti(false); setFini(false); setVue(''); setVite(1);
    import('../cours/vols/scene3d').then(({ scene }) => { if (!ok || !el.current) return; try { S.current = scene(el.current, v, (x) => { setE(x); if (x.t < 0) { setJoue(false); setFini(true); } }); (window as unknown as { __VOL__: unknown }).__VOL__ = S.current; } catch (x) { setErr('La 3D ne peut pas s\'afficher sur cet appareil. Le récit reste lisible plus bas.'); console.warn(x); } }).catch(() => setErr('Le vol n\'a pas pu être chargé. Vérifie la connexion, puis recharge la page.'));
    return () => { ok = false; stop(); S.current?.fin(); S.current = null; }; }, [v]);
  useEffect(() => { S.current?.jouer(joue); }, [joue]); useEffect(() => { S.current?.rythme(vite); }, [vite]); useEffect(() => { S.current?.vue(vue || null); }, [vue]);
  useEffect(() => { if (joue && voix) { const x = v.etapes[e.i]; jouer([{ q: 'Commandant', fr: `${x.t}. ${x.x}` }], { en: false, vite: vite > 1 ? 1.3 : 1, bruit: false }, () => { /* une seule ligne */ }); } else stop(); }, [joue, voix, e.i, v, vite]);
  const aller = (i: number) => { setFini(false); S.current?.etape(i); setE((x) => ({ ...x, i })); }, x = v.etapes[e.i], N = v.etapes.length, court = v.id === 'wright-1903';
  const demarre = () => { if (fini) { setFini(false); aller(0); } setParti(true); setJoue(!joue); };
  const plein = () => { const c = cadre.current!; if (document.fullscreenElement) document.exitFullscreen(); else c.requestFullscreen?.().catch(() => { /* refusé par l'appareil */ }); };
  return (
    <article className="page vh">
      <p className="crumb"><a href="#/cours">Cours</a> › <a href="#/cours/histoire">Histoire de l'aviation</a> › <a href="#/cours/vols">Vols historiques</a></p>
      <h1>{v.titre}</h1><p className="lead">{v.date}. {v.court}</p>
      <div className="vh-cadre" ref={cadre}>
        <div className="vh-3d" ref={el} role="img" aria-label={`${v.titre}, ${x.t}`}>{err && <p className="vh-err">{err}</p>}{!parti && !err && <button type="button" className="vh-go" onClick={demarre}>Commencer le vol</button>}</div>
        <div className="vh-bord">
          <dl><div><dt>Temps de vol</dt><dd>{heures(e.h, court)}</dd></div><div><dt>Hauteur</dt><dd>{hauteur(e.alt)}</dd></div><div><dt>Vitesse</dt><dd>{nf(e.v)} km/h{e.mach && e.mach > 0.5 ? <small> Mach {nf(e.mach, 2)}</small> : null}</dd></div></dl>
          <div className="vh-recit" aria-live="polite"><p className={'vh-m ' + x.m}>{NOM_MARQUE[x.m]} · étape {e.i + 1} sur {N}</p><h2>{x.t}</h2><p>{x.x}</p></div>
          <div className="vh-prog" aria-hidden="true">{v.etapes.map((_, i) => <i key={i}><u style={{ width: (i < e.i ? 100 : i > e.i ? 0 : e.k * 100) + '%' }} /></i>)}</div>
          <div className="vh-cmd"><button type="button" onClick={() => aller(e.i - 1)} disabled={e.i === 0}>Précédente</button><button type="button" className="p" onClick={demarre}>{joue ? 'Pause' : fini ? 'Revoir le vol' : parti ? 'Reprendre' : 'Commencer'}</button><button type="button" onClick={() => aller(e.i + 1)} disabled={e.i === N - 1}>Suivante</button></div>
          <div className="vh-opt"><label>Point de vue<select value={vue} onChange={(q) => setVue(q.target.value as Vue | '')}>{VUES.map(([a, b]) => <option key={a} value={a}>{b}</option>)}</select></label><label>Rythme<select value={vite} onChange={(q) => setVite(+q.target.value)}><option value={1}>Normal</option><option value={2}>Deux fois plus vite</option><option value={4}>Quatre fois plus vite</option></select></label>
            {voixDispo() && <label className="c"><input type="checkbox" checked={voix} onChange={(q) => setVoix(q.target.checked)} /> Récit à voix haute</label>}<button type="button" onClick={plein}>Plein écran</button></div>
        </div>
      </div>
      <p className="note">Glisse le doigt sur l'image pour regarder autour ; pince pour t'approcher. Le vol se déroule seul. Le temps est raccourci : une étape dure environ vingt secondes.</p>
      <div className="vh-deux"><Carte v={v} p={e.p} /><table className="kv"><tbody>{([['Équipage', v.equipage], ['Durée', v.duree], ['Distance', v.distance], ...(v.heure0 ? [['Départ', v.heure0 + ', heure locale']] : [])] as [string, string][]).map(([a, b]) => <tr key={a}><th scope="row">{a}</th><td>{b}</td></tr>)}</tbody></table></div>
      <h2>À retenir</h2><ul>{v.retenir.map((q) => <li key={q}>{q}</li>)}</ul>
      <h2>Le récit, étape par étape</h2><ol className="vh-et">{v.etapes.map((q, i) => <li key={i}><button type="button" onClick={() => { aller(i); cadre.current?.scrollIntoView({ block: 'start', behavior: 'smooth' }); }}>{q.t}</button><p>{q.x} <em>({NOM_MARQUE[q.m].toLowerCase()})</em></p></li>)}</ol>
      <h2>Sources</h2><ul>{v.sources.map(([a, b]) => <li key={b}><a href={b} target="_blank" rel="noopener">{a}</a></li>)}</ul>
      <p className="note">Formes dessinées par le code d'après les dimensions publiées, à l'œil : modèle pas encore validé par une personne. Décor, nuages, gestes et valeurs entre deux instants connus : reconstitués.</p>
      <p><a className="btn ghost" href={'#/cours/aeronefs/' + v.avion}>Fiche de l'aéronef</a> <a className="btn ghost" href="#/cours/histoire">Cours d'histoire</a></p>
      <nav className="pager" aria-label="Vols">{((i) => <>{VOLS[i - 1] ? <a href={'#/cours/vols/' + VOLS[i - 1].id}>← {VOLS[i - 1].titre}</a> : <span />}{VOLS[i + 1] ? <a href={'#/cours/vols/' + VOLS[i + 1].id}>{VOLS[i + 1].titre} →</a> : <span />}</>)(VOLS.indexOf(v))}</nav>
    </article>
  );
}
export function VolsHistoriques({ id }: { id?: string }) {
  const v = volDe(id); if (v) return <Vivre v={v} key={v.id} />;
  return (
    <section className="page vh">
      <p className="crumb"><a href="#/cours">Cours</a> › <a href="#/cours/histoire">Histoire de l'aviation</a> › Vols historiques</p>
      <h1>Vols historiques</h1>
      {id && <p>Ce vol n'existe pas. Choisis-en un dans la liste.</p>}
      <p className="lead">Assieds-toi à côté des pionniers. Le vol se déroule tout seul : tu regardes, tu écoutes, tu changes de point de vue. Aucune procédure à connaître.</p>
      <ul className="vh-l">{VOLS.map((q) => <li key={q.id}><a href={'#/cours/vols/' + q.id}><b>{q.genre === 'fiction' ? 'Vol imaginaire' : q.an}</b><span>{q.titre}</span><small>{q.court}</small></a></li>)}</ul>
      <p className="note">Chaque étape est marquée : fait documenté, reconstitution ou fiction. Les sources sont en bas de chaque vol. Pour piloter toi-même : <a href="#/simulateur">les parcours modernes</a>.</p>
    </section>
  );
}
