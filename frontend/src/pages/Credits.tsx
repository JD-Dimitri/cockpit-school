// CRÉDITS ET LICENCES (auteur, 27/12/2026 13:11) : toutes les ressources externes du projet, page publique.
// Le registre est src/credits.json ; tests/credits.mjs refuse toute ressource qui n'y est pas déclarée.
import D from '../credits.json';

const CAT: [string, string][] = [['3d', 'Modèles 3D et animations'], ['cartes', 'Cartes, relief et photos aériennes'], ['donnees', 'Données'], ['images', 'Images et vidéos'], ['code', 'Logiciels et polices']];
const VENTE: Record<string, [string, string]> = { ok: ['Usage commercial permis', 'cr-ok'], cond: ['Permis sous conditions', 'cr-cond'], verif: ['À vérifier', 'cr-verif'], non: ['Non permis en l\'état', 'cr-non'] };
const ETAT: Record<string, string> = { ligne: 'chargé en ligne, non copié', prepa: 'pas encore dans le projet', coupe: 'désactivé' };
const L = ({ href, children }: { href: string; children: string }) => href ? <a href={href} target="_blank" rel="noopener noreferrer">{children}</a> : <>{children}</>;

export function Credits() {
  const n = (k: string) => D.ressources.filter((r) => r.commercial === k).length;
  return (
    <article className="page credits">
      <h1>Crédits et licences</h1>
      <p className="lead">COCKPIT SCHOOL s'appuie sur le travail d'autres personnes. Voici chaque ressource externe, son auteur, sa licence et ses conditions.</p>
      <p className="note">Relevé du {D.releve.split('-').reverse().join('/')}. Ce relevé est un travail de vérification, pas un avis juridique.</p>
      <ul className="cr-bilan">
        {Object.entries(VENTE).map(([k, [t, c]]) => <li key={k} className={c}><b>{n(k)}</b> {t.toLowerCase()}</li>)}
      </ul>
      {CAT.map(([k, titre]) => (
        <section key={k} aria-labelledby={'cr-' + k}>
          <h2 id={'cr-' + k}>{titre}</h2>
          {D.ressources.filter((r) => r.cat === k).map((r) => (
            <div className="cr-r" key={r.nom}>
              <h3><L href={r.source}>{r.nom}</L></h3>
              <p className="cr-a">{r.auteur}</p>
              <p><span className={'cr-v ' + VENTE[r.commercial][1]}>{VENTE[r.commercial][0]}</span> <L href={r.lien}>{r.licence}</L></p>
              <p>{r.usage}{ETAT[r.etat] ? ` (${ETAT[r.etat]})` : ''}.</p>
              {r.condition && <p className="cr-c">{r.condition}</p>}
            </div>
          ))}
        </section>
      ))}
      <section aria-labelledby="cr-photos">
        <h2 id="cr-photos">Photographies de Wikimedia Commons</h2>
        <p>{D.photos.length} photos, toutes recadrées ou réduites. Les licences CC BY et CC BY-SA permettent l'usage commercial : il faut citer l'auteur et la licence. Une photo CC BY-SA modifiée garde la même licence.</p>
        <ul className="cr-ph">
          {D.photos.map((p) => <li key={p.page}><L href={p.page}>{p.titre}</L><br />{p.auteur} · {p.licence} · {p.ou}</li>)}
        </ul>
      </section>
      <section aria-labelledby="cr-marques">
        <h2 id="cr-marques">Marques</h2>
        <p>Airbus, Boeing, Dassault, Learjet, Cessna, Robinson, Sikorsky et les autres noms cités appartiennent à leurs propriétaires. Ils servent à nommer les appareils étudiés. COCKPIT SCHOOL n'est ni affilié à ces entreprises, ni approuvé par elles.</p>
      </section>
    </article>
  );
}
