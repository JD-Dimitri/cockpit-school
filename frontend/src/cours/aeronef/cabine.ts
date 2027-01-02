// Partie 2 : cabine et intérieur, même format que les postes (zone 6).
const LIGNE = `
= 6 | SIÈGE PASSAGER | | Chaque objet autour du siège a un rôle en cas d'urgence.
cb_belt | i | CEINTURE | Tenir le passager pendant les secousses | soulever la boucle → elle s'ouvre | cabine
cb_vest | b | GILET DE SAUVETAGE | Flotter après un amerrissage | tirer les poignées rouges dehors → il se gonfle | cabine | amerrissage
cb_mask | v | MASQUE À OXYGÈNE | Respirer si la pression tombe | tirer → l'oxygène arrive, 12 à 20 min | masques | masques
cb_tray | l | TABLETTE ET DOSSIER | Laisser le passage libre | relever → évacuation possible | cabine
cb_call | b | APPEL PNC, LISEUSE, AIR | Confort | appui → voyant et carillon à l'avant | cabine eclairage
= 6 | ISSUES ET BALISAGE | | L'avion doit pouvoir être évacué en 90 secondes avec la moitié des issues.
cb_door | l | PORTE ET TOBOGGAN | Sortir vite | ARMÉ puis ouvrir → le toboggan se gonfle | portes | evac
cb_wing | l | ISSUES D'AILE | Sortir au milieu | tirer → la porte se libère | portes | evac
cb_path | v | BALISAGE AU SOL | Trouver la sortie dans la fumée | s'allume seul → on suit les lumières | portes eclairage | toilettes
= 6 | POSTE DE L'ÉQUIPAGE | | 
cb_seat | l | STRAPONTIN PNC | Rester près de l'issue | se replie seul → passage libre | portes
cb_phone | b | INTERPHONE | Parler au poste et à la cabine | touche → appel des pilotes | cabine
cb_panel | e | PANNEAU DE CABINE | Lumières, musique, température, portes | toucher → zone réglée | cabine portes
cb_ext | b | EXTINCTEURS ET CAGOULE | Éteindre un début de feu | percuter → jet à la base des flammes | cabine
cb_med | b | TROUSSE ET DÉFIBRILLATEUR | Secourir un passager | ouvrir → la voix guide | cabine
= 6 | OFFICE ET TOILETTES | | 
cb_oven | i | FOURS ET CAFETIÈRES | Service | ON → gros appel de courant | office reseau
cb_cb | b | DISJONCTEURS D'OFFICE | Couper un appareil en panne | tirer → hors tension | office reseau | fumee
cb_wc | v | DÉTECTEUR DE FUMÉE DES TOILETTES | Repérer une cigarette | fumée → alarme en cabine | cabine | toilettes
cb_bin | v | EXTINCTEUR DE LA POUBELLE | Éteindre sans personne | chaleur → il se vide seul | cabine | toilettes
= 6 | CACHÉ DANS LES PAROIS | | On ne les voit jamais, mais chaque bouton passe par eux.
cb_wire | v | FAISCEAUX ÉLECTRIQUES | Porter courant et données | sous le plancher et au plafond → jusqu'aux ailes | reseau | fumee
cb_duct | v | GAINES D'AIR | Amener l'air des packs | bouches au plafond, sorties au plancher | packs cabine
cb_isol | v | ISOLANT | Chaleur, bruit, feu | ralentit la flamme | cabine | fumee
`;
const LEAR = `
= 6 | CABINE D'AFFAIRES | | Six à huit places : le copilote fait la démonstration.
cb_seat | l | FAUTEUIL | Pivoter, se verrouiller | position décollage → dos à la marche ou face | cabine
cb_belt | i | CEINTURE | Tenir le passager | boucler → serrer | cabine
cb_mask | v | MASQUE | Respirer | tombe seul vers 14 000 ft de cabine | masques | masques
cb_door | l | PORTE EN DEUX PARTIES | Entrer et sortir | le bas fait escalier | portes
cb_exit | l | ISSUE DE SECOURS | Seconde sortie | tirer → panneau libéré | portes | evac
cb_ext | b | EXTINCTEUR | Feu de cabine | percuter | cabine
cb_bag | v | SOUTE | Bagages | charge limitée, sanglée | soute
cb_cab | v | CÂBLES SOUS LE PLANCHER | Relier le volant aux gouvernes | tirer le volant → le câble avance | cables
`;
const CESSNA = `
= 6 | CABINE DU CESSNA | | Quatre places : le pilote fait tout, y compris le briefing.
cb_seat | l | SIÈGE SUR RAIL | Atteindre les palonniers | vérifier le verrou → il ne doit pas reculer au décollage | cabine
cb_belt | i | CEINTURE ET HARNAIS | Protéger la tête | boucler | cabine
cb_door | l | PORTES | Évacuer | entrouvrir avant un atterrissage forcé → elle ne se coince pas | portes
cb_ext | b | EXTINCTEUR | Feu à bord | percuter | cabine
cb_bag | v | COMPARTIMENT À BAGAGES | Charger | 54 kg au plus à l'arrière → sinon centrage trop arrière | cabine
cb_win | l | FENÊTRE | Voir si le pare-brise givre | ouvrir | vitres
cb_cab | v | CÂBLES SOUS LE PLANCHER | Relier volant et gouvernes | visibles par les trappes de visite | cables
`;
const HELICO = `
= 6 | CABINE DE L'HÉLICOPTÈRE | | 
cb_belt | i | HARNAIS | Quatre points d'attache | boucler → tourner pour ouvrir | cabine
cb_head | b | CASQUE AUDIO | Parler malgré le bruit | bouton → interphone | antennes
cb_door | l | PORTES | Sortir par l'avant, jamais vers le rotor arrière | ouvrir au signal du pilote → s'éloigner courbé | portes
cb_vest | b | GILET | Vol au-dessus de l'eau | tirer dehors → gonflé | flotteurs
cb_ext | b | EXTINCTEUR | Feu de cabine | percuter | cabine
cb_trans | v | TRANSMISSION AU PLAFOND | Porter la puissance au rotor | bruit de fond normal → tout changement s'annonce | btp rotor
`;
const CHASSE = `
= 6 | AUTOUR DU PILOTE | | Il n'y a pas de cabine : le pilote est la cabine.
cb_suit | v | PANTALON ANTI-G | Garder le sang dans la tête | virage serré → il se gonfle | siege
cb_mask | v | MASQUE | Oxygène et micro | relié à l'OBOGS | bouteille
cb_kit | v | PAQUETAGE DE SURVIE | Survivre après l'éjection | sous le siège | siege
`;
export const CABINES: Record<string, string> = { ligne: LIGNE, lear: LEAR, cessna: CESSNA, helico: HELICO, chasse: CHASSE };
