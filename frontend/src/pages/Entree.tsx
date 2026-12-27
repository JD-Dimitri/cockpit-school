// ENTRÉE (demande de l'auteur, 22/12/2026 21:45) : première page du site, avec l'introduction au projet.
// Hors connexion, la présentation publique (création de compte, connexion) reste en tête.
import { useUser } from '../auth';
import { Welcome } from './Welcome';
import { IntroVideo } from '../components/IntroVideo';
import { Ecran } from '../components/Ecran';

export function Entree() {
  const user = useUser();
  return (
    <>
      {/* vidéo d'entrée (24/12/2026) : en tête de la page ENTRÉE, connecté ou non */}
      <div className="page entree-hero"><IntroVideo /></div>
      {user === null && <Welcome />}
      <section className="page entree">
        <p className="wp-kicker">Cockpit School · Entrée</p>
        <h1>Introduction au projet</h1>
        <p className="lead">Comprendre comment vole réellement un avion, du dossier de vol préparé au sol jusqu'au parking d'arrivée, sans simulateur coûteux ni cockpit. Le projet est pédagogique : faire découvrir le métier de pilote, donner les bases théoriques, et pourquoi pas faire naître des vocations.</p>
        <p><a className="pv-sim" href="#/cours/plan"><b>🛫 Ouvrir la documentation de vol</b><small>Comprendre tout le projet en suivant un vol, étape par étape</small></a></p>
        <div className="en-grid">
          <a className="card" href="#/cours"><b>📚 Cours</b><span>Test de niveau, Académie (commencer par le cours), Atelier des systèmes, QCM, Histoire de l'aviation (leçons des accidents), médecine aéronautique, calculs, physique, mathématiques.</span></a>
          <a className="card" href="#/simulateur/presentation"><b>✈ Simulateur</b><span>Dix appareils, vols guidés étape par étape, mode automatique pour regarder un vol entier, scénarios de pannes et d'urgences, reconstitutions.</span></a>
          <a className="card" href="#/contact"><b>✉ Contact</b><span>Votre espace suggestions : ce qu'il faut améliorer, ajouter ou supprimer.</span></a>
        </div>
        <Ecran />
        <h2>Un avant-goût</h2>
        <div className="en-grid">
          <a className="card" href="#/demo/cockpit"><b>Le poste de pilotage d'un A320</b><span>Regarde autour de toi et touche les commandes.</span></a>
          <a className="card" href="#/demo/visite"><b>Un vol de ligne commenté</b><span>L'A320 vole tout seul, chaque étape est expliquée.</span></a>
          <a className="card" href="#/demo/cessna"><b>Un tour de piste en Cessna 172</b><span>Ton premier vol, geste par geste.</span></a>
        </div>
        <h2>Comment étudier</h2>
        <ol className="en-ol">
          <li><b>Où en êtes-vous ?</b> Le test de niveau (dans COURS) indique par quoi commencer. Facultatif : il ne bloque rien.</li>
          <li><b>Découvrir</b> : lancez un vol en mode automatique et regardez le vol entier une première fois.</li>
          <li><b>Les bases</b> : Académie, en commençant par le cours ; vocabulaire, forces du vol, instruments.</li>
          <li><b>Piloter guidé</b> : refaites le vol en mode guidé, en réalisant vous-même chaque action (Cessna 172 pour commencer simplement, A320 pour le plus complet).</li>
          <li><b>La théorie et les calculs</b> : matières du brevet, Atelier des systèmes, cours de calculs.</li>
          <li><b>Les urgences</b> : scénarios de pannes, puis Histoire de l'aviation (ce que les accidents ont appris) et les QCM.</li>
        </ol>
        <h2>Ce que le projet n'est pas</h2>
        <p>Un simulateur certifié, un cours agréé ou un manuel de vol. Il ne remplace ni une école de pilotage, ni un instructeur, ni les documents officiels des avions. Les valeurs chiffrées sont des ordres de grandeur, avec leur statut ([RÉFÉRENCÉ], [CALCULÉ], [SIMULÉ]…).</p>
        <h2>Les règles du projet</h2>
        <ul className="en-ol">
          <li><b>Aucune note.</b> Le projet ne note pas les élèves. Les exercices et le test sont corrigés pour vous seul.</li>
          <li><b>Le minimum de données.</b> À l'inscription, on demande votre prénom et votre e-mail, rien de plus (et un mot de passe pour protéger votre compte).</li>
          <li><b>Votre avis compte.</b> Chaque élève dispose d'un espace suggestions : <a href="#/contact">Contact</a>.</li>
        </ul>
      </section>
    </>
  );
}
