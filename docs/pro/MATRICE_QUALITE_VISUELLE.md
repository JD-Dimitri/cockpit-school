# Matrice de contrôle qualité visuelle (GO_VISUAL_SHARPNESS_TOTAL)

Une ligne par thème (page ou vue) et par parcours. **Aucune case n'est validée sans capture et relecture.** États : `—` non contrôlé · `C` capturé · `V` validé (relu) · `D` défaut ouvert.

## Causes de manque de netteté relevées (audit du code, 23/12/2026)

| Cause | Où | Correction | État |
|---|---|---|---|
| Résolution interne plafonnée à ×2 quel que soit l'écran | moteur (renderer.setPixelRatio), atmos.ts, poste 2D (ckSize), radar | Système central `__PS_GFX__` : profil « haute » jusqu'à ×3 ; mêmes règles partout | fait, à tester |
| Filtrage anisotrope fixé à 4 sur la plupart des textures dessinées (façades, panneaux, intérieurs, micro-détails) | moteur, interieurs.ts, micro.ts, salle3d.ts… | Plancher anisotrope central (8 en standard, 16 en haute) appliqué à toutes les textures | fait, à tester |
| Texture de piste de 64 px de large (≈ 0,7 m par pixel, marquages flous) | rwTex | Définition ×2 (standard) / ×4 (haute), dessin inchangé | fait, à tester |
| Façades de bâtiments 64×128 px | facade | Définition ×2 / ×4 | fait, à tester |
| Écrans du poste 3D en 440×580 ou 512×512 px | poste (tex des écrans) | À traiter (coût de redessin à mesurer) | ouvert |
| Panneaux de signalisation 128×64 px | aeroportreel.ts | À traiter | ouvert |
| Halos, feux, pastilles 64-96 px | moteur, aeroport3d.ts | Effets lumineux diffus : flou admis (optique) | justifié |
| `backdrop-filter: blur` des panneaux d'interface | theme.ts, moteur | Flou d'arrière-plan d'interface, ne touche pas la scène | justifié (interface) |

## Défauts constatés sur les captures du 23/12/2026 (série « cap23 », 50 captures)

| Réf. | Constat | Périmètre | État |
|---|---|---|---|
| VQ-01 | Vue « poste » 3D : planche de bord sans instruments lisibles (zones noires ou vides), y compris les cadrans analogiques du C172 | A320, A330, A350, 777, Learjet 60, C172, H125, R44, S-76 (pas le Rafale) | D — lié à COCKPIT2D-01 |
| VQ-02 | Vue « poste » du C172 : yokes et pédalier génériques, sans tableau de bord | C172 | D |
| VQ-03 | Démonstration de sécurité : caméra au rang 1 tournée vers l'avant, l'équipage est à peine visible (3 captures quasi identiques) | A320, A330 | D — cadrage de capture (themes.json) à revoir |
| VQ-04 | Départ du parking d'Orly : avion collé à l'aérogare | A330, A350 (French bee) | corrigé : point recalé sur l'aire OSM, à recapturer |

## Thèmes (pages et vues)

