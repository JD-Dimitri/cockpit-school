import { ThemeToggle } from './components/ThemeToggle';
import { SonToggle } from './components/SonToggle';
import { Logo } from './components/Logo';
import { Epaulette } from './components/Epaulette';
import { DesignToggle } from './components/DesignToggle';
import './prefs';
import { useEffect, useState, type JSX } from 'react';
import { Login, Register, Forgot, Reset } from './pages/Account';
import { useUser, rememberNext } from './auth';
import { Welcome } from './pages/Welcome';
import { Entree } from './pages/Entree';
import { Contact } from './pages/Contact';
import { CalcDock } from './components/CalcDock';
import { CalcPanel } from './components/CalcPanel';
import { BackButton } from './components/BackButton';
import { useMaintenance } from './maintenance';
import { Maintenance } from './pages/Maintenance';
import { BandeauMaintenance } from './components/MaintenanceAdmin';
import { dirOf, useLang } from './i18n';
import { paresse } from './paresse';
import { LangToggle } from './components/LangToggle';
import { SiglesActifs, SiglesDeLaPage } from './components/Sigles';

// pages téléchargées à l'ouverture seulement (découpage du 27/12/2026)
const Simulator = paresse(() => import('./pages/Simulator'), 'Simulator');
const AircraftPage = paresse(() => import('./pages/Aircraft'), 'AircraftPage');
const Airports = paresse(() => import('./pages/Airports'), 'Airports');
const SimulateurIntro = paresse(() => import('./pages/SimulateurIntro'), 'SimulateurIntro');
const Courses = paresse(() => import('./pages/Courses'), 'Courses');
const PrintCourse = paresse(() => import('./pages/PrintCourse'), 'PrintCourse');
const Traffic = paresse(() => import('./pages/Traffic'), 'Traffic');
const Parcours = paresse(() => import('./pages/Parcours'), 'Parcours');
const Admin = paresse(() => import('./pages/Admin'), 'Admin');
const Demo = paresse(() => import('./pages/Demo'), 'Demo');
const Credits = paresse(() => import('./pages/Credits'), 'Credits');
const Equipe = paresse(() => import('./pages/Equipe'), 'Equipe');
const Profil = paresse(() => import('./pages/Profil'), 'Profil');

/** Menu (auteur, 01/01/2027) : LOGO · ENTRÉE · L'ÉQUIPE · COURS · SIMULATEUR · CONTACT · CONNEXION · thème. Le même pour tous : sans compte, COURS et SIMULATEUR mènent à la connexion, puis à la page voulue.
 *  Démo et Inscription : pied de page, accueil et page Connexion, en attendant la décision de l'auteur. ADMIN : pied de page. */
const MENU: [string, string, string?][] = [['', '#/', 'Entrée'], ['equipe', '#/equipe', "L'Équipe"], ['cours', '#/cours'], ['simulateur', '#/simulateur/presentation'], ['contact', '#/contact', 'Contact']];

const ROUTES = [
  // Menu (demande de l'auteur, 22/12/2026 21:45) : ENTRÉE · COURS · SIMULATEUR · CONTACT · CONNEXION ; ADMIN en pied de page.
  { path: '', label: 'Entrée', el: () => <Entree /> },
  { path: 'cours', label: 'Cours', el: (p: string[]) => <Courses part={p[0]} mod={p[1]} sec={p[2]} /> },
  { path: 'simulateur', label: 'Simulateur', el: (p: string[]) => (p[0] === 'presentation' ? <SimulateurIntro /> : <Simulator action={p[0]} />) },
  { path: 'contact', label: 'Contact', el: () => <Contact /> },
] as const;

/** Pages ouvertes sans compte (F41) : accueil public et pages du compte. Tout le reste demande une connexion. */
// 'demo' : démonstration publique sans compte (GO_PUBLIC_DEMO, 23/12/2026) — seules ses propres vues y sont ouvertes
const PUBLIC = new Set(['', 'demo', 'equipe', 'contact', 'credits', 'connexion', 'inscription', 'mot-de-passe-oublie', 'reinitialiser']);

