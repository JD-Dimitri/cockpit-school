/** Activités : valeurs ajustables, calcul affiché étape par étape. Les fonctions de calcul sont exportées et testées (tests/cours_pro.mjs). */
import { useState, type ReactNode } from 'react';
import { t } from './outils';
import gci from '../../../assets/nuages/g-ci.webp'; import gcc from '../../../assets/nuages/g-cc.webp'; import gcs from '../../../assets/nuages/g-cs.webp';
import gac from '../../../assets/nuages/g-ac.webp'; import gas from '../../../assets/nuages/g-as.webp'; import gns from '../../../assets/nuages/g-ns.webp';
import gsc from '../../../assets/nuages/g-sc.webp'; import gst from '../../../assets/nuages/g-st.webp'; import gcu from '../../../assets/nuages/g-cu.webp';
import gcb from '../../../assets/nuages/g-cb.webp'; import gtcu from '../../../assets/nuages/g-tcu.webp'; import glent from '../../../assets/nuages/g-lent.webp';
import { composantes, triangle, base, densite, duree, hm } from './calculs';

const f = (x: number, d = 0) => (Math.abs(x) < 0.5 / 10 ** d ? 0 : x).toLocaleString('fr-FR', { minimumFractionDigits: d, maximumFractionDigits: d });
const Cur = ({ n, v, set, min, max, pas = 1, u }: { n: string; v: number; set: (x: number) => void; min: number; max: number; pas?: number; u: string }) => (
  <label className="ac-c"><span>{n}</span><input type="range" min={min} max={max} step={pas} value={v} onChange={(e) => set(+e.target.value)} /><output className="notr">{f(v, pas < 1 ? 1 : 0)} {u}</output></label>
);
const Cadre = ({ titre, children, res }: { titre: string; children: ReactNode; res: ReactNode }) => <div className="ac"><h4><span>{t('u.essayer')}</span> : <span>{titre}</span></h4><div className="ac-g">{children}</div><div className="ac-r" aria-live="polite">{res}</div></div>;

