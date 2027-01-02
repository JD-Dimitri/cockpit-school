// PLAN DE VOL DES COURS (auteur, 26/12/2026 15:50) : la table des matières suit un vol. Une seule table : l'introduction, les pages d'étape
// et le bouton « Le faire en simulation » de chaque cours en sont tirés. tests/plan_vol.mjs refuse un cours qui n'y figure pas.
import { ETAPES, ETAPES_VOL } from './etapesVol';
import { pageSure, parmi } from '../../liens';

/** Repères d'une étape dans la simulation : l'étape est cherchée par son sens (phase | titre), jamais par son numéro, qui change selon l'appareil. */
export const REPERES: Record<string, { n: string; re: string; sinon?: string[] }> = {
  dossier: { n: 'Dossier de vol', re: 'Briefing', sinon: ['poste'] }, masse: { n: 'Devis de masse', re: 'Devis de masse', sinon: ['poste'] }, carburant: { n: 'Bilan carburant', re: 'Bilan carburant', sinon: ['poste'] },
  parking: { n: 'Arrivée au parking', re: 'Arrivée au parking', sinon: ['poste'] }, tour: { n: 'Visite extérieure', re: 'visite extérieure', sinon: ['poste'] }, equipage: { n: 'Équipage à bord', re: "Montée à bord de l'équipage", sinon: ['poste'] },
  poste: { n: 'Installation au poste', re: 'Monter à bord|Retour au poste, avion|Vérifications avant décollage' }, elec: { n: 'Alimentation électrique', re: 'Alimentation|Avant la mise en route', sinon: ['poste'] }, irs: { n: 'Centrales et feux', re: 'inertielles|AHRS', sinon: ['elec', 'poste'] },
  feux: { n: 'Feux, consignes, carburant', re: 'Feux, consignes|AHRS, feux|Alimentation et feux', sinon: ['elec', 'poste'] }, fms: { n: 'Calculateur de vol et performances', re: 'FMS|Performances', sinon: ['poste'] },
  pax: { n: 'Embarquement', re: 'Embarquement', sinon: ['poste'] }, securite: { n: 'Message de sécurité aux passagers', re: 'Roulage \\| Après mise en route', sinon: ['pax', 'poste'] }, avantdem: { n: 'Avant le démarrage', re: 'Before Start|Avant la mise en route', sinon: ['demarrage'] },
  demarrage: { n: 'Démarrage des moteurs', re: '^Mise en route \\|', sinon: ['poste'] }, roulage: { n: 'Roulage', re: '^Roulage \\| (Après mise|Roulage vers)', sinon: ['decollage'] }, essais: { n: 'Essais moteur', re: 'Essais moteur', sinon: ['roulage'] },
  avantdec: { n: 'Avant le décollage', re: 'Before Takeoff|avant décollage$', sinon: ['decollage'] }, decollage: { n: 'Décollage', re: '^Décollage \\|' }, montee: { n: 'Montée', re: '^Après décollage \\||^Montée \\||vent traversier', sinon: ['decollage'] },
  croisiere: { n: 'Croisière', re: '^Croisière \\||Vent arrière|^Circuit \\|' }, descente: { n: 'Descente', re: '^Descente \\||Étape de base', sinon: ['approche'] }, approche: { n: 'Approche', re: '^Approche \\|', sinon: ['descente', 'atterrissage'] },
  atterrissage: { n: 'Atterrissage', re: '^Atterrissage \\|' }, retour: { n: 'Retour au parking', re: "Après l'atterrissage|retour au parking", sinon: ['arret', 'atterrissage'] }, arret: { n: 'Arrêt des moteurs', re: 'arrêt des moteurs|Arrêt du moteur|Arrêt et sécurisation', sinon: ['atterrissage'] },
  securisation: { n: 'Mise en sécurité', re: 'écurisation', sinon: ['arret', 'atterrissage'] }, debarquement: { n: 'Débarquement', re: 'Débarquement', sinon: ['fin'] }, fin: { n: 'Fin du vol', re: '^Fin \\|' },
  /* étapes que certains appareils ont en plus */
  escale: { n: 'Escale et plein de carburant', re: 'Escale à', sinon: ['arret'] },
  apu: { n: 'APU ou groupe de parc', re: 'Alimentation sol ou APU', sinon: ['elec'] }, moteur: { n: 'Deuxième moteur', re: 'Démarrage du moteur 1|Démarrage du moteur gauche', sinon: ['demarrage'] }, regime: { n: 'Montée en régime', re: 'Après la mise en route$|Embrayage', sinon: ['demarrage'] }, niveau: { n: 'Montée vers le niveau de croisière', re: 'Montée vers le niveau', sinon: ['montee'] }, coupure: { n: 'Coupure du moteur', re: 'Arrêt \\(POH\\)|^Arrêt \\|', sinon: ['arret'] },
};
/** Les vraies étapes d'un vol : leur nombre change avec l'appareil et avec le trajet (auteur, 28/12/2026 18:58). */
export const etapesDe = (ac: string, mi?: string): [string, string][] | undefined => (mi && Object.hasOwn(ETAPES_VOL, ac) && Object.hasOwn(ETAPES_VOL[ac], mi) ? ETAPES_VOL[ac][mi] : Object.hasOwn(ETAPES, ac) ? ETAPES[ac] : undefined);
/** Numéro de l'étape sur cet appareil ; exact = false quand l'appareil n'a pas cette étape et qu'on ouvre la plus proche. */
export function etape(ac: string, k: string, mi?: string): { i: number; n: number; t: string; exact: boolean } | null {
  const L = etapesDe(ac, mi); if (!L) return null; const vu = new Set<string>();
  const f = (c: string, exact: boolean): ReturnType<typeof etape> => { if (vu.has(c)) return null; vu.add(c); const R = REPERES[c], i = L.findIndex((s) => new RegExp(R.re, 'i').test(s.join(' | '))); if (i >= 0) return { i, n: L.length - 1, t: L[i][1], exact }; for (const s of R.sinon || []) { const r = f(s, false); if (r) return r; } return null; };
  return f(k, true);
}
/** Parcours complets proposés pour chaque appareil. */
export const PARCOURS: Record<string, [string, string][]> = {
  a320: [['full-fw', 'Vol simulé New York → Paris, 1 sur 2 : JFK → Gander'], ['full-fw-2', 'Vol simulé New York → Paris, 2 sur 2 : Gander → Paris CDG'], ['full-fw-ret', 'Vol simulé Paris → New York, 1 sur 2 : Paris CDG → Gander'], ['full-fw-ret-2', 'Vol simulé Paris → New York, 2 sur 2 : Gander → JFK']], a330: [['full-330', 'Paris Orly → La Réunion'], ['full-330-ret', 'La Réunion → Paris Orly']], a350: [['full-350', 'Paris Orly → La Réunion'], ['full-350-ret', 'La Réunion → Paris Orly']],
  b777: [['full-777-af', 'Paris CDG → La Réunion (Air France)'], ['full-777-af-ret', 'La Réunion → Paris CDG (Air France)'], ['full-777-uu', 'Paris CDG → La Réunion (Air Austral)'], ['full-777-uu-ret', 'La Réunion → Paris CDG (Air Austral)']],
  lj60: [['full-lj60-nce', 'Paris Le Bourget → Nice'], ['full-lj60-ele', 'Austin → North Eleuthera'], ['full-lj60-pbi', 'Austin → Palm Beach'], ['full-lj60-teb', 'New York Teterboro → Palm Beach']], c172: [['full-c172', 'Toussus-le-Noble, tour de piste']],
  h125: [['full-rw', 'Manhattan → JFK'], ['full-rw-ret', 'JFK → Manhattan']], r44: [['full-rw', 'Manhattan → JFK'], ['full-rw-ret', 'JFK → Manhattan']], s76: [['full-rw', 'Manhattan → JFK'], ['full-rw-ret', 'JFK → Manhattan']], rafale: [['rafale-lfrj-lfrj', 'Landivisiau, tour de piste']],
};
/** Choix valable seulement : les valeurs rendues viennent de la table, jamais du stockage ni de la page. */
export const choixSur = (ac: unknown, mi: unknown): Choix => { const a = parmi(Object.keys(PARCOURS), ac, 'a320'), L = PARCOURS[a].map(([m]) => m); return { ac: a, mi: parmi(L, mi, L[0]) }; };
export const adresseSim = (ac: string, mi: string, k: string) => `#/simulateur/${encodeURIComponent(`go:${ac}:${mi}:guide:@${k}`)}`;

