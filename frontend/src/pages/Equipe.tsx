// L'ÉQUIPE (menu de l'auteur, 01/01/2027) : le projet, puis ceux qui le font. Aucun membre, aucune qualification n'est inventé : la liste reste vide tant que l'auteur ne l'a pas donnée.
const MEMBRES: { nom: string; role: string; texte: string }[] = [];

export function Equipe() {
  return (
    <section className="page eq">
      <h1>L'Équipe</h1>
      <p className="lead">Cockpit School aide à comprendre comment vole vraiment un avion, du dossier de vol préparé au sol jusqu'au parking d'arrivée.</p>
      <h2>Le projet</h2>
      <p>Une école et un simulateur dans le même site. Tu apprends dans les cours, puis tu fais le geste dans le poste de pilotage.</p>
      <ul className="en-ol">
        <li><b>Dix appareils</b> : de l'avion d'aéroclub à l'avion de ligne, avec les hélicoptères et un avion de chasse.</li>
        <li><b>Des sources visibles</b> : les documents utilisés sont listés, avec leur lien. <a href="#/cours/sources">Voir les sources</a></li>
        <li><b>Un outil pour apprendre</b> : il ne remplace ni une école agréée, ni un instructeur, ni les manuels officiels.</li>
      </ul>
      <h2>Ceux qui le font</h2>
      {MEMBRES.length ? MEMBRES.map((m) => <article key={m.nom}><h3>{m.nom}</h3><p><b>{m.role}</b></p><p>{m.texte}</p></article>)
        : <p>La présentation de l'équipe arrive bientôt.</p>}
      <h2>Nous écrire</h2>
      <p>Une erreur dans un cours, une idée, une question ? <a href="#/contact">Ouvrir la page Contact</a></p>
    </section>
  );
}
