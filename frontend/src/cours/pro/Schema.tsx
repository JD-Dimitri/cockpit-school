/**
 * SCHÉMAS LÉGENDÉS des cours PRO (19/12/2026, exemple fourni par l'auteur : image réaliste + boîtes de texte).
 * Le dessin ne contient aucun texte à traduire : les légendes sont de vraies boîtes HTML, donc traduites dans toutes les langues
 * du site (tr/), lues par les lecteurs d'écran, dites par « Écouter » et imprimables dans les PDF.
 * Petit écran : les boîtes deviennent des numéros, la légende complète est sous l'image.
 */
import { useEffect, useId, useState, type JSX } from 'react';
import { t, say, stopSay, speaking } from './outils';
import cu from '../../../assets/nuages/v-cu.webp';
import tcu from '../../../assets/nuages/v-tcu.webp';
import cb from '../../../assets/nuages/v-cb.webp';
import lent from '../../../assets/nuages/v-lent.webp';
import sc from '../../../assets/nuages/t-sc.webp';
import st from '../../../assets/nuages/t-st.webp';
import ac from '../../../assets/nuages/t-ac.webp';
import ci from '../../../assets/nuages/t-ci.webp';
import cc from '../../../assets/nuages/t-cc.webp';
import ns from '../../../assets/nuages/t-ns.webp';

/** Légende : clé du texte, position de la boîte (%), largeur (%), point visé (%) facultatif. */
type L = [k: string, x: number, y: number, w: number, tx?: number, ty?: number];
interface S { t: string; draw: (id: string) => JSX.Element; l: L[] }

const R = '#e0301e', B = '#1463c4', G = '#3f7d3a';
const Ciel = ({ id, a = '#2f76c9', b = '#b9dcf5' }: { id: string; a?: string; b?: string }) => (
  <><defs><linearGradient id={id + 'c'} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={a} /><stop offset="1" stopColor={b} /></linearGradient></defs><rect width="1000" height="560" fill={`url(#${id}c)`} /></>
);
const Sol = ({ id, y = 490, c = G }: { id: string; y?: number; c?: string }) => (
  <><defs><linearGradient id={id + 's'} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={c} /><stop offset="1" stopColor="#24401f" /></linearGradient></defs>
    <path d={`M0 ${y} Q120 ${y - 8} 260 ${y} T540 ${y} T800 ${y} T1000 ${y - 4} V560 H0Z`} fill={`url(#${id}s)`} /></>
);
/** Flèche pleine de (x1,y1) à (x2,y2), largeur w. */
const F = ({ x1, y1, x2, y2, w = 16, c = R, o = 1 }: { x1: number; y1: number; x2: number; y2: number; w?: number; c?: string; o?: number }) => {
  const d = Math.hypot(x2 - x1, y2 - y1), a = (Math.atan2(y2 - y1, x2 - x1) * 180) / Math.PI, h = Math.min(w * 1.8, d * 0.6);
  return <path transform={`translate(${x1} ${y1}) rotate(${a})`} opacity={o} fill={c} stroke="#fff" strokeWidth="2" strokeLinejoin="round" d={`M0 ${-w / 2}H${d - h}V${-w}L${d} 0L${d - h} ${w}V${w / 2}H0Z`} />;
};
/** Avion de ligne vu de côté, nez à droite ; origine au centre. */
const Avion = ({ x, y, k = 1, r = 0 }: { x: number; y: number; k?: number; r?: number }) => (
  <g transform={`translate(${x} ${y}) rotate(${r}) scale(${k})`} stroke="#27313c" strokeWidth={1.4 / Math.min(1.4, k)} strokeLinejoin="round">
    <path d="M-118 -10 L-140 -58 Q-141 -62 -136 -62 L-120 -62 L-84 -16Z" fill="#c62828" />
    <path d="M-130 -8 Q-120 -18 -92 -18 L88 -18 Q118 -17 132 -4 Q136 2 126 7 Q112 15 84 15 L-60 15 Q-110 10 -130 -8Z" fill="#f6f8fa" />
    <path d="M102 -11 L118 -5 L98 -4Z" fill="#22303d" /><path d="M-104 -8 L-150 2 L-134 4 L-92 -2Z" fill="#cfd6dd" />
    <g fill="#37536e" stroke="none">{Array.from({ length: 17 }, (_, i) => <rect key={i} x={-74 + i * 9.6} y="-9" width="4.6" height="6" rx="1.6" />)}</g>
    <path d="M28 5 L-52 34 L-34 35 L52 10Z" fill="#b9c3cd" /><path d="M14 16 h30 q5 5 0 11 h-30 q-5 -5 0 -11Z" fill="#8f9ba8" />
  </g>
);
const Img = ({ s, x, y, w, h, o = 1 }: { s: string; x: number; y: number; w: number; h: number; o?: number }) => <image href={s} x={x} y={y} width={w} height={h} opacity={o} preserveAspectRatio="none" />;
/** Nappe nuageuse vue de côté : la texture répétée, aplatie et fondue sur les bords. */
const Nappe = ({ id, s, x, y, w, h, o = 1 }: { id: string; s: string; x: number; y: number; w: number; h: number; o?: number }) => (
  <><defs><pattern id={id} width="260" height={h * 1.3} patternUnits="userSpaceOnUse" x={x} y={y}><image href={s} width="260" height={h * 1.3} preserveAspectRatio="none" /></pattern>
    <linearGradient id={id + 'g'} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#fff" stopOpacity="0" /><stop offset=".3" stopColor="#fff" /><stop offset=".78" stopColor="#fff" /><stop offset="1" stopColor="#fff" stopOpacity="0" /></linearGradient>
    <mask id={id + 'm'}><rect x={x} y={y} width={w} height={h} fill={`url(#${id}g)`} /></mask></defs>
    <rect x={x} y={y} width={w} height={h} fill={`url(#${id})`} mask={`url(#${id}m)`} opacity={o} /></>
);
const gouttes = (x: number, y: number, w: number, h: number, n: number, c = '#dcefff', dx = -6, dy = 18) => {
  const p: string[] = []; let s = 7; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < n; i++) p.push(`M${(x + r() * w).toFixed(1)} ${(y + r() * h).toFixed(1)}l${dx} ${dy}`);
  return <path d={p.join('')} stroke={c} strokeWidth="2" strokeLinecap="round" opacity=".85" />;
};
const points = (x: number, y: number, w: number, h: number, n: number, rad: number, c = '#fff') => {
  const p: JSX.Element[] = []; let s = 11; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < n; i++) p.push(<circle key={i} cx={x + r() * w} cy={y + r() * h} r={rad * (0.7 + r() * 0.6)} />);
  return <g fill={c}>{p}</g>;
};
const lab = (x: number, y: number, s: string, c = '#fff', z = 26) => <text x={x} y={y} fill={c} stroke="#0b1a2a" strokeWidth={c === '#fff' ? 4 : 0} paintOrder="stroke" fontSize={z} fontWeight="700" textAnchor="middle" fontFamily="Inter,sans-serif">{s}</text>;

