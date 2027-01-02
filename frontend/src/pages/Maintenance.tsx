/** PAGE DE MAINTENANCE (auteur, 02/01/2027 12:31 et 12:32) : même en-tête, mêmes boutons et mêmes thèmes que le site, avec un tableau dessiné pour elle :
 *  un avion de ligne sur le parking au lever du jour et, derrière lui, une fusée sur son pas de tir. L'aviation et l'aérospatiale, dans COCKPIT SCHOOL.
 *  Dessin vectoriel du projet : aucune image, aucune marque. */
import { useEffect, type ReactNode } from 'react';
import { DesignToggle } from '../components/DesignToggle';
import { LangToggle } from '../components/LangToggle';
import { Logo } from '../components/Logo';
import { SonToggle } from '../components/SonToggle';
import { ThemeToggle } from '../components/ThemeToggle';
import { dirOf, LOCALE, useLang, type Lang } from '../i18n';

type T = { haut: [string, string]; titre: string; texte: string; etat: string; hangar: string; retour: string; bientot: string; suivi: string; seul: string; acces: string; image: string };
const TXT: Record<Lang, T> = {
  fr: { haut: ['Aviation', 'Aérospatiale'], titre: 'Nous préparons le prochain départ', texte: 'Le site est en maintenance. Nous ajoutons de nouveaux appareils, de nouveaux vols et de nouveaux horizons.', etat: 'État', hangar: 'En maintenance', retour: 'Retour en ligne', bientot: 'Bientôt', suivi: 'Tu n\'as rien à faire', seul: 'La page se rouvre toute seule', acces: 'Accès administrateur', image: 'Un avion de ligne au parking, au lever du jour, et une fusée sur son pas de tir' },
  en: { haut: ['Aviation', 'Aerospace'], titre: 'Preparing our next departure', texte: 'The site is under maintenance. We are adding new aircraft, new flights and new horizons.', etat: 'Status', hangar: 'Under maintenance', retour: 'Back online', bientot: 'Soon', suivi: 'Nothing for you to do', seul: 'This page reopens by itself', acces: 'Administrator access', image: 'An airliner on the apron at sunrise, and a rocket on its launch pad' },
  de: { haut: ['Luftfahrt', 'Raumfahrt'], titre: 'Wir bereiten den nächsten Start vor', texte: 'Die Website wird gewartet. Neue Flugzeuge, neue Flüge und neue Horizonte kommen hinzu.', etat: 'Status', hangar: 'In Wartung', retour: 'Wieder online', bientot: 'Bald', suivi: 'Du musst nichts tun', seul: 'Die Seite öffnet sich von selbst', acces: 'Administratorzugang', image: 'Ein Verkehrsflugzeug bei Sonnenaufgang und eine Rakete auf der Startrampe' },
  it: { haut: ['Aviazione', 'Aerospazio'], titre: 'Prepariamo la prossima partenza', texte: 'Il sito è in manutenzione. Aggiungiamo nuovi aerei, nuovi voli e nuovi orizzonti.', etat: 'Stato', hangar: 'In manutenzione', retour: 'Di nuovo online', bientot: 'Presto', suivi: 'Non devi fare nulla', seul: 'La pagina si riapre da sola', acces: 'Accesso amministratore', image: 'Un aereo di linea all\'alba e un razzo sulla rampa di lancio' },
  es: { haut: ['Aviación', 'Aeroespacial'], titre: 'Preparamos la próxima salida', texte: 'El sitio está en mantenimiento. Añadimos nuevas aeronaves, nuevos vuelos y nuevos horizontes.', etat: 'Estado', hangar: 'En mantenimiento', retour: 'De nuevo en línea', bientot: 'Pronto', suivi: 'No tienes que hacer nada', seul: 'La página se reabre sola', acces: 'Acceso de administrador', image: 'Un avión de línea al amanecer y un cohete en su plataforma' },
  ja: { haut: ['航空', '宇宙'], titre: '次の出発を準備しています', texte: '現在メンテナンス中です。新しい機体、新しいフライト、新しい空を追加しています。', etat: '状態', hangar: 'メンテナンス中', retour: '再開予定', bientot: 'まもなく', suivi: '操作は不要です', seul: 'ページは自動で再開します', acces: '管理者用', image: '夜明けの駐機場の旅客機と、発射台のロケット' },
  ar: { haut: ['الطيران', 'الفضاء'], titre: 'نستعد للإقلاع القادم', texte: 'الموقع قيد الصيانة. نضيف طائرات جديدة ورحلات جديدة وآفاقًا جديدة.', etat: 'الحالة', hangar: 'قيد الصيانة', retour: 'العودة', bientot: 'قريبًا', suivi: 'لا يلزمك فعل شيء', seul: 'تُفتح الصفحة من تلقاء نفسها', acces: 'دخول المسؤول', image: 'طائرة ركاب عند شروق الشمس وصاروخ على منصة الإطلاق' },
};
const miroir = (e: ReactNode) => [1, -1].map((s) => <g key={s} transform={`scale(${s} 1)`}>{e}</g>);

