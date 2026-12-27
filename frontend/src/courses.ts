/**
 * Les cours en trois cycles (F42, F43) :
 * - Cours 0 · Préparation scientifique (data/academy-0.json) : sciences utiles à l'aéronautique, 30 exercices par thème ;
 * - Cours I · Initiation (data/academy.json) : les cours de l'Académie d'origine ;
 * - Cours II · Confirmé (data/academy-2.json) : mêmes thèmes, niveau très difficile (théorie de niveau ATPL) ;
 * - Cours III · Sélection ENAC (data/academy-3.json) : le concours élève pilote de ligne EPL/S et des épreuves d'entraînement (02/12/2026) ;
 * - Cours IV · Le vol de A à Z (data/academy-4.json, généré par tools/cours_vol.py) : les étapes numérotées de 0 à 28, un chapitre par document
 *   et un chapitre par équipement, tous les sigles expliqués (07/12/2026).
 * - Cours V · Préparation scientifique officier (data/academy-5.json, généré par tools/cours_officier.py, 21/12/2026).
 * Un fichier absent (pas encore rédigé) donne simplement un cycle vide.
 */
import { useEffect, useState } from 'react';
import { load, type Part } from './data';

export interface Cycle { id: string; file: string; title: string; d: string; parts: Part[] }

export const CYCLES: Omit<Cycle, 'parts'>[] = [
  { id: '0', file: 'academy-0', title: 'Cours 0 · Préparation scientifique',
    d: 'Les sciences utiles à l\'aéronautique : mathématiques, physique, unités, géographie. Un cours complet et 30 exercices corrigés par thème, du plus facile au plus difficile.' },
  { id: 'I', file: 'academy', title: 'Cours I · Initiation',
    d: 'Les bases du pilotage et de l\'aéronautique, du premier cours à la théorie du brevet de pilote.' },
  { id: 'II', file: 'academy-2', title: 'Cours II · Confirmé',
    d: 'Les mêmes thèmes au niveau très difficile : théorie de niveau ATPL, telle qu\'enseignée en école de pilotage professionnelle.' },
  { id: 'III', file: 'academy-3', title: 'Cours III · Sélection ENAC (très sélectif)',
    d: 'À quoi ressemble une très forte sélection : le concours public d\'élève pilote de ligne de l\'ENAC (EPL/S, environ 14 places par an, étapes toutes éliminatoires) et des épreuves d\'entraînement au niveau réel.' },
  { id: 'IV', file: 'academy-4', title: 'Le vol de A à Z : étapes, documents, équipements',
    d: 'Le vol complet en 29 étapes numérotées de 0 (salle de préparation) à 28 (débarquement et débriefing) ; un chapitre par document du vol et un chapitre par équipement du poste, avec tous les sigles expliqués et des questions corrigées.' },
  { id: 'V', file: 'academy-5', title: 'Préparation supérieure (niveau classes préparatoires)',
    d: 'Le niveau scientifique attendu d\'un futur officier pilote (voie des concours après classe préparatoire) : mathématiques, physique, chimie, sciences de l\'ingénieur, informatique et sciences du vivant appliquées au vol, puis des épreuves de synthèse. Cours détaillés avec schémas, cas concrets, exercices de difficulté croissante corrigés et QCM.' },
];

/** Cours I : brevet de pilote et reconversion en tête (auteur, 27/12/2026 18:50). Les « Partie N — » des données sont retirés à l'affichage : le rang est celui de la liste. */
const RANG = ['p3', 'p4', 'p1', 'p2', 'p5', 'p6', 'p7', 'p9', 'p8'];
export const sansRang = (n: string) => n.replace(/^(Partie [\w-]+|Introduction) — /, '').replace(/^./, (c) => c.toUpperCase());
const ranger = (L: Part[]): Part[] => [...L].sort((a, b) => (RANG.indexOf(a.id) + 1 || 99) - (RANG.indexOf(b.id) + 1 || 99)).map((p) => ({ ...p, n: sansRang(p.n) }));

export function useCourses(): { cycles: Cycle[] | null; error: string | null } {
  const [cycles, setCycles] = useState<Cycle[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  useEffect(() => {
    let alive = true;
    Promise.all(
      CYCLES.map((c) =>
        load<Part[]>(c.file).then(
          (parts) => ({ ...c, parts: ranger(parts) }),
          (e: Error) => {
            if (c.file === 'academy') throw e;   // le Cours I est indispensable ; les autres peuvent manquer
            return { ...c, parts: [] as Part[] };
          },
        ),
      ),
    ).then((r) => alive && setCycles(r), (e: Error) => alive && setError(e.message));
    return () => { alive = false; };
  }, []);
  return { cycles, error };
}

export const allParts = (cycles: Cycle[]) => cycles.flatMap((c) => c.parts);
