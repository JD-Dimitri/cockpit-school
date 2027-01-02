/** « Voir la fiche détaillée de l'aéronef » (auteur, 28/12/2026) : le même bouton partout où l'on parle d'un appareil. `a` : identifiant du simulateur (a320…) ou du registre. */
export const BoutonFiche = ({ a }: { a: string }) => <a className="btn ghost fi-b" href={'#/cours/fiches/' + a}>Voir la fiche détaillée de l'aéronef</a>;
