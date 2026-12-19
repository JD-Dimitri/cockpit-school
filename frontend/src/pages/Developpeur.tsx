import { useEffect, useState } from 'react';
import { auth, useUser } from '../auth';
import { CoursDev } from './CoursDev';

/**
 * Espace Développeur (demande de l'auteur, 19/12/2026) : « Comment ce projet a été réalisé ? », auparavant dans l'espace Admin.
 * En ligne, le texte vient de /api/developpeur/doc (compte connecté). Version autonome : texte intégré au fichier.
 */
const Onglets = ({ vue }: { vue?: string }) => (
  <nav className="dev-o" aria-label="Développeur">
    <a href="#/developpeur" aria-current={vue !== 'cours' ? 'page' : undefined}>Comment ce projet a été réalisé ?</a>
    <a href="#/developpeur/cours" aria-current={vue === 'cours' ? 'page' : undefined}>Cours développeur</a>
  </nav>
);

export function Developpeur({ vue }: { vue?: string }) {
  const user = useUser();
  const [doc, setDoc] = useState<{ title: string; html: string } | null>(window.__PT_DEV_DOC__ ?? null);
  const [err, setErr] = useState('');
  useEffect(() => {
    if (doc || !user || user.demo) return;
    auth.devDoc().then((r) => (r.ok ? setDoc(r.data) : setErr(r.message)));
  }, [user]);
  useEffect(() => {
    // sommaire : ancres internes sans changer la route (#/developpeur)
    const onClick = (e: MouseEvent) => {
      const a = (e.target as HTMLElement).closest('a[data-to]') as HTMLAnchorElement | null;
      if (!a) return;
      e.preventDefault();
      document.getElementById(a.dataset.to!)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    };
    document.addEventListener('click', onClick);
    return () => document.removeEventListener('click', onClick);
  }, []);
  if (vue === 'cours') return <section className="page course dev-doc"><Onglets vue={vue} /><h1>Cours développeur</h1><div className="body"><CoursDev /></div></section>;
  if (err) return <section className="page"><h1>Développeur</h1><p role="alert">{err}</p></section>;
  if (!doc) return <p className="page">Chargement…</p>;
  return (
    <section className="page course dev-doc">
      <Onglets />
      <p className="crumb">Espace développeur · documentation</p>
      <h1>{doc.title}</h1>
      <article className="body" dangerouslySetInnerHTML={{ __html: doc.html }} />
    </section>
  );
}
