# Photothèque de la flotte et méthode de reconstruction (GO_REALISTIC_FLEET, 26/12/2026)

Aucune photographie n'est dans le dépôt : droits réservés à leurs auteurs. Elles servent de modèle (teintes, proportions, disposition) et ne sont ni copiées ni utilisées comme textures.

## Photographies fournies par l'auteur (18 vues de postes)
| Appareil | Fichier | Page source |
|---|---|---|
| Airbus A320-200 | 01_cockpit.jpg | https://upwithoutwings.com/2017/12/22/introducing-the-airbus-a320-family-cockpit/ |
| Airbus A320-200 | 02_cockpit.jpg | https://www.planespotters.net/photo/1045730/oe-lmc-laudamotion-airbus-a320-214 |
| Airbus A350-900 | 01_cockpit.jpg | https://znews.vn/dien-mao-moi-may-bay-hien-dai-nhat-cua-vietnam-airlines-post518865.html |
| Airbus A350-900 | 02_cockpit.webp | https://www.airwaysmag.com/new-post/swiss-first-airbus-a350-in-zurich |
| Airbus A330-900neo | 01_cockpit.jpg | https://aviationweek.com/gallery-exclusive-look-tap-air-portugals-first-a330neo |
| Airbus A330-900neo | 02_cockpit.jpg | https://www.sfgate.com/travel/article/Delta-A330neo-review-14099820.php |
| Learjet 60 | 01_cockpit.jpg | https://www.guardianjet.com/aircraft-for-sale-listings/aircraft-for-sale.cfm?aid=Bombardier-Learjet+60-60-197-318 |
| Learjet 60 | 02_cockpit.jpg | https://aircraftexchange.com/jet-aircraft-for-sale/details/987/2002-bombardier-learjet-60 |
| Cessna 172P Skyhawk | 01_cockpit_apercu.jpg | https://indyairsales.com/current-inventory/aircraft/1981-cessna-172p-n51885/ |
| Cessna 172P Skyhawk | 02_cockpit.jpg | https://www.aircraft.com/aircraft/200795611/n65003-1982-cessna-172p-skyhawk |
| Dassault Rafale | 01_cockpit.jpg | https://www.pinterest.com/pin/cockpit-du-rafale--18507048442734749/ |
| Dassault Rafale | 02_cockpit.jpg | https://www.linternaute.com/actualite/magazine/1236173-salon-du-bourget-2015-le-rafale-sous-toutes-les-coutures/1236220-commandes-de-vol |
| Robinson R44 Raven II | 01_cockpit_apercu.jpg | https://www.planesales.com.au/details/Listing/Helicopters/8665/2022-Robinson-R44-Raven-II-Helicopter |
| Robinson R44 Raven II | 02_cockpit.jpg | https://www.helicopterspecs.com/2019/07/robinson-r44-raven-ii.html |
| Airbus H125 | 01_cockpit.jpg | https://aeroads.co.uk/listings/2021-airbus-h125-as350b3-helicopter |
| Airbus H125 | 02_cockpit.jpg | https://www.aeroexpo.online/de/prod/airbus-helicopters/product-173989-337.html |
| Sikorsky S-76B | 01_cockpit.jpg | https://journeyflight.com/aviation-fleet/n269fl-sikorsky-s-76b/ |
| Sikorsky S-76B | 02_cockpit.jpg | https://www.controller.com/listing/for-sale/242989309/1991-sikorsky-s-76b-turbine-helicopters |

Pages citées pour l'A320 dans la directive : jetphotos.com/photo/11391384, flickr.com/photos/ivanconinx/33413715456, jetphotos.com/photo/11101899, Wikimedia Commons « Airbus A320-200 Air France F-HBNK MSN 5084 ». Elles n'ont pas été ouvertes à ce jour : l'extérieur de l'A320 (hors vitres) reste à comparer à ces vues.
Manques : aucune vue extérieure, de cabine, de nuit ni de train dans le lot. Deux aperçus de 512 px (R44, C172).

## Méthode, reproductible
1. **Regarder** : agrandir la photo, relever les pièces, mesurer les teintes (moyenne d'une zone éclairée), déduire les cotes de la largeur connue d'un écran.
2. **Lire l'existant** : commandes et états déjà modélisés (`P320`, `PED`, `OVH`, `fcu320`…) : on relie des pièces réelles à des fonctions qui existent, on n'invente pas d'effet.
3. **Construire** : outils communs `frontend/src/legacy-ext/kitposte.ts` (plaques chanfreinées, gravures, poussoirs, sélecteurs, interrupteurs, afficheurs, éclairage, neuf vues, planche 2D, toucher). Géométrie, disposition et teintes propres à chaque appareil dans son fichier (`poste777.ts`, `poste320.ts`).
4. **Masquer, ne pas supprimer** les anciennes pièces.
5. **Capturer** avant et après avec `tests/capture_flotte.py`, comparer à la photo, corriger, recommencer.
6. **Tester** : `tests/e2e_postes.py` (chaque commande active doit changer un état), puis les contrôles voisins.

Outils : three.js r128, canvas du navigateur, Playwright. Blender : non utilisé.
