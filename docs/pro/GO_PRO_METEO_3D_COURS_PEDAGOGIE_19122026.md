COCKPIT SCHOOL SIMULATOR PRO — MÉTÉOROLOGIE 3D ET COURS
19/12/2026 — Prompt unique à transmettre à Claude Code dans VS Code

Dépôt : JD-Dimitri/cockpit-school
Branche : vérifier la branche de développement autorisée réelle avant intervention. L'autorisation précédente porte sur realistic-3d-immersion ; ne pas créer/pousser une nouvelle branche PRO sans autorisation explicite.
1. Décision de l'auteur — priorité PRO
Recentrer COCKPIT SCHOOL SIMULATOR sur l'apprentissage du pilotage. La météorologie devient une priorité pédagogique et la seule extension visuelle 3D prioritaire de ce lot. Le gel des nouvelles extensions 3D des personnages, bâtiments et cockpits reste applicable. Ne pas installer de nouveaux modèles d'aéronefs ou personnages.

Le travail doit couvrir tous les aéronefs, parcours et scénarios compatibles. Préserver les cours, calculateurs, fonctionnalités météo, instruments, scénarios, scènes et données existants. Ne pas développer un second moteur météo ni dupliquer les cours de calcul.

L'auteur ouvrira VS Code pour poursuivre la version PRO React/Symfony. Intégrer le travail dans l'architecture réelle après audit, en privilégiant la réutilisation et une migration non destructive.
2. Audit préalable — ce que montrent les captures
Les captures de l'auteur montrent déjà un panneau « Imprévus météorologiques » avec :
- Jour et nuit ; soleil, ciel dégagé, ciel nuageux, temps sec.
- Pluie, neige, grêle, bruine verglaçante.
- Orage, brouillard, vent fort, tempête, ouragan.
- Cumulus, TCU, stratus, stratocumulus, altocumulus/altostratus, cirrus et lenticulaires.
- Turbulence en air clair (CAT), mécanique, thermique et sillage.
- Imprévus en route et à destination : orage, ligne de grains, turbulence, givrage, brouillard, micro-rafale, vent de travers, piste contaminée.
- Événements actifs et annulation.
Les images montrent aussi des effets de particules et de traits blancs dans le cockpit, et un exemple de neuf imprévus actifs à la même heure. Cela prouve l'existence de l'interface et de rendus apparents, pas la validité du moteur ni la cohérence physique de toutes les combinaisons.

Lire AGENTS.md, registre GO_3D_SUP et documents de passation. Vérifier branche, état Git, versions et tests. Inventorier pour chaque phénomène : sélection UI, données d'origine, rendu 3D, champs physiques, effets sur instruments et vol, scénarios, documents météo, cours existants, tests. Statuts : confirmé, incomplet, décoratif seulement, non implémenté, non vérifié.

