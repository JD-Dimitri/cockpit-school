import { useData, type Airport, type Runway, type Mission } from '../data';
import { brg, gcKm } from '../engine';
import { APT_PHOTOS, type AptPhoto } from '../aptPhotos';

/**
 * Aéroports et pistes (16/12/2026, demande de l'auteur : « mettre des photos des aéroports, faire une fiche par aéroport,
 * et vue aérienne des pistes »).
 * - Liste : une carte par aéroport (photo réelle, code, pistes) → fiche #/aeroports/<OACI>.
 * - Fiche : photos réelles créditées (Wikimedia Commons), caractéristiques, tableau des pistes, et vue aérienne à l'échelle :
 *   pistes du simulateur (extrémités réelles), bâtiments réels d'OpenStreetMap (© contributeurs OpenStreetMap, ODbL).
 * Landivisiau (LFRJ, base du Rafale) est ajoutée d'après l'AIP France (le fichier des aéroports du moteur ne la contient pas).
 */
type AptMap = Record<string, { ref: [number, number]; b: [number, number[]][] }>;

const EXTRA: Record<string, Airport & { note?: string }> = {
  LFRJ: {
    n: 'BAN Landivisiau (base d\'aéronautique navale)',
    lat: 48.5303,
    lon: -4.1515,
    elev: 348,
    rw: [['07', '25', 48.526744, -4.169283, 48.533722, -4.134264, 148]],
    note: 'Données SIA — AIP France AD 2 LFRJ. Base des flottilles de Rafale Marine.',
  },
  KAUS: {
    n: 'Austin-Bergstrom',
    lat: 30.1945,
    lon: -97.6699,
    elev: 542,
    rw: [['18R', '36L', 30.2136, -97.679398, 30.179899, -97.678497, 150], ['18L', '36R', 30.2038, -97.657898, 30.1791, -97.657204, 150]],
    note: 'Seuils de piste et altitude : OurAirports (données du domaine public). Parcours Learjet 60 du simulateur.',
  },
  KPBI: {
    n: 'Palm Beach International',
    lat: 26.6832,
    lon: -80.0956,
    elev: 19,
    rw: [['10L', '28R', 26.6832008, -80.1083984, 26.6819, -80.0777969, 150], ['14', '32', 26.6917992, -80.1039963, 26.6783009, -80.0891037, 150], ['10R', '28L', 26.6812, -80.1063, 26.6808, -80.0965, 75]],
    note: 'Seuils de piste et altitude : OurAirports (données du domaine public). Parcours Learjet 60 du simulateur.',
  },
  MYEH: {
    n: 'North Eleuthera',
    lat: 25.4758,
    lon: -76.6808,
    elev: 13,
    rw: [['07', '25', 25.4724998, -76.6897965, 25.4787006, -76.6728973, 100]],
    note: 'Seuils de piste et altitude : OurAirports (données du domaine public). Parcours Learjet 60 du simulateur.',
  },
  KTEB: {
    n: 'Teterboro',
    lat: 40.8501,
    lon: -74.0608,
    elev: 8,
    rw: [['1', '19', 40.838687, -74.060376, 40.857868, -74.058962, 150], ['6', '24', 40.846734, -74.0703, 40.857748, -74.054097, 150]],
    note: 'Seuils de piste et altitude : OurAirports (données du domaine public). Parcours Learjet 60 du simulateur.',
  },
  LFPB: {
    n: 'Paris-Le Bourget',
    lat: 48.9623,
    lon: 2.4365,
    elev: 218,
    rw: [['07', '25', 48.963799, 2.42029, 48.973999, 2.45825, 148], ['03', '21', 48.9487, 2.42686, 48.968264, 2.440606, 148], ['09', '27', 48.9637, 2.4204, 48.9651, 2.44563, 148]],
    note: 'Seuils de piste et altitude : OurAirports (données du domaine public). Parcours Learjet 60 du simulateur.',
  },
  LFMN: {
    n: "Nice-Côte d'Azur",
    lat: 43.6584,
    lon: 7.2159,
    elev: 12,
    rw: [['04L', '22R', 43.651798, 7.20404, 43.669498, 7.22851, 148], ['04R', '22L', 43.6467018, 7.2024899, 43.6655998, 7.2284398, 148]],
    note: 'Seuils de piste et altitude : OurAirports (données du domaine public). Parcours Learjet 60 du simulateur.',
  },
};

