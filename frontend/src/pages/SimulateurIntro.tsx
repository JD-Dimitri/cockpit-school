/** Entrée du SIMULATEUR (auteur, 27/12/2026) : chaque partie présentée en deux phrases, puis « Choisir mon vol ». #/simulateur/presentation */
import { Ecran } from '../components/Ecran';
const L: [string, string, string][] = [
  ['#/parcours', '🗺 Vols et missions', 'Tous les vols : guidés, automatiques ou libres, et les scénarios de panne. Choisis un vol, puis l\'appareil.'],
  ['#/appareils', '✈ Aéronefs', 'Dix appareils : avions de ligne, avion d\'affaires, avion école, Rafale et hélicoptères. Chaque fiche donne ses chiffres et ses vues.'],
  ['#/aeroports', '🛬 Aéroports', 'Quinze aéroports et hélistations, avec leurs vraies pistes, leur vue aérienne et les vols qui y passent.'],
  ['#/trafic', '📡 Trafic réel', 'Les vrais avions qui volent en ce moment autour d\'un aéroport. Il faut une source branchée (récepteur ou service en ligne) : aucune ne l\'est par défaut.'],
  ['#/cours/plan', '📑 Documentation de vol', 'Ce que le pilote lit et calcule avant de partir : les étapes de ton vol et 23 documents.'],
  ['#/cours/vols', '🛩 Vols historiques', 'Les vols des pionniers, à regarder depuis leur place.'],
];
export function SimulateurIntro() {
  return <section className="page sim-intro">
    <p className="wp-kicker">Cockpit School · Simulateur</p>
    <h1>Prépare ton vol, puis décolle</h1>
    <p className="lead">Tu choisis un aéronef et un vol. Tu découvres l'aéroport, tu prépares les documents, tu fais le tour de l'avion, puis tu voles.</p>
    <p><a className="btn si-go" href="#/simulateur">Choisir mon vol</a></p>
    <Ecran />
    <ol className="si-et" aria-label="Déroulement d'un vol">{['Aéronef et vol', 'Aéroport vu du ciel', 'Salle de préparation', 'Visite de contrôle', 'Vol'].map((x) => <li key={x}>{x}</li>)}</ol>
    <h2>Ce que tu trouves ici</h2>
    <ul className="pc-ks">{L.map(([h, b, d]) => <li key={h} className="pc-k"><a href={h}><b>{b}</b><span>{d}</span></a></li>)}</ul>
  </section>;
}