Relever les éventuelles incohérences de textes et de règles. Exemples à auditer :
- Des sélections de nuages, précipitations et turbulences s'appliquent-elles simultanément au même point/altitude/instant ou à des régions et phases distinctes ?
- Les effets de neige, pluie, grêle et bruine sont-ils réellement différenciés ?
- Une couche de nuages bas ou de bruine verglaçante n'est pas automatiquement présente au niveau d'un avion en haute croisière.
- Le texte « chercher une trouée au radar » ou certaines consignes générales d'approche ne doivent pas être présentés comme une solution sûre universelle. Faire vérifier et reformuler les conseils avec les références applicables, selon appareil et contexte.
Ne pas prétendre avoir identifié une cause logicielle certaine à partir d'une capture seule.
3. Renforcement des rendus météorologiques 3D
Créer une représentation spatiale et temporelle cohérente de l'atmosphère à partir des mécanismes existants. La météo observée depuis le cockpit ne doit pas être un simple filtre ou un ensemble de particules attachées à la caméra.
3.1 Catalogue de phénomènes — compléter uniquement les manques
Famille	Conditions à couvrir
Ciel et lumière	Jour/nuit, aube/crépuscule, ciel clair, nuages partiels, ciel couvert, luminosité et diffusion atmosphérique
Nuages	Dix genres OMM : Ci, Cc, Cs, Ac, As, Ns, Sc, St, Cu, Cb ; TCU et lenticulaires comme formes particulières
Précipitations	Bruine, pluie, averses, pluie forte, neige, neige mêlée à pluie, grésil/granules de glace selon classification, grêle, bruine et pluie verglaçantes
Visibilité	Brume, brouillard, plafond bas, brume sèche, poussière/sable selon lieu, visibilité réduite par précipitations
Vent	Vent calme/fort, rafales, direction variable, vent de face/arrière/travers, cisaillement, courant-jet
Turbulence	Thermique, mécanique, orographique, air clair, sillage ; intensité et localisation
Convection	Cumulus en développement, TCU, cumulonimbus, orage, éclair, tonnerre, ligne de grains, micro-rafale
Givrage	Conditions atmosphériques compatibles, givrage structurel simulé, accumulation/évolution et effets selon appareil
Systèmes	Anticyclones, dépressions, fronts, perturbations, cyclones tropicaux selon région ; relief, ondes et effets locaux
Surface	Piste sèche, mouillée, eau, neige, neige fondante, glace ; effets selon données validées du modèle
Ne pas inventer des seuils universels de sécurité ni des lois de dégradation de performance sans documentation. Les valeurs d'équilibrage du jeu doivent être signalées comme simulation.
3.2 Nuages
- Formes conformes à leur famille, couches avec base, sommet, épaisseur, couverture, densité et évolution.
- Préférer un rendu volumétrique ou pseudo-volumétrique optimisé (textures 3D/volumes, compositing ou approche existante) ; LOD en fonction de distance et performance.
- Depuis le sol : plafond et relief visuellement perceptibles ; en montée : approche puis traversée progressive de couche ; en altitude : vue au-dessus et dessous ; depuis l'extérieur : masses cohérentes.
- Cb reconnaissable par développement vertical, structure et évolution ; nuages stratiformes en couches ; cirrus fins et fibreux ; lenticulaires seulement dans un contexte compatible.
- Ne pas faire apparaître tous les nuages au même niveau.
- Les nuages évoluent spatialement et temporellement et ne tournent pas avec la caméra.
3.3 Précipitations, vitrage et visibilité
- Générer les précipitations dans un volume local adapté à la position et au déplacement de l'aéronef. Vitesse relative et direction influencées par le mouvement et le vent.
- Pluie : gouttes / traînées proportionnées ; neige : flocons plausibles ; grêle : particules spécifiques ; bruine : petites gouttelettes, pas de gros flocons blancs systématiques.
- Le vitrage du cockpit reçoit des effets distincts du volume extérieur ; pas de pluie/neige à l'intérieur d'une cabine fermée.
- Essuie-glaces, dégivrage et ventilation uniquement si le modèle d'appareil les possède. Préserver l'existant, l'état des commandes et les limites physiques documentées. Ne pas faire apparaître automatiquement un essuie-glace inexistant.
- Brouillard et précipitations réduisent progressivement la visibilité avec la distance : piste, sol, horizon, trafic et éclairage.
- Éviter les bandes rectilignes artificielles, les flashes permanents, les particules traversant le cockpit, et les transitions instantanées sans raison.
3.4 Vent, turbulence, convection, givrage
- Représenter le vent comme un vecteur local, évoluant selon position, altitude et temps.
- La turbulence doit influencer l'état de vol si le moteur le permet ; le rendu n'est qu'une conséquence, et la caméra ne doit pas créer une fausse turbulence indépendante de l'avion.
- Une turbulence en air clair peut ne présenter aucun indice visuel apparent ; ne pas dessiner de nuage artificiel juste pour la rendre visible. Un mode pédagogique optionnel et clairement étiqueté peut montrer les champs et vecteurs invisibles.
- Les phénomènes convectifs ont une position, emprise et évolution ; éclairs localisés, éclairage crédible, tonnerre adapté, visibilité réduite si pertinent.
- Le givrage visuel et les effets physiques dépendent des conditions et capacités de l'aéronef. Ne jamais supposer que neige = givrage ni que toute température négative suffit. Ne présenter aucune manœuvre universelle comme garantie de sécurité.
- Conserver la distinction entre simulation pédagogique et données ou procédures réelles. Un radar météorologique simulé n'est pas un détecteur omniscient.
3.5 Source de vérité météo
Conserver un état météo canonique, partagé entre le moteur de vol, les scènes, l'UI, les exercices, les messages simulés et les instruments compatibles. Séparer au minimum :
// Contrat de conception à adapter aux types réellement disponibles.
type WeatherSource = 'simulated' | 'observed' | 'forecast' | 'scenario';
type WeatherVolume = {
  id: string;
  phenomena: string[];
  source: WeatherSource;
  validFromUtc: string;
  validToUtc: string;
  baseMslM: number;
  topMslM: number;
  // Géométrie horizontale et advection dans le repère du moteur.
  horizontalRegionId: string;
};
type LocalWeatherSample = {
  simulatedAtUtc: string;
  temperatureC: number;
  pressureHpa: number;
  dewPointC?: number;
  visibilityM?: number;
  windEastMps: number;
  windNorthMps: number;
  windUpMps: number;
  cloudIds: string[];
  precipitation?: string;
  turbulenceLevel?: string;
  icingPotential?: string;
  runwayCondition?: string;
};
Distinguer pression/altitude/niveau de vol, références sol et mer, observation/prévision/simulation, météo locale et météo destination. L'échantillonnage doit dépendre de la position réelle et de l'heure simulée, pas de la seule liste de cases cochées.