| Thème | Nom | PC | Mobile | Tablette | Remarque |
|---|---|---|---|---|---|
| `entree` | Entrée | — | — | — | |
| `cours` | Cours — accueil | — | — | — | |
| `cours-maths` | Cours mathématiques | C | — | — | |
| `cours-geologie` | Cours géologie | C | — | — | |
| `cours-medecine` | Cours médecine aéronautique | C | — | — | |
| `cours-histoire` | Histoire — incidents FAA | — | — | — | |
| `cours-physique` | Cours physique du vol | — | — | — | |
| `labo` | Laboratoire audio-visuel | — | — | — | |
| `notions` | Mes notions à revoir | — | — | — | |
| `contact` | Contact / suggestions | — | — | — | |
| `parcours-liste` | Liste des parcours | — | — | — | |
| `parcours-guide` | Parcours pédagogique (guidé) A320 | C | s.o. | — | |
| `parcours-auto` | Parcours automatique A320 | C | s.o. | — | |
| `cockpit-a320` | Cockpit a320 | C | s.o. | — | |
| `exterieur-a320` | Extérieur a320 | — | s.o. | — | |
| `cockpit-a330` | Cockpit a330 | C | s.o. | — | |
| `exterieur-a330` | Extérieur a330 | — | s.o. | — | |
| `cockpit-a350` | Cockpit a350 | C | s.o. | — | |
| `exterieur-a350` | Extérieur a350 | — | s.o. | — | |
| `cockpit-b777` | Cockpit b777 | C | s.o. | — | |
| `exterieur-b777` | Extérieur b777 | — | s.o. | — | |
| `cockpit-lj60` | Cockpit lj60 | C | s.o. | — | |
| `exterieur-lj60` | Extérieur lj60 | — | s.o. | — | |
| `cockpit-c172` | Cockpit c172 | C | s.o. | — | |
| `exterieur-c172` | Extérieur c172 | — | s.o. | — | |
| `cockpit-h125` | Cockpit h125 | C | s.o. | — | |
| `exterieur-h125` | Extérieur h125 | — | s.o. | — | |
| `cockpit-r44` | Cockpit r44 | C | s.o. | — | |
| `exterieur-r44` | Extérieur r44 | — | s.o. | — | |
| `cockpit-s76` | Cockpit s76 | C | s.o. | — | |
| `exterieur-s76` | Extérieur s76 | — | s.o. | — | |
| `cockpit-rafale` | Cockpit rafale | C | s.o. | — | |
| `exterieur-rafale` | Extérieur rafale | — | s.o. | — | |
| `cabine-a320` | Cabine a320 | C | s.o. | — | |
| `securite-a320` | Démonstration de sécurité a320 | C | s.o. | — | |
| `cabine-a330` | Cabine a330 | C | s.o. | — | |
| `securite-a330` | Démonstration de sécurité a330 | C | s.o. | — | |
| `cabine-a350` | Cabine a350 | C | s.o. | — | |
| `securite-a350` | Démonstration de sécurité a350 | — | s.o. | — | |
| `cabine-b777` | Cabine b777 | C | s.o. | — | |
| `securite-b777` | Démonstration de sécurité b777 | — | s.o. | — | |

## Parcours et scénarios

Liste tirée de `data/missions.json`. Limite connue : les missions définies dans les extensions (Learjet 60, Rafale, C172…) n’y figurent pas toutes ; elles seront ajoutées en lisant `MISSIONS` dans le moteur.

| Mission | Appareil(s) | Étapes contrôlées | État |
|---|---|---|---|
| `jfk-cdg` | — | — | — |
| `cdg-jfk` | — | — | — |
| `heli-ny` | — | — | — |
| `heli-cdg` | — | — | — |
| `sc-n722` | — | — | — |
| `sc-1549` | a320,b777,a350,a330,lj60,c172 | — | — |
| `sc-9525` | a320,b777,a350,a330 | — | — |
| `sc-fict` | a320,b777,a350,a330,lj60,c172 | — | — |
| `full-fw` | — | — | — |
| `full-rw` | — | — | — |
| `full-lj60-ele` | lj60 | — | — |
| `full-lj60-pbi` | lj60 | — | — |
| `full-lj60-teb` | lj60 | — | — |
| `full-lj60-nce` | lj60 | — | — |
| `af-cdg-run` | b777 | — | — |
| `af-run-cdg` | b777 | — | — |
| `uu-cdg-run` | b777 | — | — |
| `uu-run-cdg` | b777 | — | — |
| `af-ory-run` | b777 | — | — |
| `af-run-ory` | b777 | — | — |
| `full-777-af` | b777 | — | — |
| `full-777-uu` | b777 | — | — |
| `full-777-af-ret` | b777 | — | — |
| `full-777-uu-ret` | b777 | — | — |
| `a350-ory-run` | a350 | — | — |
| `a350-run-ory` | a350 | — | — |
| `full-350` | a350 | — | — |
| `full-350-ret` | a350 | — | — |
| `full-c172` | c172 | — | — |
| `c172-local` | c172 | — | — |
| `c172-nav` | c172 | — | — |
| `sc-dep` | a320,b777,a350,a330,lj60 | — | — |
| `sc-eng` | lj60,c172,h125,r44,s76,b777,a350,a330,a320 | — | — |
| `sc-elec` | a320,b777,a350,a330,lj60,c172,h125,r44,s76 | — | — |
| `sc-ice` | a320,b777,a350,a330,lj60,c172 | — | — |
| `ss-ory-run` | a330 | — | — |
| `ss-run-ory` | a330 | — | — |
| `full-330` | a330 | — | — |
| `full-330-ret` | a330 | — | — |
