// Cours HISTORY (22/12/2026) : frise des accidents FAA « Lessons Learned », année par année, avec une
// synthèse, les leçons retenues, les mesures adoptées et une illustration par accident ; puis la fiche globale.
import { useMemo, useState } from 'react';
import { useLang } from '../i18n';
import { VOLS } from '../cours/vols/vols';
import { Annee, Annees, Decisions, DecisionsAnnee, Recherche } from './HistoireAccidents';
import { EVTS, FICHE, THEMES, dateFr, forme, nomVol, parAnnee, synthese, type Evt, type Forme, type Theme } from '../cours/history';

const cap = (x: string) => x.charAt(0).toUpperCase() + x.slice(1);

/* ---------- illustration schématique : silhouette vue de dessus + pictogramme du thème ---------- */
function Avion({ f, c }: { f: Forme; c: string }) {
  // avion orienté nez à droite, centré en (150, 75)
  const fus = f === 'concorde' ? 'M60 75 Q64 71 80 70.5 L238 72 Q262 74 268 75 Q262 76 238 78 L80 79.5 Q64 79 60 75Z'
    : f === 'hydravion' ? 'M88 75 Q90 69 104 68 L200 69 Q222 71 230 75 Q222 79 200 81 L104 82 Q90 81 88 75Z'
    : (f === 'quadri' || f === 'gros' || f === 'tri') ? 'M62 75 Q66 67 84 66 L226 67 Q250 69 258 75 Q250 81 226 83 L84 84 Q66 83 62 75Z'
    : 'M72 75 Q75 69 90 68.5 L222 69.5 Q244 71 252 75 Q244 79 222 80.5 L90 81.5 Q75 81 72 75Z';
  const aile = f === 'concorde' ? 'M118 72 Q160 40 214 72 L214 78 Q160 110 118 78Z'
    : (f === 'helice' || f === 'hydravion') ? 'M150 69 L140 18 Q146 14 156 18 L168 69Z M150 81 L140 132 Q146 136 156 132 L168 81Z'
    : 'M168 69 L124 20 Q130 15 140 19 L190 69Z M168 81 L124 130 Q130 135 140 131 L190 81Z';
  const queue = f === 'concorde' ? '' : 'M84 70 L68 46 Q72 43 78 45 L98 70Z M84 80 L68 104 Q72 107 78 105 L98 80Z';
  const mot: [number, number][] = f === 'quadri' ? [[150, 40], [140, 27], [150, 110], [140, 123]]
    : f === 'gros' || f === 'jet' ? [[158, 46], [158, 104]] : f === 'tri' ? [[158, 46], [158, 104]]
    : f === 'arriere' ? [[100, 63], [100, 87]] : f === 'helice' ? [[162, 42], [162, 108]] : f === 'hydravion' ? [[164, 44], [164, 106]] : [];
  return (
    <g fill={c} stroke="#0a121b" strokeWidth="1.2" strokeLinejoin="round">
      <path d={aile} opacity=".9" /><path d={queue} opacity=".9" /><path d={fus} />
      {mot.map(([x, y], i) => f === 'helice' || f === 'hydravion'
        ? <g key={i}><ellipse cx={x} cy={y} rx="10" ry="4.5" /><ellipse cx={x + 12} cy={y} rx="1.5" ry="13" fill="none" stroke={c} strokeOpacity=".7" /></g>
        : <ellipse key={i} cx={x} cy={y} rx="11" ry="4.2" />)}
      {f === 'tri' && <ellipse cx="80" cy="75" rx="12" ry="4" />}
      {f === 'concorde' && <path d="M70 75 L60 66 L72 70Z" />}
    </g>
  );
}
function Picto({ t, c }: { t: Theme; c: string }) {
  const s = { fill: 'none', stroke: c, strokeWidth: 3, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const };
  switch (t) {
    case 'structure': return <path {...s} d="M196 30 L208 48 L200 58 L214 74 L206 86 L220 104 L212 120" />;
    case 'feu': return <path fill={c} opacity=".85" d="M214 120 C188 118 186 92 200 76 C202 90 210 92 210 92 C206 74 214 56 230 46 C226 66 242 74 242 94 C242 110 232 120 214 120Z" />;
    case 'meteo': return <g><path fill={c} opacity=".35" d="M178 66 Q178 46 200 46 Q208 30 228 36 Q248 34 250 54 Q266 58 262 72 Q260 82 246 82 L188 82 Q176 80 178 66Z" /><path {...s} d="M214 86 L204 106 L216 106 L206 126" /></g>;
    case 'cfit': return <path fill={c} opacity=".55" d="M150 140 L196 74 L214 96 L238 56 L290 140Z" />;
    case 'collision': return <g {...s}><path d="M200 40 L232 72 M226 52 L232 72 L212 66" /><path d="M264 104 L232 78 M238 98 L232 78 L252 82" /></g>;
    case 'humain': return <g {...s}><circle cx="228" cy="58" r="14" /><path d="M206 116 Q208 84 228 82 Q248 84 250 116" /><path d="M256 40 L266 30 M262 56 L276 56" /></g>;
    case 'moteur': return <g {...s}><circle cx="228" cy="76" r="26" />{[0, 60, 120, 180, 240, 300].map((a) => <path key={a} d={`M228 76 Q${228 + 18 * Math.cos((a + 25) * Math.PI / 180)} ${76 + 18 * Math.sin((a + 25) * Math.PI / 180)} ${228 + 24 * Math.cos(a * Math.PI / 180)} ${76 + 24 * Math.sin(a * Math.PI / 180)}`} />)}</g>;
    case 'survie': return <g {...s}><path d="M196 46 L196 70 Q226 72 264 126" /><path d="M204 46 L204 64 Q232 66 272 120" /><circle cx="238" cy="54" r="7" /></g>;
  }
}
export function Illustration({ e }: { e: Evt }) {
  const c = THEMES[e.theme].c;
  return (
    <figure className="hi-fig">
      <svg viewBox="0 0 300 150" role="img" aria-label={`Illustration schématique : ${e.aeronef}, thème ${THEMES[e.theme].n}`}>
        <defs><radialGradient id={'g' + e.id} cx="30%" cy="40%" r="90%"><stop offset="0" stopColor="#16283a" /><stop offset="1" stopColor="#0a121b" /></radialGradient></defs>
        <rect width="300" height="150" rx="10" fill={`url(#g${e.id})`} />
        <path d="M0 118 Q80 104 150 116 T300 112" stroke={c} strokeOpacity=".25" fill="none" />
        <g opacity=".9"><Picto t={e.theme} c={c} /></g>
        <g transform="translate(-36 4) scale(.9)"><Avion f={forme(e.aeronef)} c="#d9e4ee" /></g>
        <text x="12" y="140" fill="#8fa3b8" fontSize="11" fontFamily="Inter, sans-serif">{e.date.slice(0, 4)} · {e.immatriculation}</text>
      </svg>
      <figcaption>Illustration schématique, pas une photographie. <a href={e.source.url} target="_blank" rel="noreferrer">Photos et documents sur la page FAA</a></figcaption>
    </figure>
  );
}