export const SCHEMAS: Record<string, S> = {
  forces: { t: 't.forces', draw: (id) => <><Ciel id={id} /><Avion x={500} y={290} k={2} /><F x1={500} y1={250} x2={500} y2={70} w={22} c="#1b8a3a" /><F x1={500} y1={335} x2={500} y2={515} w={22} c="#6b4226" /><F x1={770} y1={285} x2={940} y2={285} w={22} c={R} /><F x1={215} y1={285} x2={50} y2={285} w={22} c={B} /></>,
    l: [['s.portance', 54, 10, 22], ['s.poids', 54, 84, 22], ['s.poussee', 79, 58, 19], ['s.trainee', 3, 58, 19], ['s.equilibre', 3, 5, 34]] },
  nuage: { t: 't.nuage', draw: (id) => <><Ciel id={id} /><Img s={cu} x={240} y={-70} w={620} h={470} /><path d="M0 326H1000" stroke="#1230b8" strokeWidth="5" /><Sol id={id} /><F x1={540} y1={500} x2={540} y2={336} w={26} /><F x1={440} y1={500} x2={448} y2={372} w={13} o={0.75} /><F x1={640} y1={500} x2={632} y2={372} w={13} o={0.75} />{[[410, 270], [470, 230], [520, 280], [560, 200], [600, 265], [650, 235], [700, 275], [505, 170]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r="5" fill="#4a1d12" stroke="#fff" strokeWidth="1" />)}</>,
    l: [['s.nuage3', 3, 6, 30, 47, 41], ['s.nuage2', 67, 63, 30], ['s.nuage1', 5, 66, 32], ['s.base', 3, 48, 18]] },
  altitudes: { t: 't.altitudes', draw: (id) => <><Ciel id={id} /><path d="M0 560V420Q150 400 260 330Q330 285 410 300Q520 330 600 440L640 480H1000V560Z" fill={G} stroke="#24401f" strokeWidth="3" /><rect x="640" y="480" width="360" height="80" fill="#1d5f9e" /><path d="M0 480H1000" stroke="#cfe8ff" strokeWidth="2" strokeDasharray="10 8" /><path d="M0 520Q500 505 1000 520" stroke="#ffd54a" strokeWidth="4" strokeDasharray="16 9" fill="none" /><Avion x={420} y={110} k={0.85} /><path d="M400 140V292M392 148L400 138L408 148M392 284L400 294L408 284" stroke="#fff" strokeWidth="4" fill="none" /><path d="M560 120V478M552 128L560 118L568 128M552 470L560 480L568 470" stroke="#9fe3ff" strokeWidth="4" fill="none" /><path d="M700 120V506M692 128L700 118L708 128M692 498L700 508L708 498" stroke="#ffd54a" strokeWidth="4" fill="none" /></>,
    l: [['s.hauteur', 3, 30, 30, 40, 40], ['s.altitude', 73, 24, 25, 56, 30], ['s.niveau', 73, 46, 25, 70, 52], ['s.mer', 73, 74, 25]] },
  axes: { t: 't.axes', draw: (id) => <><Ciel id={id} /><Avion x={500} y={300} k={2.1} /><path d="M130 300H910" stroke="#ffd54a" strokeWidth="3" strokeDasharray="12 8" /><path d="M500 70V520" stroke="#fff" strokeWidth="3" strokeDasharray="12 8" /><circle cx="500" cy="300" r="9" fill="#ff8a80" stroke="#fff" strokeWidth="3" /><path d="M800 210A230 230 0 0 1 800 390" fill="none" stroke="#ff8a80" strokeWidth="9" /><path d="M790 200L820 196L806 226ZM790 400L820 404L806 374Z" fill="#ff8a80" /><ellipse cx="150" cy="300" rx="22" ry="62" fill="none" stroke="#ffd54a" strokeWidth="8" /><path d="M162 232L188 246L160 258Z" fill="#ffd54a" /><ellipse cx="500" cy="92" rx="72" ry="20" fill="none" stroke="#fff" strokeWidth="8" /><path d="M560 70L590 92L556 104Z" fill="#fff" /></>,
    l: [['s.tangage', 70, 76, 28, 81, 66], ['s.roulis', 3, 76, 28, 15, 66], ['s.lacet', 62, 6, 34, 58, 15]] },
  atmosphere: { t: 't.atmosphere', draw: (id) => <><defs><linearGradient id={id + 'a'} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#061a44" /><stop offset=".35" stopColor="#1d55a8" /><stop offset="1" stopColor="#c3e1f5" /></linearGradient></defs><rect width="1000" height="560" fill={`url(#${id}a)`} /><Img s={cb} x={560} y={140} w={380} h={355} /><Nappe id={id + '1'} s={ci} x={0} y={190} w={1000} h={60} o={0.8} /><Img s={cu} x={330} y={330} w={190} h={145} /><path d="M0 165H1000" stroke="#ffd54a" strokeWidth="4" strokeDasharray="14 9" /><Avion x={400} y={215} k={0.4} /><Sol id={id} y={505} /><path d="M60 505L26 165V40" stroke="#ff8a80" strokeWidth="6" fill="none" /></>,
    l: [['s.strato', 38, 8, 22], ['s.tropopause', 10, 18, 36, 8, 29], ['s.tropo', 9, 52, 28], ['s.plushaut', 66, 8, 31]] },
  inversion: { t: 't.inversion', draw: (id) => <><Ciel id={id} a="#5e93cf" b="#f3d3a6" /><defs><linearGradient id={id + 'i'} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#e7dfd2" stopOpacity=".15" /><stop offset=".3" stopColor="#d9d5cf" stopOpacity=".92" /><stop offset="1" stopColor="#c9cdd1" stopOpacity=".95" /></linearGradient></defs><rect y="325" width="1000" height="180" fill={`url(#${id}i)`} /><path d="M0 330H1000" stroke={R} strokeWidth="4" strokeDasharray="14 9" /><Sol id={id} y={490} c="#5d7350" /><g fill="#54606b"><rect x="250" y="430" width="26" height="62" /><rect x="290" y="450" width="60" height="42" /></g><path d="M263 428C255 390 300 372 330 350S460 338 560 344" stroke="#8b8f94" strokeWidth="20" fill="none" opacity=".6" strokeLinecap="round" /><g transform="translate(790 60)"><rect width="180" height="425" fill="#0b1a2acc" rx="6" /><path d="M18 405V18M18 405H168" stroke="#fff" strokeWidth="3" /><path d="M78 405L132 270L46 30" stroke="#ff8a80" strokeWidth="6" fill="none" />{lab(150, 395, '°C', '#fff', 20)}{lab(42, 36, 'ft', '#fff', 20)}</g></>,
    l: [['s.inv1', 4, 36, 36, 45, 58], ['s.inv2', 42, 68, 32, 40, 64], ['s.inv3', 4, 88, 40]] },
  genres: { t: 't.genres', draw: (id) => <><Ciel id={id} a="#1f5fb3" b="#c6e2f6" /><path d="M0 175H1000M0 335H1000" stroke="#fff" strokeWidth="2" strokeDasharray="8 8" opacity=".8" /><Nappe id={id + '1'} s={ci} x={225} y={50} w={160} h={100} /><Nappe id={id + '2'} s={cc} x={405} y={55} w={140} h={85} /><rect x="570" y="62" width="160" height="58" rx="29" fill="#fff" opacity=".42" /><Nappe id={id + '3'} s={ac} x={225} y={205} w={160} h={90} /><rect x="405" y="212" width="140" height="58" rx="24" fill="#b4bcc6" opacity=".92" /><Nappe id={id + '4'} s={ns} x={570} y={215} w={165} h={170} />{gouttes(585, 365, 130, 110, 50)}<Img s={cb} x={720} y={30} w={290} h={465} /><Nappe id={id + '5'} s={sc} x={225} y={385} w={130} h={70} /><Nappe id={id + '6'} s={st} x={360} y={430} w={110} h={46} /><Img s={cu} x={455} y={370} w={125} h={100} /><Sol id={id} y={495} />
      {lab(305, 46, 'Ci')}{lab(475, 46, 'Cc')}{lab(650, 46, 'Cs')}{lab(305, 206, 'Ac')}{lab(475, 204, 'As')}{lab(650, 206, 'Ns')}{lab(850, 320, 'Cb')}{lab(290, 376, 'Sc')}{lab(415, 420, 'St')}{lab(518, 366, 'Cu')}</>,
    l: [['s.etsup', 1, 8, 20], ['s.etmoy', 1, 40, 20], ['s.etinf', 1, 70, 20]] },
  precipitations: { t: 't.precipitations', draw: (id) => <><Ciel id={id} a="#6f8196" b="#c9d2da" /><Nappe id={id + '1'} s={ns} x={0} y={0} w={1000} h={130} /><path d="M250 250Q330 190 500 185T1000 190V560H820Q800 380 620 345T250 330Z" fill="#ffb38a" opacity=".6" /><path d="M250 120V500M500 120V500M750 120V500" stroke="#fff" strokeWidth="2" strokeDasharray="6 7" /><Sol id={id} y={505} c="#8b9a86" />{points(30, 120, 190, 380, 60, 5)}{points(280, 120, 190, 110, 20, 5)}{gouttes(280, 260, 190, 60, 18, '#1463c4')}{points(280, 345, 190, 155, 36, 4, '#e8f6ff')}{points(530, 120, 190, 65, 14, 5)}{gouttes(530, 200, 190, 130, 34, '#1463c4')}{gouttes(530, 350, 190, 135, 34, '#7b1fa2')}{points(780, 120, 190, 70, 14, 5)}{gouttes(780, 210, 190, 270, 70, '#1463c4')}</>,
    l: [['s.neige', 4, 89, 17], ['s.granules', 27, 89, 21], ['s.verglas', 52, 89, 21], ['s.pluie', 78, 89, 17], ['s.chaud0', 64, 40, 32], ['s.froid0', 3, 26, 20]] },
  pression: { t: 't.pression', draw: () => <><rect width="1000" height="560" fill="#dfeaf2" /><path d="M0 560V380Q120 330 210 400T420 470T620 560Z" fill="#cfdcc4" /><path d="M700 0Q760 90 900 60T1000 100V0Z" fill="#cfdcc4" /><g fill="none" stroke="#3d4f63" strokeWidth="3">{[60, 115, 175, 240].map((r) => <ellipse key={r} cx="270" cy="270" rx={r * 1.15} ry={r} />)}{[40, 70, 100, 130, 162].map((r) => <ellipse key={r} cx="735" cy="290" rx={r * 1.2} ry={r} />)}</g>{lab(270, 292, 'H', B, 66)}{lab(735, 312, 'L', R, 66)}
      <F x1={230} y1={110} x2={340} y2={113} w={14} c={B} /><F x1={452} y1={230} x2={462} y2={320} w={14} c={B} /><F x1={320} y1={428} x2={210} y2={430} w={14} c={B} /><F x1={92} y1={320} x2={84} y2={225} w={14} c={B} /><F x1={790} y1={176} x2={680} y2={174} w={14} c={R} /><F x1={590} y1={245} x2={592} y2={345} w={14} c={R} /><F x1={680} y1={404} x2={790} y2={406} w={14} c={R} /><F x1={880} y1={340} x2={878} y2={240} w={14} c={R} /></>,
    l: [['s.anticyclone', 3, 4, 28], ['s.depression', 68, 4, 28], ['s.serrees', 62, 86, 35, 74, 78], ['s.nord', 3, 86, 45]] },
  frontchaud: { t: 's.frontchaud', draw: (id) => <><Ciel id={id} a="#4b7fb8" b="#d5e3ec" /><path d="M0 495H1000L1000 60Q600 190 260 495Z" fill="#8fc3ec" opacity=".75" /><path d="M0 0H1000V60Q600 190 260 495H0Z" fill="#ffc9a3" opacity=".5" /><Nappe id={id + '1'} s={ns} x={250} y={190} w={330} h={190} /><rect x="560" y="140" width="190" height="62" rx="28" fill="#aab3bd" opacity=".92" /><rect x="720" y="88" width="160" height="38" rx="19" fill="#fff" opacity=".65" /><Nappe id={id + '2'} s={ci} x={850} y={20} w={150} h={70} />{gouttes(300, 350, 270, 130, 90, '#1463c4')}<path d="M260 495Q600 190 1000 60" stroke={R} strokeWidth="6" fill="none" /><Sol id={id} y={495} />{[300, 360, 420].map((x) => <path key={x} d={`M${x - 22} 497a22 22 0 0 1 44 0Z`} fill={R} />)}<F x1={60} y1={300} x2={210} y2={235} w={22} c="#e8662a" /><F x1={330} y1={150} x2={480} y2={110} w={18} c="#e8662a" />{lab(400, 250, 'Ns')}{lab(655, 180, 'As')}{lab(800, 116, 'Cs')}{lab(930, 48, 'Ci')}</>,
    l: [['s.fchaud', 3, 5, 36], ['s.airfroid', 74, 68, 20], ['s.airchaud', 3, 62, 18], ['s.pluiedur', 33, 91, 26]] },
  frontfroid: { t: 's.frontfroid', draw: (id) => <><Ciel id={id} a="#4b7fb8" b="#d5e3ec" /><path d="M0 495H560Q540 300 380 210Q220 130 0 110Z" fill="#8fc3ec" opacity=".8" /><path d="M1000 0V495H560Q540 300 380 210Q300 150 300 0Z" fill="#ffc9a3" opacity=".5" /><Img s={cb} x={360} y={-10} w={430} h={460} />{gouttes(480, 400, 170, 85, 80, '#1463c4')}<path d="M560 495Q540 300 380 210Q220 130 0 110" stroke={B} strokeWidth="6" fill="none" /><Img s={cu} x={40} y={330} w={150} h={115} /><Sol id={id} y={495} />{[420, 480, 540].map((x) => <path key={x} d={`M${x - 20} 497h40l-20 24Z`} fill={B} />)}<F x1={180} y1={300} x2={400} y2={370} w={24} c={B} /><F x1={760} y1={420} x2={650} y2={230} w={20} c="#e8662a" /></>,
    l: [['s.ffroid', 3, 5, 32], ['s.airfroid', 3, 46, 16], ['s.airchaud', 79, 62, 18], ['s.averses', 62, 91, 26, 58, 84]] },
  brouillard: { t: 't.brouillard', draw: (id) => <><Ciel id={id} a="#0a1636" b="#41588a" />{points(20, 20, 960, 260, 60, 1.6)}<circle cx="860" cy="90" r="34" fill="#f5f1dc" /><Sol id={id} y={470} c="#2b4a35" /><defs><linearGradient id={id + 'f'} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#dfe6ee" stopOpacity="0" /><stop offset=".55" stopColor="#dfe6ee" stopOpacity=".8" /><stop offset="1" stopColor="#e9eef3" stopOpacity=".92" /></linearGradient></defs><g fill="#1c2733"><path d="M660 480V360h18v-26h44v26h18v120Z" /></g><rect y="350" width="1000" height="160" fill={`url(#${id}f)`} />{[160, 330, 500].map((x) => <path key={x} d={`M${x} 470q-14 -22 0 -44t0 -44t0 -44t0 -44`} stroke="#ff8a50" strokeWidth="7" fill="none" strokeLinecap="round" />)}{[160, 330, 500].map((x) => <path key={x} d={`M${x - 15} 300L${x} 270L${x + 15} 300Z`} fill="#ff8a50" />)}</>,
    l: [['s.br1', 4, 8, 34, 33, 48], ['s.br2', 55, 32, 36, 60, 74], ['s.br3', 4, 85, 44]] },
  onde: { t: 't.onde', draw: (id) => <><Ciel id={id} /><path d="M0 520L180 500Q270 420 340 300Q380 235 420 310Q480 440 600 500H1000V560H0Z" fill="#5c6b4f" stroke="#2f3d28" strokeWidth="3" /><path d="M362 262Q380 235 402 276L388 296L376 282L362 296Z" fill="#fff" />{[0, 60, 120].map((d) => <path key={d} d={`M0 ${300 - d}C180 ${300 - d} 260 ${150 - d * 0.7} 380 ${175 - d}S520 ${330 - d} 620 ${235 - d}S780 ${150 - d * 0.6} 860 ${225 - d}S960 ${260 - d} 1000 ${240 - d}`} stroke="#eaf6ff" strokeWidth="5" fill="none" opacity=".85" />)}<Img s={lent} x={560} y={0} w={330} h={230} /><g fill="none" stroke={R} strokeWidth="8"><path d="M690 400a42 42 0 1 1 -22 34" /></g><path d="M652 428L668 462L690 434Z" fill={R} /><F x1={30} y1={385} x2={170} y2={385} w={20} c={B} /></>,
    l: [['s.on1', 2, 74, 26], ['s.on2', 34, 4, 26, 62, 18], ['s.on3', 73, 84, 26, 71, 83]] },
  microrafale: { t: 't.microrafale', draw: (id) => <><Ciel id={id} a="#4c5b6d" b="#b9c4cd" /><Img s={cb} x={230} y={-210} w={560} h={470} /><defs><linearGradient id={id + 'r'} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#6f8194" stopOpacity=".85" /><stop offset="1" stopColor="#8fa0b0" stopOpacity=".25" /></linearGradient></defs><path d="M430 190H590L620 470H400Z" fill={`url(#${id}r)`} />{gouttes(420, 200, 180, 250, 110)}<Sol id={id} y={500} /><F x1={510} y1={230} x2={510} y2={420} w={34} c={B} /><F x1={430} y1={455} x2={240} y2={455} w={22} c={B} /><F x1={590} y1={455} x2={780} y2={455} w={22} c={B} /><path d="M60 330Q300 315 480 345T940 470" stroke="#ffd54a" strokeWidth="4" strokeDasharray="12 8" fill="none" /><Avion x={150} y={322} k={0.55} /><Avion x={520} y={352} k={0.55} r={6} /><Avion x={835} y={425} k={0.55} r={14} /></>,
    l: [['s.mr1', 2, 68, 26, 22, 60], ['s.mr2', 64, 36, 30, 57, 60], ['s.mr3', 73, 88, 25, 85, 80]] },
  orage: { t: 't.orage', draw: (id) => <><Ciel id={id} a="#3f6ea3" b="#c5d8e4" /><Img s={tcu} x={-10} y={90} w={340} h={400} /><Img s={cb} x={270} y={-20} w={450} h={520} /><Img s={cb} x={700} y={20} w={320} h={300} o={0.6} /><Sol id={id} />{gouttes(420, 430, 140, 55, 70)}<path d="M545 360l-22 46h20l-16 46 46 -62h-22l18 -30Z" fill="#ffe24a" stroke="#8a6d00" strokeWidth="2" /><F x1={140} y1={440} x2={140} y2={230} w={22} /><F x1={185} y1={420} x2={185} y2={280} w={16} /><F x1={450} y1={420} x2={450} y2={200} w={22} /><F x1={520} y1={200} x2={520} y2={380} w={22} c={B} /><F x1={830} y1={240} x2={830} y2={430} w={22} c={B} /><F x1={890} y1={260} x2={890} y2={400} w={16} c={B} />{gouttes(800, 380, 130, 100, 24)}</>,
    l: [['s.or1', 2, 3, 24], ['s.or2', 30, 85, 40], ['s.or3', 73, 3, 25]] },
  givrage: { t: 't.givrage', draw: (id) => <><Ciel id={id} a="#8ea3b8" b="#d4dee6" />{points(10, 40, 260, 480, 70, 4, '#1463c4')}{[[0, 0], [0, 1]].map(([, j]) => <g key={j} transform={`translate(330 ${150 + j * 250})`}><path d="M0 0C20 -70 160 -84 330 -60S600 -8 640 6C560 22 360 44 190 42S14 46 0 0Z" fill="#dfe5ea" stroke="#3b4853" strokeWidth="4" />{j === 0 ? <path d="M2 -30L-26 -38L-18 -18L-46 -12L-26 2L-44 18L-18 20L-24 40L6 30C-2 10 -2 -10 2 -30Z" fill="#fff" stroke="#8fa6b8" strokeWidth="3" /> : <path d="M60 -62C30 -66 -10 -46 -30 -64C-28 -30 -14 -16 -14 0S-30 34 -30 56C0 44 40 56 70 38L60 34C10 30 2 12 0 0C4 -30 30 -50 60 -62Z" fill="#bfe6ff" fillOpacity=".85" stroke="#4a90c2" strokeWidth="3" />}</g>)}<F x1={40} y1={280} x2={240} y2={280} w={14} c={B} o={0.7} /></>,
    l: [['s.gi1', 2, 3, 30, 14, 30], ['s.gi2', 46, 2, 46, 32, 25], ['s.gi3', 46, 86, 46, 32, 78]] },
  perturbation: { t: 't.perturbation', draw: () => <><rect width="1000" height="560" fill="#cfe0ec" /><path d="M0 560V430Q180 360 330 440T700 500T1000 440V560Z" fill="#c9d8bd" /><path d="M480 210Q440 360 300 500L820 470Q700 260 480 210Z" fill="#ffc9a3" opacity=".8" /><g fill="none" stroke="#5a6d80" strokeWidth="2.5">{[60, 110, 165, 225].map((r) => <ellipse key={r} cx="470" cy="200" rx={r * 1.3} ry={r * 0.85} />)}</g><path d="M480 210Q440 360 300 500" stroke={B} strokeWidth="7" fill="none" /><path d="M480 210Q700 260 820 470" stroke={R} strokeWidth="7" fill="none" />{[[462, 285, 108], [430, 365, 118], [380, 435, 130], [325, 487, 136]].map(([x, y, a], i) => <path key={i} transform={`translate(${x} ${y}) rotate(${a})`} d="M-18 0H18L0 -26Z" fill={B} />)}{[[560, 235, 24], [650, 285, 38], [730, 350, 52], [790, 425, 64]].map(([x, y, a], i) => <path key={i} transform={`translate(${x} ${y}) rotate(${a})`} d="M-18 0A18 18 0 0 1 18 0Z" fill={R} />)}{lab(470, 196, 'L', R, 62)}<F x1={620} y1={60} x2={520} y2={52} w={14} c={B} /><F x1={200} y1={150} x2={196} y2={250} w={14} c={B} /><F x1={560} y1={455} x2={640} y2={380} w={18} c="#e8662a" /><F x1={180} y1={380} x2={290} y2={395} w={18} c={B} /></>,
    l: [['s.depression', 63, 4, 33, 52, 33], ['s.frontfroid', 3, 84, 22, 33, 84], ['s.frontchaud', 80, 56, 18, 74, 64], ['s.airchaud', 46, 88, 20], ['s.airfroid', 3, 56, 16]] },
  metar: { t: 't.metar', draw: () => <><rect width="1000" height="560" fill="#12202e" />{([['191030Z', 60, 170], ['24015G27KT', 250, 230], ['6000', 500, 110], ['-SHRA', 630, 130], ['BKN025CB', 780, 190]] as const).map(([s, x, w], i) => <g key={s}><rect x={x} y="215" width={w} height="60" rx="8" fill={['#8d4004', '#0b5c9e', '#2e6b32', '#8a1c5a', '#5b3fa0'][i]} /><text x={x + w / 2} y="255" fill="#fff" fontSize="30" fontWeight="700" textAnchor="middle" fontFamily="'JetBrains Mono',monospace">{s}</text></g>)}{([['11/08', 250, 150, '#9c2b1b'], ['Q1004', 500, 150, '#0b6a6a']] as const).map(([s, x, w, c]) => <g key={s}><rect x={x} y="335" width={w} height="60" rx="8" fill={c} /><text x={x + w / 2} y="375" fill="#fff" fontSize="30" fontWeight="700" textAnchor="middle" fontFamily="'JetBrains Mono',monospace">{s}</text></g>)}</>,
    l: [['s.heure', 3, 16, 23, 14, 39], ['s.vent', 30, 20, 14, 36, 39], ['s.visi', 49, 16, 17, 55, 39], ['s.temps', 62, 54, 20, 69, 49], ['s.nuages', 78, 20, 18, 87, 39], ['s.ttd', 8, 80, 30, 32, 70], ['s.qnh', 52, 80, 26, 57, 70]] },
  regards: { t: 't.regards', draw: (id) => <><Ciel id={id} a="#1b2c44" b="#3d5b80" /><circle cx="500" cy="280" r="112" fill="#dff0fb" /><Img s={cb} x={405} y={180} w={190} h={185} />{[[190, 120], [810, 120], [190, 440], [810, 440]].map(([x, y], i) => <path key={i} d={`M${500 + (x - 500) * 0.36} ${280 + (y - 280) * 0.6}L${500 + (x - 500) * 0.58} ${280 + (y - 280) * 0.82}`} stroke="#ffd54a" strokeWidth="6" strokeDasharray="10 7" />)}
      <g transform="translate(70 112)"><rect width="200" height="130" rx="8" fill="#eaf2e4" stroke="#fff" strokeWidth="3" /><path d="M10 110Q60 60 110 80T190 20" stroke="#8d4ab8" strokeWidth="4" strokeDasharray="8 6" fill="none" /><circle cx="120" cy="66" r="30" fill="#d32f2f55" stroke="#d32f2f" strokeWidth="3" /><ellipse cx="52" cy="40" rx="30" ry="18" fill="#ff980044" stroke="#ff9800" strokeWidth="3" strokeDasharray="5 4" /></g>
      <g transform="translate(730 112)"><rect width="200" height="130" rx="8" fill="#b9dcf5" stroke="#fff" strokeWidth="3" /><path d="M0 130V112Q50 80 90 104T200 108V130Z" fill={G} /><rect x="0" y="66" width="120" height="14" rx="7" fill="#fff" opacity=".9" /><rect x="60" y="20" width="140" height="8" rx="4" fill="#fff" opacity=".7" /><Img s={cb} x={110} y={14} w={90} h={92} /></g>
      <g transform="translate(70 415)"><rect width="200" height="130" rx="8" fill="#05080b" stroke="#fff" strokeWidth="3" /><path d="M20 120A90 90 0 0 1 180 120M55 120A50 50 0 0 1 145 120" stroke="#e8eef2" strokeWidth="2" fill="none" /><circle cx="120" cy="62" r="22" fill="#2e9e3a" /><circle cx="120" cy="62" r="14" fill="#f2d21b" /><circle cx="120" cy="62" r="7" fill="#e0301e" /><path d="M100 124l-8 -12h16Z" fill="#ffd54a" /></g>
      <g transform="translate(730 415)"><rect width="200" height="130" rx="8" fill="#4c7fb8" stroke="#fff" strokeWidth="3" /><Img s={cb} x={70} y={6} w={110} h={104} /><path d="M0 130V100H70L92 88H108L130 100H200V130Z" fill="#23272c" /></g></>,
    l: [['s.rg1', 2, 1, 32], ['s.rg2', 70, 1, 29], ['s.rg3', 2, 59, 32], ['s.rg4', 68, 59, 31], ['s.rg0', 36, 78, 30]] },
  radar: { t: 't.radar', draw: (id) => <><Ciel id={id} a="#3f6ea3" b="#c5d8e4" /><path d="M175 262L1000 150V400Z" fill="#ffe24a" opacity=".2" /><Avion x={120} y={262} k={0.7} /><Img s={cb} x={300} y={60} w={330} h={430} /><Img s={cb} x={690} y={110} w={290} h={380} o={0.55} />{gouttes(400, 340, 130, 150, 90)}{gouttes(780, 360, 110, 130, 50)}<path d="M640 130q18 -16 36 0t36 0t36 0" stroke="#ff9800" strokeWidth="6" fill="none" /><path d="M640 158q18 -16 36 0t36 0t36 0" stroke="#ff9800" strokeWidth="6" fill="none" /><Sol id={id} /></>,
    l: [['s.ra1', 2, 64, 26, 24, 50], ['s.ra2', 70, 60, 28, 84, 56], ['s.ra3', 52, 4, 34, 70, 25]] },
  triangle: { t: 't.triangle', draw: () => <><rect width="1000" height="560" fill="#eef3f7" /><g stroke="#d3dde6" strokeWidth="1.5">{Array.from({ length: 20 }, (_, i) => <path key={i} d={`M${i * 52} 0V560M0 ${i * 52}H1000`} />)}</g><F x1={330} y1={500} x2={330} y2={110} w={18} c={B} /><F x1={330} y1={110} x2={520} y2={110} w={18} c="#e8891a" /><F x1={330} y1={500} x2={520} y2={110} w={18} c="#1b8a3a" /><path d="M330 330A170 170 0 0 1 404 347" stroke={R} strokeWidth="6" fill="none" /><path d="M900 120V50M885 70L900 45L915 70" stroke="#27313c" strokeWidth="5" fill="none" />{lab(900, 150, 'N', '#27313c', 28)}</>,
    l: [['s.vair', 4, 46, 26], ['s.vent', 37, 6, 14], ['s.vsol', 54, 52, 34, 46, 52], ['s.derive', 38, 72, 14, 37, 61]] },
};