const INFO: Record<string, { ville: string; iata?: string; type: string }> = {
  KJFK: { ville: 'New York (Queens), États-Unis', iata: 'JFK', type: 'Aéroport international' },
  LFPG: { ville: 'Roissy-en-France, France', iata: 'CDG', type: 'Aéroport international' },
  KJRB: { ville: 'Manhattan (Pier 6), New York', iata: 'JRB', type: 'Héliport' },
  JFKH: { ville: 'New York JFK', type: 'Aire hélicoptères (pédagogique, simulée)' },
  KLGA: { ville: 'New York (Queens), États-Unis', iata: 'LGA', type: 'Aéroport' },
  LFPO: { ville: 'Orly, France', iata: 'ORY', type: 'Aéroport international' },
  FMEE: { ville: 'Sainte-Marie, La Réunion', iata: 'RUN', type: 'Aéroport international' },
  LFPN: { ville: 'Toussus-le-Noble, France', iata: 'TNF', type: 'Aérodrome d\'aviation générale et d\'affaires' },
  LFRJ: { ville: 'Landivisiau, Finistère', iata: 'LDV', type: 'Base aéronavale (militaire)' },
  KAUS: { ville: 'Austin, Texas, États-Unis', iata: 'AUS', type: 'Aéroport international' },
  KPBI: { ville: 'West Palm Beach, Floride, États-Unis', iata: 'PBI', type: 'Aéroport international' },
  MYEH: { ville: 'Eleuthera, Bahamas', iata: 'ELH', type: 'Aéroport' },
  KTEB: { ville: 'Teterboro, New Jersey (New York), États-Unis', iata: 'TEB', type: 'Aéroport d\'aviation d\'affaires' },
  LFPB: { ville: 'Le Bourget, France', iata: 'LBG', type: 'Aéroport d\'aviation d\'affaires' },
  LFMN: { ville: 'Nice, France', iata: 'NCE', type: 'Aéroport international' },
};

const KCOL = ['#6b7480', '#c9a227', '#7f8fa3', '#e8322a', '#4fb3c8'];
const KNAME = ['Bâtiment', 'Aérogare', 'Hangar', 'Tour de contrôle', 'Passerelle'];

function lenM(r: Runway) { return gcKm(r[2], r[3], r[4], r[5]) * 1000; }
function widthM(r: Runway) { const w = r[6] ?? 45; return w >= 100 ? w * 0.3048 : w; }   // valeurs ≥ 100 : pieds (ex. 200 ft = 61 m)

function Photo({ p, big }: { p: AptPhoto; big?: boolean }) {
  return (
    <figure className={'apt-ph' + (big ? ' big' : '')}>
      <img src={p.src} alt={p.cap} loading="lazy" referrerPolicy="no-referrer" onError={(e) => { const im = e.currentTarget; if (im.dataset.o !== '1') { im.dataset.o = '1'; im.src = p.orig; return; } (im.parentElement as HTMLElement).classList.add('ko'); }} />   {/* vignette, sinon fichier d'origine */}
      <figcaption>
        {p.cap} — <a href={p.page} target="_blank" rel="noopener noreferrer">{p.by}</a>, {p.lic}, Wikimedia Commons
        <span className="off"> (photo indisponible hors connexion)</span>
      </figcaption>
    </figure>
  );
}