Une règle de cohérence doit être contextuelle : incompatible au même point/instant/altitude ne veut pas dire impossible sur tout le trajet. Faire apparaître les motifs de refus dans l'interface et les relier au cours. Autoriser les combinaisons plausibles à différentes couches ou distances, mais empêcher l'accumulation arbitraire de scénarios incompatibles. Les imprévus ont une zone, une fenêtre temporelle, un état, des conditions d'apparition et de résolution. Conserver un mode explicite de test multi-événements.

Séparer météo préparée, phénomène en route, destination et effets de sillage liés au trafic. Utiliser graines déterministes et horloge simulée pour replay. Ne pas afficher des observations réelles périmées comme actuelles ; montrer la date, source et état de disponibilité si données réelles disponibles. Mode simulé par défaut ; pas de clé exposée ni de collecte non autorisée.
3.6 Performance
La qualité météorologique devient prioritaire, mais le rendu ne doit pas dégrader les instruments, le moteur de vol ni la réactivité. Adapter qualité, LOD, distance, nombre de particules, résolution des volumes et coût GPU aux capacités PC/mobile. Vérifier avec mesures réelles ; proposer une option qualité et non une promesse de FPS non mesurée.
4. Réorganisation du bloc unique COURS
Conserver le bouton/bloc principal COURS. Organiser son contenu comme suit :

COURS
00 — Cours préparatoire : comprendre avant de piloter
01 — Cours météorologiques
02 — Cours mathématiques et calculs aéronautiques
03 — Lien cours mathématiques et conditions météorologiques
04 — Autres cours de pilotage déjà présents (conserver leur organisation cohérente)
ANNEXES
GLOSSAIRE
MES NOTES

Ne pas mélanger tous les calculs avec le cours météo, mais ne pas les isoler pédagogiquement : mettre des liens bidirectionnels vers les prérequis, calculs et exemples connexes. Tous les cours existants restent accessibles. Pas de duplication de contenu canonique.
5. Cours 00 — préparatoire obligatoire comme point de départ
Tout commence par ce cours. Il doit être très clair, progressif et accessible à quelqu'un qui débute. Aucun jargon non défini. Première ouverture de COURS : afficher le cours préparatoire ; proposer une reprise de progression aux visites suivantes. Ne pas bloquer l'accès aux notions, au glossaire ni aux cours déjà étudiés.

Objectif : comprendre le lien entre le monde physique, l'avion, les instruments, les mathématiques et les décisions du pilote.

