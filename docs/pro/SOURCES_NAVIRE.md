# Porte-avions Charles-de-Gaulle (R91) : sources et méthode

Modèle : `porteavions.ts` (coque, équipe, intérieurs), `porteavions3d.ts` (îlot, pont, mer), `rafale.ts` (navigation, brins, optique).
Les photographies ont servi à observer les formes. Aucune n'est dans le dépôt ni utilisée comme texture.

## Sources

| Donnée | Valeur retenue | Source |
|---|---|---|
| Longueur, largeur du pont, flottaison | 261,5 m ; 64,36 m ; 31,5 m | fiches publiques (Wikimonde, navypedia, seaforces, globalsecurity) |
| Tirant d'eau | 8,5 m | mêmes fiches |
| Tirant d'air | 66,5 m | Wikimonde ; techno-science donne 75 m : **divergence non levée** |
| Pont d'envol, hangar | 12 000 m² ; 138 × 29 m | Wikimonde |
| Radars, antennes, brouilleurs, 2 réacteurs K15 | liste des équipements | ministère des Armées, « Un concentré de puissance » : https://archives.defense.gouv.fr/content/download/599331/10109914/La%20Charles%20de%20Gaulle%20-%20Un%20concentr%c3%a9%20de%20puissance.pdf |
| Catapultes C13 | 75 m | ministère des Armées : https://archives.defense.gouv.fr/content/download/600747/10125560/CatpulteV12.pdf |
| Présentation générale | contexte | kit CM2 « Le grand Charles » : https://www.defense.gouv.fr/sites/default/files/marine/Kit%20CM2%20-%20Le%20grand%20Charles.pdf ; Sénat, rapport r19-559 |
| Vagues divergentes | demi-angle de 19,5° | théorie de Kelvin (résultat classique d'hydrodynamique) |

## Estimé d'après les images, non mesuré

Dessin de l'îlot, position des antennes et des équipements, tracé exact du bord du pont, largeur peinte de la piste oblique (20,6 m), longueur des brins (24 m),
taille et place du « R91 », éclairage de nuit, position des avions et de l'équipe. L'écume est un rendu visuel, pas un calcul d'hydrodynamique.

## Défauts corrigés le 27/12/2026

- La mer était soulevée jusqu'à 13 m autour du navire et cachait la coque : le maillage du relief lisait l'altitude du pont (`relief.ts`).
- La piste oblique débordait du pont à bâbord avant ; des avions parqués empiétaient dessus.
- Sillage : un rectangle blanc uni ; il est maintenant calculé (écume le long de la coque, vagues d'étrave, eau brassée).

Contrôle : `tests/e2e_rafale3d.py`. Validation visuelle humaine : EN ATTENTE.
