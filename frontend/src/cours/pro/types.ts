// Contrat de contenu des cours PRO (GO_PRO_METEO, 19/12/2026). Une seule source pour l'écran, l'impression et les PDF.
import type { Block } from '../../pages/WPCourse';
import type { Quiz } from '../../data';

export type ProBlock =
  | Block
  | { fig: string }        // schéma légendé (schemas.ts), traduit
  | { act: string }        // activité interactive (Activites.tsx) ; version statique à l'impression
  | { attitude: true }     // atelier : on écrit un angle, l'appareil le prend
  | { err: string };       // erreur fréquente
export interface ProChapter {
  id: string;              // ancre stable : les notes et la progression y sont attachées, ne jamais la changer
  code: string;            // P01, M04, L02…
  title: string;
  pre?: string[];          // prérequis : identifiants de chapitres
  obj: string[];
  blocks: ProBlock[];
  sum: string[];
  quiz: Quiz[];
  gl: string[];            // notions du chapitre (notions.ts)
  src?: string[];          // sources (sources.ts)
  sim?: string;            // scénario du simulateur (scenarios.ts)
  links?: [string, string][]; // renvois : [adresse, libellé]
}
export interface ProCourse { id: string; num: string; title: string; sub: string; version: string; chapters: ProChapter[] }
