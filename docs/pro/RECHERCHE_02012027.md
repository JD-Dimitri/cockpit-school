# Recherche du 02/01/2027 : porte-avions, aéronefs, aéroports

Demande de l'auteur (10:26) : sites, forums, vidéos et commentaires. Toutes les adresses sont dans la page Sources (`frontend/src/sources.json`), thème « Porte-avions et aéronavale », avec leur statut : lue, extrait seulement, ou repérée.

**Limites.** La recherche n'est pas exhaustive. YouTube n'a pas pu être lu (limite du service, deux essais) : ni vidéos, ni commentaires. Deux pages de maquette et un site photo n'ont pas répondu. Les pages d'un forum réservées aux inscrits n'ont pas été vues.

## Ce qui est établi, et ce que cela change

| Fait | Source | État chez nous |
|---|---|---|
| Brins nommés Athéna, Aphrodite (le meilleur), Andromède | récit embarqué ; alachassebordel ; Omnirole | **corrigé** : nom affiché à l'appontage |
| Tenues : jaune direction ; vert barré de noir techniciens ; bleu engins ; rouge carburant ; rouge barré armement ; blanc barré catapultes, brins, ascenseurs, optique | Éducation à la Défense (deux pages, sans doute de même origine) | **corrigé** pour les couleurs ; barres noires à dessiner |
| Brins espacés de 13 m, le premier à 45 m de l'arrière ; arrêt en 97 m, moins de 3 s | Omnirole | **à corriger** avec l'optique : nous avons 40, 52 et 64 m |
| Incidence d'appontage 15 à 16°, tenue par l'automanette ; environ 125 à 130 kt | Omnirole ; rapport BEAD 2008-008-A | à comparer au modèle (128 kt [ESTIMÉ]) |
| Circuit : 600 ft et 280 kt à la verticale, légèrement à tribord, break après 20 s, finale à 1,2 NM | alachassebordel | à ajouter à la mission |
| « Pedro » (hélicoptère de sauvetage, plongeur à bord) décolle le premier et se pose le dernier | récit de 2014 | à ajouter |
| « Cueillette » : inspection de la piste en ligne avant chaque pontée | récit de 2014 | à ajouter |
| On ne catapulte pas et on n'apponte pas en même temps (piste oblique occupée) | récit de 2014 | à vérifier chez nous |
| Brin cassant rompu vers 35 t de traction ; barrière montée en 10 minutes | alachassebordel | à ajouter |
| Coup de catapulte entendu dans tout le navire | récit de 2014 | sons de l'intérieur à faire |
| Lumière rouge la nuit dans les coursives ; surbaux à enjamber ; coursive « 110 mètres haies » | récit de 2014 ; site de maquette | éclairage rouge et surbaux à faire |
| Portes étanches à dix points de fermeture ; escaliers parfois à sens unique | site de maquette (extrait) | nos portes en ont huit : à corriger |
| Repérage : tranches A à T de l'avant vers l'arrière, pont, numéro du local (impair à tribord, pair à bâbord, 0 au milieu) ; exemple I0411 | récit embarqué | à ajouter sur les plaques |
| Quinze ponts et faux-ponts ; 2 000 à 2 500 locaux selon les sources | Forum Marine ; récit de 2014 | nous montrons 8 étages et 113 locaux |
| Hôpital : ascenseur pour deux brancards ; PC cargaison ; cabine de réglage des brins | récit embarqué | à ajouter |
| A320 : eau potable à 31,3 m du nez, 0,3 m à gauche, 2,6 m de haut ; eaux usées à 31,3 m, 0,8 m à droite, 2,8 m | Airbus, AC A320 06/2024 | bases exactes pour placer les camions |
| Au parking : groupe électrique, climatisation, catering, tapis à bagages, citerne ou oléoserveur, nettoyage, eau, eaux usées | AviationHunt ; National Academies | aucun de ces véhicules n'existe encore |

## Désaccords entre sources

- **Hauteur du pont** : 17,20 m (forum Heller Forever) contre 16,5 m chez nous. Gardé, à trancher avec une source officielle.
- **Passerelle aviation** : « au sommet de l'îlot » (récit embarqué), « quelques ponts en dessous » de la navigation (Journal de l'Aviation). Le second est suivi.
- **Vert ou blanc pour les catapultes** : voir `porteavions.ts`.
- **Pente** : 3,5 à 4° (récit). Deux sites écrivent 27°, valeur impossible pour une pente d'avion : écartée.
- **Numérotation des ponts** : la page du récit se contredit ; plaques à faire seulement après confirmation.

## Ordre proposé

1. Appontage juste : position des brins, optique, incidence 16°, circuit de 600 ft, Pedro, cueillette.
2. Véhicules de service des avions de ligne, placés d'après les documents des constructeurs.
3. Intérieur : sons, lumière rouge de nuit, surbaux, portes à dix points, repères de tranches.
4. Simulateur professionnel : comparer chaque appareil aux essais objectifs de la CS-FSTD(A) (performances, réponses aux commandes, sons, latence) et publier les écarts. Aucune qualification officielle n'est possible sans matériel, données constructeur et autorité.
5. Aéronefs et aéroports : recherche à poursuivre appareil par appareil ; ce passage n'a traité en détail que le porte-avions et l'A320.

## Code ouvert et sources non libres

Vérification technique, pas un avis juridique. Un fait (une cote, une vitesse) n'appartient à personne : le reprendre en le citant ne pose en général pas de problème. Un texte, une photo, une vidéo ou un modèle reste protégé, **même dans un projet au code ouvert**. Publier le code ne donne aucun droit sur eux, et les diffuser dans un dépôt public les expose davantage.

- Aucune photo, vidéo ni phrase des sites ci-dessus n'est copiée dans le projet : seulement des faits, et leur adresse.
- Le dépôt est public mais **n'a pas de licence** : à ce jour, ce n'est donc pas un projet open source. La licence est un choix de l'auteur.
- À régler avant d'en choisir une (`LICENCES_RESSOURCES.md`) : capture Flightradar24 sans autorisation ; réseaux de roulage de JFK et CDG sous GPL ; images des neuf appareils, vidéos d'accueil et image « Micro-rafale », dont l'outil de création reste à confirmer.
- Une licence ouverte autorise la vente et la copie par d'autres : à peser avec l'objectif de revenu du projet. Solution fréquente : code ouvert, cours et images sous une autre licence.
