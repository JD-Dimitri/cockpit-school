import { useEffect, useState } from 'react';
import { auth, useUser, type Inscrit, type Suggestion } from '../auth';
import { useLang } from '../i18n';
import { CodePage, Documentation } from './Documentation';
import { ReglageMaintenance } from '../components/MaintenanceAdmin';

/**
 * Espace administrateur (demande de l'auteur, 19/12/2026) : gérer le site, pas les élèves.
 * Seules trois données par compte : e-mail, prénom, date d'inscription. Ni progression, ni notes, ni résultats.
 * Maintenance (02/01/2027) : en tête de page. Modification du projet : prévue plus tard, annoncée comme telle, sans faux bouton.
 * L'accès est contrôlé par le serveur (/api/admin/… : ROLE_ADMIN).
 */
export function Admin({ vue, sous, cible }: { vue?: string; sous?: string; cible?: string }) {
  const user = useUser();
  const [lang] = useLang();
  const [list, setList] = useState<Inscrit[] | null>(null);
  const [err, setErr] = useState('');
  const [q, setQ] = useState('');
  const [sug, setSug] = useState<Suggestion[] | null>(null);
  useEffect(() => {
    if (vue || !user || user.demo || !user.admin) return;
    auth.eleves().then((r) => (r.ok ? setList(r.data.eleves) : setErr(r.status === 403 ? 'Espace réservé aux administrateurs.' : r.message)));
    auth.suggestions().then((r) => setSug(r.ok ? r.data.suggestions : []));
  }, [user, vue]);
  if (user && !user.admin) return <section className="page"><h1>Admin</h1><p>Espace réservé aux administrateurs.</p></section>;
  if (vue === 'documentation') return <Documentation vue={sous} cible={cible} />;
  const k = q.trim().toLowerCase();
  const seen = (list ?? []).filter((e) => !k || (e.email + ' ' + e.prenom).toLowerCase().includes(k));
  return (
    <section className="page admin">
      <h1>Admin</h1>
      <h2>Maintenance du site</h2>
      <ReglageMaintenance />
      <h2>Documentation</h2>
      <nav className="dev-o" aria-label="Documentation">
        <a href="#/admin/documentation">Comment ce projet a été réalisé ?</a>
        <a href="#/admin/documentation/cours">Cours développeur</a>
      </nav>
      <CodePage />
      <h2>Élèves inscrits</h2>
      <p className="crumb">E-mail, prénom et date d'inscription seulement. Le travail des élèves n'est pas visible ici.</p>
      {err && <p role="alert">{err}</p>}
      {user?.demo && <p>La liste des élèves est disponible sur le site en ligne, pas dans la version hors ligne.</p>}
      {!user?.demo && !err && !list && <p>Chargement…</p>}
      {list && (
        <>
          <label className="admin-q">Rechercher <input type="search" value={q} onChange={(e) => setQ(e.target.value)} /></label>
          <div className="admin-t">
            <table>
              <thead><tr><th>E-mail</th><th>Prénom</th><th>Date d'inscription</th></tr></thead>
              <tbody translate="no">
                {seen.map((e) => <tr key={e.email}><td>{e.email}</td><td>{e.prenom}</td><td>{new Date(e.inscrit).toLocaleDateString(lang)}</td></tr>)}
              </tbody>
            </table>
          </div>
          {!seen.length && <p>Aucun élève trouvé.</p>}
        </>
      )}
      {/* Espace suggestions des élèves (22/12/2026) : prénom, e-mail, nature, message. Aucune note. */}
      <h2>Suggestions des élèves</h2>
      {user?.demo && <p>Les suggestions arrivent sur le site en ligne (page Contact).</p>}
      {!user?.demo && !sug && <p>Chargement…</p>}
      {sug && !sug.length && <p>Aucune suggestion pour l'instant.</p>}
      {sug && sug.length > 0 && (
        <ul className="sg-list" translate="no">
          {sug.map((x, i) => <li key={i}><p className="sg-h"><b>{x.nature}</b> · {x.prenom} · <a href={'mailto:' + x.email}>{x.email}</a> · {new Date(x.date).toLocaleDateString(lang)}</p><p className="sg-m">{x.message}</p></li>)}
        </ul>
      )}
      <h2>Modifier le projet</h2>
      <p>À définir.</p>
    </section>
  );
}
