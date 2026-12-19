/** Cours en deux parties (demande de l'auteur, 19/12/2026 22:56) : Cours aviation et Cours développeur. */
export function CoursOnglets({ actif }: { actif: 'aviation' | 'developpeur' }) {
  return (
    <nav className="dev-o cours-o" aria-label="Cours">
      <a href="#/cours" aria-current={actif === 'aviation' ? 'page' : undefined}>Cours aviation</a>
      <a href="#/cours/developpeur" aria-current={actif === 'developpeur' ? 'page' : undefined}>Cours développeur</a>
    </nav>
  );
}