/** Vue aérienne à l'échelle : repère local (mètres, x est, y nord) centré sur l'aéroport. */
function AerialView({ code, a, map }: { code: string; a: Airport; map?: AptMap[string] }) {
  const ref = map?.ref ?? [a.lat, a.lon];
  const kx = 111320 * Math.cos((ref[0] * Math.PI) / 180), ky = 110540;
  const P = (lat: number, lon: number): [number, number] => [(lon - ref[1]) * kx, (lat - ref[0]) * ky];
  const rws = (a.rw ?? []).map((r) => ({ r, a: P(r[2], r[3]), b: P(r[4], r[5]), w: widthM(r) }));
  // emprise : pistes + bâtiments (sans les éléments isolés trop lointains)
  let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
  const grow = (x: number, y: number) => { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); };
  rws.forEach((q) => { grow(...q.a); grow(...q.b); });
  if (!rws.length) grow(-400, -400), grow(400, 400);
  const R = Math.max(x1 - x0, y1 - y0, 600) * 0.75 + 300;
  const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
  const bs = (map?.b ?? []).filter(([, f]) => Math.abs(f[0] - cx) < R && Math.abs(f[1] - cy) < R);
  bs.forEach(([, f]) => { for (let i = 0; i < f.length; i += 2) grow(f[i], f[i + 1]); });
  const pad = Math.max(x1 - x0, y1 - y0) * 0.06 + 60;
  x0 -= pad; x1 += pad; y0 -= pad; y1 += pad;
  const W = x1 - x0, H = y1 - y0;
  const sv = (x: number, y: number) => `${(x - x0).toFixed(1)},${(y1 - y).toFixed(1)}`;
  const bar = [100, 200, 500, 1000, 2000][[100, 200, 500, 1000, 2000].findIndex((v) => v > W / 7)] ?? 2000;
  const fs = Math.max(W, H) / 45;
  return (
    <figure className="apt-map">
      <svg viewBox={`0 0 ${W.toFixed(0)} ${H.toFixed(0)}`} role="img" aria-label={`Vue aérienne schématique de ${a.n}`}>
        <rect width={W} height={H} fill="#2f3a2c" />
        {bs.map(([k, f], i) => (
          <polygon key={i} points={Array.from({ length: f.length / 2 }, (_, j) => sv(f[2 * j], f[2 * j + 1])).join(' ')} fill={KCOL[k] ?? KCOL[0]} fillOpacity={k === 0 ? 0.55 : 0.85} stroke="#0e1114" strokeWidth={W / 1500} />
        ))}
        {rws.map((q, i) => {
          const ang = (Math.atan2(q.b[1] - q.a[1], q.b[0] - q.a[0]) * 180) / Math.PI;
          const L = Math.hypot(q.b[0] - q.a[0], q.b[1] - q.a[1]);
          const [ax, ay] = sv(q.a[0], q.a[1]).split(',').map(Number);
          const [bx, by] = sv(q.b[0], q.b[1]).split(',').map(Number);
          return (
            <g key={i}>
              <g transform={`translate(${ax} ${ay}) rotate(${-ang})`}>
                <rect x={0} y={-Math.max(q.w, W / 220) / 2} width={L} height={Math.max(q.w, W / 220)} fill="#15171a" stroke="#e8ecf0" strokeWidth={Math.max(W / 900, q.w / 18)} />   {/* largeur réelle, épaissie si trop fine pour l'écran */}
                <line x1={q.w} y1={0} x2={L - q.w} y2={0} stroke="#f2f4f6" strokeWidth={Math.max(0.8, q.w / 30)} strokeDasharray={`${q.w * 0.9} ${q.w * 0.9}`} />
              </g>
              <text x={ax} y={ay} fontSize={fs} fill="#fff" stroke="#000" strokeWidth={fs / 8} paintOrder="stroke" textAnchor="middle" dy={fs * 0.35}>{q.r[0]}</text>
              <text x={bx} y={by} fontSize={fs} fill="#fff" stroke="#000" strokeWidth={fs / 8} paintOrder="stroke" textAnchor="middle" dy={fs * 0.35}>{q.r[1]}</text>
            </g>
          );
        })}
        {/* nord et échelle */}
        <g transform={`translate(${W - fs * 2} ${fs * 2.6})`}>
          <polygon points={`0,${-fs * 1.6} ${fs * 0.6},${fs * 0.4} 0,0 ${-fs * 0.6},${fs * 0.4}`} fill="#fff" />
          <text y={fs * 1.6} fontSize={fs} fill="#fff" textAnchor="middle">N</text>
        </g>
        <g transform={`translate(${fs} ${H - fs * 1.2})`}>
          <rect width={bar} height={fs * 0.35} fill="#fff" />
          <text y={-fs * 0.3} fontSize={fs * 0.9} fill="#fff">{bar >= 1000 ? `${bar / 1000} km` : `${bar} m`}</text>
        </g>
      </svg>
      <figcaption>
        Vue aérienne à l'échelle — pistes : extrémités du simulateur ({code}) ; bâtiments :{' '}
        {map ? <>© contributeurs <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">OpenStreetMap</a> (ODbL)</> : 'non disponibles pour ce site'}.
        <span className="leg">{KNAME.map((n, i) => <span key={n}><i style={{ background: KCOL[i] }} />{n}</span>)}<span><i style={{ background: '#1b1d20', border: '1px solid #d9dde2' }} />Piste</span></span>
      </figcaption>
    </figure>
  );
}

