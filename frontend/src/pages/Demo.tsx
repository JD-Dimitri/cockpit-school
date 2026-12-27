// GO_PUBLIC_DEMO (auteur, 23/12/2026) : démonstration publique, sans compte.
// Contenu : présentation, aperçu 3D du poste de pilotage (moteur du simulateur, vol civil stable), extrait de cours,
// exemple de visite guidée. Aucune donnée personnelle ; aucune ressource réservée (Admin, Développeur, API) n'est ouverte.
// En ligne, le moteur n'est servi qu'aux comptes connectés (F41) : l'aperçu 3D fonctionne dans le build de démonstration
// (`node build.mjs --demo`), qui ne contient ni API ni compte.
import { Simulator } from './Simulator';

/** Actions autorisées dans la démonstration : vols civils stables uniquement (A320 JFK → Gander, Cessna 172 local). */
const DEMO_ACTIONS: Record<string, { action: string; titre: string }> = {
  cockpit: { action: 'go:a320:jfk-yqx:free', titre: 'Poste de pilotage A320 — vol libre' },
  visite: { action: 'go:a320:jfk-yqx:auto', titre: 'Visite guidée — vol A320 complet en mode automatique' },
  cessna: { action: 'go:c172:c172-local:guide', titre: 'Cessna 172 — tour de piste guidé' },
};

const AVERTISSEMENT =
  'Simulateur pédagogique en développement, sans certification aéronautique. Il ne remplace ni une école de pilotage, ni un instructeur, ni les documents officiels des avions.';

export function Demo({ vue }: { vue?: string }) {
  // visiteur anonyme : le moteur n'envoie rien au serveur (comptes rendus de vol, préférences)
  (window as unknown as { __PS_NO_API__?: boolean }).__PS_NO_API__ = true;
  const choix = vue ? DEMO_ACTIONS[vue] : undefined;
  if (choix) {
    return (
      <section className="demo-vol" aria-label={choix.titre}>
        <p className="demo-bandeau" role="note">
          <a href="#/demo">← Retour à la démonstration</a> <span className="demo-long">· {choix.titre} · {AVERTISSEMENT}</span><span className="demo-court">· Simulateur pédagogique, sans certification aéronautique</span>
        </p>
        <Simulator action={choix.action} />
      </section>
    );
  }
  return (
    <section className="page demo-page">
      <p className="wp-kicker">Cockpit School · Démonstration publique</p>
      <h1>COCKPIT SCHOOL — Découvrir l'aviation autrement</h1>
      <p className="lead">
        Comprendre comment vole un avion, de la préparation au sol jusqu'au parking d'arrivée : un simulateur pédagogique
        dans le navigateur, des cours et des vols guidés étape par étape. Cette démonstration est ouverte sans compte.
      </p>
      <p className="demo-avert" role="note"><b>⚠</b> {AVERTISSEMENT}</p>
      <p className="demo-cta">
        <a className="btn" href="#/demo/visite">▶ Lancer la démonstration</a>
      </p>

      <h2>Le poste de pilotage en 3D</h2>
      <div className="en-grid">
        <a className="card" href="#/demo/cockpit">
          <b>🛩 Poste de pilotage A320</b>
          <span>Instruments, écrans et vues (extérieure, cockpit, cabine). Le poste est interactif : souris ou doigt pour regarder autour de soi.</span>
        </a>
        <a className="card" href="#/demo/visite">
          <b>🧭 Visite guidée</b>
          <span>Vol simulé New York → Paris, première partie jusqu'à l'escale de Gander, en mode automatique : chaque étape est annoncée et expliquée, du roulage à l'atterrissage.</span>
        </a>
        <a className="card" href="#/demo/cessna">
          <b>✈ Cessna 172</b>
          <span>Le tour de piste d'un avion école, guidé action par action, pour commencer simplement.</span>
        </a>
      </div>

      <h2>Extrait de cours : les quatre forces du vol</h2>
      <div className="demo-cours">
        <p>
          En vol, quatre forces s'exercent sur l'avion. La <b>portance</b>, produite par l'aile, s'oppose au <b>poids</b>.
          La <b>traction</b> (ou poussée) du moteur s'oppose à la <b>traînée</b>, la résistance de l'air.
        </p>
        <p>
          En palier à vitesse constante, ces forces s'équilibrent deux à deux. La portance vaut
          <code> L = ½ · ρ · V² · S · C<sub>L</sub></code> : elle augmente avec le carré de la vitesse, ce qui explique qu'un avion
          lent doive voler avec une incidence plus forte.
        </p>
        <p className="demo-note">Dans le cours complet : exercices corrigés, schémas, et le même calcul refait dans le simulateur.</p>
      </div>

      <h2>Ce qui vous attend avec un compte</h2>
      <ul className="en-ol">
        <li>Les cours complets (matières du brevet, calculs, physique, médecine aéronautique), les QCM et le test de niveau.</li>
        <li>Tous les appareils et tous les vols, les scénarios de pannes et d'urgences.</li>
        <li>Votre profil pilote et votre espace suggestions. Aucune note : les exercices sont corrigés pour vous seul.</li>
      </ul>
      <p className="demo-note">
        Démonstration : données fictives uniquement, rien n'est enregistré. Les valeurs chiffrées du simulateur sont des ordres de grandeur, avec leur statut ([RÉFÉRENCÉ], [ESTIMÉ], [SIMULÉ]…).
      </p>
    </section>
  );
}
