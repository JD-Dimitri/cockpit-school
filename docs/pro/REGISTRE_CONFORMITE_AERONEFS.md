# Registre de conformité par aéronef (GO_AIRCRAFT_SCIENTIFIC_MODELING § 16)

Statuts : NON COMMENCÉ · DOCUMENTÉ · MODÉLISÉ · INTERACTIF · TESTÉ · VALIDATION VISUELLE EN ATTENTE · VALIDÉ · BLOQUÉ · NON APPLICABLE.
Le pourcentage de développement et le pourcentage de validation ne sont jamais confondus. État au 23/12/2026.

## Flotte du dépôt (10 appareils, inventaire du moteur chargé)

| Appareil (clé) | Variante retenue | Photos de référence présentes | Géométrie cockpit | Géométrie extérieure | Statut global |
|---|---|---|---|---|---|
| A320 (`a320`) | A320-200 | 12 | primitives (boîtes) | silhouette simplifiée | NON COMMENCÉ (méthodologie) |
| A330 (`a330`) | A330-900 (A330neo) Corsair | 8 (A330-300/-200 : autre variante, à signaler) | disposition A320 | A350 mis à l'échelle | NON COMMENCÉ |
| A350 (`a350`) | A350-900 French bee | 4 | primitives | simplifiée | NON COMMENCÉ |
| Boeing 777 (`b777`) | 777-300ER | 4 | primitives | simplifiée | NON COMMENCÉ |
| Cessna 172 (`c172`) | 172P Skyhawk | 1 (172K extérieur : autre variante) | primitives | simplifiée | NON COMMENCÉ |
| Learjet 60 (`lj60`) | Learjet 60 | 0 | primitives | simplifiée | BLOQUÉ (aucune référence présente) |
| H125 (`h125`) | AS350 B3 | 0 | primitives | simplifiée | BLOQUÉ (aucune référence présente) |
| R44 (`r44`) | **R44 Raven II — appareil pilote** | 0 | primitives | simplifiée | DOCUMENTÉ (fiche constructeur), BLOQUÉ pour la géométrie (aucune photo) |
| S-76 (`s76`) | S-76B | aucune référence identifiée | primitives | simplifiée | BLOQUÉ |
| Rafale (`rafale`) | Rafale M (biplace simulé) | 1 (extérieur) | poste propre simplifié | simplifiée | NON COMMENCÉ |

## R44 Raven II — fiche documentaire (étape A)

Source : page constructeur robinsonheli.com (R44 Raven II / Clipper II), consultée le 23/12/2026. Documents constructeur repérés (non téléchargeables depuis l'environnement de travail) : POH R44 II complet et section 1, Manuel de maintenance R44 ch. 16 « Dimensions and Descriptions », Catalogue illustré des pièces ch. 6.

| Élément | Valeur constructeur |
|---|---|
| Moteur | Lycoming IO-540, 6 cylindres, injection ; 245 ch au décollage, 205 ch en continu |
| Masse maximale | 2 500 lb (1 134 kg) ; masse à vide ≈ 1 505 lb (683 kg) |
| Carburant | standard 29,5 gal ; auxiliaire 17,0 gal |
| Croisière | jusqu'à 109 kt ; plafond d'utilisation 14 000 ft |
| Électricité | 28 V |
| Places | 4, ceintures trois points |
| Planche standard | panneau à 8 emplacements : variomètre, anémomètre, double tachymètre moteur/rotor, altimètre, indicateur de couple ; jusqu'à 3 instruments optionnels |
| Alarmes | panneau de voyants, voyant frein rotor, voyant pleine puissance, voyant et alarme sonore régime rotor bas, alarme régime rotor haut |
| Dimensions (rotors, longueur, cabine) | **non publiées sur cette page** → MM ch. 16 / POH section 1 à obtenir |

Étapes suivantes : obtenir les documents dimensionnels et des photographies du R44 Raven II (cockpit, console, commandes, portes, patins, rotors) sous licence compatible ; décomposition technique (Aéronef → Systèmes → Équipements → Composants) ; reconstruction.
