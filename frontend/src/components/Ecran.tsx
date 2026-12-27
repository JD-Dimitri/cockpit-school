/** Avis « ordinateur ou téléphone » : le rendu est optimal sur ordinateur ; le site s'adapte au téléphone, et ce qui n'y est pas proposé est dit clairement. */
const L: [string, string, string][] = [
  ['Fenêtres côte à côte', 'La calculatrice, le convertisseur et l\'outil aviation se déplacent sur l\'écran.', 'Une seule fenêtre, en plein écran.'],
  ['Plafonnier et console', 'Ouverts en même temps.', 'L\'un après l\'autre.'],
  ['Pilotage', 'Clavier, souris ou manette de jeu.', 'Deux manches tactiles.'],
  ['Images 3D', 'Tous les détails.', 'Moins de nuages et de détails, pour rester fluide.'],
];
export function Ecran() {
  return <aside className="ecran">
    <p><b>Rendu visuel optimal sur ordinateur</b></p>
    <p>Le projet fonctionne aussi sur téléphone, mais certaines fonctions n'y sont pas proposées.</p>
    <details><summary>Voir les différences</summary>
      <dl>{L.map(([n, pc, tel]) => <div key={n}><dt>{n}</dt><dd><i>Ordinateur</i><span>{pc}</span></dd><dd><i>Téléphone</i><span>{tel}</span></dd></div>)}</dl>
    </details>
  </aside>;
}