Plan :
1. Qu'est-ce qu'un aéronef et que signifie piloter ?
2. Ce que l'on observe dehors, ce que l'on mesure et ce que les instruments indiquent.
3. Les quatre forces (portance, poids, poussée, traînée) et leur équilibre ; schémas simples.
4. L'air est une matière : masse, pression, température, densité et humidité.
5. Les mouvements de l'air : vent, rafales, convection.
6. L'altitude : hauteur au-dessus du sol, altitude, niveau de vol ; références et unités sans confusion.
7. Les mouvements de l'avion : axes, roulis, tangage, lacet ; cap, route, vitesse air/sol.
8. Les nombres indispensables : unités, proportions, angles, conversions et lecture de graphique.
9. Pourquoi la météo change ce que ressent l'avion, ses indications et les décisions.
10. Comment apprendre dans le simulateur : lire un cours, consulter les schémas, écrire une note, faire un exercice, observer en 3D, comprendre son erreur, recommencer.
Méthode : une notion à la fois, explication intuitive avant formule, exemple quotidien, schéma annoté, exemple aéronautique fictif, mini-question corrigée. Expliquer les termes dans leur contexte. Prévoir un petit bilan diagnostique non punitif et des renvois vers les chapitres utiles. Pas d'affirmation de qualification réelle.
6. Cours 01 — météorologie aéronautique
Créer un cursus original en français, construit progressivement, documenté et relu. S'appuyer sur les références publiques ci-dessous sans recopier les manuels.
Chapitre	Contenu et démonstration
M01 Atmosphère	Composition, couches, troposphère, pression et densité, référence ISA
M02 Température et chaleur	Échauffement, refroidissement, rayonnement, convection, profils verticaux, inversion
M03 Eau dans l'air	Humidité, saturation, point de rosée, condensation, changements d'état
M04 Nuages	Les dix genres OMM, formes particulières, base/sommet/couverture, reconnaissance depuis le sol et le vol
M05 Précipitations	Formation, pluie/bruine/neige/grêle et conditions verglaçantes, effets et limites
M06 Pression et vent	Gradient, anticyclone/dépression, circulation, vents locaux, rafales, courant-jet
M07 Masses d'air et fronts	Front chaud, froid, occlus, stationnaire, trajectoires et évolution
M08 Visibilité et plafond	Brouillard, brume, visibilité, RVR, effet sur références visuelles, distinction VMC/IMC et VFR/IFR
M09 Turbulences et relief	Convection, mécanique, orographie, CAT, sillage, cisaillement, micro-rafale ; mécanismes et limites des indices visuels
M10 Convection et orages	Formation et évolution, Cb, ligne de grains, dangers associés, observation 3D
M11 Givrage et contamination	Conditions, formes, effets sur avion, piste ; limites selon appareil et documents applicables
M12 Météorologie de grande échelle	Systèmes perturbés, climat et saison, cyclones tropicaux, régions et relief
M13 Informations aéronautiques	METAR, SPECI, TAF, SIGMET, TEMSI, WINTEM, cartes, radar/satellite, temporalité, limites
M14 Préparation et décision	Étude d'un dossier météo fictif, route, niveaux, destination, dégagement, incertitude et conséquences
M15 Révision et pratique	Cas simulés, observation, interprétation, QCM, débriefing et correction
Les chapitres ne doivent pas être de simples listes de définitions. Pour chaque chapitre : objectifs, prérequis, notions, mécanismes, schéma original annoté, exemple simple, application simulée, erreur fréquente, résumé, exercices corrigés, notions de glossaire et sources datées. Expliquer ce qui est un phénomène invisible et ce que le rendu pédagogique ajoute artificiellement. Les évaluations de sécurité ne remplacent ni formation agréée ni documentation opérationnelle.
7. Cours 02 — mathématiques et calculs aéronautiques
Conserver intégralement les cours et calculateurs existants ; les auditer et les organiser :
- Unités et conversions (m, ft, NM, kt, m/s, hPa, °C, °F, temps).
- Arithmétique, proportions, pourcentages, règle de trois.
- Géométrie, angles, trigonométrie, vecteurs et conventions de direction.
- Lecture de tableaux et graphes, interpolation avec limites.
- Distance, vitesse et durée.
- Cap/route, dérive et triangle des vitesses.
- Carburant, consommation, autonomie et réserve dans des exercices fictifs ; limites opérationnelles propres à l'appareil.
- Grandeurs d'altitude, pression, densité et performances, progression adaptée au niveau.
- Statistiques de base et incertitude des mesures/prévisions.
Pas d'introduction de formule non expliquée : définir chaque symbole et unité, exposer les hypothèses, montrer le calcul étape par étape et vérifier le résultat.
8. Cours 03 — lien mathématiques et conditions météorologiques
Ce chapitre transversal est obligatoire, distinct des deux blocs mais connecté à chacun. Il transforme la théorie en compréhension concrète.
Notion mathématique	Application météo/vol	Schéma ou activité
Vecteurs	Vitesse air + vent = vitesse sol	Triangle des vitesses interactif
Trigonométrie	Composantes de vent de face/travers	Angle entre axe et vent, projections
Distance, vitesse, temps	Effet du vent sur durée	Comparer deux trajets fictifs
Proportions	Effet d'un changement d'horaire sur consommation simulée	Graphique de temps/consommation
Fonction et graphique	Température selon altitude	Profil vertical annoté, inversion
Pression et densité	Relation physique, atmosphère standard et écarts	Courbes et hypothèses
Humidité	Température/point de rosée et saturation	Schéma de condensation
Géométrie spatiale	Base, sommet et épaisseur d'une couche	Coupe verticale interactive
Dérivée intuitive	Variation de vitesse/direction du vent dans l'espace	Champ de vecteurs, cisaillement
Incertitude	Observation vs prévision, évolution	Comparer données et hypothèses
Exemple de niveau débutant, purement mathématique :
- Axe de référence 090° et vent de 120° à 20 kt (même référence angulaire).
- Écart : 30°.
- Projection latérale : 20 sin(30°) = 10 kt.
- Projection longitudinale : 20 cos(30°) ≈ 17,3 kt, de face dans cet exemple.
- Expliquer la convention météorologique du vent venant de 120°, le signe et la différence entre références vraie et magnétique. Ne pas conclure à l'autorisation de décoller/atterrir ; ce n'est pas une évaluation opérationnelle.
Prévoir des exercices interactifs avec valeurs ajustables, résultats, unités, étapes et corrections. Chaque exercice possède un bouton « Voir dans le simulateur » qui charge un scénario météo pédagogique prédéfini et reproductible, sans modifier silencieusement le vol actif. Puis retour au cours avec progression conservée.
9. Notions cliquables, schémas, annexes et glossaire
Dans chaque cours, rendre les termes importants cliquables et accessibles au clavier, sans remplacer le texte par une simple icône. Exemple : cliquer sur « point de rosée » ouvre une boîte avec :
- définition rédigée en termes simples ;
- illustration ou schéma annoté (lorsque pertinent) ;
- exemple concret et lien vers chapitre ;
- bouton « Approfondir » menant à l'annexe détaillée ;
- bouton « Voir dans le glossaire » ;
- bouton « Ajouter une note ».
Le clic ne quitte pas la page. Fermer par Échap, bouton de fermeture, focus restauré ; éviter de bloquer la navigation sur mobile. Les schémas sont originaux, lisibles, accompagnés de légendes et unités, avec alternative textuelle. Si une notion est complexe, fournir animation interactive côté React et version statique imprimable dans le PDF.