function Travers() {
  const [p, sp] = useState(90), [d, sd] = useState(120), [v, sv] = useState(20), r = composantes(p, d, v);
  const px = (a: number, l: number): [number, number] => [100 + l * Math.sin((a * Math.PI) / 180), 100 - l * Math.cos((a * Math.PI) / 180)];
  const a = px(p, 78), b = px(p + 180, 78), w = px(d, 88), m = px(d, 22);
  return <Cadre titre="vent de face et vent de travers" res={<><p>Écart : <b>{f(r.ecart)}°</b></p><p>Travers : {f(v)} × sin({f(r.ecart)}°) = <b>{f(Math.abs(r.travers), 1)} kt</b> {Math.abs(r.travers) < 0.05 ? '' : r.travers > 0 ? 'de droite' : 'de gauche'}</p><p>Dans l'axe : {f(v)} × cos({f(r.ecart)}°) = <b>{f(Math.abs(r.face), 1)} kt</b> {Math.abs(r.face) < 0.05 ? '' : r.face > 0 ? 'de face' : 'arrière'}</p></>}>
    <svg viewBox="0 0 200 200" className="ac-s" aria-hidden="true"><circle cx="100" cy="100" r="92" fill="#eaf2f8" stroke="#8aa0b4" /><path d={`M${a}L${b}`} stroke="#4a5560" strokeWidth="18" /><path d={`M${a}L${b}`} stroke="#fff" strokeWidth="2" strokeDasharray="8 6" /><path d={`M${w}L${m}`} stroke="#e0301e" strokeWidth="5" /><circle cx={m[0]} cy={m[1]} r="7" fill="#e0301e" /><text x="100" y="17" textAnchor="middle" fontSize="13" fontWeight="700">N</text></svg>
    <div><Cur n="Axe de piste" v={p} set={sp} min={0} max={350} pas={10} u="°" /><Cur n="Vent venant de" v={d} set={sd} min={0} max={350} pas={10} u="°" /><Cur n="Force du vent" v={v} set={sv} min={0} max={50} u="kt" /></div>
  </Cadre>;
}
function Triangle() {
  const [a, sa] = useState(100), [c, sc] = useState(0), [d, sd] = useState(270), [v, sv] = useState(20), r = triangle(a, c, d, v);
  const k = 150 / Math.max(a, r.gs, 1), P = (cap: number, l: number, o: [number, number] = [110, 175]): [number, number] => [o[0] + l * k * Math.sin((cap * Math.PI) / 180) * 0.6, o[1] - l * k * Math.cos((cap * Math.PI) / 180) * 0.9];
  const o: [number, number] = [110, 100], x1 = P(c, a * 0.62, o), x2 = P(d + 180, v * 0.62, x1);
  return <Cadre titre="vitesse air + vent" res={<><p>Vitesse sol : <b>{f(r.gs)} kt</b></p><p>Route : <b>{String(Math.round(r.route) % 360 || 360).padStart(3, '0')}°</b></p><p>Dérive : <b>{f(Math.abs(r.derive), 1)}°</b> {Math.abs(r.derive) < 0.05 ? '' : r.derive > 0 ? 'à droite' : 'à gauche'}</p></>}>
    <svg viewBox="0 0 220 200" className="ac-s" aria-hidden="true"><rect width="220" height="200" fill="#eef3f7" /><g strokeWidth="5" strokeLinecap="round"><path d={`M${o}L${x1}`} stroke="#1463c4" /><path d={`M${x1}L${x2}`} stroke="#e8891a" /><path d={`M${o}L${x2}`} stroke="#1b8a3a" /></g><circle cx={x1[0]} cy={x1[1]} r="5" fill="#1463c4" /><circle cx={x2[0]} cy={x2[1]} r="6" fill="#1b8a3a" /></svg>
    <div><Cur n="Vitesse air" v={a} set={sa} min={60} max={250} pas={5} u="kt" /><Cur n="Cap" v={c} set={sc} min={0} max={350} pas={10} u="°" /><Cur n="Vent venant de" v={d} set={sd} min={0} max={350} pas={10} u="°" /><Cur n="Force du vent" v={v} set={sv} min={0} max={60} u="kt" /></div>
  </Cadre>;
}
function Base() {
  const [T, sT] = useState(24), [D, sD] = useState(14), td = Math.min(D, T), h = base(T, td);
  return <Cadre titre="la base des cumulus" res={<><p>T − Td = {f(T)} − {f(td)} = <b>{f(T - td)} °C</b></p><p>Base ≈ 400 × {f(T - td)} = <b>{f(h)} ft</b> (≈ {f(h * 0.3048)} m)</p>{h < 400 && <p>Air presque saturé au sol : brouillard ou nuages très bas possibles.</p>}</>}>
    <svg viewBox="0 0 200 200" className="ac-s" aria-hidden="true"><rect width="200" height="200" fill="#9ccbee" /><rect y="180" width="200" height="20" fill="#3f7d3a" /><g transform={`translate(0 ${Math.max(6, 172 - h / 75)})`} fill="#fff"><circle cx="80" cy="-6" r="18" /><circle cx="105" cy="-14" r="24" /><circle cx="130" cy="-5" r="17" /><rect x="62" y="-8" width="86" height="12" /></g></svg>
    <div><Cur n="Température au sol" v={T} set={sT} min={0} max={40} u="°C" /><Cur n="Point de rosée" v={td} set={sD} min={-5} max={30} u="°C" /></div>
  </Cadre>;
}
function Duree() {
  const [d, sd] = useState(240), [a, sa] = useState(120), [w, sw] = useState(30), al = duree(d, a - w), re = duree(d, a + w);
  return <Cadre titre="aller contre le vent, retour avec le vent" res={<><p>Sans vent : <b>{hm(duree(d, a))}</b> par trajet</p><p>Aller, vent de face : {f(d)} ÷ {f(a - w)} = <b>{hm(al)}</b></p><p>Retour, vent arrière : {f(d)} ÷ {f(a + w)} = <b>{hm(re)}</b></p><p>Aller-retour : <b>{hm(al + re)}</b>, au lieu de {hm(2 * duree(d, a))}</p></>}>
    <div><Cur n="Distance" v={d} set={sd} min={30} max={600} pas={10} u="NM" /><Cur n="Vitesse air" v={a} set={sa} min={80} max={250} pas={5} u="kt" /><Cur n="Vent dans l'axe" v={w} set={sw} min={0} max={70} pas={5} u="kt" /></div>
  </Cadre>;
}
function Conso() {
  const [q, sq] = useState(36), [m, sm] = useState(120), [r, sr] = useState(40), y = (x: number) => 150 - (x / 300) * 130;
  return <Cadre titre="retard et carburant (avion fictif)" res={<><p>Prévu : {f(q)} × {f(m)} ÷ 60 = <b>{f((q * m) / 60, 1)} L</b></p><p>Avec le retard : {f(q)} × {f(m + r)} ÷ 60 = <b>{f((q * (m + r)) / 60, 1)} L</b></p><p>Différence : <b>{f((q * r) / 60, 1)} L</b></p></>}>
    <svg viewBox="0 0 220 180" className="ac-s" aria-hidden="true"><rect width="220" height="180" fill="#f4f7fa" /><path d="M30 10V150H212" stroke="#333" fill="none" strokeWidth="2" /><path d={`M30 150L${30 + 180} ${y((q * 360) / 60)}`} stroke="#1463c4" strokeWidth="3" /><circle cx={30 + m / 2} cy={y((q * m) / 60)} r="6" fill="#1b8a3a" /><circle cx={30 + (m + r) / 2} cy={y((q * (m + r)) / 60)} r="6" fill="#e0301e" /><text x="120" y="172" fontSize="12" textAnchor="middle">min</text><text x="12" y="20" fontSize="12">L</text></svg>
    <div><Cur n="Consommation" v={q} set={sq} min={20} max={48} u="L/h" /><Cur n="Durée prévue" v={m} set={sm} min={30} max={240} pas={5} u="min" /><Cur n="Retard dû au vent" v={r} set={sr} min={0} max={90} pas={5} u="min" /></div>
  </Cadre>;
}
function Profil() {
  const [s, ss] = useState(8), [i, si] = useState(3), [h, sh] = useState(1000);
  const T = (z: number) => (z <= h ? s + (i * z) / h : s + i - (2 * (z - h)) / 1000), X = (c: number) => 110 + c * 3, Y = (z: number) => 165 - z / 62;
  return <Cadre titre="dessiner une inversion" res={<><p>À {f(h)} ft : <b>{f(T(h), 1)} °C</b> ; à 5 000 ft : <b>{f(T(5000), 1)} °C</b></p><p>{i > 0 ? `Inversion de ${f(i)} °C sous ${f(h)} ft : l'air du bas reste piégé.` : 'Pas d\'inversion : la température baisse dès le sol.'}</p></>}>
    <svg viewBox="0 0 220 190" className="ac-s" aria-hidden="true"><rect width="220" height="190" fill="#f4f7fa" /><path d="M30 8V165H212" stroke="#333" fill="none" strokeWidth="2" />{i > 0 && <rect x="31" y={Y(h)} width="181" height={165 - Y(h)} fill="#ffcf9e" opacity=".6" />}<path d={`M${X(T(0))} ${Y(0)}L${X(T(h))} ${Y(h)}L${X(T(9000))} ${Y(9000)}`} stroke="#e0301e" strokeWidth="3" fill="none" /><text x="200" y="182" fontSize="12">°C</text><text x="8" y="16" fontSize="12">ft</text></svg>
    <div><Cur n="Température au sol" v={s} set={ss} min={-5} max={25} u="°C" /><Cur n="Écart en haut de la couche" v={i} set={si} min={-3} max={8} u="°C" /><Cur n="Hauteur de la couche" v={h} set={sh} min={500} max={3000} pas={100} u="ft" /></div>
  </Cadre>;
}
function Densite() {
  const [T, sT] = useState(35), [P, sP] = useState(1013), r = densite(P, T);
  return <Cadre titre="la densité de l'air" res={<><p>T = {f(T)} + 273,15 = <b>{f(T + 273.15, 2)} K</b></p><p>ρ = {f(P)} × 100 ÷ (287 × {f(T + 273.15, 2)}) = <b>{f(r, 3)} kg/m³</b></p><p>Par rapport à l'atmosphère type (1,225) : <b>{f((r / 1.225 - 1) * 100, 1)} %</b></p></>}>
    <div><Cur n="Température" v={T} set={sT} min={-30} max={50} u="°C" /><Cur n="Pression" v={P} set={sP} min={700} max={1045} u="hPa" /></div>
  </Cadre>;
}
function Couche() {
  const [z, sz] = useState(500), [b, sb] = useState(2000), [s, ss] = useState(5500), [w, sw] = useState(1000), B = z + b, S = Math.max(s, B), Y = (x: number) => 170 - x / 70;
  return <Cadre titre="traverser une couche" res={<><p>Base : {f(z)} + {f(b)} = <b>{f(B)} ft</b> AMSL</p><p>Épaisseur : {f(S)} − {f(B)} = <b>{f(S - B)} ft</b></p><p>Traversée : {f(S - B)} ÷ {f(w)} = <b>{f((S - B) / w, 1)} min</b></p></>}>
    <svg viewBox="0 0 220 190" className="ac-s" aria-hidden="true"><rect width="220" height="190" fill="#9ccbee" /><rect y={Y(z)} width="220" height={190 - Y(z)} fill="#3f7d3a" /><rect y={Math.max(2, Y(S))} width="220" height={Math.max(0, Y(B) - Math.max(2, Y(S)))} fill="#e3e7eb" /><path d={`M20 ${Y(z)}L200 ${Math.max(6, Y(S) - 8)}`} stroke="#e0301e" strokeWidth="3" strokeDasharray="7 5" /></svg>
    <div><Cur n="Altitude du terrain" v={z} set={sz} min={0} max={3000} pas={100} u="ft" /><Cur n="Base au METAR (depuis le terrain)" v={b} set={sb} min={200} max={6000} pas={100} u="ft" /><Cur n="Sommet (AMSL)" v={S} set={ss} min={500} max={11000} pas={100} u="ft" /><Cur n="Vitesse verticale" v={w} set={sw} min={300} max={3000} pas={100} u="ft/min" /></div>
  </Cadre>;
}
function Cisaillement() {
  const [a, sa] = useState(25), [b, sb] = useState(5), [h, sh] = useState(800), [w, sw] = useState(700), g = (a - b) / (h / 100), s = (h / w) * 60;
  return <Cadre titre="mesurer le changement de vent" res={<><p>Changement : {f(a)} − ({f(b)}) = <b>{f(a - b)} kt</b></p><p>Gradient : <b>{f(g, 1)} kt par 100 ft</b></p><p>Descente de {f(h)} ft en {f(s)} s : <b>{f((a - b) / s, 2)} kt par seconde</b></p></>}>
    <div><Cur n="Vent de face en haut" v={a} set={sa} min={-20} max={60} u="kt" /><Cur n="Vent de face en bas (négatif : arrière)" v={b} set={sb} min={-40} max={40} u="kt" /><Cur n="Différence de hauteur" v={h} set={sh} min={100} max={2000} pas={50} u="ft" /><Cur n="Vitesse de descente" v={w} set={sw} min={300} max={1500} pas={50} u="ft/min" /></div>
  </Cadre>;
}
function Incertitude() {
  const [a, sa] = useState(35), [e, se] = useState(15), [o, so] = useState(40), x0 = a - e, x1 = a + e, c = Math.max(0, Math.min(1, (x1 - o) / Math.max(1, x1 - x0))), H = (m: number) => hm(10 + m / 60);
  return <Cadre titre="deux fourchettes qui se croisent" res={<><p>Arrivée possible : de <b>{H(x0)}</b> à <b>{H(x1)}</b></p><p>Orage possible dès <b>{H(o)}</b></p><p>{c <= 0 ? 'Les fourchettes ne se croisent pas, mais la prévision a aussi sa propre marge.' : `La part commune couvre ${f(c * 100)} % de votre fourchette : le risque ne peut pas être écarté.`}</p></>}>
    <svg viewBox="0 0 220 90" className="ac-s" aria-hidden="true"><rect width="220" height="90" fill="#f4f7fa" /><rect x={20 + x0 * 1.8} y="18" width={e * 3.6} height="20" fill="#1463c4" /><rect x={20 + o * 1.8} y="50" width={Math.max(0, 200 - o * 1.8)} height="20" fill="#e0301e" /></svg>
    <div><Cur n="Arrivée prévue, minutes après 10 h" v={a} set={sa} min={20} max={70} u="min" /><Cur n="Incertitude" v={e} set={se} min={0} max={20} u="± min" /><Cur n="Début possible de l'orage, après 10 h" v={o} set={so} min={0} max={100} u="min" /></div>
  </Cadre>;
}
function Convertir() {
  const [k, sk] = useState(120), [h, sh] = useState(3000);
  return <Cadre titre="convertir" res={<><p>{f(k)} × 1,852 = <b>{f(k * 1.852)} km/h</b></p><p>{f(h)} × 0,3048 = <b>{f(h * 0.3048)} m</b></p></>}><div><Cur n="Vitesse" v={k} set={sk} min={20} max={500} pas={5} u="kt" /><Cur n="Hauteur" v={h} set={sh} min={0} max={40000} pas={500} u="ft" /></div></Cadre>;
}
const G: [string, string][] = [['cirrus', gci], ['cirrocumulus', gcc], ['cirrostratus', gcs], ['altocumulus', gac], ['altostratus', gas], ['nimbostratus', gns], ['stratocumulus', gsc], ['stratus', gst], ['cumulus', gcu], ['cumulonimbus', gcb], ['tcu', gtcu], ['lenticulaire', glent]];
const Galerie = () => <div className="gal" data-gal="1">{G.map(([id, im]) => <figure key={id}><img src={im} alt={t(`n.${id}.t`)} width="640" height="400" loading="lazy" /><figcaption><b>{t(`n.${id}.t`)}</b><span>{t(`n.${id}.d`)}</span></figcaption></figure>)}</div>;

const A: Record<string, () => ReactNode> = { travers: Travers, triangle: Triangle, base: Base, duree: Duree, conso: Conso, profil: Profil, densite: Densite, couche: Couche, cisaillement: Cisaillement, incertitude: Incertitude, convertir: Convertir, galerie: Galerie };
export function Activite({ id }: { id: string }) { const C = A[id]; return C ? <C /> : null; }