/** Pages hors menu principal. */
const HIDDEN: Record<string, (p: string[]) => JSX.Element> = {
  connexion: () => <Login />,
  equipe: () => <Equipe />,
  inscription: () => <Register />,
  'mot-de-passe-oublie': () => <Forgot />,
  reinitialiser: (p) => <Reset token={p[0]} />,
  trafic: (p) => <Traffic apt={p[0]} />,
  // Appareils : retiré du menu (demande de l'auteur, 19/11 18:31 : redondant avec Parcours et l'écran de départ du simulateur) ;
  // la page reste ouverte par son adresse pour les liens existants.
  appareils: (p) => <AircraftPage id={p[0]} />,
  // Missions et Aéroports : retirés du menu aussi (demande de l'auteur, 19/11 18:36) ; pages gardées par leur adresse.
  // Missions et Vols réunis (auteur, 27/12/2026) : une seule page, deux adresses
  missions: () => <Parcours />,
  aeroports: (p) => <Airports code={p[0]} />,
  // Espace administrateur (20/11) : lien visible seulement pour un administrateur ; l'accès est contrôlé par le serveur.
  admin: (p) => <Admin vue={p[0]} sous={p[1]} cible={p.slice(2).join('/') || undefined} />,
  demo: (p) => <Demo vue={p[0]} />,
  // ancien accueil supprimé (auteur, 27/12/2026 17:54) : son adresse mène à ENTRÉE
  accueil: () => <Renvoi vers="#/" />,
  // crédits et licences : page publique, aussi dans la démonstration (obligation des licences)
  credits: () => <Credits />,
  // anciennes adresses de la documentation (avant le 24/12/2026) : renvoyées vers Admin → Documentation
  developpeur: (p) => <Renvoi vers={'#/admin/documentation' + (p[0] === 'cours' ? '/cours' : '')} />,
  profil: () => <div className="wrap"><Profil /></div>,
  // Parcours : retiré du menu (demande de l'auteur, 20/11 20:01) ; son contenu est dans le choix des aéronefs du simulateur.
  // La page reste ouverte par son adresse (liens existants, fiches des appareils).
  parcours: (p) => <Parcours mi={p[0]} ac={p[1]} />,
  // plus de page « Impression » à part : cette adresse ne sert qu'à fabriquer le PDF d'un cours précis
  imprimer: (p) => !p[0] ? <Renvoi vers="#/cours" /> : <PrintCourse part={p[0]} mod={p[1] === 'auto' ? undefined : p[1]} auto={p.includes('auto')} />,
};

/** Ouvre les parties repliées avant l'impression, puis les referme. */
function imprimerPage() {
  const D = [...document.querySelectorAll<HTMLDetailsElement>('main details:not([open])')]; D.forEach((d) => { d.open = true; });
  addEventListener('afterprint', () => D.forEach((d) => { d.open = false; }), { once: true }); setTimeout(() => print(), 250);
}

function Renvoi({ vers }: { vers: string }) {
  useEffect(() => location.replace(vers), [vers]);
  return <p className="page">Chargement…</p>;
}

