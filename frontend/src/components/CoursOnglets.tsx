import { useState } from 'react';
import { CalcPanel } from './CalcPanel';
/** Onglets des matières officielles en tête du COURS (demande de l'auteur, 24/12/2026 11:53) : remplacent les boutons
 *  rouges qui s'empilaient en haut des parties et des modules. */
const MATIERES: [string, string][] = [
  ['#/cours/documentaire', '📑 Parcours documentaire'],
  ['#/cours/plan', '🛫 Plan de vol'],
  ['#/cours/tour', '🗼 Tour de contrôle'],
  ['#/cours/ecoute', '🎧 Communications'],
  ['#/cours/aeronef', '✈ L\'aéronef'],
  ['#/cours/maths', '📐 Mathématiques'],
  ['#/cours/physique', '⚛ Physique du vol'],
  ['#/cours/calculs', '📘 Calculs du pilote'],
  ['#/cours/meteo', '☁ Météorologie'],
  ['#/cours/geologie', '🪨 Géologie'],
  ['#/cours/medical', '🩺 Médecine aéronautique'],
  ['#/cours/anatomie', '🫀 Pilote et anatomie'],
  ['#/cours/extreme', '🧊 Corps en milieu extrême'],
  ['#/cours/documents', '📄 Documents du pilote'],
  ['#/cours/histoire', '🕰 History'],
];
export function MatieresOnglets() {
  const [calc, setCalc] = useState(false);
  const ici = location.hash.split('?')[0];
  return (
    <nav className="mat-o" aria-label="Matières">
      {MATIERES.map(([h, l]) => <a key={h} href={h} aria-current={ici === h ? 'page' : undefined}>{l}</a>)}
      <button type="button" onClick={() => setCalc(true)}>🧮 Calculatrice</button>
      {calc && <CalcPanel variant="cours" onClose={() => setCalc(false)} />}
    </nav>
  );
}
