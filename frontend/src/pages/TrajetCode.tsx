/** TRAJETS DU CODE (schéma dessiné par l'auteur, 24/12/2026 15:37 ; « le même modèle pour toutes les pages, la 3D, les animations »).
 *  Projet → écran → frontend → backend → base de données → retour à l'écran, flèches animées, étape par étape.
 *  Contenu : backend/content/developpeur/cours.json, construit et contrôlé par tools/scanner/cours.py + trajets.py.
 *  Rouge pointillé : la donnée avance. Vert : elle revient vers l'écran. Doré : le fichier du projet où se trouve ce code. */
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { Bloc } from './CoursDev';

export type Zone = 'P' | 'E' | 'F' | 'B' | 'D';
export interface EtapeT { de: Zone; vers: Zone; bloc: string; quoi: string; texte: string; preuve: string | null }
export interface Trajet { id: string; famille: string; titre: string; zones: Partial<Record<Zone, string>>; ecran: string; avant: string; apres: string; adresses: string[]; modules: string[]; intro: string; etapes: EtapeT[] }

const RANG: Record<Zone, number> = { P: 0, E: 1, F: 2, B: 3, D: 4 };
const retour = (e: EtapeT) => e.de !== 'P' && RANG[e.vers] < RANG[e.de];
const nomF = (f: string) => f.split('/').pop()!;
const dossier = (f: string) => (f.startsWith('backend') ? 'backend' : f.startsWith('legacy') || f.includes('legacy-ext') ? 'simulateur' : 'frontend');

/** Zone où s'exécute l'extrait : un fichier du serveur tourne dans le backend, un fichier de la page dans le frontend. */
function zoneDuCode(e: EtapeT, f: string, t: Trajet): Zone {
  const k: Zone = e.vers !== 'P' && e.vers !== 'E' ? e.vers : e.de === 'P' ? 'E' : e.de;
  if (t.zones.B !== 'Backend') return k;
  return f.startsWith('backend') ? (f.includes('/Entity/') ? 'D' : 'B') : k === 'E' ? 'E' : 'F';
}
/** Trajet d'une page du site : adresse exacte, puis famille (« cours/* »), puis première partie de l'adresse. */
export function trajetDe(T: Trajet[], cible?: string): string {
  if (!cible) return T[0].id;
  if (!cible.startsWith('page:')) return T.find((t) => t.id === cible)?.id ?? T[0].id;
  const a = cible.slice(5), p = a.split('/');
  for (const x of [p.slice(0, 2).join('/'), p[1] ? p[0] + '/*' : p[0], p[0]]) { const t = T.find((k) => k.adresses.includes(x)); if (t) return t.id; }
  return T[0].id;
}

/** Croquis de l'écran : une forme simple par genre de page. */
function Croquis({ k, fini }: { k: string; fini: boolean }) {
  const r = (x: number, y: number, w: number, h: number, c = 'a') => <rect key={`${x}-${y}`} x={x} y={y} width={w} height={h} rx={3} className={c} />;
  const forme: Record<string, React.ReactNode> = {
    form: <>{r(8, 8, 60, 10)}{r(74, 8, 38, 10)}{r(8, 24, 104, 10)}{r(8, 42, 46, 13, 'b')}</>,
    liste: <>{[8, 21, 34, 47].map((y) => r(8, y, fini ? 104 : 60, 7, fini ? 'c' : 'a'))}</>,
    cartes: <>{[8, 45, 82].map((x) => r(x, 10, 30, 42, fini ? 'c' : 'a'))}</>,
    texte: <>{r(8, 8, 50, 8, 'b')}{[22, 32, 42, 52].map((y, i) => r(8, y, 104 - i * 12, 4, fini ? 'c' : 'a'))}</>,
    video: <>{r(8, 6, 104, 50)}<path d={fini ? 'M52 20h6v22h-6zM64 20h6v22h-6z' : 'M52 18 74 31 52 44z'} className="b" /></>,
    '3d': <><path d="M4 48h112" className="l" /><path d="M10 38 46 32 58 12 65 12 62 31 100 28 112 18 115 28 108 34 62 40 52 54 46 54 50 40 14 42z" className={fini ? 'c' : 'a'} /></>,
    cadran: <><g transform={fini ? 'rotate(-18 60 31)' : undefined}><path d="M34 31a26 26 0 0 1 52 0z" className="ci" /><path d="M34 31a26 26 0 0 0 52 0z" className="te" /></g><path d="M44 31h11M65 31h11M60 29v4" className="l2" /></>,
    carte: <><path d="M12 50 108 12" className="l3" /><path d="M20 14 104 50" className="l3" />{[r(20, 34, 14, 10, fini ? 'c' : 'a'), r(76, 26, 18, 9, fini ? 'c' : 'a')]}</>,
    qcm: <>{r(8, 8, 90, 7, 'b')}{[22, 35, 48].map((y, i) => <g key={y}><circle cx={13} cy={y + 4} r={4} className={fini && i === 1 ? 'c' : 'a'} />{r(22, y, 70, 7, fini && i === 1 ? 'c' : 'a')}</g>)}</>,
    calc: <>{r(30, 4, 60, 12, fini ? 'c' : 'a')}{[20, 32, 44].flatMap((y) => [30, 46, 62, 78].map((x) => r(x, y, 12, 9, x === 78 ? 'b' : 'a')))}</>,
    son: <><path d="M20 24h12l14-12v38L32 38H20z" className="b" /><path d="M56 22q8 9 0 18M68 16q14 15 0 30M80 10q20 21 0 42" className="l" style={{ opacity: fini ? 1 : 0.25 }} /></>,
  };
  return <svg className="tj-cr" viewBox="0 0 120 62" aria-hidden="true">{forme[k] ?? forme.texte}</svg>;
}