function Fiche({ code, a, map, mis }: { code: string; a: Airport & { note?: string }; map?: AptMap[string]; mis?: Record<string, Mission> }) {
  const vols = Object.entries(mis ?? {}).filter(([, m]) => m.dest === code && !m.soon);
  const inf = INFO[code];
  const ph = APT_PHOTOS[code] ?? [];
  return (
    <section className="page apt">
      <p><a href="#/aeroports">← Tous les aéroports</a></p>
      <h1>{a.n} <small>{code}{inf?.iata ? ` · ${inf.iata}` : ''}</small></h1>
      {inf && <p className="lead">{inf.type} — {inf.ville}</p>}
      {ph[0] && <Photo p={ph[0]} big />}
      <div className="apt-two">
        <div className="tbl">
          <table>
            <tbody>
              <tr><th>Code OACI</th><td>{code}</td></tr>
              {inf?.iata && <tr><th>Code IATA</th><td>{inf.iata}</td></tr>}
              <tr><th>Position</th><td>{a.lat.toFixed(4)}°, {a.lon.toFixed(4)}°</td></tr>
              <tr><th>Altitude</th><td>{Math.round(a.elev)} ft ({Math.round(a.elev * 0.3048)} m)</td></tr>
              <tr><th>Pistes</th><td>{(a.rw ?? []).length || 'aucune (aire d\'atterrissage d\'hélicoptères)'}</td></tr>
            </tbody>
          </table>
        </div>
        {(a.rw ?? []).length > 0 && (
          <div className="tbl">
            <table>
              <thead><tr><th>Piste</th><th>Longueur</th><th>Largeur</th><th>Orientation vraie</th></tr></thead>
              <tbody>
                {(a.rw ?? []).map((r) => (
                  <tr key={r[0]}>
                    <td><b>{r[0]}/{r[1]}</b></td>
                    <td>{Math.round(lenM(r)).toLocaleString('fr-FR')} m</td>
                    <td>{Math.round(widthM(r))} m</td>
                    <td>{Math.round(brg(r[2], r[3], r[4], r[5]))}° / {Math.round((brg(r[2], r[3], r[4], r[5]) + 180) % 360)}°</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
      <h2>Vue aérienne des pistes</h2>
      <AerialView code={code} a={a} map={map} />
      {ph.length > 1 && (<><h2>Photos</h2><div className="apt-gal">{ph.slice(1).map((p) => <Photo key={p.src} p={p} />)}</div></>)}
      {vols.length > 0 && (<><h2>Vols du simulateur vers {code}</h2><ul className="apt-vols">{vols.map(([k, m]) => <li key={k}>{m.n}</li>)}</ul><p className="mute"><a href="#/simulateur">Ouvrir le simulateur →</a></p></>)}
      {a.note && <p className="lead">{a.note}</p>}
      <p className="lead">Longueur et orientation calculées à partir des extrémités de piste du simulateur (orientation vraie, pas magnétique). Ne pas utiliser pour la navigation réelle.</p>
    </section>
  );
}

export function Airports({ code }: { code?: string }) {
  const { data, error } = useData<Record<string, Airport>>('airports');
  const { data: maps } = useData<AptMap>('aptmap');
  const { data: mis } = useData<Record<string, Mission>>('missions');
  if (error) return <p className="page err">Données indisponibles : {error}</p>;
  if (!data) return <p className="page">Chargement…</p>;
  const all: Record<string, Airport & { note?: string }> = { ...data, ...EXTRA };
  const c = code ? code.toUpperCase() : '';
  if (c && all[c]) return <Fiche code={c} a={all[c]} map={maps?.[c]} mis={mis ?? undefined} />;
  return (
    <section className="page">
      <h1>Aéroports et pistes</h1>
      <p className="lead">
        Une fiche par aéroport : photos réelles, caractéristiques, pistes et vue aérienne à l'échelle (bâtiments réels OpenStreetMap).
        Longueur et orientation calculées à partir des extrémités de piste du simulateur (orientation vraie, pas magnétique).
        Ne pas utiliser pour la navigation réelle.
      </p>
      <div className="grid apt-grid">
        {Object.entries(all).map(([k, a]) => {
          const p = APT_PHOTOS[k]?.[0];
          return (
            <a key={k} className="card apt-card" href={`#/aeroports/${k}`}>
              {p ? <img src={p.src} alt={p.cap} loading="lazy" referrerPolicy="no-referrer" onError={(e) => { const im = e.currentTarget; if (im.dataset.o !== '1') { im.dataset.o = '1'; im.src = p.orig; return; } im.style.display = 'none'; }} /> : <div className="apt-noph">✈</div>}
              <b>{k} · {a.n}</b>
              <span className="mute">{INFO[k]?.ville ?? ''} · {Math.round(a.elev)} ft</span>
              <span>
                {(a.rw ?? []).length
                  ? (a.rw ?? []).map((r) => `${r[0]}/${r[1]} ${Math.round(lenM(r)).toLocaleString('fr-FR')} m`).join(' · ')
                  : 'Aire hélicoptères'}
              </span>
              <span className="go">Ouvrir la fiche →</span>
            </a>
          );
        })}
      </div>
    </section>
  );
}