function Fiche({ e }: { e: Evt }) {
  const [lang] = useLang();
  return (
    <article className="hi-card" id={'ev-' + e.id} style={{ borderLeftColor: THEMES[e.theme].c }}>
      <Illustration e={e} />
      <div className="hi-txt">
        <p className="hi-meta"><span className="hi-badge" style={{ background: THEMES[e.theme].c }}>{THEMES[e.theme].n}</span> <span className="hi-cat">[FACTUEL]</span> {dateFr(e.date)}</p>
        <h3>{nomVol(e)} · {e.aeronef}</h3>
        {lang === 'en' && <p className="hi-en"><a className="btn" href={e.source.url} target="_blank" rel="noreferrer" lang="en">🇺🇸 English version: FAA Lessons Learned, {e.id} (original page)</a></p>}
        <p className="hi-lieu">{e.lieu} — {e.bilan}</p>
        <h4>Synthèse</h4><p>{synthese(e)}</p>
        {e.lecons?.length ? <><h4>Leçons retenues</h4><ul>{e.lecons.map((x) => <li key={x}>{cap(x)}</li>)}</ul></> : null}
        <h4>Mesures adoptées</h4><ul>{e.mesures_adoptees.map((x) => <li key={x}>{cap(x)}</li>)}</ul>
        {e.recommandations?.length ? <><h4>Recommandations (non devenues règles)</h4><ul>{e.recommandations.map((x) => <li key={x}>{cap(x)}</li>)}</ul></> : null}
        {e.note && <p className="hi-note">{e.note}</p>}
        <p className="hi-src">Source : <a href={e.source.url} target="_blank" rel="noreferrer">FAA Lessons Learned — {e.id}</a> (consultée le {dateFr(e.source.consulte)})</p>
      </div>
    </article>
  );
}