type R = { x: number; y: number; w: number; h: number };
/** Point où la droite entre deux centres coupe le bord du cadre. */
function bord(a: R, b: R): [number, number] {
  const cx = a.x + a.w / 2, cy = a.y + a.h / 2, dx = b.x + b.w / 2 - cx, dy = b.y + b.h / 2 - cy;
  const k = Math.min(dx ? (a.w / 2 + 3) / Math.abs(dx) : 9, dy ? (a.h / 2 + 3) / Math.abs(dy) : 9);
  return [cx + dx * k, cy + dy * k];
}
/** Aller et retour entre deux zones sont décalés pour ne pas se superposer. */
function chemin(a: R, b: R, ret: boolean, sens = ''): string {
  if (sens === 'DE') { const x = b.x + b.w + 11; return `M${a.x + a.w + 3} ${a.y + a.h / 2} L${x} ${a.y + a.h / 2} L${x} ${b.y + b.h / 2} L${b.x + b.w + 4} ${b.y + b.h / 2}`; }
  if (a === b) { const x = a.x + a.w - 26, y = a.y; return `M${x - 14} ${y} C${x - 18} ${y - 26} ${x + 18} ${y - 26} ${x + 12} ${y - 2}`; }
  const [x0, y0] = bord(a, b), [x1, y1] = bord(b, a), L = Math.hypot(x1 - x0, y1 - y0) || 1, s = ret ? 9 : -9, nx = (-(y1 - y0) / L) * Math.abs(s), ny = ((x1 - x0) / L) * Math.abs(s);
  // le côté dépend du sens parcouru : l'aller et le retour prennent chacun leur voie
  return `M${x0 + nx} ${y0 + ny} L${x1 + nx} ${y1 + ny}`;
}