/** Routage par ancre (#/cours/p1/avion) : fonctionne sans configuration serveur. */
function useRoute(): string[] {
  const read = () => location.hash.replace(/^#\/?/, '').split('/').filter(Boolean).map(decodeURIComponent);
  const [r, setR] = useState(read);
  useEffect(() => {
    const on = () => {
      setR(read());
      window.scrollTo(0, 0);
    };
    addEventListener('hashchange', on);
    return () => removeEventListener('hashchange', on);
  }, []);
  return r;
}

/** Version du site : à citer avec chaque erreur relevée. */
declare const __VERSION__: { n: string; code: string; date: string; modifie: boolean };
const versionTexte = () => { const v = __VERSION__; return `Version PRO${v.n ? ` n° ${v.n}${v.modifie ? '+' : ''}` : ''}${v.date ? ` du ${new Date(v.date).toLocaleString('fr-FR', { timeZone: 'Europe/Paris', dateStyle: 'short', timeStyle: 'short' })}` : ''}${v.code ? `, repère ${v.code}` : ''}`; };
/** Liens d'étude du pied de page. */
const PIED: [string, string][] = [['#/simulateur/intro', 'Introduction au projet'], ['#/simulateur/niveau', 'Test de niveau'], ['#/simulateur/acad', 'Académie'], ['#/simulateur/sys', 'Atelier des systèmes'], ['#/simulateur/qcm', 'QCM'], ['#/cours', 'Tous les cours']];

export function App() {
  const [head = '', ...rest] = useRoute();
  const user = useUser();
  // Build de démonstration publique : seule la démonstration est servie (pas d'API ni de compte dans ce build)
  const demoBuild = process.env.PS_DEMO_BUILD === '1';
  useEffect(() => { if (demoBuild && head !== 'demo' && head !== 'credits') location.replace('#/demo'); }, [demoBuild, head]);
  const open = PUBLIC.has(head);
  const guest = user === null;
  // Page réservée demandée sans être connecté : on la retient, puis on passe par la connexion.
  useEffect(() => {
    if (guest && !open) {
      rememberNext(location.hash);
      location.replace('#/connexion');
    }
  }, [guest, open, head]);
  const hidden = HIDDEN[head];
  const route = ROUTES.find((x) => x.path === head) ?? ROUTES[0];
  const [lang, t] = useLang();
  const [navOpen, setNavOpen] = useState(false), [calc, setCalc] = useState(false);
  useEffect(() => setNavOpen(false), [head]);
  useEffect(() => { if (!navOpen) return; const f = (e: KeyboardEvent) => { if (e.key === 'Escape') setNavOpen(false); }; addEventListener('keydown', f); return () => removeEventListener('keydown', f); }, [navOpen]);
  // « Le code d'une page » (Admin → Documentation) propose d'abord la dernière page ouverte hors de l'administration
  const adresse = [head, ...rest].join('/');
  useEffect(() => { if (user?.admin && head !== 'admin' && head !== 'developpeur') try { sessionStorage.setItem('ps-derniere-page', adresse); } catch { /* stockage refusé */ } }, [user, adresse]);
  const full = !!user && !hidden && route.path === 'simulateur' && rest[0] !== 'presentation';
  // vol de la démonstration publique : plein écran comme le simulateur, sans compte
  const demoVol = head === 'demo' && !!rest[0];
  const retour = head !== '' && head !== 'imprimer' && !full && !demoVol;
  const mt = useMaintenance(), chef = !!user?.admin;
  /* 02/01/2027 : sans la police étroite (Google bloqué, machine de contrôle), les onglets poussaient le haut-parleur sous le drapeau. L'en-tête ne se resserre que s'il déborde. */
  useEffect(() => {
    const h = document.querySelector<HTMLElement>('header.top');
    if (!h) return;
    const mesurer = () => {
      h.classList.remove('serre');
      const a = h.querySelector<HTMLElement>('nav a.acct'), d = document.querySelector('.lang-cur')?.getBoundingClientRect(), o = h.querySelector('.top-outils')?.getBoundingClientRect();
      if (innerWidth > 760 && (document.documentElement.scrollWidth > innerWidth || (a && a.scrollWidth > a.clientWidth + 1) || (d && o && o.width > 0 && d.left < o.right + 2))) h.classList.add('serre');
    };
    mesurer();
    addEventListener('resize', mesurer);
    let vivant = true;
    document.fonts?.ready.then(() => vivant && mesurer());
    return () => { vivant = false; removeEventListener('resize', mesurer); };
  });
  let body: JSX.Element;
  if (user === undefined) body = <p className="page">{t('loading')}</p>;
  else if (guest) body = head === '' ? <Entree /> : head === 'contact' ? <Contact /> : open && hidden ? hidden(rest) : <p className="page">{t('login.required')}</p>;
  else body = hidden ? hidden(rest) : route.el(rest);
  /* site en maintenance (auteur, 02/01/2027) : tout le site laisse place à la page, sauf la connexion (pour l'administrateur) et l'administrateur qui choisit d'y travailler */
  if (mt.etat.active && !demoBuild && head !== 'connexion' && !(chef && mt.passe)) return <Maintenance etat={mt.etat} acces={chef ? null : '#/connexion'}>{chef && <BandeauMaintenance lieu="page" />}</Maintenance>;
  return (
    <div className={full || demoVol ? 'shell full' : head === 'imprimer' ? 'shell printing' : 'shell'}>
      <header className={navOpen ? 'top menu-ouvert' : 'top'}>
        <a className="brand" href="#/">
          <Logo />
          <span className="brand-name">COCKPIT <em>SCHOOL</em></span>
          {/* sous-titre affiché par le thème 2 seulement */}
          <span className="brand-sub" aria-hidden="true">PLANE SIMULATOR</span>
        </a>
        <button type="button" className="nav-burger" aria-expanded={navOpen} aria-controls="nav-main" aria-label="Menu" onClick={() => setNavOpen(!navOpen)}><Epaulette ouvert={navOpen} /></button>
        <nav id="nav-main" className={navOpen ? 'open' : ''} aria-label={t('nav.aria')} onClick={() => setNavOpen(false)}>
          {/* téléphone (auteur, 22/12/2026 22:13) : thème et design sont dans le panneau du menu ; le haut-parleur aussi depuis l'image de l'auteur du 01/01/2027 16:02 (barres, nom, drapeau) */}
          <ThemeToggle className="ui-in-nav" />
          <DesignToggle className="ui-in-nav" />
          <span className="son-panneau" onClick={(e) => e.stopPropagation()}><SonToggle /></span>
          {demoBuild ? <a href="#/demo" aria-current="page">Démo</a> : MENU.map(([p, h, n]) => (
            <a key={p} href={h} aria-current={p === head ? 'page' : undefined}>{n ?? t(('nav.' + p) as 'nav.cours')}</a>
          ))}
          {/* header PC de l'auteur (01/01/2027 15:54) : CONNEXION est un onglet ; l'état du compte (élève, ou démonstration hors ligne) est affiché à part */}
          {!demoBuild && (!user || user.demo) && <a href="#/connexion" aria-current={head === 'connexion' ? 'page' : undefined}>{t('nav.login')}</a>}
          {!demoBuild && user && <a className="acct" href="#/connexion" aria-current={head === 'connexion' && !user.demo ? 'page' : undefined}>{'●'}<span className="acct-nom">{' ' + (user.demo ? t('demo.user') : user.name || user.email)}</span></a>}
        </nav>
        {/* outils à droite (auteur, 01/01/2027) : thème, design, haut-parleur, puis le drapeau (LangToggle, position fixe) */}
        <div className="top-outils"><ThemeToggle /><DesignToggle /><SonToggle /></div>
      </header>
      {/* téléphone (auteur, 26/12/2026 18:05) : la page est floue tant que le panneau du menu est ouvert ; la toucher le ferme */}
      {navOpen && <div className="nav-voile" aria-hidden="true" onClick={() => setNavOpen(false)} />}
      {/* sélecteur de langue hors de l'en-tête (position fixe) : reste accessible pendant le vol, quand l'en-tête est masqué (I18N-TOTAL) */}
      <LangToggle />
      {user && head !== 'imprimer' && <CalcDock space={head} />}
      {mt.etat.active && chef && mt.passe && !full && <BandeauMaintenance lieu="site" />}
      {user?.demo && !full && (
        <p className="demo" role="note" dir={dirOf(lang)}>{t('demo')}</p>
      )}
      {retour && <BackButton place="haut" />}
      <main id="contenu">{body}</main>
      <SiglesActifs />
      {/* PDF partout (auteur, 27/12/2026 17:54) : toute page s'imprime ou s'enregistre en PDF */}
      {user && !full && !demoVol && head !== 'imprimer' && <p className="pdf-page noprint"><button type="button" className="btn ghost" onClick={imprimerPage}>Imprimer cette page ou l'enregistrer en PDF</button></p>}
      {calc && <CalcPanel variant="cours" onClose={() => setCalc(false)} />}
      {retour && <BackButton place="bas" />}
      {!full && !demoVol && (
        <footer className="foot" dir={dirOf(lang)}>
          {/* liens d'étude (auteur, 26/12/2026 20:50) : ils étaient au milieu de la liste des aéronefs du simulateur */}
          <nav className="ft-liens" aria-label="Étudier">
            {user && PIED.map(([h, n]) => <a key={h} href={h}>{n}</a>)}
            {user && <button type="button" onClick={() => setCalc(true)}>Calculatrice et formules</button>}
            <SiglesDeLaPage />
            {user === null && !demoBuild && <><a href="#/demo">Démo</a><a href="#/inscription">{t('nav.signup')}</a></>}
            <a href="#/profil">Mon profil pilote</a>
            <a href="#/cours/sources">Sources</a>
            <a href="#/credits">Crédits et licences</a>
            {user?.admin && <a className="ft-admin" href="#/admin" aria-current={head === 'admin' ? 'page' : undefined}>{t('nav.admin')}</a>}
          </nav>
          <p>Rendu visuel optimal sur ordinateur. Sur téléphone, certaines fonctions ne sont pas proposées.</p>
          <p>{t('foot')}</p>
          <p className="ft-version">{versionTexte()}</p>
        </footer>
      )}
    </div>
  );
}
