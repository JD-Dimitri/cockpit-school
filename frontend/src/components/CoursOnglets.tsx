import { useState } from 'react';
import { CalcPanel } from './CalcPanel';
import { ONGLETS, OUTILS } from '../cours/organisation';
/** Outils, puis matières, en tête du COURS (27/12/2026) : même ordre que l'accueil (cours/organisation.ts). */
export function MatieresOnglets() {
  const [calc, setCalc] = useState(false), ici = location.hash.split('?')[0];
  const L = ([h, l]: [string, string]) => <a key={h} href={h} aria-current={ici === h ? 'page' : undefined}>{l}</a>;
  return <>
    <nav className="mat-o outils" aria-label="Outils"><button type="button" onClick={() => setCalc(true)}>🧮 Calculatrice et formules</button>{OUTILS.map(L)}</nav>
    <details className="mat-d"><summary>Aller à une matière</summary><nav className="mat-o" aria-label="Matières">{ONGLETS.map(L)}</nav></details>
    {calc && <CalcPanel variant="cours" onClose={() => setCalc(false)} />}
  </>;
}