/* Table : = id | titre | où l'on est | ce qu'on y apprend | phases du poste (mots cherchés) · - sous-chapitre | repère | phrase | cours
   Cours : partie/module (académie), pro:chapitre, phy: mat: med: geo: doc: cal: (chapitre d'un cours en pages), aer:mode, ou adresse=titre. */
const T = `
= orientation | Avant de partir | Chez toi | À qui sert ce projet, par où commencer, et comment devient-on pilote. |
- Comprendre ce que fait un pilote | dossier | Le métier en quelques pages, sans calcul. | #/cours/documentaire=Le_parcours_documentaire pro:p-aeronef pro:p-apprendre p1/pilote p2/sim3 #/simulateur/niveau=Test_de_niveau
- Les bases à avoir | dossier | Tu peux y revenir plus tard, quand un cours t'y renvoie. | pro:p-observer pro:p-nombres p1/avion p1/vol p0/m0-maths p0/m0-unites p7/c1 p9/L1 mat:mental mat:prop mat:pct mat:puiss mat:equ mat:fct mat:moy phy:unites cal:g-unites #/cours/mathematiques=Mathématiques_et_calculs,_accueil
- Devenir pilote de loisir | dossier | Licence, visite médicale, école, budget. | p3/lic p3/med p3/ecole p3/budget
- En faire un métier | dossier | Les voies, le financement, le premier poste. | p4/r1 p4/r2 p4/r3 p4/r4 p5-intro/m5-intro e1/e1-concours #/cours/preparation=Préparer_sa_formation
= aeroport | Arrivée à l'aéroport | Dans l'aérogare | Les règles, les lieux, ta forme du jour. |
- Se situer dans le monde | parking | Coordonnées, heure universelle, sol sous les pistes. | pro:p-monde p0/m0-geo p9/L14 geo:pourquoi geo:sous-aeroports geo:familles #/aeroports=Les_aéroports_du_projet
- Les règles du ciel | dossier | Qui a le droit de voler, où et comment. | p6/p010 q2/q2-reglementation p6/p070 doc:cadre doc:pilote
- Suis-je en état de voler ? | equipage | Fatigue, vision, aptitude : on vérifie le pilote avant l'avion. | p6/p040 q1/q1-humain med:aptitude med:fatigue med:vision ana:corps3d ana:squelette ana:membres ana:cerveau ana:nerfs ana:sang ana:respiration ana:organes ana:sens ana:sources-anatomie p5-vivant/m5-physio #/cours/labo=Tests_visuels_et_auditifs
= preparation | Salle de préparation | Devant le dossier de vol | Lire la météo, compter la masse et le carburant, décider si l'on part. |
- Le dossier de vol | dossier | Chaque document répond à une question. | v-a/etapes v-b/doc-ofp v-b/doc-fpl v-b/doc-notam v-b/doc-route v-b/doc-sid v-b/doc-app v-b/doc-apt v-b/doc-plan doc:fpl doc:ofp doc:notam doc:cartes p6/p030 q2/q2-planification
- La météo du jour | dossier | De l'air qu'on respire au bulletin qu'on décode. | pro:p-air pro:p-vent pro:p-meteo p1/meteo p6/p050 q1/q1-meteo pro:m01 pro:m02 pro:m03 pro:m04 pro:m05 pro:m06 pro:m07 pro:m08 pro:m13 pro:m14 pro:m15 v-b/doc-metar v-b/doc-atis v-b/doc-temsi v-b/doc-wintem doc:metar doc:taf doc:temsi pro:l-humidite pro:l-couche pro:l-incertitude p5-phys/m5-atmo
- Masse et centrage | masse | Trop lourd ou mal chargé, l'avion ne vole pas comme prévu. | v-b/doc-loadsheet v-b/doc-notoc doc:masse q2/q2-masse p7/c6 p9/L7 p9/L8 cal:g-masse
- Le carburant | carburant | Trajet, dégagement, réserve : jamais moins. | v-b/doc-fuel p7/c5 p9/L6 pro:l-conso cal:g-carburant p8/s_carb
- Les calculs de préparation | dossier | La méthode, puis les outils. | p7/c9 p2/sim2 cal:ph-preparation p5-maths/m5-analyse p5-maths/m5-edo p5-maths/m5-algebre p5-maths/m5-proba p5-intro/m5-mesure p5-maths/m5-logique p5-maths/m5-complexes p5-maths/m5-suites p5-maths/m5-asympto p5-maths/m5-integ p5-maths/m5-fonctions p5-maths/m5-ev p5-maths/m5-reduc p5-maths/m5-calcdiff p5-maths/m5-topo p5-maths/m5-va #/cours/entrainement=Entraînement_au_calcul_mental
= visite | Visite extérieure | Sur le parking, à pied | Faire le tour de l'appareil et savoir ce qu'on regarde. |
- Reconnaître l'appareil | parking | Ses formes, ses côtés, ses zones dangereuses. | aer:vues p5/ca1 p6/p020 q1/q1-cellule
- De quoi il est fait | tour | Matériaux, modèle éclaté, accidents liés aux matériaux. | aer:structures aer:coupes p5/ca2 p8/s_str p8/s_mnt p5-chimie/m5-chimie p5-chimie/m5-atomes p5-chimie/m5-solutions p5-chimie/m5-orga
- Les moteurs, vus de près | tour | Entrée d'air, pales, fuites, bouchons. | atl:moteurs p1/moteur p5/ca3 q1/q1-propulsion phy:propulsion p5-phys/m5-thermo p5-phys/m5-thermo2 p5-phys/m5-diffusion p5-chimie/m5-cinetique p5-chimie/m5-thermochim
- L'hélicoptère et l'avion d'affaires | tour | Ce qui change dans la visite. | p5/ca6 p5/ca7 p5/ca8 p2/simLJ p2/simH125 p2/simR44 p2/simS76
- Pneus, freins et train | tour | Ce qui touche le sol. | atl:roues v-c/eq-gear geo:pression
= cockpit | Préparation du cockpit | Assis au poste, moteurs arrêtés | Trouver chaque bouton, puis réveiller l'appareil dans l'ordre. | Préparation du poste · Calculateur de vol · Avant le démarrage
- Découvrir le poste | poste | D'abord où sont les choses, ensuite à quoi elles servent. | aer:equipements aer:inverse v-c/eq-pfd v-c/eq-nd v-c/eq-ecam v-c/eq-isis v-c/eq-stick v-c/eq-efb #/simulateur/sys=Atelier_des_systèmes atl:avion p5/ca0
- L'électricité | elec | Batteries, groupe auxiliaire, générateurs. | v-c/eq-elec v-c/eq-apu p0/m0-elec phy:elec p5-phys/m5-elec p5/ca4 p5-phys/m5-filtre p5-phys/m5-electro p5-phys/m5-maxwell p5-phys/m5-puissance p5-chimie/m5-electrochim q2/q2-systemes
- Savoir où l'on est | irs | Centrales, gyroscopes, compas. | v-c/eq-adirs phy:instruments p5/ca5 p1/instr q1/q1-instruments p5-si/m5-si p5-si/m5-systeme p5-si/m5-torseurs p5-si/m5-dyn p5-phys/m5-solide
- Feux, carburant, hydraulique, air | feux | Les panneaux du plafond. | v-c/eq-lights v-c/eq-fuelp v-c/eq-hyd v-c/eq-air v-c/eq-fire
- Programmer le vol | fms | Route, masses, vitesses de décollage. | v-c/eq-mcdu v-c/eq-fcu v-b/doc-perf p7/c7 p9/L10 q2/q2-performances cal:g-perfo p5-info/m5-info p5-info/m5-algo p5-info/m5-graphes p5-info/m5-bdd p5-info/m5-dyna
= embarquement | Équipage et passagers | À la porte, puis en cabine | Accueillir, compter, attacher, expliquer. |
- L'équipage | equipage | Qui fait quoi, et comment on se parle. | p8/s_crm q2/q2-procedures
- L'embarquement | pax | Manifeste, places, bagages. | aer:cabine v-b/doc-manifest p8/s_sur
- Le message de sécurité | securite | Ceinture, issues, masque, gilet : la démonstration se joue pendant le roulage. | med:pression p8/s_feu
= depart | Mise en route et repoussage | Porte fermée | Autorisation, check-list, puis les moteurs un par un. | Démarrage · Mise en route · Radio et réglages
- Parler au contrôleur | avantdem | Les mots exacts, répétés sans faute. | #/cours/tour=Tour_de_contrôle #/cours/ecoute=Entraînement_aux_communications pro:p-son p6/p090 q2/q2-communications p1/nav v-c/eq-radios phy:ondes p5-phys/m5-ondes p5-phys/m5-ondesem p5-phys/m5-interf p8/s_phr e1/e4-anglais
- La check-list | avantdem | Une ligne lue, une ligne vérifiée. | v-b/doc-checklist doc:ckl
- Démarrer les moteurs | demarrage | Ce qui tourne, ce qu'on surveille. | v-c/eq-engstart
- Zone dégagée ? Le souffle des moteurs | avantdem | Comment la poussée fait avancer l'appareil, et pourquoi une voiture derrière serait projetée. | atl:souffle
= roulage | Roulage et mise en piste | Sur les voies de circulation | Suivre les lignes, ne jamais entrer sur la piste sans autorisation. | Roulage$ · Essais au point
- Rouler | roulage | Freins, vitesses, panneaux. | geo:roulement geo:granulo geo:physique-sol p8/s_anti
- L'état de la piste | roulage | Sec, mouillé, neige : la distance change. | geo:adherence geo:chaussees geo:herbe geo:gravier geo:neige pro:m11 p8/s_met
- Dernières vérifications | avantdec | Essais, volets, compensateur, transpondeur. | v-c/eq-flaps doc:bord
= decollage | Décollage et montée | En bout de piste | Accélérer, décider à V1, tirer à VR, monter. | Décollage · Montée$ · Montée et croisière
- Pourquoi un avion vole | decollage | Les quatre forces, la portance. | pro:p-forces phy:forces phy:portance p6/p080 q1/q1-aero p0/m0-fluides p5-phys/m5-fluides p0/m0-meca p5-phys/m5-meca p5-phys/m5-cinem p5-phys/m5-visco
- Le vent sur la piste | decollage | De face il aide, de travers il pousse. | pro:l-vecteurs pro:l-travers mat:trigo mat:vect p9/L9 p0/m0-trigo mat:pyth
- La poussée et les vitesses de décollage | decollage | V1, VR, V2. | atl:helice v-c/eq-thrust cal:ph-decollage p2/sim1
- Monter | montee | Pente, taux, altimètre. | p9/L11 p7/c8 cal:g-montee cal:ph-montee pro:p-altitude phy:pression pro:l-pression p7/c2 p9/L2 cal:g-atmo phy:isa pro:l-profil
- Virer sans décrocher | montee | L'inclinaison augmente le poids apparent. | phy:virage p9/L12 cal:g-virage cal:ph-virages
= croisiere | Croisière | À haute altitude | Tenir la route, surveiller le carburant, éviter le mauvais temps. | Croisière
- Vitesse, distance, temps | croisiere | Cinq vitesses pour un seul avion. | pro:p-mouvements phy:vitesses p7/c3 p9/L3 cal:g-vitesses pro:l-duree p9/L5
- Naviguer | croisiere | Cap, route, dérive. | p6/p060 q1/q1-navigation p7/c4 p9/L4 p9/L13 cal:g-nav cal:ph-croisiere mat:angles
- Le mauvais temps en route | croisiere | Orages, givre, turbulence, radar. | pro:m09 pro:m10 pro:m12 pro:m16 pro:m17 pro:m18 pro:l-cisaillement v-c/eq-wxr phy:givre geo:volcans geo:sable-vol
- Le corps en altitude | croisiere | Manque d'oxygène, pression, illusions. | med:hypoxie med:desorientation ext:extreme3d ext:atmosphere-corps ext:trajet ext:vitre ext:projectile ext:g-rafale ext:catapulte ext:froid-bulles ext:synthese-extreme ext:sources-extreme p5-phys/m5-nucl p5-phys/m5-quantique p5-phys/m5-central
= imprevu | Quand le plan change | À tout moment du vol | Piloter d'abord, comprendre ensuite, parler après. |
- Panne, feu, fumée | croisiere | Les gestes à savoir avant d'en avoir besoin. | p8/s0 p8/s_rel v-c/eq-gpws
- Se poser hors d'une piste | croisiere | Planer, puis choisir le terrain. | phy:trainee geo:choisir geo:sable geo:argile geo:marais geo:sel geo:synthese
= arrivee | Descente et atterrissage | En vue de la destination | Descendre au bon moment, s'aligner, se poser. | Préparation de l'arrivée · Descente · Approche · Circuit et approche
- Préparer l'arrivée | descente | Où commencer à descendre. | cal:ph-descente p5-phys/m5-mecavol
- L'approche | approche | Stable, ou on remet les gaz. | cal:ph-approche geo:relief
- Toucher et freiner | atterrissage | L'énergie qu'il faut absorber. | phy:energie
- Se poser en hélicoptère | atterrissage | Stationnaire, effet de sol, posé. | cal:g-helico cal:ph-helico
= securite | Parking et mise en sécurité | Moteurs arrêtés | Rouler jusqu'au poste, tout éteindre dans l'ordre, faire descendre tout le monde. | Roulage d'arrivée · Après l'atterrissage · Parking · Arrêt · Mise en sécurité
- Rejoindre le parking | retour | Dégager la piste, suivre le sol. |
- Éteindre dans l'ordre | arret | L'ordre du départ, à l'envers. | aer:ordre
- Faire une escale technique | escale | Quand l'avion ne peut pas aller droit au but : se poser, faire le plein, repartir. | #/cours/documentaire/fuel=Bilan_carburant,_ligne_par_ligne
- Débarquer | debarquement | Beacon éteint, porte ouverte. |
- Écrire ce qui n'allait pas | securisation | Le vol suivant en dépend. | v-b/doc-techlog
= bilan | Retour d'expérience | Après le vol | Revoir ce qu'on a compris, et apprendre des accidents. |
- Ce que les accidents ont changé | fin | Année par année. | #/cours/histoire=Histoire_de_la_sécurité_aérienne p8/s_enq
- S'évaluer sans note | fin | Pour toi seul. | #/simulateur/qcm=Séries_de_questions #/cours/notions=Mes_notions_à_revoir p9/L15 p5-synth/m5-synthese e1/e2-maths e1/e3-physique e1/e5-psycho
- Garder ses outils | fin | Bibliothèque toujours ouverte. | #/cours/glossaire=Glossaire #/cours/annexes=Tables_et_annexes #/cours/notes=Mes_notes #/cours/pdf=Lecteur_PDF
`;
export type Lien = { cle: string; titre?: string; href?: string };
export type Sous = { id: string; n: string; k: string; d: string; l: Lien[] };
export type Etape = { id: string; n: string; ou: string; d: string; ph: string[]; s: Sous[] };
export const PLAN: Etape[] = []; { let e: Etape | undefined; for (const l0 of T.split('\n')) { const l = l0.trim(); if (!l) continue; const c = l.slice(1).split('|').map((x) => x.trim()); if (l[0] === '=') { e = { id: c[0], n: c[1], ou: c[2], d: c[3], ph: (c[4] || '').split('·').map((x) => x.trim()).filter(Boolean), s: [] }; PLAN.push(e); } else e!.s.push({ id: `${e!.id}-${e!.s.length + 1}`, n: c[0], k: c[1], d: c[2], l: (c[3] || '').split(/\s+/).filter(Boolean).map((x) => (x[0] === '#' ? { cle: x.split('=')[0], href: x.split('=')[0], titre: x.split('=')[1].replace(/_/g, ' ') } : { cle: x })) }); } }
const PAGES: Record<string, string> = { phy: 'physique', mat: 'maths', med: 'medical', ana: 'anatomie', ext: 'extreme', geo: 'geologie', doc: 'documents', cal: 'calculs' };
/** Adresse d'un cours ; pro : fonction qui donne la partie d'un chapitre 00/01/03. */
export const adresse = (l: Lien, ac: string, pro: (id: string) => string): string => { if (l.href) return pageSure(l.href); ac = parmi(Object.keys(PARCOURS), ac, 'a320'); const [p, q] = l.cle.split(':'); if (!q) return '#/cours/' + l.cle; return p === 'pro' ? pro(q) : p === 'aer' ? `#/cours/aeronef/${ac}/${q}` : p === 'atl' ? `#/cours/ateliers/${ac}/${q}` : (Object.hasOwn(PAGES, p) ? `#/cours/${PAGES[p]}/${q}` : '#/cours'); };
/** Pour une page de cours ouverte : où ce cours sert dans le vol. */
export function lieuDe(chemin: string[]): { e: Etape; s: Sous }[] {
  const [a, b, c] = chemin, inv = Object.entries(PAGES).find(([, v]) => v === a)?.[0], cles = a === 'aeronef' ? ['aer:' + (c || 'vues').split(':')[0]] : a === 'ateliers' ? ['atl:' + (c || 'avion').split(':')[0]] : inv && b ? [`${inv}:${b}`] : ['preparatoire', 'meteo', 'liaison'].includes(a) ? ['pro:' + b] : [`${a}/${b}`, `#/cours/${a}`], R: { e: Etape; s: Sous }[] = [];
  for (const e of PLAN) for (const s of e.s) if (s.l.some((l) => cles.includes(l.cle) || (!b && !inv && a !== 'aeronef' && a !== 'ateliers' && l.cle.startsWith(a + '/')))) R.push({ e, s });
  return R; }