function FicheGlobale() {
  const dec = new Map<string, number>();
  EVTS.forEach((e) => { const d = e.date.slice(0, 3) + '0'; dec.set(d, (dec.get(d) || 0) + 1); });
  const max = Math.max(...dec.values());
  return (
    <section className="page hi-global" id="fiche">
      <p className="crumb"><a href="#/cours">Cours</a> › <a href="#/cours/histoire">Histoire de l'aviation</a> › Fiche de synthèse globale</p>
      <div className="titlebar"><h1>Fiche de synthèse globale</h1><button type="button" className="btn ghost" onClick={() => window.print()}>🖨 Imprimer la fiche</button></div>
      <p className="lead">{EVTS.length} accidents de la bibliothèque FAA « Transport Airplane Lessons Learned », de {EVTS[0].date.slice(0, 4)} à {EVTS[EVTS.length - 1].date.slice(0, 4)}. Chaque accident a produit des règles, des consignes ou des formations qui protègent les vols d'aujourd'hui.</p>
      <h2>Répartition par décennie</h2>
      <div className="hi-bars">{[...dec.entries()].sort().map(([d, n]) => <div key={d}><span style={{ height: (n / max) * 90 + 'px' }} /><b>{n}</b><small>{d}</small></div>)}</div>
      <h2>Ce que chaque famille d'accidents a appris</h2>
      {(Object.keys(THEMES) as Theme[]).map((t) => {
        const l = EVTS.filter((e) => e.theme === t);
        return (
          <section key={t} className="hi-th" style={{ borderTopColor: THEMES[t].c }}>
            <h3><span className="hi-badge" style={{ background: THEMES[t].c }}>{l.length}</span> {THEMES[t].n}</h3>
            <p><b>Leçon :</b> {FICHE[t].lecon}</p>
            <p><b>Mesures adoptées :</b> {FICHE[t].mesures}</p>
            <p><b>Pour le pilote :</b> {FICHE[t].pilote}</p>
            <details className="hi-lth"><summary>Leçons de chaque accident de ce thème ({l.length})</summary>
              <ul>{l.map((e) => <li key={e.id}><a href={'#/cours/histoire/' + e.id}>{e.date.slice(0, 4)} · {nomVol(e)}</a> : {(e.lecons || []).map(cap).join(' ; ')}.</li>)}</ul>
            </details>
          </section>
        );
      })}
      <h2>Les dix leçons à retenir</h2>
      <ol className="hi-dix">
        <li>Une structure vieillit : fatigue, corrosion et réparations se surveillent toute la vie de l'avion.</li>
        <li>Aucune défaillance unique ne doit pouvoir faire perdre l'avion.</li>
        <li>Le feu en vol ne laisse que quelques minutes : détecter, isoler, atterrir.</li>
        <li>Ce que l'on ne peut pas maîtriser (orage, microrafale, givrage sévère) s'évite.</li>
        <li>Une alarme de relief ou un avis TCAS s'exécute immédiatement.</li>
        <li>Les clairances doivent être claires, collationnées et questionnées en cas de doute.</li>
        <li>Un pilote pilote toujours ; l'équipage partage les tâches et se parle (CRM).</li>
        <li>Il faut toujours savoir ce que fait l'automatisme.</li>
        <li>Les alarmes doivent être sans ambiguïté, et les check-lists suivies.</li>
        <li>Une évacuation rapide sauve des vies après un accident survivable.</li>
      </ol>
      <p className="hi-src">Fiche rédigée par COCKPIT SCHOOL à partir des pages FAA (consultées le 22/12/2026). Le classement par thème est un choix pédagogique [CALCULÉ], pas une catégorie officielle. Aucun nom de victime n'est cité.</p>
    </section>
  );
}

