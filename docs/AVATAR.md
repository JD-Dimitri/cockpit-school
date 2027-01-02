# Avatar de l'élève

Demande de l'auteur, 26/12/2026, 20:59 et 21:00.

## Où est quoi

| Fichier | Rôle |
|---|---|
| `frontend/src/avatar/modele.ts` | Choix possibles, valeurs de départ, repères du visage sur la texture de chaque corps |
| `frontend/src/avatar/visage.ts` | Photo : 68 points, proportions, couleurs, visage redressé vers la texture |
| `frontend/src/avatar/Avatar.tsx`, `Apercu.tsx` | Formulaire et aperçu 3D |
| `frontend/src/legacy-ext/avatar.ts` | Personnage : visage déformé, barbe, iris, lunettes ; `make({ eleve: true })` |
| `frontend/src/legacy-ext/profil.ts` | Qui est l'élève, à quelle place |

## Données

- `profil.apparence` : la description. Enregistrée sur l'appareil et dans le compte (moins de 8 Ko avec tout le profil).
- `ps-visage` (appareil seulement) : le visage redressé. Un bouton l'efface. La photo elle-même n'est pas gardée.
- Rien n'est deviné sur l'identité, l'âge, le sexe ou l'origine. Le personnage homme ou femme reste un choix explicite.

## Bibliothèque

`@vladmandic/face-api` 1.7.15, licence MIT (copie dans `vendor/visage/LICENSE.txt`). Chargée seulement au choix d'une photo : 1,3 Mo de code et 0,55 Mo de modèles.

## Limites

- Modèle 3D simplifié : ressemblance, pas copie exacte.
- Photo de face, sans lunettes. Un visage trop tourné, trop petit, ou plusieurs visages sont refusés avec un message.
- Coupe, barbe et couleur des cheveux sont proposées, l'élève vérifie. Des cheveux blonds très lisses peuvent être pris pour un crâne rasé.