Annexes : explications approfondies, démonstrations mathématiques, tableaux d'unités, cartes commentées fictives, exemples METAR/TAF, coupes météo, lexique symboles. Ajouter une entrée canonique par notion et un renvoi depuis toutes les occurrences. Ne pas dupliquer.

Glossaire : reprendre tous les sigles et notions de tous les cours, organisés par chapitre et ordre alphabétique, avec recherche, filtres et index global A–Z. Chaque fiche : terme, sigle, développement original et traduction FR si applicable, définition simple, définition détaillée, unité si pertinente, exemple, source et chapitres liés. Exemples à traiter : ISA, QNH, QFE, FL, AGL/AMSL, IAS/CAS/TAS/GS, UTC, NM/kt/ft/hPa, METAR, SPECI, TAF, SIGMET, TEMSI, WINTEM, RVR, VMC/IMC, VFR/IFR, CAT, TCU, CB, FEW/SCT/BKN/OVC, DZ/FZDZ, RA/FZRA, SN, TS, FG/BR, wind shear. Définir les sigles réellement utilisés par le simulateur, distinguer systèmes et autorités lorsque les conventions diffèrent.
10. Notes personnelles et progression
Dans chaque cours et chaque chapitre :
- panneau « Mes notes » ouvert/réduit à volonté ;
- création, modification, suppression avec confirmation, recherche, export imprimable ;
- rattachement au cours, chapitre, notion ou passage stable, même après mise à jour ;
- sauvegarde automatique avec état réel « enregistré » / « en cours » / « erreur » ;
- progression par chapitre, favoris, dernier emplacement lu, reprise ;
- possibilité d'écrire sans interrompre la leçon et de retrouver ses notes au retour.
Version PRO : persister par utilisateur dans Symfony avec contrôles d'accès côté serveur. Si système de comptes pas encore prêt, prévoir un stockage local provisoire clairement signalé, sans prétendre à une synchronisation serveur. Les notes ne sont pas publiques. Préserver les notes lors des évolutions des contenus et export PDF optionnel séparé, sans mélanger données privées et manuel commun.
11. Bloc PDF — un véritable lecteur de cours
Tous les cours doivent être consultables dans un bloc PDF intégré au module COURS. Fournir un PDF par cursus/volume et un export consolidé si utile, avec texte sélectionnable, sommaire cliquable, signets hiérarchiques, numéros de page, liens vers chapitres et glossaire/annexes, retour au sommaire, recherche, zoom, téléchargement/impression.

