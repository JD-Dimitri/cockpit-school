// Fiches descriptives des dix appareils pilotables (auteur, 28/12/2026 16:46). Une ligne = nom | valeur | statut.
// Statut : rien = relevé dans une source citée en bas de la fiche ; ? = connaissance générale, à confirmer ; = calculé ici à partir des lignes relevées.
// Relevé des sources : 28/12/2026. Une valeur change avec la version, les moteurs et la compagnie : ne pas s'en servir pour un vrai vol.
const T = String.raw`
@ a320 | airbus-a320-200 | Airbus A320-200 | L'avion des vols courts et moyens. Premier avion de ligne à commandes électriques numériques : le manche envoie un ordre à des calculateurs, qui bougent les gouvernes.
! Longueur | 37,57 m ; Envergure | 35,80 m ; Masse maximale | 78 t ; Passagers | 150 à 180 ; Croisière | Mach 0,78 ; Distance | 6 200 km
# Identité
Constructeur | Airbus (Europe)
Rôle | Avion de ligne court et moyen-courrier, deux réacteurs, un couloir
Premier vol | 22 février 1987
Entrée en service | 18 avril 1988, Air France
Exemplaires livrés | 4 752 A320 en novembre 2026
Équipage | 2 pilotes
# Dimensions
Longueur | 37,57 m
Envergure | 35,80 m avec grandes ailettes (sharklets) ; 34,10 m avec les petites
Hauteur | 11,76 m
Fuselage | 3,95 m de large, 4,14 m de haut
Surface de l'aile | 122,4 m² (124 m² selon une autre source)
Flèche de l'aile | 25°
Allongement | 9,5 | =
# Masses
Maximale au décollage | 73 500 à 78 000 kg selon la version
Maximale à l'atterrissage | 64 500 à 66 000 kg
Maximale sans carburant | 61 000 à 62 500 kg
À vide, équipé | 42 600 kg
Charge utile maximale | 19 900 kg
# Moteurs
Modèle | 2 CFM International CFM56-5A ou -5B, ou 2 IAE V2500-A5
Poussée | 98 à 120 kN chacun (22 000 à 27 000 lbf)
Diamètre de la soufflante | 1,73 m (CFM56-5B) ; 1,61 m (V2500-A5)
Poussée divisée par le poids | 0,31 au plus, à 78 t | =
# Performances
Croisière | Mach 0,78, environ 840 km/h
Distance franchissable | 6 200 km (3 350 NM)
Plafond | 39 100 à 41 000 ft (11 900 à 12 500 m)
Longueur de décollage | 2 100 m, à la masse maximale, au niveau de la mer
Longueur d'atterrissage | 1 500 m, à la masse maximale d'atterrissage
# Vitesses limites
VMO (vitesse maximale en exploitation) | 350 kt
MMO (la même, en Mach) | Mach 0,82
# Carburant
Capacité | 24 210 à 27 200 L
Consommation moyenne | environ 2 600 kg par heure
# Cabine et soutes
Passagers | 150 en deux classes, 164 en une classe, 180 au plus (186 avec aménagement serré)
Largeur de cabine | 3,70 m, trois sièges de chaque côté du couloir
Longueur de cabine | 27,5 m
Soutes | 37,4 m³, sept conteneurs LD3-45
# Pistes et catégorie
Catégorie d'approche | C
Code de l'aérodrome | 4C
Catégorie de sillage | M (moyenne)
Protection incendie de l'aérodrome | Catégorie 6
# Systèmes en bref
Commandes de vol | Électriques : 2 ELAC, 3 SEC, 2 FAC | ?
Hydraulique | 3 circuits : vert, bleu et jaune, 3 000 psi | ?
Électricité | 1 génératrice par moteur, 1 sur le groupe auxiliaire, 1 de secours | ?
Secours | Éolienne qui sort dans le vent si tout le courant est perdu | ?
Poste | 2 mini-manches, 6 écrans, 2 MCDU | ?
* Airbus A320 family, Wikipédia (en) | https://en.wikipedia.org/wiki/Airbus_A320_family
* A320, SKYbrary (Eurocontrol) | https://skybrary.aero/index.php/A320
* Airbus A320, Airlines Inform | https://www.airlines-inform.com/commercial-aircraft/airbus-a320.html
* Données OpenAP, TU Delft | https://github.com/TUDelft-CNS-ATM/openap

@ a330 | airbus-a330-900neo | Airbus A330-900 (A330neo) | Le long-courrier A330 avec une aile allongée et des moteurs neufs, qui consomment moins.
! Longueur | 63,69 m ; Envergure | 64,00 m ; Masse maximale | 251 t ; Passagers | 260 à 300 ; Croisière | Mach 0,82 ; Distance | 13 600 km
# Identité
Constructeur | Airbus (Europe)
Rôle | Avion de ligne long-courrier, deux réacteurs, deux couloirs
Premier vol | 19 octobre 2017
Entrée en service | 15 décembre 2018, TAP Air Portugal
Exemplaires livrés | 197 en novembre 2026
Équipage | 2 pilotes, renfort sur les vols longs
# Dimensions
Longueur | 63,69 m
Envergure | 64,00 m
Hauteur | 16,79 m
Fuselage | 5,64 m de large
Surface de l'aile | 465 m² | ?
Écart entre les trains principaux | 10,68 m
Distance entre roue avant et train principal | 25,38 m
# Masses
Maximale au décollage | 251 000 kg
Maximale à l'atterrissage | 191 000 kg
Maximale sans carburant | 181 000 à 183 000 kg selon la version
À vide, équipé | 135 000 à 137 000 kg
Charge utile maximale | 46 000 kg
# Moteurs
Modèle | 2 Rolls-Royce Trent 7000-72
Poussée | 324 kN chacun (72 834 lbf)
Diamètre de la soufflante | 2,84 m
Poussée divisée par le poids | 0,26 à 251 t | =
# Performances
Croisière | Mach 0,82
Distance franchissable | 13 334 à 13 610 km (7 200 à 7 350 NM)
Plafond | 41 450 ft (12 634 m)
Longueur de décollage | 2 350 m
V2 indicative | 145 kt
# Vitesses limites
VMO | 330 kt | ?
MMO | Mach 0,86
# Carburant
Capacité | 139 090 L
# Cabine et soutes
Passagers | 260 à 300 en trois classes, 460 au plus
Largeur de cabine | 5,26 m
Longueur de cabine | 50,36 m
Soutes | 158,4 m³, 33 conteneurs LD3
# Pistes et catégorie
Catégorie d'approche | D
Code de l'aérodrome | 4E
Catégorie de sillage | H (lourde)
# Systèmes en bref
Commandes de vol | Électriques : 3 PRIM et 2 SEC | ?
Hydraulique | 3 circuits : vert, bleu et jaune, 3 000 psi | ?
Électricité | 1 génératrice par moteur, 1 sur le groupe auxiliaire, 1 de secours | ?
Secours | Éolienne qui sort dans le vent | ?
Poste | 2 mini-manches, 6 écrans, très proche de celui de l'A320 | ?
* A330-900, Airbus | https://www.aircraft.airbus.com/en/aircraft/a330/a330-900
* Airbus A330neo, Wikipédia (en) | https://en.wikipedia.org/wiki/Airbus_A330neo
* A339, SKYbrary (Eurocontrol) | https://skybrary.aero/aircraft/a339

@ a350 | airbus-a350-900 | Airbus A350-900 | Le long-courrier d'Airbus dessiné à neuf : plus de la moitié de sa structure est en matériaux composites.
! Longueur | 66,80 m ; Envergure | 64,75 m ; Masse maximale | 283 t ; Passagers | 300 à 350 ; Croisière | Mach 0,85 ; Distance | 15 750 km
# Identité
Constructeur | Airbus (Europe)
Rôle | Avion de ligne long-courrier, deux réacteurs, deux couloirs
Premier vol | 14 juin 2013, Toulouse
Entrée en service | 15 janvier 2015, Qatar Airways, Doha → Francfort
Exemplaires livrés | 625 en novembre 2026
Équipage | 2 pilotes, renfort sur les vols longs
# Dimensions
Longueur | 66,80 m
Envergure | 64,75 m
Hauteur | 17,05 m
Fuselage | 5,96 m de large
Surface de l'aile | 442 m²
Flèche de l'aile | 31,9°
Allongement | 9,5 | =
Matériaux | 53 % de composites, plus de 70 % de matériaux avancés
# Masses
Maximale au décollage | 283 000 kg
Maximale à l'atterrissage | 207 000 kg
Maximale sans carburant | 195 700 kg
À vide, équipé | 134 700 à 145 100 kg
Charge utile maximale | 53 300 kg
# Moteurs
Modèle | 2 Rolls-Royce Trent XWB-84
Poussée | 374,5 kN chacun (84 200 lbf)
Diamètre de la soufflante | 3,00 m
Poussée divisée par le poids | 0,27 à 283 t | =
# Performances
Croisière | Mach 0,85
Distance franchissable | 15 750 km (8 500 NM)
Plafond | 43 100 ft (13 100 m)
Longueur de décollage | 2 600 m, à la masse maximale, au niveau de la mer
Longueur d'atterrissage | 2 000 m, à la masse maximale d'atterrissage
# Vitesses limites
VMO | 340 kt
MMO | Mach 0,89
# Carburant
Capacité | 140 795 L ; 166 488 L sur les versions récentes
# Cabine et soutes
Passagers | 300 à 350 en trois classes, 440 au plus
Largeur de cabine | 5,61 m
Soutes | 172 m³, 36 conteneurs LD3
# Pistes et catégorie
Catégorie d'approche | C
Code de l'aérodrome | 4E
Catégorie de sillage | H (lourde)
Protection incendie de l'aérodrome | Catégorie 9
# Systèmes en bref
Commandes de vol | Électriques : 3 PRIM et 3 SEC | ?
Hydraulique | 2 circuits, vert et jaune, 5 000 psi ; des vérins électriques prennent le relais | ?
Électricité | 2 génératrices par moteur | ?
Poste | 2 mini-manches, 6 grands écrans, clavier et pointeur KCCU | ?
* A350-900, Airbus | https://aircraft.airbus.com/en/aircraft/a350-clean-sheet-clean-start/a350-900
* Airbus A350, Wikipédia (en) | https://en.wikipedia.org/wiki/Airbus_A350
* A359, SKYbrary (Eurocontrol) | https://www.skybrary.aero/index.php/A359
* Données OpenAP, TU Delft | https://github.com/TUDelft-CNS-ATM/openap

@ b777 | boeing-777-300er | Boeing 777-300ER | Le grand biréacteur long-courrier. Ses moteurs GE90 sont restés longtemps les plus puissants du monde.
! Longueur | 73,86 m ; Envergure | 64,80 m ; Masse maximale | 351,5 t ; Passagers | 365 à 392 ; Croisière | Mach 0,84 ; Distance | 13 650 km
# Identité
Constructeur | Boeing (États-Unis)
Rôle | Avion de ligne long-courrier, deux réacteurs, deux couloirs
Premier vol | 24 février 2003
Première livraison | 29 avril 2004, Air France
Exemplaires livrés | 833 fin octobre 2026
Équipage | 2 pilotes, renfort sur les vols longs
# Dimensions
Longueur | 73,86 m
Envergure | 64,80 m
Hauteur | 18,50 m
Fuselage | 6,20 m de large
Surface de l'aile | 436,8 m²
Flèche de l'aile | 31,6°
Allongement | 9,6 | =
Écart entre les trains principaux | 10,97 m
# Masses
Maximale au décollage | 351 533 kg
Maximale à l'atterrissage | 251 290 kg
Maximale sans carburant | 237 683 kg
À vide, équipé | 167 829 kg
Charge utile maximale | 69 853 kg
# Moteurs
Modèle | 2 General Electric GE90-115B
Poussée | 513 kN chacun (115 300 lbf)
Diamètre de la nacelle | 4,20 m, plus large que le fuselage d'un A320
Poussée divisée par le poids | 0,30 à 351,5 t | =
# Performances
Croisière | Mach 0,84
Distance franchissable | 13 649 km (7 370 NM)
Plafond | 43 100 ft (13 100 m)
Longueur de décollage | 3 050 m
# Vitesses limites
VMO | 330 kt
MMO | Mach 0,89
# Carburant
Capacité | 181 283 L
# Cabine et soutes
Passagers | 365 en trois classes, 392 en deux classes, 550 au plus
Largeur de cabine | 5,86 m
Soutes | 44 conteneurs LD3 | ?
# Pistes et catégorie
Code de l'aérodrome | 4E | ?
Catégorie de sillage | H (lourde) | ?
# Systèmes en bref
Commandes de vol | Électriques, avec deux volants : 3 calculateurs PFC | ?
Hydraulique | 3 circuits : gauche, central et droit, 3 000 psi | ?
Électricité | 1 génératrice par moteur, 1 sur le groupe auxiliaire, 2 de secours | ?
Secours | Éolienne qui sort dans le vent | ?
Train principal | 2 jambes de 6 roues | ?
Poste | 2 volants, 6 écrans, 3 CDU | ?
* Boeing 777, Wikipédia (en) | https://en.wikipedia.org/wiki/Boeing_777
* B77W, SKYbrary (Eurocontrol) | https://skybrary.aero/aircraft/b77w
* 777-300ER, Aircraft Investigation | https://aircraftinvestigation.info/airplanes/777-300ER.html
* Données OpenAP, TU Delft | https://github.com/TUDelft-CNS-ATM/openap

@ lj60 | bombardier-learjet-learjet-60 | Learjet 60 | Un avion d'affaires rapide, connu pour sa montée : 41 000 ft en 18 minutes et demie à la masse maximale.
! Longueur | 17,88 m ; Envergure | 13,34 m ; Masse maximale | 10,7 t ; Passagers | 6 à 9 ; Croisière | 453 kt ; Distance | 4 460 km
# Identité
Constructeur | Learjet, groupe Bombardier (États-Unis)
Rôle | Avion d'affaires, deux réacteurs
Premier vol | 10 octobre 1990
Certification | Janvier 1993, FAA
Exemplaires construits | 318 Learjet 60 jusqu'en 2007, puis les 60XR (429 au total selon la même source)
Équipage | 2 pilotes
# Dimensions
Longueur | 17,88 m
Envergure | 13,34 m
Hauteur | 4,47 m
Surface de l'aile | 24,57 m²
Allongement | 7,2 | =
Cabine | 1,74 m de haut, 1,81 m de large
# Masses
Maximale au décollage | 10 659 kg
Maximale à l'atterrissage | 8 845 kg
À vide | 6 641 kg
Charge utile maximale | 1 010 kg
Charge utile avec le plein | 484 kg
# Moteurs
Modèle | 2 Pratt & Whitney Canada PW305A
Poussée | 20,46 kN chacun (4 600 lbf)
Poussée divisée par le poids | 0,39
# Performances
Croisière rapide | 453 kt (840 km/h)
Croisière économique | 421 kt (779 km/h)
Distance franchissable | 4 463 km (2 410 NM)
Plafond | 51 000 ft (15 545 m)
Montée | 4 500 ft par minute
Longueur de décollage | 1 661 m (5 450 ft), à la masse maximale, au niveau de la mer
Longueur d'atterrissage | 924 à 1 063 m
Vitesse d'approche | 139 kt
# Vitesses limites
MMO | Mach 0,81
VMO | 340 kt | ?
# Carburant
Capacité | 7 910 lb, soit 3 588 kg (environ 4 500 L)
# Cabine et soutes
Passagers | 6 à 9 selon l'aménagement
# Systèmes en bref
Commandes de vol | Mécaniques, par câbles ; aérofreins hydrauliques | ?
Hydraulique | Train, volets, freins et aérofreins | ?
Poste | 2 volants, écrans Collins Pro Line 4 (Pro Line 21 sur le 60XR) | ?
* Learjet 60, Wikipédia (en) | https://en.wikipedia.org/wiki/Learjet_60
* LJ60, SKYbrary (Eurocontrol) | https://skybrary.aero/index.php/LJ60
* Learjet 60, AOPA | https://www.aopa.org/news-and-media/all-news/2016/march/pilot/t_ql
* Learjet 60, GlobalAir | https://www.globalair.com/aircraft-for-sale/Specifications?specid=32

@ c172 | cessna-172p-skyhawk | Cessna 172P Skyhawk | L'avion-école le plus répandu : plus de 44 000 Cessna 172 construits. Simple, stable et patient avec les débutants.
! Longueur | 8,28 m ; Envergure | 11,00 m ; Masse maximale | 1 089 kg ; Places | 4 ; Croisière | 120 kt ; Distance | 963 km
# Identité
Constructeur | Cessna (États-Unis) ; aussi Reims Aviation (France)
Rôle | Avion léger d'école et de loisir, un moteur à pistons
Premier vol du 172 | 12 juin 1955
Version P | De 1981 à 1986
Exemplaires construits | 2 664 modèles P, et 215 à Reims (F172P)
Équipage | 1 pilote
# Dimensions
Longueur | 8,28 m
Envergure | 11,00 m
Hauteur | 2,72 m
Surface de l'aile | 16,2 m²
Allongement | 7,32
Hélice | 1,91 m de diamètre, deux pales, pas fixe
# Masses
Maximale au décollage | 1 089 kg (2 400 lb)
À vide | 650 kg (1 433 lb)
Charge utile maximale | 442 kg (974 lb)
Bagages | 54 kg (120 lb)
# Moteur
Modèle | 1 Lycoming O-320-D2J, 4 cylindres à plat, refroidi par air
Puissance | 160 ch (119 kW) à 2 700 tours par minute
Huile | 7,6 L (8 quarts)
Masse par cheval | 6,8 kg par ch | =
# Performances
Vitesse maximale | 123 kt au niveau de la mer
Croisière à 75 % | 120 kt à 8 000 ft
Distance franchissable | 520 NM (963 km), 5 h 36, réservoirs standard
Montée | 700 ft par minute
Plafond | 13 000 ft
Roulage au décollage | 271 m ; 495 m pour passer un obstacle de 15 m
Roulage à l'atterrissage | 165 m ; 390 m après un obstacle de 15 m
# Vitesses limites
VNE (à ne jamais dépasser) | 158 kt
VNO (maximale en air agité) | 127 kt
Décrochage | 51 kt volets rentrés ; 46 kt volets sortis
Meilleur plané | 65 kt
Volets | 30° au plus, au lieu de 40° sur le modèle précédent
# Carburant
Capacité | 163 L (43 gallons), dont 151 L utilisables ; grands réservoirs en option
# Systèmes en bref
Commandes de vol | Mécaniques, par câbles et poulies | ?
Électricité | 28 V, alternateur et batterie | ?
Instruments | Horizon et cap entraînés par une pompe à vide | ?
Givrage | Réchauffage du carburateur, à tirer avant de réduire | ?
Train | Fixe, roue avant dirigée par les pédales | ?
* Cessna 172P 1985/1986, 172guide | https://172guide.com/models/172P-85.htm
* Cessna 172P 1981, 172guide | https://172guide.com/models/172P-81.htm
* Cessna 172, Wikipédia (en) | https://en.wikipedia.org/wiki/Cessna_172
* Cessna 172, Purdue Aviation | https://www.purdueaviationllc.com/aircraft-rental/cessna-172

@ rafale | dassault-rafale-b | Dassault Rafale | Un avion de combat à aile delta et plans avant mobiles. Trois versions : C monoplace, B biplace, M pour porte-avions.
! Longueur | 15,27 m ; Envergure | 10,86 m ; Masse maximale | 24,5 t ; Équipage | 1 ; Vitesse | Mach 1,8 ; Plafond | 50 000 ft
# Identité
Constructeur | Dassault Aviation (France)
Rôle | Avion de combat, deux réacteurs
Premier vol du démonstrateur | 4 juillet 1986
Premier vol du Rafale C | 19 mai 1991
Entrée en service | 18 mai 2001, Marine nationale
Exemplaires construits | 316, toutes versions
Équipage | 1 pilote (C et M), 2 (B)
# Dimensions
Longueur | 15,27 m
Envergure | 10,86 m
Hauteur | 5,34 m
Surface de l'aile | 45,7 m²
# Masses
Maximale au décollage | 24 500 kg | ?
À vide | environ 10 t (9 850 kg pour le C selon une autre source)
Charge extérieure | 9 500 kg au plus, sur 14 points d'accrochage
# Moteurs
Modèle | 2 Safran M88-2
Poussée sans postcombustion | 50 kN chacun
Poussée avec postcombustion | 75 kN chacun
Poussée divisée par le poids | 1,0 à 15 t | =
# Performances
Vitesse maximale | Mach 1,8 en altitude, 750 kt en bas
Plafond | 50 000 ft (15 240 m)
Vitesse d'approche | 120 kt
Longueur de décollage | 400 m
# Limites
Facteur de charge | de −3,2 g à +9 g
# Carburant
Interne | 4 700 kg
# Systèmes en bref
Commandes de vol | Électriques ; l'avion est instable, les calculateurs le stabilisent | ?
Hydraulique | 2 circuits, 5 000 psi | ?
Poste | Mini-manche à droite, manette des gaz à gauche, viseur tête haute | ?
Pilote | Combinaison anti-g et masque à oxygène | ?
* Rafale, spécifications, Dassault Aviation | https://www.dassault-aviation.com/en/defense/rafale/specifications-and-performance-data/
* Fiche technique Rafale F3-R, ministère des Armées | https://archives.defense.gouv.fr/content/download/559583/9683729/fiche_technique_rafale_F3R_BD.pdf
* Air Actualités n° 662, ministère des Armées | https://archives.defense.gouv.fr/content/download/211429/2347520/aira662_026-031.pdf
* Dassault Rafale, Wikipédia (en) | https://en.wikipedia.org/wiki/Dassault_Rafale

@ h125 | airbus-helicopters-h125-as350 | Airbus H125 (AS350 B3e) | L'hélicoptère des montagnes. Un Écureuil de cette famille s'est posé au sommet de l'Everest en 2005.
! Rotor | 10,69 m ; Fuselage | 10,93 m ; Masse maximale | 2 370 kg ; Places | 6 ; Croisière | 136 kt ; Distance | 630 km
# Identité
Constructeur | Airbus Helicopters (France)
Rôle | Hélicoptère léger, une turbine
Premier vol de la famille | 27 juin 1974
Version B3e | 2011, appelée H125 depuis 2016
Exemplaires construits | 7 200 Écureuil, toute la famille
Équipage | 1 ou 2 pilotes
# Dimensions
Rotor principal | 10,69 m de diamètre, 3 pales
Surface du disque | 89,75 m²
Longueur du fuselage | 10,93 m
Longueur, rotors tournants | 12,94 m | ?
Hauteur | 3,15 m
# Masses
Maximale au décollage | 2 250 kg ; 2 370 kg avec double hydraulique
Maximale avec charge sous élingue | 2 800 kg
À vide | 1 295 kg | =
Charge utile | 1 075 kg
Charge sous élingue | 1 400 kg
# Moteur
Modèle | 1 Safran Arriel 2D
Puissance au décollage | 710 kW (952 ch)
Régulation | FADEC à deux canaux, avec un secours indépendant
# Performances
Croisière rapide | 136 kt (252 km/h)
Distance franchissable | 630 km (340 NM)
Autonomie | 4 h 27
Plafond en vol | 23 000 ft
Stationnaire hors effet de sol | 12 700 ft (3 871 m)
Stationnaire dans l'effet de sol | 14 500 ft (4 420 m)
Montée | 8,5 m/s (1 670 ft par minute), version Arriel 2B
# Limites
VNE | 155 kt (287 km/h)
Température | de −40 °C à +50 °C
# Carburant
Capacité | 540 L (425 kg)
# Systèmes en bref
Rotor | Tourne dans le sens des aiguilles d'une montre, vu de dessus | ?
Commandes de vol | Mécaniques, aidées par des vérins hydrauliques | ?
Poste | Écran VEMD pour le moteur et les alertes | ?
Train | Patins
* H125, Airbus | https://www.airbus.com/en/products-services/helicopters/civil-helicopters/h125/h125-technical-information
* H125, description technique 2025, Airbus | https://mediaassets.airbus.com/pm_38_379_379561-fmldw2vvut.pdf
* AS350 Écureuil, Wikipédia (en) | https://en.wikipedia.org/wiki/Eurocopter_AS350_%C3%89cureuil

@ r44 | robinson-r44-raven-ii | Robinson R44 Raven II | Un hélicoptère à pistons simple et répandu, qui sert à apprendre et à voyager à quatre.
! Rotor | 10,06 m ; Longueur | 11,66 m ; Masse maximale | 1 134 kg ; Places | 4 ; Croisière | 109 kt ; Distance | 560 km
# Identité
Constructeur | Robinson Helicopter Company (États-Unis)
Rôle | Hélicoptère léger, un moteur à pistons
Premier vol | 31 mars 1990
Certification | Décembre 1992, FAA
Exemplaires construits | plus de 6 866, fin 2023
Équipage | 1 pilote et 3 passagers
# Dimensions
Rotor principal | 10,06 m de diamètre (33 ft), 2 pales
Surface du disque | 79,5 m²
Longueur, rotors tournants | 11,66 m
Hauteur | 3,28 m
# Masses
Maximale au décollage | 1 134 kg (2 500 lb)
À vide | 683 kg
Charge utile | 451 kg | =
# Moteur
Modèle | 1 Lycoming IO-540-AE1A5, 6 cylindres à plat
Puissance | 245 ch (183 kW)
# Performances
Croisière | 109 kt
Vitesse maximale | 130 kt
Distance franchissable | 560 km (300 NM), sans réserve
Consommation | 57 L par heure
Plafond | 14 000 ft en altitude-densité ; 9 000 ft au-dessus du sol
# Carburant
Réservoir principal | 120 L, dont 116 utilisables
Réservoir auxiliaire | 70 L, dont 69 utilisables
# Systèmes en bref
Rotor | Tourne dans le sens inverse des aiguilles d'une montre, vu de dessus | ?
Transmission | Courroies, tendues par un embrayage électrique | ?
Commandes de vol | Mécaniques, aidées par des vérins hydrauliques | ?
Régulateur | Il garde le rotor au bon régime en agissant sur les gaz | ?
Train | Patins | ?
* Robinson R44, Wikipédia (en) | https://en.wikipedia.org/wiki/Robinson_R44

@ s76 | sikorsky-s-76 | Sikorsky S-76B | Un hélicoptère rapide à deux turbines et train rentrant, pour les affaires et le secours.
! Rotor | 13,41 m ; Longueur | 16,00 m ; Masse maximale | 5 307 kg ; Passagers | 6 à 13 ; Croisière | 155 kt ; Distance | 680 km
# Identité
Constructeur | Sikorsky (États-Unis)
Rôle | Hélicoptère moyen, deux turbines
Premier vol du S-76 | 13 mars 1977
Certification du S-76 | 21 novembre 1978, FAA
Version B | Années 1980 et 1990, 101 exemplaires
Exemplaires construits | plus de 875, toutes versions
Équipage | 2 pilotes
# Dimensions
Rotor principal | 13,41 m de diamètre, 4 pales
Rotor arrière | 2,44 m de diamètre
Longueur, rotors tournants | 16,00 m
Hauteur | 4,42 m
# Masses
Maximale au décollage | 5 307 kg (11 700 lb)
À vide | 3 441 kg (7 586 lb)
Charge utile maximale | 1 342 kg (2 958 lb)
# Moteurs
Modèle | 2 Pratt & Whitney Canada PT6B-36B
Puissance | 732 kW chacune (981 ch)
# Performances
Croisière maximale | 155 kt (287 km/h)
Croisière économique | 142 kt
Distance franchissable | 680 km (367 NM)
Montée | 1 650 ft par minute ; 400 avec une seule turbine
Plafond | 15 000 ft (4 572 m)
# Limites
VNE | 155 kt
# Carburant
Capacité | 1 064 L (281 gallons)
# Cabine et soutes
Passagers | 6 en version affaires, 12 ou 13 en version dense
Volume de cabine | 5,8 m³ (205 ft³)
# Systèmes en bref
Rotor | Tourne dans le sens inverse des aiguilles d'une montre, vu de dessus | ?
Train | Rentrant, à roues | ?
Hydraulique | 2 circuits | ?
Pilote automatique | AFCS : garde l'assiette, l'altitude et le cap | ?
* Sikorsky S-76B, Flugzeuginfo | https://www.flugzeuginfo.net/acdata_php/acdata_s76b_en.php
* Sikorsky S-76, Wikipédia (en) | https://en.wikipedia.org/wiki/Sikorsky_S-76
* Sikorsky S-76B, GlobalAir | https://www.globalair.com/aircraft-specifications/sikorsky/sikorsky-s76b-specifications/341
* Certificat de type S-76, EASA | https://www.easa.europa.eu/en/downloads/18262/en
`;
export type Statut = '' | '?' | '=';
export type Ligne = { n: string; v: string; s: Statut };
export type FicheM = { ac: string; id: string; n: string; d: string; cles: [string, string][]; sec: { n: string; l: Ligne[] }[]; sources: [string, string][] };
export const MODERNES: FicheM[] = T.split(/\n@ /).slice(1).map((b) => { const L = b.split('\n').map((x) => x.trim()).filter(Boolean), [ac, id, n, d] = L[0].split('|').map((x) => x.trim()), F: FicheM = { ac, id, n, d, cles: [], sec: [], sources: [] };
  for (const l of L.slice(1)) { const p = l.replace(/^[!#*] /, '').split('|').map((x) => x.trim()); if (l[0] === '!') F.cles = l.slice(2).split(';').map((x) => x.split('|').map((y) => y.trim()) as [string, string]); else if (l[0] === '#') F.sec.push({ n: p[0], l: [] }); else if (l[0] === '*') F.sources.push([p[0], p[1]]); else F.sec[F.sec.length - 1].l.push({ n: p[0], v: p[1], s: (p[2] || '') as Statut }); }
  return F; });
