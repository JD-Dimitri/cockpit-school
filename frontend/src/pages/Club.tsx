// Du premier vol au club jusqu'à la ligne (Récupéré le 01/01/2027 depuis la version autonome du 31/12/2026.)
import { useState } from 'react';

const lire = (t: string, e: string) => {
  try {
    return localStorage.getItem(t) || e;
  } catch {
    return e;
  }
};
const AVIONS = [
  ['A', 'F-HVXA', '#1f4e9c'],
  ['B', 'F-HVXB', '#b3262b'],
  ['C', 'F-HVXC', '#1f7a45'],
];
const INSTRUCTEURS = [
  ['elise', 'Élise Marchand', 'Calme, explique tout deux fois.'],
  ['karim', 'Karim Delorme', 'Précis, adore les atterrissages.'],
  ['paul', 'Paul Vasseur', 'Ancien pilote de ligne, mille histoires.'],
];
const VOLS: [string, string, [string, string, string, string][]][] = [
  [
    'Découvrir',
    "Aucun âge, aucun papier : juste l'envie.",
    [
      ['vx-decouverte', 'Mon premier vol', 'Tu regardes. Gisors, Château-Gaillard, la Seine, puis retour.', 'auto'],
      ['vx-initiation', "Mon vol d'initiation", "Tu pilotes, l'instructeur garde les commandes à portée de main.", 'guide'],
    ],
  ],
  [
    'Le brevet de pilote privé',
    'Le PPL : dès 17 ans, 45 heures de vol au moins, dont 25 avec instructeur et 10 seul.',
    [
      ['vx-tdp', 'Le tour de piste', 'Décoller, tourner, se poser. Encore et encore.', 'guide'],
      ['vx-maniab', 'La maniabilité', 'Virages serrés et vol lent.', 'guide'],
      ['vx-panne', 'La panne de moteur', 'Vitesse, champ, cause, message.', 'guide'],
      ['vx-solo', 'Seul à bord', "L'instructeur descend. Un tour de piste. Dès 16 ans.", 'guide'],
      ['vx-nav', 'La navigation', 'Lyons-la-Forêt, Gournay-en-Bray, à la carte et à la montre.', 'guide'],
      ['vx-test', "L'épreuve blanche", "Un vol complet, comme le jour de l'examen.", 'guide'],
    ],
  ],
];
const LIGNE = [
  ['Gagner des heures', "Voyager, changer d'avion, voler de nuit. Beaucoup deviennent instructeurs."],
  ['La théorie ATPL', "Un grand programme d'examens écrits : droit, météo, navigation, performances, systèmes…", '#/cours/complements', 'Commencer par les compléments'],
  ['Pilote professionnel', 'La licence CPL, dès 18 ans, et le vol aux instruments, puis le bimoteur.', '#/cours/reglementation/pilote', 'Voir les minimums'],
  ['Travailler à deux', 'Le MCC : apprendre à partager le poste et à se corriger sans se vexer.'],
  ['Sur un avion de ligne', "La qualification de type, en simulateur. Ici, tu peux essayer l'A320.", '#/simulateur/go:a320:full-fw:guide', "Voler sur l'A320"],
  ["L'ATPL complet", '1 500 heures, dont 500 en équipage, et 21 ans : tu peux devenir commandant.', '#/simulateur/go:b777:full-777-af:guide', 'Voler sur le 777'],
];

export function Club() {
  let [t, e] = useState(() => lire('ps-vx-av', 'A')),
    [a, r] = useState(() => lire('ps-vx-fi', 'elise')),
    n: Record<string, number> = {};
  try {
    n = JSON.parse(lire('ps-vx-fait', '{}'));
  } catch {}
  let i = (o: string, s: string, l: (v: string) => void) => {
    l(s);
    try {
      localStorage.setItem(o, s);
    } catch {}
  };
  return (
    <section className="page cl">
      <p className="crumb">
        <a href="#/cours">Cours</a>
        {' › Du premier vol à la ligne'}
      </p>
      <h1>Du premier vol à la ligne</h1>
      <p className="lead">Tout commence sur l'herbe, à Étrépagny, dans le Vexin normand. Tu montes comme passager. Un jour, tu poses un avion de ligne.</p>
      <div className="cl-ch">
        <fieldset>
          <legend>Ton avion</legend>
          {AVIONS.map(([o, s, l]) => (
            <label key={o}>
              <input type="radio" name="av" checked={t === o} onChange={() => i('ps-vx-av', o, e)} />
              <i style={{ background: l }} aria-hidden="true" />
              {'Cessna 172 '}
              {s}
            </label>
          ))}
        </fieldset>
        <fieldset>
          <legend>Ton instructeur</legend>
          {INSTRUCTEURS.map(([o, s, l]) => (
            <label key={o}>
              <input type="radio" name="fi" checked={a === o} onChange={() => i('ps-vx-fi', o, r)} />
              <span>
                {s}
                <small>{l}</small>
              </span>
            </label>
          ))}
        </fieldset>
      </div>
      {VOLS.map(([o, s, l]) => (
        <section key={o}>
          <h2>{o}</h2>
          <p>{s}</p>
          <ol className="cl-l">
            {l.map(([u, c, p, d]) => (
              <li key={u}>
                <div>
                  <b>{c}</b>
                  <span>{p}</span>
                  {n[u] ? (
                    <small>
                      {'Fait '}
                      {n[u]}
                      {' fois'}
                    </small>
                  ) : null}
                </div>
                <a className="btn" href={`#/simulateur/go:c172:${u}:${d}`}>
                  Monter à bord
                </a>
              </li>
            ))}
          </ol>
        </section>
      ))}
      <section>
        <h2>Vers la ligne</h2>
        <p>Un Cessna ne suffit plus : la suite se passe dans une école agréée, puis en compagnie.</p>
        <ol className="cl-l">
          {LIGNE.map(([o, s, l, u]) => (
            <li key={o}>
              <div>
                <b>{o}</b>
                <span>{s}</span>
              </div>
              {l && (
                <a className="btn" href={l}>
                  {u}
                </a>
              )}
            </li>
          ))}
        </ol>
      </section>
      <p className="note">
        L'aérodrome d'Étrépagny existe. Les instructeurs, les immatriculations et les trois Cessna sont inventés : ce site n'a pas de lien avec l'aéroclub qui s'y trouve. La place du parking
        et des bâtiments est estimée. Pour un vrai vol : carte VAC du jour et accord du terrain.
      </p>
    </section>
  );
}
