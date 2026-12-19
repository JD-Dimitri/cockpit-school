# GO PRO — REPRÉSENTATION MÉTÉOROLOGIQUE RADAR 2D ET 3D
# COCKPIT SCHOOL SIMULATOR PRO

Compléter les directives :

- CORRESPONDANCES_LOIS_PHYSIQUES.md
- GO_PRO_METEO_3D_COURS_PEDAGOGIE_19122026.md

Ajouter une exigence transversale :

PHY-010 — CARTOGRAPHIE MÉTÉOROLOGIQUE VOLUMÉTRIQUE

Utiliser la capture météorologique fournie par l'auteur
comme référence de représentation visuelle.

==================================================
1. OBJECTIF
==================================================

Remplacer la représentation simplifiée des phénomènes
météorologiques sous forme de cercles génériques par
une cartographie météorologique réaliste.

Conserver les symboles pédagogiques lorsqu'ils sont
utiles, sans les confondre avec des échos radar.

Créer des zones météorologiques :

- Irrégulières.
- Géoréférencées.
- Évolutives.
- Continues.
- Multicolores.
- D'intensités variables.
- Possédant une extension horizontale et verticale.

Appliquer cette directive à tous les aéronefs
et tous les parcours.

==================================================
2. CARTE MÉTÉOROLOGIQUE 2D
==================================================

Superposer à la carte géographique existante une couche
météorologique semi-transparente permettant de voir :

- Les pays.
- Les frontières.
- Les villes.
- Les aéroports.
- Les reliefs.
- Les océans.
- La route planifiée.
- La trajectoire réellement suivie.
- La position de l'aéronef.
- Les zones de précipitations.

Utiliser une palette radar cohérente, par exemple :

BLEU : précipitations très faibles.
VERT : précipitations faibles.
VERT CLAIR : précipitations modérées.
JAUNE : précipitations soutenues.
ORANGE : précipitations fortes.
ROUGE : précipitations très fortes.
MAGENTA : précipitations extrêmes, si cette catégorie
est justifiée par les données et le produit utilisé.

Cette palette est une proposition.
Calibrer les couleurs selon la grandeur représentée.

Afficher systématiquement une légende.

Distinguer notamment :

- Réflectivité radar en dBZ.
- Intensité estimée des précipitations.
- Type de précipitations.
- Intensité des turbulences.
- Risque de givrage.

Ne pas appliquer arbitrairement la même échelle
à toutes ces grandeurs.

==================================================
3. COUCHES MÉTÉOROLOGIQUES SÉLECTIONNABLES
==================================================

Ajouter des filtres sélectionnables :

- Radar de précipitations.
- Pluie.
- Neige.
- Grêle.
- Nuages.
- Vent.
- Rafales.
- Turbulences.
- Turbulences en air clair.
- Givrage.
- Brouillard.
- Visibilité.
- Température.
- Pression.
- Orages.
- Fronts météorologiques.
- Courants-jets.
- METAR / TAF, si disponibles.
- SIGMET, si disponibles.

Chaque couche possède sa propre représentation,
sa légende et ses limites.

Ne pas représenter les turbulences en air clair comme
des échos d'un radar classique de précipitations.

==================================================
4. CONSTRUCTION DES ZONES MÉTÉOROLOGIQUES
==================================================

Ne pas générer uniquement des disques homogènes.

Construire des champs météorologiques continus à l'aide
des méthodes compatibles avec le moteur existant :

- Grilles géographiques.
- Champs scalaires.
- Champs vectoriels.
- Interpolation spatiale.
- Bruit procédural contrôlé.
- Contours d'isovaleurs.
- Textures météorologiques.
- Volumes atmosphériques.

Chaque cellule ou zone doit posséder :

- Position.
- Extension.
- Altitude de base.
- Altitude du sommet.
- Intensité locale.
- Direction de déplacement.
- Vitesse de déplacement.
- Durée de vie.
- Conditions de développement.
- Conditions de dissipation.
- Provenance des données.

Les zones simulées doivent pouvoir se développer,
se déplacer, fusionner et se dissiper progressivement.

==================================================
5. EXPLORATION 3D PAR SURVOL OU CLIC
==================================================

Lorsque l'utilisateur survole une zone météorologique
sur la carte, afficher :

- Type de phénomène.
- Position géographique.
- Intensité.
- Altitude de base.
- Altitude du sommet.
- Direction de déplacement.
- Vitesse de déplacement.
- Heure de validité.
- Source des données.
- Notions du cours correspondantes.

Permettre ensuite d'ouvrir :

EXPLORER LA ZONE EN 3D

Afficher :

- Relief du sol.
- Couches atmosphériques.
- Nuages.
- Volumes précipitants.
- Zones de convection.
- Champs de vent.
- Position de l'aéronef.
- Niveau de vol.
- Extension verticale des phénomènes.