export function TrajetCode({ blocs, trajets, familles, cible }: { blocs: Record<string, Bloc>; trajets: Trajet[]; familles: { id: string; titre: string }[]; cible?: string }) {
  const [id, setId] = useState(() => trajetDe(trajets, cible)), [n, setN] = useState(0), [joue, setJoue] = useState(false), [z, setZ] = useState<Partial<Record<Zone | 'fic', R>>>({});
  const scene = useRef<HTMLDivElement>(null);
  const t = trajets.find((x) => x.id === id)!, e = t.etapes[n], b = blocs[e.bloc], fini = n === t.etapes.length - 1, ret = retour(e);
  const fichiers = [...new Set(t.etapes.map((x) => blocs[x.bloc].fichier))], dossiers = [...new Set(fichiers.map(dossier))];
  const passe = t.etapes.slice(0, n + 1).reverse();
  const nom = (k: Zone) => (k === 'P' ? 'Projet' : k === 'E' ? 'Écran' : t.zones[k]!);
  const aller = (i: number) => { setJoue(false); setN(Math.max(0, Math.min(t.etapes.length - 1, i))); };
  const choisir = (k: string) => { setId(k); setN(0); setJoue(false); };

  useEffect(() => { choisir(trajetDe(trajets, cible)); }, [cible]);
  // lecture : chaque étape reste le temps de lire son texte
  useEffect(() => {
    if (!joue) return;
    if (fini) { setJoue(false); return; }
    const m = setTimeout(() => setN(n + 1), 3500 + (e.texte.length + e.quoi.length) * 45);
    return () => clearTimeout(m);
  }, [joue, n, id]);
  // les flèches suivent les cadres, quelle que soit la largeur de l'écran
  useLayoutEffect(() => {
    const el = scene.current!;
    const mesure = () => {
      const o = el.getBoundingClientRect(), out: Partial<Record<Zone | 'fic', R>> = {};
      el.querySelectorAll<HTMLElement>('[data-zone]').forEach((q) => { const r = q.getBoundingClientRect(); out[q.dataset.zone as Zone] = { x: r.left - o.left, y: r.top - o.top, w: r.width, h: r.height }; });
      setZ(out);
    };
    mesure();
    const ro = new ResizeObserver(mesure); ro.observe(el);
    return () => ro.disconnect();
  }, [id, n]);

  const a = z[e.de], c = z[e.vers], fic = z.fic, zone = zoneDuCode(e, b.fichier, t), zc = z[zone];
  const d = a && c ? chemin(a, e.de === e.vers ? a : c, ret, e.de + e.vers) : '';
  const traces = [...new Set(t.etapes.filter((x) => x.de !== x.vers).map((x) => x.de + x.vers))];
  const page = t.adresses.find((x) => !x.includes('*') && !['reinitialiser', 'imprimer', 'cours/pdf', 'admin/documentation', 'developpeur', 'cours/developpeur'].includes(x));
  const cote = (k: Zone) => (k === e.de || k === e.vers ? ' on' : '');
  const parts = e.preuve ? b.code.split(new RegExp('(?<![\\w])' + e.preuve.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '(?![\\w])')) : [b.code];
  return (
    <div className="tj" data-trajet={t.id}>
      <h2>Le trajet du code</h2>
      <label className="tj-q"><span>Que veux-tu comprendre ?</span>
        <select value={id} onChange={(x) => choisir(x.target.value)}>
          {familles.map((f) => <optgroup key={f.id} label={f.titre}>{trajets.filter((x) => x.famille === f.id).map((x) => <option key={x.id} value={x.id}>{x.titre}</option>)}</optgroup>)}
        </select>
      </label>
      <p className="tj-i">{t.intro}</p>
      <div className="tj-g">
        <div>
          <div className="tj-s" ref={scene}>
            <div className={'tj-z tj-P' + cote('P')} data-zone="P">
              <b>Projet</b>
              <div className="tj-ar" translate="no">
                {dossiers.map((k) => <div key={k}><span className="tj-d">📁 {k}</span>
                  {fichiers.filter((f) => dossier(f) === k).map((f) => <span key={f} className={'tj-f' + (f === b.fichier ? ' on' : '')} data-zone={f === b.fichier ? 'fic' : undefined}>{nomF(f)}</span>)}</div>)}
              </div>
            </div>
            <div className={'tj-z tj-E' + cote('E')} data-zone="E">
              <b>Écran</b><Croquis k={t.ecran} fini={fini} /><span className={'tj-m' + (fini ? ' ok' : '')}>{fini ? t.apres : t.avant}</span>
            </div>
            {(['F', 'B', 'D'] as Zone[]).filter((k) => t.zones[k]).map((k) => (
              <div key={k} className={`tj-z tj-${k}${cote(k)}`} data-zone={k}>
                <b>{nom(k)}</b>
                <span className="tj-ic" aria-hidden="true">{k === 'D' ? '🛢' : k === 'B' ? '⚙' : '{ }'}</span>
                {k === 'D' ? <span>{passe.find((x) => x.vers === 'D')?.quoi}</span>
                  : <code translate="no">{(blocs[(passe.find((x) => zoneDuCode(x, blocs[x.bloc].fichier, t) === k) ?? { bloc: '' }).bloc]?.fonction ?? '').split('::').map((q, i) => <span key={i}>{i > 0 && <>::<wbr /></>}{q}</span>)}</code>}
              </div>
            ))}
            <svg className="tj-v" aria-hidden="true">
              <defs>
                {[['r', '#ff5a4e'], ['v', '#2fb96c']].map(([k, f]) => <marker key={k} id={'tj-' + k} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse"><path d="M0 0 10 5 0 10z" fill={f} /></marker>)}
              </defs>
              {traces.map((k) => { const p = z[k[0] as Zone], q = z[k[1] as Zone]; return p && q ? <path key={k} className="tj-t" d={chemin(p, q, RANG[k[1] as Zone] < RANG[k[0] as Zone], k)} /> : null; })}
              {fic && zc && <path className="tj-l" d={zone === 'B' || zone === 'D' ? `M${fic.x} ${fic.y + fic.h / 2} L4 ${fic.y + fic.h / 2} L4 ${zc.y + zc.h - 14} L${zc.x} ${zc.y + zc.h - 14}` : `M${fic.x + fic.w} ${fic.y + fic.h / 2} L${zc.x - 12} ${fic.y + fic.h / 2} L${zc.x - 12} ${zc.y + zc.h - 14} L${zc.x} ${zc.y + zc.h - 14}`} />}
              {d && <g key={id + n}>
                <path className={'tj-a' + (ret ? ' v' : '')} d={d} markerEnd={`url(#tj-${ret ? 'v' : 'r'})`} />
                <circle r="6" className={'tj-p' + (ret ? ' v' : '')}><animateMotion dur="1.6s" repeatCount="indefinite" path={d} /></circle>
              </g>}
            </svg>
          </div>
          <p className="tj-qq"><span className={ret ? 'v' : ''}>{e.de === 'P' ? 'Construction' : e.de === e.vers ? 'Sur place' : ret ? 'Retour' : 'Aller'}</span> <b>{e.quoi}</b></p>
          <div className="tj-c">
            <button type="button" onClick={() => aller(n - 1)} disabled={n === 0} aria-label="Étape précédente">◀</button>
            <button type="button" className="go" onClick={() => { if (joue) setJoue(false); else { if (fini) setN(0); setJoue(true); } }}>{joue ? '❚❚ Pause' : fini ? '↺ Revoir' : '▶ Lecture'}</button>
            <button type="button" onClick={() => aller(n + 1)} disabled={fini} aria-label="Étape suivante">▶</button>
            <span className="tj-n">{t.etapes.map((_, i) => <button key={i} type="button" aria-label={`Étape ${i + 1}`} aria-current={i === n ? 'step' : undefined} onClick={() => aller(i)}>{i + 1}</button>)}</span>
          </div>
        </div>
        <div className="tj-x" aria-live={joue ? 'off' : 'polite'}>
          <p className="tj-e">{n + 1}/{t.etapes.length} · <span>{nom(e.de)}</span>{e.de !== e.vers && <> → <span>{nom(e.vers)}</span></>}</p>
          <p className="tj-tx">{e.texte}</p>
          <h3>{b.titre}</h3>
          <p className="cd-f"><code translate="no">{b.fichier}</code> · {b.de === b.a ? <>ligne {b.de}</> : <>lignes {b.de} à {b.a}</>} · {b.langage}</p>
          <pre translate="no"><code>{b.partiel && '… '}{parts.map((s, i) => <span key={i}>{i > 0 && <mark>{e.preuve}</mark>}{s}</span>)}{b.partiel && ' …'}</code></pre>
          <p>{b.role}</p>
          {e.preuve && <p className="tj-pr"><mark translate="no">{e.preuve}</mark> <span>figure aussi dans l'extrait de l'étape précédente : c'est le lien entre les deux codes.</span></p>}
        </div>
      </div>
      <ul className="tj-lg"><li className="r">la donnée avance</li><li className="v">elle revient vers l'écran</li><li className="j">le fichier où se trouve ce code</li></ul>
      {page !== undefined && <p><a href={'#/' + page}>Ouvrir cette page du site</a></p>}
      {t.modules.length > 0 && <details className="tj-mo"><summary>Modules du simulateur rattachés à ce trajet ({t.modules.length})</summary><p translate="no">{t.modules.map((m) => m + '.ts').join(' · ')}</p></details>}
    </div>
  );
}