/** Avion vu de face ; origine : axe du fuselage, au sol. */
function Avion() {
  return (
    <g>
      <path d="M-5 -222 L-2.5 -392 Q0 -398 2.5 -392 L5 -222Z" className="mt-derive" />
      {miroir(<>
        <path d="M30 -192 L176 -204 L177 -200 L30 -180Z" className="mt-aile2" />
        <path d="M48 -112 Q150 -122 262 -142 L452 -176 L455 -172 L266 -131 Q150 -100 44 -88Z" className="mt-aile" />
        <path d="M449 -175 Q461 -180 466 -216 L469 -216 Q468 -174 455 -170Z" className="mt-aile2" />
        <path d="M172 -128 L180 -94 L192 -94 L200 -131Z" className="mt-mat" />
        <circle cx="186" cy="-74" r="42" className="mt-nacelle" /><circle cx="186" cy="-74" r="36.5" className="mt-levre" /><circle cx="186" cy="-74" r="32" className="mt-trou" />
        <g transform="translate(186 -74)"><g className="mt-fan">{Array.from({ length: 18 }, (_, i) => <path key={i} d="M-1.5 -7Q4.5 -18 2.5 -31L-4 -30.5Q-.5 -18 -4.5 -6Z" transform={`rotate(${i * 20})`} />)}</g><circle r="8.5" className="mt-cone" /><path d="M-3 2a4 4 0 1 1 5 3" className="mt-spirale" /></g>
        <path d="M60 -86h9v56h-9z" className="mt-jambe" /><rect x="49" y="-34" width="13" height="34" rx="5" className="mt-pneu" /><rect x="67" y="-34" width="13" height="34" rx="5" className="mt-pneu" />
      </>)}
      <path d="M-3.5 -80h7v52h-7z" className="mt-jambe" /><rect x="-13" y="-27" width="10.5" height="27" rx="4.5" className="mt-pneu" /><rect x="2.5" y="-27" width="10.5" height="27" rx="4.5" className="mt-pneu" />
      <circle cx="-7" cy="-50" r="4.5" className="mt-phare" /><circle cx="7" cy="-50" r="4.5" className="mt-phare" />
      <ellipse cy="-98" rx="58" ry="26" className="mt-ventre" />
      <ellipse cy="-145" rx="72" ry="75" className="mt-fuselage" />
      <ellipse cy="-126" rx="37" ry="35" className="mt-radome" />
      {miroir(<><path d="M2 -186 L28 -183 L31 -164 L2 -166Z" className="mt-vitre" /><path d="M32 -182 L50 -174 L54 -157 L35 -163Z" className="mt-vitre" /><path d="M53 -171 L62 -160 L63 -149 L57 -156Z" className="mt-vitre" /><path d="M5 -183 L16 -182 L10 -168 L5 -168Z" className="mt-reflet" /></>)}
      <path d="M-70 -130 Q0 -104 70 -130" className="mt-filet" />
    </g>);
}
/** Fusée sur son pas de tir ; origine : au sol. Silhouette générique. */
function Fusee() {
  return (
    <g>
      <g className="mt-tour"><path d="M-62 0V-318M-40 0V-318M-62 -318H-40M-51 -318V-352" />{Array.from({ length: 13 }, (_, i) => <path key={i} d={`M-62 ${-i * 24.4}L-40 ${-(i + 1) * 24.4}M-40 ${-i * 24.4}L-62 ${-(i + 1) * 24.4}M-62 ${-i * 24.4}H-40`} />)}<path d="M-40 -232H-14M-40 -226H-14M-40 -142H-14M-40 -136H-14" /><path d="M84 0V-250M100 0V-250M84 -250H100M84 0L100 -62L84 -124L100 -186L84 -250" opacity=".55" /></g>
      <path d="M-72 0H104V8H-72Z" className="mt-socle" />
      <path d="M-26 -6V-104Q-26 -122 -20 -128Q-14 -122 -14 -104V-6ZM26 -6V-104Q26 -122 20 -128Q14 -122 14 -104V-6Z" className="mt-boost" />
      <path d="M-14 -4V-252Q-14 -292 0 -312Q14 -292 14 -252V-4Z" className="mt-fusee" /><path d="M-14 -210H14M-14 -96H14" className="mt-filet" /><path d="M-14 -4V-252Q-14 -292 0 -312Q-6 -290 -6 -252V-4Z" className="mt-jour" />
      <circle cx="-51" cy="-354" r="3.4" className="mt-feu" />
    </g>);
}
function Tableau({ titre }: { titre: string }) {
  const S = 640;   /* horizon */
  return (
    <svg className="mt-svg" viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMax slice" role="img" aria-label={titre}>
      <defs>
        <linearGradient id="mt-ciel" x1="0" y1="0" x2="0" y2="1"><stop offset="0" className="c0" /><stop offset=".45" className="c1" /><stop offset=".8" className="c2" /><stop offset="1" className="c3" /></linearGradient>
        <linearGradient id="mt-sol" x1="0" y1="0" x2="0" y2="1"><stop offset="0" className="s0" /><stop offset=".25" className="s1" /><stop offset="1" className="s2" /></linearGradient>
        <radialGradient id="mt-aube"><stop offset="0" className="a0" /><stop offset=".35" className="a1" /><stop offset="1" className="a2" /></radialGradient>
        <radialGradient id="mt-fus" cx=".36" cy=".24" r=".92"><stop offset="0" className="f0" /><stop offset=".5" className="f1" /><stop offset=".85" className="f2" /><stop offset="1" className="f3" /></radialGradient>
        <linearGradient id="mt-ail" x1="0" y1="0" x2="1" y2="0"><stop offset="0" className="f2" /><stop offset="1" className="f1" /></linearGradient>
        <linearGradient id="mt-or" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#f6e2a8" /><stop offset=".5" stopColor="#c79a45" /><stop offset="1" stopColor="#7d5a1e" /></linearGradient>
        <linearGradient id="mt-fond" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#fff" stopOpacity=".42" /><stop offset="1" stopColor="#fff" stopOpacity="0" /></linearGradient>
        <linearGradient id="mt-rai" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stopColor="#ffe9b8" stopOpacity=".34" /><stop offset="1" stopColor="#ffe9b8" stopOpacity="0" /></linearGradient>
        <mask id="mt-mq"><rect x="0" y="800" width="1600" height="190" fill="url(#mt-fond)" /></mask><filter id="mt-flou"><feGaussianBlur stdDeviation="2.2 5" /></filter><filter id="mt-doux" x="-50%" y="-300%" width="200%" height="700%"><feGaussianBlur stdDeviation="16 5" /></filter>
      </defs>
      <rect width="1600" height={S + 2} fill="url(#mt-ciel)" />
      <g className="mt-etoiles">{Array.from({ length: 90 }, (_, i) => { const a = (i * 137.5) % 360, x = (i * 211.7) % 1600, y = ((i * 89.3) % 400) * (0.35 + (a % 60) / 100); return <circle key={i} cx={x} cy={y} r={0.6 + (i % 5) * 0.28} opacity={0.25 + (i % 7) * 0.1} />; })}</g>
      <g className="mt-scene"><ellipse cx="990" cy={S} rx="760" ry="330" fill="url(#mt-aube)" className="mt-souffle" />
      <g className="mt-loin"><path d={`M-700 ${S}V608L-420 600L-200 614L0 612L90 606L190 616L330 600L470 614L640 606L800 615L1120 608L1300 598L1440 612L1600 604L1900 612L2300 606V${S}Z`} /></g>
      <g transform={`translate(1000 ${S})`}><path d="M-170 0L-20 -330L16 -330L-150 0Z" fill="url(#mt-rai)" /><path d="M190 0L18 -330L-14 -330L170 0Z" fill="url(#mt-rai)" /><Fusee /></g>
      <rect x="-700" y={S} width="3000" height={1000 - S} fill="url(#mt-sol)" />
      <ellipse cx="990" cy={S + 4} rx="520" ry="70" fill="url(#mt-aube)" opacity=".55" />
      <g className="mt-lignes"><path d={`M710 ${S}L330 1000M710 ${S}L1180 1000M710 ${S}L-500 1000M710 ${S}L2100 1000`} /><path d={`M709 ${S}L694 1000H758L712 ${S}Z`} className="mt-axe" /></g>
      <g className="mt-balises">{[0, 1, 2, 3, 4].map((i) => { const k = i / 4, y = S + 18 + k * k * 250; return <g key={i}><circle cx={700 - 130 - k * k * 620} cy={y} r={1.6 + 3 * k} /><circle cx={720 + 190 + k * k * 620} cy={y} r={1.6 + 3 * k} /></g>; })}</g>
      <g mask="url(#mt-mq)"><g transform="translate(710 800) scale(1 -.62)" filter="url(#mt-flou)"><Avion /></g></g>
      <g className="mt-ombre" filter="url(#mt-doux)"><ellipse cx="710" cy="801" rx="120" ry="7" /><ellipse cx="524" cy="804" rx="52" ry="4" /><ellipse cx="896" cy="804" rx="52" ry="4" /></g>
      <g transform="translate(710 800)"><Avion /></g></g>
    </svg>);
}
export type EtatMaintenance = { active: boolean; message?: string; retour?: string | null };
export function Maintenance({ etat, children, acces = '#/connexion' }: { etat: EtatMaintenance; children?: ReactNode; acces?: string | null }) {
  const [lang, t] = useLang(), x = TXT[lang];
  useEffect(() => { const a = document.title; document.title = 'COCKPIT SCHOOL · ' + x.hangar; return () => { document.title = a; }; }, [x]);
  const r = etat.retour ? new Date(etat.retour) : null, date = r && !isNaN(+r) ? new Intl.DateTimeFormat(LOCALE[lang], { weekday: 'long', day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' }).format(r) : x.bientot;
  return (
    <div className="shell mt-shell">
      <header className="top mt-top">
        <span className="brand"><Logo /><span className="brand-name"><span>COCKPIT</span> <em>SCHOOL</em></span></span>
        <div className="top-outils"><ThemeToggle /><DesignToggle /><SonToggle /></div>
      </header>
      <LangToggle />
      {children}
      <main className="mt" dir={dirOf(lang)}>
        <Tableau titre={x.image} />
        <div className="mt-texte">
          <p className="mt-haut" translate="no"><span>{x.haut[0]}</span><i aria-hidden="true" /><span>{x.haut[1]}</span></p>
          <h1>{x.titre}</h1>
          <p className="mt-p">{etat.message?.trim() || x.texte}</p>
        </div>
        <div className="mt-bas">
          <dl className="mt-carte">
            <div><dt>{x.etat}</dt><dd><i className="mt-voyant" aria-hidden="true" />{x.hangar}</dd></div>
            <div><dt>{x.retour}</dt><dd>{date}</dd></div>
            <div><dt>{x.suivi}</dt><dd>{x.seul}</dd></div>
          </dl>
          <p className="mt-pied"><span translate="no">COCKPIT SCHOOL · PLANE SIMULATOR</span>{acces && <a href={acces}>{x.acces}</a>}</p>
        </div>
      </main>
    </div>);
}