export function Schema({ id }: { id: string }) {
  const s = SCHEMAS[id], uid = 'f' + useId().replace(/[^a-z0-9]/gi, ''), [on, setOn] = useState(false), [big, setBig] = useState(false);
  useEffect(() => () => stopSay(), [id]);
  useEffect(() => { if (!big) return; const k = (e: KeyboardEvent) => { if (e.key === 'Escape') setBig(false); }; addEventListener('keydown', k); return () => removeEventListener('keydown', k); }, [big]);
  if (!s) return null;
  const ecouter = () => { if (on || speaking()) { stopSay(); setOn(false); return; } setOn(true); say([t(s.t), ...s.l.map((l) => t(l[0]))], () => setOn(false)); };
  return (
    <figure className={'sch' + (big ? ' big' : '')} data-sch={id}>
      <div className="sch-im">
        <svg viewBox="0 0 1000 560" role="img" aria-label={t(s.t)}>
          {s.draw(uid)}
          {s.l.map((l, i) => l[4] == null ? null : <g key={i} className="sch-tr"><path d={`M${(l[1] + l[3] / 2) * 10} ${(l[2] + 4) * 5.6}L${l[4] * 10} ${l[5]! * 5.6}`} stroke="#0b1a2a" strokeWidth="5" opacity=".65" /><path d={`M${(l[1] + l[3] / 2) * 10} ${(l[2] + 4) * 5.6}L${l[4] * 10} ${l[5]! * 5.6}`} stroke="#fff" strokeWidth="2" /><circle cx={l[4] * 10} cy={l[5]! * 5.6} r="6" fill="#fff" stroke="#0b1a2a" strokeWidth="2" /></g>)}
        </svg>
        {s.l.map((l, i) => <span key={l[0]} className="sch-b" style={{ left: l[1] + '%', top: l[2] + '%', maxWidth: l[3] + '%' }}><i>{i + 1}</i><span dir="auto">{t(l[0])}</span></span>)}
      </div>
      <figcaption>
        <b>{t(s.t)}</b>
        <span className="sch-act">
          <button type="button" onClick={ecouter} aria-pressed={on}><span aria-hidden="true">{on ? '■' : '🔊'}</span> <span>{t(on ? 'u.arreter' : 'u.ecouter')}</span></button>
          <button type="button" onClick={() => setBig(!big)} aria-pressed={big}><span aria-hidden="true">⤢</span> <span>{t(big ? 'u.fermer' : 'u.agrandir')}</span></button>
        </span>
        <ol>{s.l.map((l) => <li key={l[0]} dir="auto">{t(l[0])}</li>)}</ol>
      </figcaption>
    </figure>
  );
}