/** Étape du plan qui correspond à une phase de « Dans l'ordre réel » (nom de la phase). */
export const phaseVers = (nom: string): { e: Etape; k: string } | null => { const e = PLAN.find((x) => x.ph.some((m) => new RegExp(m, 'i').test(nom))); if (!e) return null; const K: [RegExp, string][] = [[/calculateur/i, 'fms'], [/avant le démarrage/i, 'avantdem'], [/préparation du poste/i, 'poste'], [/démarrage|mise en route|radio et/i, 'demarrage'], [/essais/i, 'essais'], [/^roulage$/i, 'roulage'], [/décollage/i, 'decollage'], [/montée/i, 'montee'], [/croisière/i, 'croisiere'], [/préparation de l'arrivée|descente/i, 'descente'], [/approche/i, 'approche'], [/roulage d'arrivée|après l'atterrissage/i, 'retour'], [/mise en sécurité/i, 'securisation'], [/parking|arrêt/i, 'arret']]; return { e, k: K.find(([r]) => r.test(nom))![1] }; };

/* ---------- le vol choisi, étape par étape ---------- */
/** Ce qui n'est pas une étape du vol : avant, à tout moment, après. */
export const HORS: Record<string, string> = { orientation: 'Avant le vol', aeroport: 'Avant le vol', imprevu: 'À tout moment', bilan: 'Après le vol' };
/** Une phrase par étape : ce qui s'y passe. */
const DIT: Record<string, string> = {
  dossier: 'Le pilote lit la route, la météo et les avis du jour, puis décide si l\'on part.', masse: 'On additionne l\'appareil, les personnes, les bagages et le carburant : ni trop lourd, ni mal réparti.', carburant: 'On compte le trajet, l\'imprévu, le déroutement et la réserve. Jamais moins.',
  parking: 'On rejoint l\'appareil à pied et on regarde ses alentours.', tour: 'On fait le tour de l\'appareil : pneus, moteurs, fuites, bouchons oubliés.', equipage: 'L\'équipage monte à bord et se répartit les tâches.', poste: 'On s\'installe et on vérifie la position des commandes avant de donner du courant.',
  elec: 'On réveille l\'appareil : le courant arrive, les écrans ou les instruments s\'allument.', apu: 'Le groupe auxiliaire ou une prise au sol remplace les batteries.', irs: 'Les centrales cherchent le nord et la verticale. L\'appareil ne doit pas bouger.', feux: 'On règle les feux, les consignes de la cabine et les pompes de carburant.', fms: 'On calcule les vitesses de décollage et on entre la route.',
  pax: 'Les passagers montent et s\'attachent.', avantdem: 'Une ligne lue, une ligne vérifiée. Le feu anticollision s\'allume.', demarrage: 'On vérifie que la zone est libre, puis le moteur tourne. On surveille la température et l\'huile.', moteur: 'Le second moteur démarre à son tour.', regime: 'Le moteur chauffe et monte en régime avant qu\'on lui demande un effort.',
  securite: 'On suit les lignes jusqu\'à la piste, sans jamais y entrer sans autorisation.', roulage: 'On suit les lignes jusqu\'à la piste, sans jamais y entrer sans autorisation.', essais: 'Arrêté avant la piste, on pousse le moteur et on contrôle les deux allumages.', avantdec: 'Dernières vérifications : volets, compensateur, commandes libres.', decollage: 'On accélère, on lève le nez à la bonne vitesse, on quitte le sol.',
  montee: 'On prend de la hauteur, on rentre ce qui freine, on règle la puissance.', niveau: 'On monte jusqu\'au niveau de croisière.', croisiere: 'On tient la route et la hauteur, et on compare le carburant à ce qui était prévu.', descente: 'On choisit le moment de descendre, puis on réduit.', approche: 'On s\'aligne sur la piste, à la bonne vitesse et sur la bonne pente. Sinon, on remet les gaz.', atterrissage: 'On pose l\'appareil en douceur, puis on ralentit.',
  retour: 'On dégage la piste et on suit le sol jusqu\'au parking.', arret: 'Frein de parc, puis moteurs coupés, dans l\'ordre.', coupure: 'Le moteur refroidit au ralenti, puis on le coupe. Le rotor doit s\'arrêter avant de sortir.', securisation: 'On éteint tout, dans l\'ordre inverse du départ, et on note ce qui n\'allait pas.', escale: 'L\'avion ne peut pas aller plus loin sans carburant : on refait le plein, puis on repart.', debarquement: 'Portes ouvertes, les passagers descendent.', fin: 'Le vol est terminé. On revoit ce qu\'on a compris.' };
const HAUTEUR: Record<string, number> = { decollage: 12, avantdec: 0, montee: 45, niveau: 72, croisiere: 90, descente: 62, approche: 32, atterrissage: 0 };
export type EtapeVol = { i: number; k: string; ph: string; t: string; d: string; h: number; s: { e: Etape; s: Sous }[] };
/** Le vol choisi : ses étapes réelles, et les cours qui servent à chacune. Un cours sans étape exacte va à la plus proche ; ce qui ne concerne pas l'appareil est retiré. */
export function volEtapes(ac: string, mi: string): EtapeVol[] {
  const L = etapesDe(ac, mi) || [], K = Object.keys(REPERES), helico = ['h125', 'r44', 's76'].includes(ac);
  const V = L.map(([ph, t], i) => { const M = K.filter((k) => { const r = etape(ac, k, mi); return r && r.exact && r.i === i; }), k = M.find((x) => x !== 'securite' && x !== 'avantdec') || M[0] || 'fin'; return { i, k: M.includes('decollage') ? 'decollage' : k, ph, t: t.replace(/ \(calcul papier\)$/, ''), d: DIT[k] || '', h: /Vent arrière/.test(t) ? 60 : /^Circuit/.test(ph) ? 60 : 0, s: [] as { e: Etape; s: Sous }[] }; });
  V.forEach((v) => { if (/^Check-list « Before Takeoff »/.test(v.t)) v.d = DIT.avantdec + ' Puis on accélère et on quitte le sol.'; if (!v.h) v.h = HAUTEUR[v.k] || 0; });
  for (const e of PLAN) { if (HORS[e.id]) continue; for (const s of e.s) { const r = etape(ac, s.k, mi); if (!r || (s.k === 'escale' && !r.exact) || (/hélicoptère/.test(s.n) && !helico && !(ac === 'lj60' && /affaires/.test(s.n)))) continue; V[r.i].s.push({ e, s }); } }
  return V; }

/* ---------- choix de l'élève : appareil et parcours, gardés sur le téléphone ---------- */
export type Choix = { ac: string; mi: string };
const CLE = 'cs-plan-choix';
export const lireChoix = (): Choix => { try { const c = JSON.parse(localStorage.getItem(CLE) || 'null') as Choix | null; if (c) return choixSur(c.ac, c.mi); } catch { /* stockage indisponible */ } return { ac: 'a320', mi: 'full-fw' }; };
export const garderChoix = (c: Choix) => { try { localStorage.setItem(CLE, JSON.stringify(choixSur(c.ac, c.mi))); } catch { /* stockage indisponible */ } window.dispatchEvent(new Event('cs-choix')); };
