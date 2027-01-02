/** Bases de lancement : Centre spatial guyanais (Kourou) et Centre spatial Kennedy (NASA), auteur, 02/01/2027 12:27.
 *  #/cours/bases · #/cours/bases/<kourou|kennedy>. Chaque chiffre a sa source ; le dessin à l'échelle ne reprend aucune image. */
type B = { id: string; n: string; lieu: string; intro: string; faits: [string, string][]; etapes: [string, string][]; fusees: [string, string][]; src: [string, string][] };
const BASES: B[] = [
  { id: 'kourou', n: 'Centre spatial guyanais, Kourou', lieu: 'Guyane, France', intro: 'Le port spatial de l\'Europe. Il est proche de l\'équateur : la Terre y tourne plus vite et donne plus d\'élan à la fusée.',
    faits: [['Latitude', '5° nord, à 500 km de l\'équateur'], ['Superficie', '660 km²'], ['Ouverture sur l\'océan', '140°'], ['Premier vol d\'Ariane 1', '24 décembre 1979'], ['Premier vol d\'Ariane 6', '9 juillet 2024'], ['Ensemble de lancement ELA-4 (Ariane 6)', '170 ha, à 4 km de celui d\'Ariane 5'], ['Portique mobile', '89 m de haut, 58 × 56 m, 16 niveaux, plus de 8 000 t'], ['Conduits des gaz (carneaux)', '180 m de long, 20 m de large et de haut'], ['Château d\'eau', '90 m de haut, réservoir de 1 200 m³'], ['Salle de lancement', 'à 5 km environ du pas de tir, murs de 1 m d\'épaisseur']],
    etapes: [['Arrivée', 'Le bateau Canopée livre les étages au port de Pariacabo, puis ils partent par la route.'], ['Assemblage à l\'horizontale', 'Le corps central d\'Ariane 6 est assemblé couché, puis redressé sur le pas de tir.'], ['Dans le portique', 'Les 2 ou 4 propulseurs d\'appoint sont fixés, puis la coiffe avec le satellite.'], ['Retrait du portique', 'Quelques heures avant le départ, il recule d\'environ 120 m.'], ['Remplissage et lancement', 'Les réservoirs sont remplis, puis le départ est commandé depuis la salle de lancement.']],
    fusees: [['arianespace-ariane-1', 'Ariane 1'], ['arianespace-ariane-4', 'Ariane 4'], ['arianespace-ariane-5', 'Ariane 5'], ['arianespace-ariane-62', 'Ariane 62'], ['arianespace-ariane-64', 'Ariane 64'], ['arianespace-vega', 'Vega'], ['arianespace-vega-c', 'Vega-C']],
    src: [['CNES, Le Centre spatial guyanais', 'https://cnes.fr/node/659'], ['CNES, Assemblage et lancement d\'Ariane 6', 'https://cnes.fr/projets/ariane-6/assemblage-lancement'], ['CNES, Le portique mobile de l\'ELA-4', 'https://cnes.fr/index%2Ephp/actualites/lanceurs-portique-mobile-geant-metallique-de-lela-4'], ['CNES, Ariane 6 en détails', 'https://cnes.fr/projets/ariane-6/en-details'], ['ESA, Ariane 6, the launch zone', 'https://esa.int/Enabling_Support/Space_Transportation/Ariane/Ariane_6_the_launch_zone'], ['Futura, le pas de tir d\'Ariane 6', 'https://www.futura-sciences.com/sciences/actualites/ariane-6-ariane-6-construction-pas-tir-chiffres-68195/']] },
  { id: 'kennedy', n: 'Centre spatial Kennedy, NASA', lieu: 'Floride, États-Unis', intro: 'Le départ des missions Apollo, des navettes spatiales et d\'Artemis. Les fusées y sont assemblées debout, dans un bâtiment géant, puis roulées jusqu\'au pas de tir.',
    faits: [['Bâtiment d\'assemblage (VAB)', '3 664 883 m³, l\'un des plus grands du monde par le volume'], ['Du VAB au pas de tir 39A', '3,5 miles (5,6 km)'], ['Du VAB au pas de tir 39B', '4,2 miles (6,8 km)'], ['Transport', 'deux transporteurs à chenilles'], ['Piste des navettes', 'orientation 15/33, 15 000 ft (4 572 m)'], ['Première navette spatiale', '12 avril 1981, pas de tir 39A'], ['Pas de tir 39A aujourd\'hui', 'loué par SpaceX pour Falcon 9 et Falcon Heavy'], ['Artemis I (fusée SLS)', '16 novembre 2022']],
    etapes: [['Assemblage debout', 'Les étages sont empilés dans une baie haute du VAB, avec des ponts roulants et des plateformes.'], ['Le roulage', 'Un transporteur à chenilles porte la plateforme et la fusée entière jusqu\'au pas de tir.'], ['Sur le pas de tir', 'Derniers contrôles, accès de l\'équipage par un bras, remplissage des réservoirs.'], ['Lancement', 'Le centre de contrôle du lancement est à côté du VAB.'], ['Retour d\'une navette', 'Elle se posait sans moteur sur la piste 15 ou 33, puis un tracteur la ramenait à son atelier.']],
    fusees: [['nasa-saturn-v', 'Saturn V'], ['nasa-et-rockwell-navette-spatiale', 'Navette spatiale'], ['nasa-sls-block-1', 'SLS Block 1'], ['spacex-falcon-9', 'Falcon 9'], ['spacex-falcon-heavy', 'Falcon Heavy']],
    src: [['NASA, Vehicle Assembly Building, 2012', 'https://www.nasa.gov/wp-content/uploads/2019/08/718659main_vab.pdf'], ['NASA, Vehicle Assembly Building, 2019', 'https://www.nasa.gov/wp-content/uploads/2018/06/vabfactsheet_mar2019.pdf'], ['NASA, Installations du centre Kennedy', 'https://www.nasa.gov/kennedy/partnerships/kscphysicalassets/'], ['NASA, Orbiter Processing', 'https://www.nasa.gov/sites/default/files/167429main_OrbiterProcessing08.pdf'], ['NASA, Countdown', 'https://www3.nasa.gov/centers/kennedy/pdf/146694main_Countdown2003a.pdf'], ['Wikipédia, Launch Complex 39', 'https://www.wikipedia.org/wiki/LC_39'], ['Wikiwand, Vehicle Assembly Building', 'https://wikiwand.com/en/articles/Vehicle_Assembly_Building']] },
];
/* hauteurs : mêmes sources que les fiches (tools/registre/caracteristiques.json) ; largeurs en mètres */
const TAILLES: [string, number, number, number][] = [['Vega-C', 35, 3.4, 0], ['Ariane 64', 62, 5.4, 2], ['Falcon 9', 70, 3.7, 0], ['SLS', 98, 8.4, 2], ['Saturn V', 111, 10.1, 0], ['Starship', 124, 9, 0]];
function Echelle() {
  const pas = 46, H = 132;
  return (
    <figure className="bl-e" tabIndex={0}>
      <svg viewBox={`-26 -6 ${pas * 6 + 30} ${H + 20}`} role="img" aria-label="Six fusées dessinées à la même échelle, de Vega-C, 35 mètres, à Starship, 124 mètres">
        {[0, 50, 100].map((y) => <g key={y}><line x1="0" x2={pas * 6} y1={H - y} y2={H - y} className="bl-g" /><text x="-3" y={H - y + 2} textAnchor="end">{y} m</text></g>)}
        {TAILLES.map(([n, h, w, b], i) => { const x = pas * i + pas / 2; return (
          <g key={n}>
            {b > 0 && [-1, 1].map((s) => <path key={s} className="bl-b" d={`M${x + s * (w / 2 + 1.9) - 1.7} ${H}v${-h * 0.36}q1.7 -5 3.4 0V${H}z`} />)}
            <path className="bl-f" d={`M${x - w / 2} ${H}V${H - h + w * 1.6}Q${x - w / 2} ${H - h + w * 0.5} ${x} ${H - h}Q${x + w / 2} ${H - h + w * 0.5} ${x + w / 2} ${H - h + w * 1.6}V${H}z`} />
            <text x={x} y={H + 7} textAnchor="middle">{n}</text><text x={x} y={H + 13} textAnchor="middle" className="bl-m">{h} m</text>
          </g>); })}
      </svg>
      <figcaption>Hauteurs à l'échelle. Formes simplifiées. Largeurs de SLS et Saturn V [À CONFIRMER].</figcaption>
    </figure>);
}
export function Bases({ id }: { id?: string }) {
  const b = BASES.find((x) => x.id === id);
  if (!b) return (
    <section className="page bl">
      <p className="crumb"><a href="#/cours">Cours</a> › Bases de lancement</p>
      <h1>Bases de lancement</h1>
      <p className="lead">D'où partent les fusées, et comment on les prépare.</p>
      <ul className="bl-l">{BASES.map((x) => <li key={x.id}><a href={'#/cours/bases/' + x.id}><b>{x.n}</b><small>{x.lieu}</small></a></li>)}</ul>
      <h2>Les fusées à la même échelle</h2><Echelle />
      <p className="note">Ces bases se lisent ici ; elles ne sont pas encore en 3D dans le simulateur, et aucune fusée n'y est pilotable. <a href="#/cours/aeronefs">Toutes les fiches des fusées, satellites et drones</a></p>
    </section>);
  return (
    <article className="page bl">
      <p className="crumb"><a href="#/cours">Cours</a> › <a href="#/cours/bases">Bases de lancement</a></p>
      <h1>{b.n}</h1><p className="lead">{b.intro}</p>
      <h2>En chiffres</h2><table className="kv"><tbody>{b.faits.map(([x, y]) => <tr key={x}><th scope="row">{x}</th><td>{y}</td></tr>)}</tbody></table>
      <h2>De l'arrivée au départ</h2><ol className="bl-o">{b.etapes.map(([x, y]) => <li key={x}><b>{x}.</b> {y}</li>)}</ol>
      <h2>Ses fusées</h2><p className="bl-t">{b.fusees.map(([k, n]) => <a key={k} className="btn ghost" href={'#/cours/aeronefs/' + k}>{n}</a>)}</p>
      <h2>Sources</h2><ul>{b.src.map(([n, u]) => <li key={u}><a href={u} target="_blank" rel="noopener">{n}</a></li>)}</ul>
    </article>);
}