Important : un PDF natif n'offre pas partout les mêmes interactions qu'une application React. Ne pas rendre les boîtes de notion ou notes dépendantes d'un script embarqué dans le PDF. Concevoir une vue cours interactive React et un véritable volet/lecteur PDF synchronisé, alimentés par le même contenu canonique versionné. Dans l'application, une notion cliquable ouvre la boîte React ; dans le PDF exporté, elle ouvre une destination interne, une note explicative ou une référence à l'annexe/glossaire. Le PDF reste lisible hors ligne sans serveur. Prévoir dans l'interface le saut vers la page ou section correspondante. Éviter iframe opaque qui empêchent l'interaction ou liens simulés non fonctionnels.

Les PDF doivent être générés avec des liens et signets réels, et vérifiés dans au moins un lecteur indépendant. Les schémas interactifs ont une représentation statique lisible. Tables des matières réellement cliquables, aucune page blanche involontaire, dépassement de marges, texte trop petit ou liens cassés. Conserver un rendu imprimable A4.
12. Architecture PRO React/Symfony — contrat de contenu
Adapter ces entités au système existant, sans inventer des chemins ou services déjà présents :
- Course, Chapter, Section, Concept, GlossaryEntry, Appendix, Diagram, Exercise, WeatherScenario, SourceReference, CourseVersion.
- Relations : prérequis, renvois croisés, liens notions/sources/scénarios, ordre stable.
- UserNote : propriétaire, courseId, chapterId, conceptId facultatif, ancre stable, texte, createdAt, updatedAt.
- UserProgress : utilisateur, section, état, dernière lecture, tentatives.
- Export PDF : version canonique, sommaire, destinations de page, métadonnées.
React : navigation COURS, lecture, notions, schémas, notes, glossaire, table de matières, lecteur PDF et exercices liés au simulateur.
Symfony : API versionnée, contenu pédagogique, progression, notes, autorisations, export selon architecture réelle. Base relationnelle. Les calculs interactifs et le rendu 3D restent côté client. Les règles de validation des notes et autorisations doivent être côté serveur ; prévenir injection et accès aux notes d'autrui. Tests de contrat, migrations non destructives et sauvegardes. Aucun secret dans Git.
13. Sources de référence consultées le 19/12/2026
Sources publiques pour rédiger du contenu original, documenter mécanismes, classifications et limites. Vérifier la version applicable au contexte français/européen avant toute affirmation réglementaire.
- OMM — International Cloud Atlas : https://cloudatlas.wmo.int/en/home.html
- OMM — Les dix genres de nuages : https://cloudatlas.wmo.int/en/principles-of-cloud-classification-genera.html
- Météo-France — Guide aviation, édition 2024 : https://meteofrance.fr/sites/default/files/files/editorial/Guide_aviation_2024.pdf
- DGAC/DSNA — SOFIA-Briefing, consultation TEMSI et WINTEM : https://sofia-briefing.aviation-civile.gouv.fr/
- FAA — Aviation Weather Handbook FAA-H-8083-28B : https://www.faa.gov/regulationspolicies/handbooksmanuals/aviation/faa-h-8083-28b-aviation-weather-handbook
- EASA — Easy Access Rules Aircrew et ressources de formation, matière 050 météorologie : https://www.easa.europa.eu/en/document-library/easy-access-rules/online-publications/easy-access-rules-aircrew-regulation-eu-no
- NOAA Aviation Weather Center — descriptions des données météo (conventions américaines à distinguer du contexte européen) : https://aviationweather.gov/help/data/
Les conditions météorologiques et exercices sont destinés à l'apprentissage simulé, ne remplacent pas un briefing officiel, la documentation de l'appareil, une instruction certifiée ni une décision opérationnelle réelle. Ne pas attribuer une procédure ou une limite universelle à tous les aéronefs.
14. Plan de réalisation et recette par l'auteur
Ordre obligatoire :
1. Audit et matrice des conditions météo existantes. Identifier les incohérences et réutiliser le moteur.
2. Implémenter le cours préparatoire et la nouvelle architecture du bloc COURS en priorité.
3. Compléter le cursus météorologique, réorganiser les mathématiques et créer le chapitre de liaison.
4. Mettre en place clics sur notions, schémas, annexes, glossaire, notes, progression et PDF cliquables.
5. Améliorer les rendus météo et compléter les phénomènes manquants, avec liens vers les démonstrations et exercices.
6. Valider chaque famille météo dans tous les profils d'aéronefs compatibles et la cohérence avec les cours.
7. Préparer une revue de l'auteur : ne pas lancer d'autres extensions 3D avant son contrôle.
Tests bloquants :
- [ ] COURS s'ouvre par le préparatoire à la première visite, les autres cours restent accessibles.
- [ ] Les cours météo et calculs sont distincts sous COURS ; chapitre de liaison réel, avec exercices corrigés.
- [ ] Chaque notion utilisée possède une définition ou un lien valide ; glossaire par chapitre et A–Z.
- [ ] Clic ouvre une boîte accessible, schéma lisible, lien approfondissement ; retour à la position de lecture.
- [ ] Notes persistantes, privées, modifiables, retrouvables, exportables ; pas de perte après rechargement.
- [ ] PDF réels, signets et sommaire cliquables, navigation et recherche fonctionnelles, document imprimable.
- [ ] Scénarios météo spatialement et temporellement cohérents ; pas de pluie dans cabine fermée.
- [ ] Différences pluie/neige/grêle/bruine visibles, couches nuageuses plausibles, transition sol/montée/croisière/descente.
- [ ] Pas de perturbation artificielle de l'état de vol, des instruments et du HUD.
- [ ] Modes PC/mobile, jour/nuit, vue intérieure/extérieure, toutes phases pertinentes.
- [ ] Capture d'écran par condition et par vue pertinente, même commit et mêmes données de référence pour comparaison.
- [ ] Tests unitaires cohérence météo et calculs, tests de liens, API/notes, génération PDF, tests E2E des parcours et essais visuels.
- [ ] Documentation des limites et sources, aucun taux de réussite inventé, aucune nouvelle extension de personnages/cockpits.
Fournir au propriétaire une matrice des phénomènes : existant détecté, corrigé, ajouté, rendu 3D démontré, effets physiques validés, leçon liée, capture, test, défaut restant. Fournir de même une matrice des cours, annexes, glossaire, notes et PDF.
15. J3DS AI SYNC
Respecter AGENTS.md, permissions de branche, documents de passation et registre PRO/GO_3D_SUP. Après chaque lot cohérent : contrôler diff, tests, mise à jour de suivi, commit et push sur branche autorisée. Ne pas fusionner main, déployer en production, supprimer de fonctions ni réécrire l'historique sans autorisation. Ne pas publier de secrets ni attribution à Claude hors obligation légale.

Terminer chaque cycle par F → TF → RF → BIL → JP → JPGLOB. Distinguer réellement ce qui est implémenté, testé, visuellement validé, estimé et restant.

STOP après cette livraison pour revue de l'auteur. Priorité : apprendre, comprendre, observer la météo en 3D, relier les calculs, pratiquer, prendre des notes et progresser dans le pilotage. Pas de nouveaux chantiers d'immersion sans décision explicite.