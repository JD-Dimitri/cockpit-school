/** ORDRE DU COURS (validé par l'auteur, 27/12/2026 19:29) : une progression « comme un avion qui roule puis décolle ».
 *  Une seule liste : l'accueil du COURS, les onglets des matières et les essais en sont tirés (tests/organisation.mjs).
 *  « pro » : bloc à chapitres suivis (CoursPro) ; « cycle » : parties d'un cours de l'Académie (courses.ts). Aucune adresse n'a changé. */
export type Carte = { h: string; b: string; d: string } | { pro: 'preparatoire' | 'meteo' | 'liaison' } | { cycle: string };
export interface Section { id: string; n: string; note?: string; l: Carte[] }
export interface Phase { id: string; n: string; d: string; s: Section[] }
const ENCY: Carte = { h: '#/cours/aeronefs', b: '📚 Encyclopédie des aéronefs', d: '652 aéronefs, fusées, satellites et drones : recherche, filtres, fiches et chiffres.' };
export const PHASES: Phase[] = [
  { id: 'parking', n: 'Au parking', d: 'Tu te prépares.', s: [
    { id: 'r-prep', n: 'Étape préparatoire', l: [{ pro: 'preparatoire' },
      { h: '#/cours/aeronef', b: '✈ Présentation générale de l\'aéronef', d: 'Vues de l\'appareil, chaque bouton et chaque écran, la pièce qui bouge, puis tout dans l\'ordre réel d\'un vol.' },
      { h: '#/cours/preparation', b: '🎯 Ma préparation', d: 'Huit niveaux, du premier cours au métier de pilote : où tu en es, et la suite.' },
      { h: '#/simulateur/niveau', b: '🧭 Test de niveau', d: '60 questions, du facile au difficile (≈ 25 min). Il indique par quoi commencer. Facultatif, aucune note.' },
      { h: '#/simulateur/acad', b: '🎓 Académie', d: 'Débutant ? L\'avion, le vol, le pilote, puis le brevet et la reconversion.' }] },
    { id: 'r-sup', n: 'Préparation supérieure', note: 'Facultatif. Niveau des classes préparatoires : tu peux y revenir plus tard.', l: [{ cycle: 'V' },
      { h: '#/cours/officier', b: '🎖 Préparation scientifique officier', d: 'Toutes les matières réunies, avec ton avancement chapitre par chapitre.' }] }] },
  { id: 'roulage', n: 'Au roulage', d: 'Tu découvres l\'aviation, d\'hier à aujourd\'hui.', s: [
    { id: 'r-hist', n: 'Histoire de l\'aviation', l: [
      { h: '#/cours/histoire', b: '🕰 Histoire et sécurité aérienne', d: 'La frise, 86 accidents détaillés, les leçons et les décisions prises ensuite.' },
      { h: '#/cours/vols', b: '🛩 Vols historiques', d: 'Assieds-toi à côté des pionniers : neuf vols à observer.' }] },
    { id: 'r-regle', n: 'Réglementation', l: [
      { h: '#/cours/reglementation', b: '⚖ Réglementation', d: 'Qui écrit les règles, et ce qu\'elles demandent pour chaque vol, du club à la ligne.' },
      { h: '#/cours/complements', b: '➕ Compléments PPL et ATPL', d: 'Radio, radionavigation, performances, masse, météo, facteurs humains : ce qui manquait au programme.' },
      { h: '#/cours/complements/ecrans-vol', b: '📟 Lire les écrans', d: 'Chaque mot des écrans de vol et des moteurs, avec sa valeur habituelle.' },
      { h: '#/cours/complements/incidents-baisse', b: '⚠️ Incidents et procédures', d: 'Pression, température, vibrations, carburant : la cause, ce que tu vois, ce que tu fais.' }] },
    { id: 'r-pont', n: 'D\'hier à aujourd\'hui', l: [{ h: '#/cours/hier-aujourdhui', b: '🔗 D\'hier à aujourd\'hui', d: 'Ce qu\'un vol ou un accident d\'autrefois a changé dans un cockpit d\'aujourd\'hui.' }] },
    { id: 'r-aero', n: 'Aéronautique', note: 'L\'aviation moderne.', l: [
      { h: '#/cours/plan', b: '🛫 Documentation de vol', d: 'Le vol de ton choix, étape par étape, et 23 documents expliqués ligne par ligne.' },
      { h: '#/cours/documents', b: '📄 Les documents du pilote', d: 'Dossier de vol, devis de masse, carburant, log de navigation, manifeste.' },
      { h: '#/cours/fiches', b: '📐 Fiches descriptives des aéronefs', d: 'Mesures, masses, moteurs, performances et plan trois vues. Avec les aéronefs historiques, des Montgolfier au Spitfire.' },
      { h: '#/cours/commandes', b: '🎛 Boutons, manettes et écrans', d: 'Chaque commande des dix postes : quand s\'en servir, dans quel ordre, et quand ne pas y toucher.' },
      { h: '#/cours/tour', b: '🗼 Tour de contrôle', d: 'Qui parle à l\'avion, quand et avec quels mots.' },
      { h: '#/cours/ecoute', b: '🎧 Entraînement aux communications', d: 'Écoute un message, réponds, écris ce que tu as compris, puis vérifie.' },
      { h: '#/cours/physique', b: '⚛ Physique du vol', d: 'L\'air, les forces, les vitesses, les moteurs, l\'électricité et les ondes.' },
      { h: '#/cours/calculs', b: '📘 Cours complet des calculs', d: 'Toutes les formules du pilote, exemples et exercices corrigés, avec la calculatrice.' },
      { h: '#/cours/ateliers', b: '🔍 Ateliers en grand', d: 'Moteurs, hélices et roues en 3D animée, étape par étape.' },
      { h: '#/simulateur/sys', b: '⚙ Atelier des systèmes', d: 'Un bouton, puis la pièce qu\'il actionne : électricité, carburant, hydraulique, air, gouvernes.' },
      { h: '#/simulateur/qcm', b: '✔ QCM', d: 'Procédures, masse et centrage, carburant, navigation, roulage ; correction expliquée.' }, ENCY,
      { h: '#/cours/bases', b: '🚀 Bases de lancement', d: 'Kourou et le centre Kennedy de la NASA : les pas de tir, la préparation d\'une fusée, les tailles comparées.' }] }] },
  { id: 'decollage', n: 'Au décollage', d: 'Tu comprends le vol, l\'air et ton corps.', s: [
    { id: 'r-az', n: 'Le vol de A à Z', l: [{ cycle: 'IV' }] },
    { id: 'r-meteo', n: 'Météorologie', l: [{ pro: 'meteo' }, { pro: 'liaison' }] },
    { id: 'r-geo', n: 'Géologie', l: [{ h: '#/cours/geologie', b: '🪨 Géologie pour l\'aéronautique', d: 'Herbe, sable, neige, pistes, volcans, relief : les sols sous les roues.' }] },
    { id: 'r-maths', n: 'Mathématiques', l: [
      { h: '#/cours/mathematiques', b: '🗂 Mathématiques et calculs', d: 'Tous les cours et calculateurs, rangés du plus simple au plus avancé.' },
      { h: '#/cours/maths', b: '📐 Mathématiques du pilote', d: 'Proportions, pourcentages, angles, trigonométrie, vecteurs.' },
      { h: '#/cours/wronskien', b: '〰 Le wronskien', d: 'Décrire l\'oscillation d\'un avion après une rafale : histoire, démonstration, laboratoire et exercices.' },
      { h: '#/cours/entrainement', b: '✍ Calculs sans aide', d: 'S\'entraîner aux calculs sans calculatrice.' }] },
    { id: 'r-med', n: 'Médecine aéronautique', l: [
      { h: '#/cours/medical', b: '🩺 Médecine aéronautique', d: 'Hypoxie, pression, désorientation, fatigue, vision, aptitude.' },
      { h: '#/cours/anatomie', b: '🫀 Le pilote et l\'anatomie humaine', d: 'Squelette, cerveau, nerfs, sang, organes et sens, en 3D.' },
      { h: '#/cours/extreme', b: '🧊 Corps humain en milieu extrême', d: 'Altitude, dépressurisation, accélérations : 3D et calculateurs.' }] }] },
  { id: 'montee', n: 'En montée', d: 'Tu poses les bases et tu testes tes sens.', s: [
    { id: 'r-0', n: 'Cours 0 · Préparation scientifique', l: [{ cycle: '0' }] },
    { id: 'r-labo', n: 'Laboratoire', l: [{ h: '#/cours/labo', b: '🎧 Laboratoire visuel et auditif', d: 'Vue, audition (casque), réflexes, attention. Résultats pour toi seul. Pas un examen médical.' }] },
    { id: 'r-club', n: 'Du premier vol à la ligne', l: [{ h: '#/cours/club', b: '🛩 Voler au club, à Étrépagny', d: 'Premier vol, initiation, brevet, lâcher seul, navigation, puis le chemin vers la ligne.' }] },
    { id: 'r-1', n: 'Cours I · Initiation', l: [{ cycle: 'I' }] }] },
  { id: 'croisiere', n: 'En croisière', d: 'Tu vises le métier de pilote.', s: [
    { id: 'r-2', n: 'Cours II · Confirmé', l: [{ cycle: 'II' }] },
    { id: 'r-3', n: 'Cours III · Sélection ENAC', l: [{ cycle: 'III' }] },
    { id: 'r-metiers', n: 'Les métiers de l\'aviation', note: 'Pilote, ce n\'est pas la seule façon de vivre avec les avions.', l: [{ h: '#/cours/metiers', b: '💎 Toucher le ciel autrement', d: 'Hôtesse de l\'air, steward, mécanicien, contrôleur, ingénieur… Trouve ta place près des avions.' }] }] },
  { id: 'portee', n: 'À portée de main', d: 'À consulter à tout moment.', s: [
    { id: 'r-annexes', n: 'Documents annexes', l: [
      { h: '#/cours/annexes', b: '📎 Annexes', d: 'Tables, unités et compléments communs à tous les cours.' },
      { h: '#/cours/glossaire', b: '🔤 Glossaire', d: 'Les définitions de tous les termes.' },
      { h: '#/cours/sources', b: '🔗 Sources', d: 'Tous les sites et documents utilisés, par thème, avec les liens.' }, ENCY] }] },
];
/** Outils toujours visibles en tête du COURS (la calculatrice est un bouton à part). */
export const OUTILS: [string, string][] = [['#/cours/notes', '🗒 Mes notes'], ['#/cours/notions', '📋 Mon rapport'], ['#/cours/pdf', '📕 Lecteur PDF']];
/** Onglets des matières : mêmes pages, même ordre que l'accueil. */
export const ONGLETS: [string, string][] = PHASES.flatMap((p) => p.s.flatMap((s) => s.l)).flatMap((c): [string, string][] => ('h' in c && c.h.startsWith('#/cours/') ? [[c.h, c.b]] : 'pro' in c ? [['#/cours/' + c.pro, { preparatoire: '🌱 Cours préparatoire', meteo: '☁ Météorologie', liaison: '🔗 Maths et météo' }[c.pro]]] : [])).filter(([h], i, L) => L.findIndex((x) => x[0] === h) === i);
