import { useEffect, useState } from 'react';
import { auth, useUser } from '../auth';
import { CoursDev } from './CoursDev';
import { htmlPropre } from '../securite';

/**
 * Admin → Documentation (demande de l'auteur, 24/12/2026 19:01 : « intégrer les cours du développeur dans Documentation dans Admin et garder
 * dans COURS uniquement les cours aviation »). Deux onglets : « Comment ce projet a été réalisé ? » et « Cours développeur ».
 * Réservé aux administrateurs : le serveur refuse /api/developpeur/… aux autres comptes (security.yaml). Version autonome : contenu intégré.
 */
/** 25/12/2026 11:20 : « Le code de cette page » quitte le pied de page ; on choisit ici la page dont on veut voir le code. */
const PAGES: [string, string][] = [['', 'Accueil'], ['simulateur', 'Simulateur'], ['cours', 'Cours'], ['profil', 'Mon profil pilote'], ['appareils', 'Aéronefs'], ['missions', 'Missions'], ['aeroports', 'Aéroports'], ['connexion', 'Connexion'], ['inscription', 'Inscription'], ['contact', 'Contact'], ['demo', 'Démonstration'], ['admin', 'Administration']];
export function CodePage() {
  let der: string | null = null;
  try { der = sessionStorage.getItem('ps-derniere-page'); } catch { /* stockage refusé */ }
  const vers = (p: string) => '#/admin/documentation/cours/' + encodeURIComponent('page:' + p);
  return (
    <p className="dev-page">
      <label>Le code d'une page <select value="?" onChange={(e) => { location.hash = vers(e.target.value); }}>
        <option value="?" disabled>Choisir une page</option>
        {PAGES.map(([p, n]) => <option key={p} value={p}>{n}</option>)}
      </select></label>
      {der !== null && <> <a className="dev-der" href={vers(der)}>Le code de la dernière page ouverte (#/{der})</a></>}
    </p>
  );
}
const Onglets = ({ vue }: { vue?: string }) => (
  <nav className="dev-o" aria-label="Documentation">
    <a href="#/admin">← Admin</a>
    <a href="#/admin/documentation" aria-current={vue !== 'cours' ? 'page' : undefined}>Comment ce projet a été réalisé ?</a>
    <a href="#/admin/documentation/cours" aria-current={vue === 'cours' ? 'page' : undefined}>Cours développeur</a>
  </nav>
);

export function Documentation({ vue, cible }: { vue?: string; cible?: string }) {
  const user = useUser();
  const [doc, setDoc] = useState<{ title: string; html: string } | null>(window.__PT_DEV_DOC__ ?? null);
  const [err, setErr] = useState('');
  useEffect(() => {
    if (vue === 'cours' || doc || !user || user.demo) return;
    auth.devDoc().then((r) => (r.ok ? setDoc(r.data) : setErr(r.message)));
  }, [user, vue]);
  useEffect(() => {
    // sommaire : ancres internes sans changer la route (#/admin/documentation)
    const onClick = (e: MouseEvent) => {
      const a = (e.target as HTMLElement).closest('a[data-to]') as HTMLAnchorElement | null;
      if (!a) return;
      e.preventDefault();
      document.getElementById(a.dataset.to!)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    };
    document.addEventListener('click', onClick);
    return () => document.removeEventListener('click', onClick);
  }, []);
  if (vue === 'cours') return <section className="page course dev-doc"><Onglets vue={vue} /><h1>Cours développeur</h1><CodePage /><div className="body"><CoursDev cible={cible} /></div></section>;
  if (err) return <section className="page"><h1>Documentation</h1><p role="alert">{err}</p></section>;
  if (!doc) return <p className="page">Chargement…</p>;
  return (
    <section className="page course dev-doc">
      <Onglets />
      <p className="crumb">Admin · Documentation</p>
      <h1>{doc.title}</h1>
      <article className="body" dangerouslySetInnerHTML={htmlPropre(doc.html)} />
    </section>
  );
}
