import { useState } from 'react';
import { CalcPanel } from './CalcPanel';
/** Cours en deux parties (demande de l'auteur, 19/12/2026 22:56) : Cours aviation et Cours développeur. */
export function CoursOnglets({ actif }: { actif: 'aviation' | 'developpeur' }) {
  return (
    <nav className="dev-o cours-o" aria-label="Cours">
      <a href="#/cours" aria-current={actif === 'aviation' ? 'page' : undefined}>Cours aviation</a>
      <a href="#/cours/developpeur" aria-current={actif === 'developpeur' ? 'page' : undefined}>Cours développeur</a>
    </nav>
  );
}

/** Onglets des matières officielles en tête du COURS (demande de l'auteur, 24/12/2026 11:53) : remplacent les boutons
 *  rouges qui s'empilaient en haut des parties et des modules. */
const MATIERES: [string, string][] = [
  ['#/cours/maths', '📐 Mathématiques'],
  ['#/cours/physique', '⚛ Physique du vol'],
  ['#/cours/calculs', '📘 Calculs du pilote'],
  ['#/cours/meteo', '☁ Météorologie'],
  ['#/cours/geologie', '🪨 Géologie'],
  ['#/cours/medical', '🩺 Médecine aéronautique'],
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