/** Version anglaise des fiches : la page FAA d'origine elle-même (décision de l'auteur, 22/12/2026). */
function EnNote() {
  const [lang] = useLang();
  return lang === 'en' ? <p className="hi-en-note" lang="en">English: each accident links to its original FAA « Lessons Learned » page, which is the English version of the sheet. The summaries below are written in French.</p> : null;
}
/** Entrée vers les vols à observer (auteur, 27/12/2026 10:15 : le cours d'histoire mène aux parcours historiques). */
function VivreVols() {
  return (
    <section className="vh-entree">
      <h2>Vivre les grands vols</h2>
      <p>Avant les leçons de sécurité, il y a eu des pionniers. Installe-toi à leur place : le vol se déroule tout seul, tu regardes et tu écoutes.</p>
      <ul className="vh-l">{VOLS.map((v) => <li key={v.id}><a href={'#/cours/vols/' + v.id}><b>{v.genre === 'fiction' ? 'Vol imaginaire' : v.an}</b><span>{v.titre}</span><small>{v.court}</small></a></li>)}</ul>
    </section>
  );
}
export function CoursHistory({ sub }: { sub?: string }) {
  const [th, setTh] = useState<Theme | ''>('');
  const [q, setQ] = useState('');
  const list = useMemo(() => EVTS.filter((e) => (!th || e.theme === th) && (!q || JSON.stringify(e).toLowerCase().includes(q.toLowerCase()))), [th, q]);
  if (sub === 'fiche') return <FicheGlobale />;
  if (sub === 'recherche') return <Recherche />;
  if (sub === 'decisions') return <Decisions />;
  if (/^annee-\d{4}$/.test(sub || '')) return <Annee an={+sub!.slice(6)} />;
  const un = sub ? EVTS.find((e) => e.id === sub) : undefined;
  if (un) {
    const i = EVTS.indexOf(un), prev = EVTS[i - 1], next = EVTS[i + 1];
    return (
      <section className="page hi">
        <p className="crumb"><a href="#/cours">Cours</a> › <a href="#/cours/histoire">Histoire de l'aviation</a> › {un.date.slice(0, 4)}</p>
        <Fiche e={un} />
        <nav className="pager">{prev ? <a href={'#/cours/histoire/' + prev.id}>← {prev.date.slice(0, 4)} {nomVol(prev)}</a> : <span />}{next ? <a href={'#/cours/histoire/' + next.id}>{next.date.slice(0, 4)} {nomVol(next)} →</a> : <span />}</nav>
      </section>
    );
  }
  const ans = parAnnee(list), tous = parAnnee(EVTS);
  const a0 = +tous[0][0], a1 = +tous[tous.length - 1][0];
  return (
    <section className="page hi">
      <p className="crumb"><a href="#/cours">Cours</a> › Histoire de l'aviation</p>
      <p className="wp-kicker">Cockpit School · Histoire de l'aviation</p>
      <h1>Histoire de la sécurité aérienne</h1>
      <p className="lead">{EVTS.length} accidents d'avions de transport, de {a0} à {a1}, d'après la bibliothèque FAA « Lessons Learned ». Pour chacun : une synthèse, les leçons retenues et les mesures adoptées ensuite. <a className="btn" href="#/cours/histoire/fiche">📋 Fiche de synthèse globale</a></p>
      <VivreVols />
      <div className="hi-frise" aria-label="Frise chronologique">
        <div className="hi-axe">{Array.from({ length: Math.floor(a1 / 10) - Math.floor(a0 / 10) + 1 }, (_, k) => (Math.floor(a0 / 10) + k) * 10).map((d) => <span key={d} style={{ left: Math.max(2, ((d - a0) / (a1 - a0 + 1)) * 100) + '%' }}>{d}</span>)}</div>
        {tous.map(([a, l]) => <a key={a} href={'#an-' + a} onClick={(ev) => { ev.preventDefault(); document.getElementById('an-' + a)?.scrollIntoView({ behavior: 'smooth' }); }} title={`${a} : ${l.length} accident(s)`} className="hi-pt" style={{ left: ((+a - a0) / (a1 - a0 + 1)) * 100 + '%', height: 10 + l.length * 8 + 'px', background: THEMES[l[0].theme].c }} />)}
      </div>
      <Annees />
      <h2>Les fiches de leçons de la FAA</h2>
      <EnNote />
      <div className="hi-filtres">
        <button type="button" className={'chip' + (th ? '' : ' on')} onClick={() => setTh('')}>Tous les thèmes</button>
        {(Object.keys(THEMES) as Theme[]).map((t) => <button key={t} type="button" className={'chip' + (th === t ? ' on' : '')} style={{ borderColor: THEMES[t].c }} onClick={() => setTh(t)}>{THEMES[t].n}</button>)}
        <input type="search" placeholder="Rechercher (vol, avion, lieu, mot-clé)" value={q} onChange={(ev) => setQ(ev.target.value)} aria-label="Rechercher" />
      </div>
      <p className="sub">{list.length} accident(s) affiché(s).</p>
      {ans.map(([a, l]) => (
        <section key={a} className="hi-an" id={'an-' + a}>
          <h2><span>{a}</span> <a href={'#/cours/histoire/annee-' + a}>Tous les événements de {a}</a></h2>
          <DecisionsAnnee an={+a} />
          {l.map((e) => <Fiche key={e.id} e={e} />)}
        </section>
      ))}
      <p><a className="btn" href="#/cours/histoire/fiche">📋 Fiche de synthèse globale de tous les incidents et leçons</a></p>
    </section>
  );
}