Ajouter un curseur d'altitude permettant d'explorer
les différentes tranches atmosphériques.

Ajouter une coupe verticale de la zone sélectionnée.

La coupe doit pouvoir être orientée selon la route
de l'aéronef ou selon une direction choisie.

Ne pas modifier le vol durant l'exploration.

==================================================
6. CORRESPONDANCE AVEC LE RADAR DU COCKPIT
==================================================

La carte météorologique pédagogique et les instruments
doivent exploiter la même source météorologique centrale.

Cependant, respecter les capacités réelles ou simulées
de chaque équipement de bord.

Un radar embarqué ne doit pas afficher automatiquement
toutes les informations disponibles sur la carte mondiale.

Tenir compte, selon le modèle d'équipement :

- Portée.
- Orientation.
- Inclinaison du faisceau.
- Champ de balayage.
- Altitude.
- Atténuation des échos.
- Limites de détection.
- Disponibilité du radar.

Ne pas ajouter arbitrairement un radar météorologique
à un aéronef qui n'en possède pas.

==================================================
7. SYNCHRONISATION GLOBALE
==================================================

Utiliser une architecture commune :

CHAMP MÉTÉOROLOGIQUE CENTRAL
    |
    +--- Carte météorologique 2D
    +--- Radar embarqué
    +--- Exploration volumétrique 3D
    +--- Coupe verticale
    +--- Moteur de vol
    +--- Cockpit
    +--- Hublots
    +--- Vue extérieure
    +--- Vue du sol
    +--- Environnement sonore
    +--- Exercices pédagogiques

Une modification du champ météorologique doit être
répercutée dans tous les modules concernés.

Ne jamais générer indépendamment la météo de la carte
et celle du cockpit.

Respecter les limites des instruments et la visibilité
réelle depuis chaque position.

Respecter PHY-001 :
aucune précipitation extérieure ne doit traverser
les vitrages ou les volumes fermés des aéronefs.

==================================================
8. DONNÉES MÉTÉOROLOGIQUES
==================================================

Prévoir deux modes distincts :

A. MÉTÉO SIMULÉE

- Scénarios pédagogiques reproductibles.
- Phénomènes paramétrables.
- Évolution dans le temps.
- Exercices.
- Imprévus.
- Relecture.

B. MÉTÉO ISSUE DE DONNÉES EXTERNES

Étudier ultérieurement les sources pertinentes :

- Météo-France.
- NOAA.
- Copernicus.
- EUMETSAT.
- Open-Meteo.
- Sources aéronautiques autorisées.

Vérifier leurs licences, leurs couvertures,
leurs résolutions et leurs conditions d'utilisation.

Distinguer observations radar, données satellitaires,
prévisions et phénomènes simulés.

Ne pas présenter une reconstruction 3D estimée à partir
d'une carte 2D comme une mesure volumétrique réelle.

Afficher la provenance et l'heure de validité.

Le simulateur reste un environnement pédagogique,
non un outil de préparation opérationnelle homologué.

==================================================
9. COURS MÉTÉOROLOGIQUES ASSOCIÉS
==================================================

Ajouter les chapitres suivants :

- Comprendre une carte radar météorologique.
- Comprendre la réflectivité.
- Comprendre les couleurs.
- Comprendre les précipitations.
- Comprendre les cellules convectives.
- Comprendre les limites du radar.
- Comprendre les coupes atmosphériques.
- Comprendre les champs météorologiques 3D.
- Comprendre les différences entre observations,
  prévisions et simulations.
- Comprendre les différences entre précipitations,
  turbulence et givrage.

Relier chaque notion :

- Au cours préparatoire.
- Aux cours mathématiques.
- Aux schémas.
- Aux exercices.
- Aux annexes.
- Au glossaire.
- Aux PDF.
- Au mode CODE SCANNER.

==================================================
10. TESTS ET VALIDATION
==================================================

Vérifier :

- Cohérence de la carte et du cockpit.
- Correspondance des coordonnées géographiques.
- Correspondance des altitudes.
- Continuité des contours.
- Évolution temporelle.
- Déplacement des zones météo.
- Cohérence des couleurs et légendes.
- Limites du radar embarqué.
- Fonctionnement du curseur vertical.
- Respect des collisions physiques.
- Performances sur ordinateur et mobile.

Produire des captures comparatives :

1. Carte météorologique mondiale.
2. Carte régionale détaillée.
3. Radar du cockpit.
4. Exploration météorologique 3D.
5. Coupe verticale.
6. Vue depuis un hublot.
7. Vue extérieure de l'aéronef.

Toutes les captures comparatives doivent correspondre
au même état et au même instant simulés.

Appliquer J3DS AI SYNC.
Respecter les branches autorisées et les gels existants.
Ne pas fusionner dans main.
Ne pas déployer sans autorisation.

Inclure les résultats dans le rapport :

F → TF → RF → BIL → JP → JPGLOB.