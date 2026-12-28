// Fiches des aéronefs historiques, de 1783 à 1936 (auteur, 28/12/2026 16:46 : « une fiche spéciale des temps Blériot, Wright… avec un thème old school stylé aviation »).
// Textes écrits pour le projet ; chiffres relevés le 28/12/2026 dans les sources citées. Statut « ? » : à confirmer. « dessin » : volumes simplifiés faits pour la fiche (tools/fiches/anciens.ts) ; sinon le plan vient du modèle 3D du vol historique.
const T = String.raw`
@ montgolfier-montgolfiere | 1783 | La Montgolfière | Joseph et Étienne Montgolfier | Annonay et Paris, France | L'homme quitte le sol
! 15 | 15 | 23 | dessin
> Un feu de paille, une enveloppe de toile et de papier, et l'air chaud qui monte. Le 4 juin 1783, à Annonay, un premier ballon s'élève à plus de 1 600 m devant la foule. En septembre, à Versailles, un mouton, un canard et un coq volent huit minutes et redescendent vivants.
> Le 21 novembre 1783, Jean-François Pilâtre de Rozier et le marquis d'Arlandes montent à leur tour. Ils partent du château de la Muette et se posent à la Butte-aux-Cailles, vingt-cinq minutes plus tard. Des braises trouent la toile en route : Pilâtre les étouffe avec sa redingote.
+ On ne la dirige pas. Pour monter, on nourrit le feu ; pour descendre, on le laisse faiblir. Le vent choisit la route.
= Pour la première fois, des hommes volent librement, sans corde. Le principe des ballons à air chaud n'a pas changé.
Hauteur | 23 m environ
Diamètre | 15 m environ
Volume | 1 700 m³ environ
Enveloppe | Toile doublée de papier
Énergie | Un feu de paille, dans la galerie
Équipage | 2 personnes
Premier vol libre | 25 minutes, 9 km, 900 m de haut
* Frères Montgolfier, Wikipédia (en) | https://en.wikipedia.org/wiki/Montgolfier_brothers

@ wright-flyer | 1903 | Le Flyer | Orville et Wilbur Wright | Kitty Hawk, États-Unis | Douze secondes qui changent le monde
! 6.43 | 12.29 | 2.74 | modele
> Deux frères, fabricants de bicyclettes, étudient d'abord les oiseaux, puis des planeurs. Ils comprennent que le plus dur n'est pas de monter, mais de rester maître de sa machine.
> Le 17 décembre 1903, Orville vole 12 secondes et 37 m. Le quatrième vol du jour, avec Wilbur, dure 59 secondes et couvre 260 m. Une rafale renverse ensuite l'appareil : il ne volera plus jamais.
+ Le pilote est couché sur l'aile. Il incline l'avion en déplaçant ses hanches : un berceau tord le bout des ailes et tourne le gouvernail en même temps. Sa main gauche tient le gouvernail de profondeur, à l'avant.
= Les trois axes, tangage, roulis et lacet, sont commandés ensemble. Tous les avions font encore cela.
Longueur | 6,43 m
Envergure | 12,29 m
Hauteur | 2,74 m
Surface des ailes | 47 m²
Masse à vide | 274 kg
Masse en vol | 338 kg
Moteur | 4 cylindres en ligne, refroidi par eau, 12 ch, construit par les Wright
Hélices | 2, de 2,59 m, entraînées par des chaînes
Vitesse | 48 km/h
Structure | Épicéa et frêne, mousseline de coton
Exemplaires | 1
Où le voir | National Air and Space Museum, Washington
* Wright Flyer, Wikipédia (en) | https://en.wikipedia.org/wiki/Wright_Flyer

@ santos-dumont-14-bis | 1906 | Le 14-bis | Alberto Santos-Dumont | Paris, bois de Boulogne | L'oiseau qui vole la queue devant
! 9.7 | 11.5 | 3.75 | dessin
> Le Brésilien Alberto Santos-Dumont est déjà célèbre à Paris pour ses dirigeables. Il essaie d'abord son avion suspendu sous le ballon n° 14 : d'où son nom.
> Le 23 octobre 1906, il vole plus de 50 m et gagne le prix des 25 m. Le 12 novembre, il parcourt 220 m en 22 secondes, devant la foule et les juges.
+ Il se tient debout dans une nacelle d'osier. La boîte placée à l'avant pivote et sert à monter et à tourner. En novembre, il ajoute des ailerons, reliés à son costume : il se penche pour les commander.
= C'est l'un des premiers vols mesurés officiellement en Europe, avec un départ sur roues, sans rail ni catapulte.
Longueur | 9,70 m | ?
Envergure | 11,50 m
Hauteur | 3,75 m
Surface des ailes | 52 m²
Masse en vol | 290 kg
Moteur | Antoinette, 8 cylindres en V, 50 ch, à l'arrière
Hélice | 2 pales, 2 m, elle pousse l'avion
Vitesse | 40 km/h environ
Structure | Bambou et pin, raccords en aluminium, soie du Japon
Exemplaires | 1
* Santos-Dumont 14-bis, Wikipédia (en) | https://en.wikipedia.org/wiki/Santos-Dumont_14-bis

@ santos-dumont-demoiselle | 1907 | La Demoiselle | Alberto Santos-Dumont | Issy-les-Moulineaux, France | L'avion que chacun peut construire
! 6.07 | 5.49 | 2.4 | dessin
> Après le grand 14-bis, Santos-Dumont veut un tout petit avion, léger comme la libellule dont il porte le nom : une « demoiselle ». La première, le n° 19, vole le 17 novembre 1907.
> Il laisse chacun copier ses plans. De nombreux amateurs la construisent, en Europe comme en Amérique.
+ Le pilote est assis sous l'aile, presque au ras du sol. Il se penche pour virer : un levier, pris dans la poche de sa veste, tord les ailes.
= C'est l'ancêtre des avions légers et des ULM.
Longueur | 6,07 m
Envergure | 5,49 m
Hauteur | 2,40 m
Surface de l'aile | 10,7 m²
Masse à vide | 110 kg
Moteur | Darracq, 2 cylindres opposés, 30 ch
Vitesse | 90 km/h
Structure | Trois longs bambous, ailes de frêne et de soie
Exemplaires | Une cinquantaine construits à l'origine, beaucoup de copies
* Santos-Dumont Demoiselle, Wikipédia (en) | https://en.wikipedia.org/wiki/Santos-Dumont_Demoiselle

@ voisin-voisin-1907 | 1907 | Le biplan Voisin | Gabriel et Charles Voisin | Billancourt, France | Le premier kilomètre en rond d'Europe
! 13.45 | 10.8 | 3.35 | dessin
> Les frères Voisin ouvrent l'un des premiers ateliers d'avions. Leur biplan ressemble à deux cerfs-volants en boîte reliés par des poutres. Charles vole 60 m le 30 mars 1907.
> Henri Farman en achète un et l'améliore. Le 13 janvier 1908, il boucle le premier kilomètre en circuit fermé observé en Europe, et gagne 50 000 francs.
+ Pas de commande pour s'incliner : on tourne à plat, avec le seul gouvernail. Les cloisons verticales entre les ailes gardent l'avion stable.
= Il prouve qu'on peut revenir à son point de départ. Il montre aussi qu'un virage sans inclinaison est large et lent.
Longueur | 13,45 m
Envergure | 10,80 m
Surface des ailes | 42 m²
Masse à vide | 320 kg
Masse en vol | 550 kg
Moteur | Antoinette, 8 cylindres en V, 50 ch
Hélice | 2 pales, elle pousse l'avion
Exemplaires | Une soixantaine
* Voisin 1907, Wikipédia (en) | https://en.wikipedia.org/wiki/Voisin_1907_biplane

@ levavasseur-antoinette-iv | 1908 | L'Antoinette IV | Léon Levavasseur | Mourmelon, France | La belle qui tomba dans la Manche
! 11.5 | 12.8 | 3 | dessin
> Une aile longue et fine, un fuselage étroit comme une barque : l'Antoinette est l'un des plus beaux avions de son temps. Elle porte le prénom de la fille d'un associé de l'ingénieur.
> Le 19 juillet 1909, Hubert Latham part de Sangatte pour traverser la Manche. Après 11 km, le moteur s'arrête. Il se pose sur l'eau : l'avion flotte, et les secours le trouvent assis dessus. Six jours plus tard, Blériot réussit.
+ Des ailerons d'abord, puis des ailes que l'on tord pour s'incliner. Le pilote tourne de petites roues placées de chaque côté de son siège.
= L'aile unique, à l'avant d'un long fuselage, annonce la forme des avions à venir.
Longueur | 11,50 m
Envergure | 12,80 m
Surface de l'aile | 50 m²
Masse à vide | 250 kg
Moteur | Antoinette, 8 cylindres en V, 50 ch
Hélice | À l'avant, pales en forme de pagaie
Premier vol | 19 octobre 1908
Exemplaires | 1
* Antoinette IV, Wikipédia (en) | https://en.wikipedia.org/wiki/Antoinette_IV

@ bleriot-bleriot-xi | 1909 | Le Blériot XI | Louis Blériot | Issy-les-Moulineaux, France | L'Angleterre n'est plus une île
! 7.62 | 7.79 | 2.69 | modele
> Blériot a déjà cassé dix appareils quand il construit le onzième. Celui-ci vole le 23 janvier 1909. Une aile, une hélice à l'avant, une queue à l'arrière : la forme d'un avion moderne.
> Le 25 juillet 1909, au lever du soleil, il quitte les environs de Calais, sans boussole, avec une cheville brûlée. Trente-six minutes et demie plus tard, il se pose rudement près du château de Douvres.
+ Un manche entre les genoux pour monter, descendre et s'incliner ; un palonnier aux pieds pour tourner. Le bout des ailes se tord.
= Le manche et le palonnier de Blériot sont toujours là, dans presque tous les avions. L'affaire fait le tour du monde et lance l'industrie aéronautique.
Longueur | 7,62 m
Envergure | 7,79 m
Hauteur | 2,69 m
Surface de l'aile | 14 m²
Masse à vide | 230 kg
Moteur | Anzani, 3 cylindres en éventail, 25 ch
Hélice | Chauvière, 2 pales, 2,08 m
Vitesse | 75,6 km/h
Plafond | 1 000 m
Structure | Frêne haubané de fil d'acier ; toile sur l'aile et l'avant
Exemplaires | 103 selon la source
Où le voir | Musée des Arts et Métiers, Paris
* Blériot XI, Wikipédia (en) | https://en.wikipedia.org/wiki/Bl%C3%A9riot_XI

@ farman-farman-iv | 1910 | Le biplan Farman | Henri Farman | Mourmelon, France | L'école des premiers brevets
! 12 | 10 | 3.5 | dessin
> Fâché avec les Voisin, Henri Farman construit son propre biplan en 1909. Il lui donne de vrais ailerons et un moteur Gnome, dont les cylindres tournent avec l'hélice.
> En août 1909, à Reims, il vole 180 km en un peu plus de trois heures. En avril 1910, Louis Paulhan gagne la course Londres → Manchester sur un Farman.
+ Assis au bord de l'aile, les pieds dans le vide. Un levier à droite commande la profondeur, à l'avant, et les ailerons ; les pieds dirigent.
= Des dizaines de pilotes ont eu leur brevet sur ce type d'appareil. Les ailerons remplacent peu à peu les ailes que l'on tord.
Longueur | 12 m
Envergure | 10 m
Hauteur | 3,50 m
Surface des ailes | 40 m²
Masse en vol | 550 kg
Moteur | Gnome Omega rotatif, 7 cylindres, 50 ch
Vitesse | 60 km/h
Structure | Frêne, raccords en aluminium, toile
Note | Chiffres du type III, dont ce modèle est très proche | ?
* Farman III, Wikipédia (en) | https://en.wikipedia.org/wiki/Farman_III

@ deperdussin-monocoque | 1912 | Le Deperdussin Monocoque | Louis Béchereau, pour Armand Deperdussin | Reims, France | Le premier à deux cents à l'heure
! 6.1 | 6.65 | 2.3 | dessin
> Louis Béchereau colle de fines couches de bois sur un moule, comme une coque de violon. La coque de 4 mm porte les efforts toute seule : c'est la structure « monocoque ».
> Jules Védrines gagne la coupe Gordon-Bennett 1912. En 1913, à Reims, Maurice Prévost parcourt 200 km en 59 minutes et 45 secondes.
+ Un volant pour les ailes et la profondeur, un palonnier pour les pieds. L'aile minuscule impose de se poser vite.
= La coque qui travaille est devenue la règle : le fuselage d'un A320 est construit sur cette idée, en métal.
Longueur | 6,10 m
Envergure | 6,65 m
Surface de l'aile | 9,7 m²
Masse en vol | 612 kg
Moteur | Gnome Lambda-Lambda rotatif, 14 cylindres, 160 ch
Hélice | Chauvière, 2 pales, 2,31 m
Vitesse | 210 km/h
Structure | Coque de tulipier de 4 mm, collée et entoilée
* Deperdussin Monocoque, Wikipédia (en) | https://en.wikipedia.org/wiki/Deperdussin_Monocoque

@ curtiss-jn-4-jenny | 1915 | La Jenny | Curtiss | États-Unis | L'avion-école devenu artiste de foire
! 8.33 | 13.3 | 3.01 | dessin
> Des milliers de pilotes américains et canadiens apprennent à voler sur Jenny pendant la Première Guerre mondiale.
> La paix revenue, l'armée les vend presque neuves pour une bouchée de pain. Des pilotes en font leur gagne-pain : baptêmes de l'air dans les champs et acrobates debout sur les ailes.
+ L'élève est devant, l'instructeur derrière, avec les mêmes commandes : on apprend encore ainsi.
= Elle a fait découvrir l'avion à toute l'Amérique rurale.
Longueur | 8,33 m
Envergure | 13,30 m
Hauteur | 3,01 m
Surface des ailes | 32,7 m²
Masse à vide | 630 kg
Masse en vol | 871 kg
Moteur | Curtiss OX-5, 8 cylindres en V, 90 ch
Vitesse | 121 km/h ; croisière 97 km/h
Plafond | 2 000 m
Montée | 610 m en 7 minutes et demie
Équipage | 2, élève et instructeur
Exemplaires | 6 813
* Curtiss JN Jenny, Wikipédia (en) | https://en.wikipedia.org/wiki/Curtiss_JN_Jenny

@ breguet-14 | 1916 | Le Breguet 14 | Louis Breguet | Vélizy, France | De la guerre au courrier
! 8.87 | 14.364 | 3.33 | dessin
> Louis Breguet ose le métal : presque toute la structure est en duralumin. Ce biplan de reconnaissance et de bombardement vole le 21 novembre 1916 ; près de 8 000 sont construits.
> Après la guerre, Latécoère en achète pour porter le courrier de Toulouse vers l'Espagne, le Maroc, puis le Sénégal. Mermoz et Saint-Exupéry ont volé sur cette ligne.
+ Cockpit ouvert, lunettes et cuir. On navigue à vue, en suivant la côte, souvent par deux avions au cas où l'un tomberait en panne.
= Il a prouvé la solidité du métal et ouvert les premières lignes régulières.
Longueur | 8,87 m
Envergure | 14,36 m
Hauteur | 3,33 m
Surface des ailes | 50,2 m²
Masse à vide | 1 017 kg
Masse en vol | 1 769 kg
Moteur | Renault 12 Fcx, 12 cylindres en V, 300 ch
Vitesse | 195 km/h
Plafond | 6 200 m
Autonomie | 2 h 45
Structure | Duralumin, acier et bois, toile
Exemplaires | Environ 8 000
* Breguet 14, Wikipédia (en) | https://en.wikipedia.org/wiki/Breguet_14

@ spad-s-xiii | 1917 | Le SPAD S.XIII | Louis Béchereau, SPAD | France | Robuste, rapide, exigeant
! 6.25 | 8.25 | 2.6 | dessin
> L'ingénieur du Deperdussin dessine un chasseur solide autour d'un moteur en V Hispano-Suiza. Il vole le 4 avril 1917. Les escadrilles françaises, puis américaines, s'en équipent.
> Il grimpe et pique mieux que ses adversaires, mais il plane mal et ses moteurs demandent beaucoup de soins.
+ Un manche, un palonnier, une manette. Il se pose vite et ne pardonne pas les approches trop lentes.
= Il annonce les chasseurs suivants : un moteur en ligne puissant et une cellule rigide, plutôt qu'un appareil léger qui tourne court.
Longueur | 6,25 m
Envergure | 8,25 m
Hauteur | 2,60 m
Surface des ailes | 21,1 m²
Masse à vide | 601 kg
Masse en vol | 856 kg
Moteur | Hispano-Suiza 8Ba, 8 cylindres en V, 200 ch
Vitesse | 211 km/h à 1 000 m
Plafond | 6 800 m
Montée | 2 000 m en 5 minutes 17
Autonomie | 2 heures
Structure | Bois, toile et cordes à piano
Exemplaires | 8 472
* SPAD S.XIII, Wikipédia (en) | https://en.wikipedia.org/wiki/SPAD_S.XIII

@ fokker-dr-i | 1917 | Le triplan Fokker Dr.I | Reinhold Platz, Fokker | Schwerin, Allemagne | Trois ailes pour tourner court
! 5.77 | 7.19 | 2.95 | dessin
> Impressionnés par un triplan britannique, les Allemands commandent le leur. Trois petites ailes épaisses portent autant qu'une grande : l'avion monte comme un ascenseur et tourne sur place.
> Il arrive au front à l'automne 1917. Des ailes se brisent à cause de l'humidité et d'un travail mal fait ; il faut les refaire. Il est resté célèbre par la machine rouge de Manfred von Richthofen.
+ Gouvernail et profondeur très vifs, ailerons mous. Le moteur rotatif, lourd et tournant, aide à virer à droite.
= Il montre une limite : plus d'ailes donnent plus de portance, mais aussi beaucoup plus de freinage. On revient vite à deux ailes, puis à une.
Longueur | 5,77 m
Envergure | 7,19 m
Hauteur | 2,95 m
Surface des ailes | 18,7 m²
Masse à vide | 406 kg
Masse en vol | 586 kg
Moteur | Oberursel Ur.II rotatif, 9 cylindres, 110 ch
Vitesse | 180 km/h à 2 600 m
Plafond | 6 100 m
Montée | 5,7 m par seconde
Distance | 300 km
Structure | Fuselage en tubes d'acier, ailes en bois
Exemplaires | 320
* Fokker Dr.I, Wikipédia (en) | https://en.wikipedia.org/wiki/Fokker_Dr.I

@ junkers-f-13 | 1919 | Le Junkers F 13 | Hugo Junkers | Dessau, Allemagne | Le premier avion de ligne tout en métal
! 9.59 | 14.8 | 3.5 | dessin
> Une aile sans mât ni hauban, une peau de duralumin ondulé, une cabine fermée avec quatre sièges : en 1919, tout est nouveau. Il vole le 25 juin 1919.
> Au début des années 1920, il aurait assuré à lui seul 40 % du trafic aérien mondial. Le dernier quitte le service au Brésil en 1951.
+ Les deux pilotes sont dehors, dans le vent ; les passagers sont assis au chaud, derrière eux.
= Aile basse, métal, cabine fermée : les avions de ligne suivent toujours ce plan.
Longueur | 9,59 m
Envergure | 14,80 m
Hauteur | 3,50 m
Surface de l'aile | 34,5 m²
Masse à vide | 951 kg
Masse en vol | 1 640 kg
Moteur | Mercedes D.IIIa, 6 cylindres en ligne, 160 ch
Vitesse | 173 km/h ; croisière 160 km/h
Plafond | 5 000 m
Distance | 1 400 km
Places | 2 pilotes et 4 passagers
Structure | Duralumin ondulé
Exemplaires | 322
* Junkers F 13, Wikipédia (en) | https://en.wikipedia.org/wiki/Junkers_F_13

@ ford-4-at-trimotor | 1926 | Le Ford Trimotor | Ford, division Stout | Dearborn, États-Unis | L'oie de fer blanc
! 15.19 | 22.56 | 3.58 | dessin
> Le nom de Ford rassure : si l'automobile marche, l'avion aussi. Trois moteurs pour ne pas tomber quand l'un s'arrête, et une peau de métal ondulé. On le surnomme « l'oie de fer blanc ».
> Il vole le 11 juin 1926. Près de cent compagnies l'utilisent ; il emmène aussi une expédition au-dessus du pôle Sud en 1929.
+ Les commandes passent par des câbles à l'extérieur du fuselage. Les cadrans des moteurs latéraux sont fixés dehors, sur les mâts : le pilote les lit par la fenêtre.
= Il a donné confiance aux premiers passagers américains.
Longueur | 15,19 m
Envergure | 22,56 m
Hauteur | 3,58 m
Masse à vide | 2 948 kg
Masse en vol | 4 595 kg
Moteurs | 3 Wright J-6-9 en étoile, 300 ch chacun
Vitesse | 212 km/h ; croisière 172 km/h
Plafond | 5 000 m
Distance | 920 km
Places | 3 d'équipage et 11 passagers
Structure | Aluminium ondulé
Exemplaires | 199
* Ford Trimotor, Wikipédia (en) | https://en.wikipedia.org/wiki/Ford_Trimotor

@ ryan-nyp-spirit-of-st-louis | 1927 | Le Spirit of St. Louis | Ryan Airlines, avec Charles Lindbergh | San Diego, États-Unis | Seul, de New York à Paris
! 8.41 | 14 | 3 | modele
> Un prix de 25 000 dollars attend le premier équipage qui reliera New York et Paris sans escale. Lindbergh choisit un seul moteur, un seul pilote et le plus d'essence possible.
> Il décolle le 20 mai 1927 et se pose au Bourget le lendemain soir, après 33 heures et demie. Des dizaines de milliers de personnes l'attendent sur le terrain.
+ Le grand réservoir est devant lui : il n'a pas de pare-brise. Il regarde par les côtés ou par un petit périscope. Il lutte surtout contre le sommeil.
= L'avion devient un moyen de transport sérieux. En un an, le nombre de passagers et de pilotes bondit aux États-Unis.
Longueur | 8,41 m
Envergure | 14 m
Hauteur | 3 m
Surface de l'aile | 30 m²
Masse à vide | 975 kg
Masse maximale | 2 329 kg
Moteur | Wright J-5C Whirlwind en étoile, 9 cylindres, 223 ch
Vitesse | 214 km/h ; croisière 160 à 180 km/h
Plafond | 5 000 m
Distance | 6 600 km
Carburant | 1 703 L
Structure | Tubes d'acier entoilés, ailes en bois
Exemplaires | 1
Où le voir | National Air and Space Museum, Washington
* Spirit of St. Louis, Wikipédia (en) | https://en.wikipedia.org/wiki/Spirit_of_St._Louis

@ lockheed-vega | 1927 | Le Lockheed Vega | John Northrop et Allan Lockheed | Los Angeles, États-Unis | L'avion des records
! 8.38 | 12.5 | 2.59 | dessin
> Un cigare de contreplaqué moulé, une aile sans mât, un gros moteur : le Vega laisse derrière lui les avions pleins de haubans. Il vole le 4 juillet 1927.
> Amelia Earhart traverse seule l'Atlantique sur le sien, une première pour une femme. Wiley Post fait deux fois le tour du monde avec le « Winnie Mae ».
+ Le pilote est haut, juste devant l'aile, derrière un moteur en étoile qui cache la piste : on roule en zigzag pour voir devant.
= Il prouve qu'une forme lisse fait gagner autant qu'un moteur plus fort.
Longueur | 8,38 m
Envergure | 12,50 m
Hauteur | 2,59 m
Surface de l'aile | 25,5 m²
Masse à vide | 1 163 kg
Masse en vol | 2 041 kg
Moteur | Pratt & Whitney Wasp en étoile, 9 cylindres, 450 ch
Vitesse | 298 km/h ; croisière 266 km/h
Plafond | 5 800 m
Distance | 1 167 km
Places | 1 pilote et 6 passagers
Structure | Coque en contreplaqué moulé
Exemplaires | 132
* Lockheed Vega, Wikipédia (en) | https://en.wikipedia.org/wiki/Lockheed_Vega

@ latecoere-late-28 | 1929 | Le Latécoère 28 | Pierre-Georges Latécoère | Toulouse, France | Le courrier franchit l'océan
! 13.625 | 19.25 | 3.58 | modele
> Sur la ligne France → Amérique du Sud, le courrier passait l'océan en bateau. Mermoz veut le faire voler.
> Le 12 mai 1930, sur un Laté 28 à flotteurs, il quitte le Sénégal avec Dabry et Gimié. Vingt et une heures plus tard, il se pose à Natal, au Brésil. Au retour, l'appareil est perdu en mer, mais l'équipage et le courrier sont sauvés.
+ Pilote, navigateur et radio se partagent le travail : la navigation aux étoiles et la radio guident l'avion la nuit.
= Le courrier France → Chili tient en quatre jours. Le travail d'équipage devient un métier.
Longueur | 13,63 m
Envergure | 19,25 m
Hauteur | 3,58 m, version sur roues
Surface de l'aile | 48,6 m²
Masse à vide | 2 166 kg
Masse en vol | 3 856 kg
Moteur | Renault 12 Jb, 12 cylindres en V, 500 ch (Hispano-Suiza pour l'océan)
Vitesse | 222 km/h
Plafond | 5 200 m
Places | 2 d'équipage et 8 passagers
Structure | Tubes de métal léger, aile à longerons métalliques
Exemplaires | Une cinquantaine
* Latécoère 28, Wikipédia (en) | https://en.wikipedia.org/wiki/Lat%C3%A9co%C3%A8re_28

@ douglas-dc-3 | 1935 | Le Douglas DC-3 | Donald Douglas | Santa Monica, États-Unis | L'avion qui rend les lignes rentables
! 19.7 | 29 | 5.16 | modele
> Il vole le 17 décembre 1935, trente-deux ans jour pour jour après les Wright. American Airlines le met en service en juin 1936 entre New York et Chicago.
> Sa version militaire, le Dakota, transporte tout pendant la guerre. Plus de 16 000 sont construits, toutes versions ; quelques-uns volent encore.
+ Deux pilotes, deux volants, un pilote automatique, des hélices à vitesse constante. Il se pose sur trois points : la roulette de queue impose une bonne tenue de l'axe.
= Pour la première fois, une compagnie gagne de l'argent en transportant seulement des passagers.
Longueur | 19,70 m
Envergure | 29 m
Hauteur | 5,16 m
Surface de l'aile | 91,7 m²
Masse à vide | 7 650 kg
Masse en vol | 11 431 kg
Moteurs | 2 Pratt & Whitney Twin Wasp en étoile, 14 cylindres, 1 200 ch chacun
Vitesse | 413 km/h ; croisière 339 km/h
Plafond | 7 100 m
Montée | 5,8 m par seconde
Distance | 2 540 km
Carburant | 3 112 L
Places | 2 pilotes, 21 à 32 passagers
Exemplaires | 607 DC-3 civils ; 16 079 avec les versions militaires
* Douglas DC-3, Wikipédia (en) | https://en.wikipedia.org/wiki/Douglas_DC-3

@ supermarine-spitfire | 1936 | Le Supermarine Spitfire | Reginald Mitchell | Southampton, Royaume-Uni | L'aile en ellipse
! 9.12 | 11.23 | 3.48 | modele
> Mitchell a gagné des courses d'hydravions avant de dessiner ce chasseur. Le prototype vole le 5 mars 1936. L'ingénieur, malade, meurt l'année suivante sans voir ce que son avion deviendra.
> Son aile mince en ellipse freine peu, tout en laissant la place au train et aux armes. Plus de 20 000 sont construits, jusqu'en 1948.
+ Commandes légères et précises en l'air ; au sol, le long nez cache la piste et le train étroit demande de l'attention.
= Une même cellule a reçu des moteurs deux fois plus puissants : l'exemple d'un dessin qui sait évoluer.
Longueur | 9,12 m
Envergure | 11,23 m
Hauteur | 3,48 m
Surface de l'aile | 22,5 m²
Masse à vide | 2 297 kg
Masse en vol | 3 004 kg
Moteur | Rolls-Royce Merlin 45, 12 cylindres en V, 1 470 ch
Vitesse | 600 km/h
Plafond | 11 100 m
Montée | 13 m par seconde
Structure | Duralumin, coque qui travaille
Exemplaires | 20 351, toutes versions
Note | Chiffres d'une version à moteur Merlin 45, plus tardive que le prototype
* Supermarine Spitfire, Wikipédia (en) | https://en.wikipedia.org/wiki/Supermarine_Spitfire
`;
export type FicheA = { id: string; an: number; n: string; par: string; lieu: string; titre: string; l: number; e: number; h: number; dessin: boolean; recit: string[]; piloter: string; reste: string; t: { n: string; v: string; s: '' | '?' }[]; sources: [string, string][] };
export const ANCIENS: FicheA[] = T.split(/\n@ /).slice(1).map((b) => { const L = b.split('\n').map((x) => x.trim()).filter(Boolean), [id, an, n, par, lieu, titre] = L[0].split('|').map((x) => x.trim()), [l, e, h, d] = L[1].slice(2).split('|').map((x) => x.trim()), F: FicheA = { id, an: +an, n, par, lieu, titre, l: +l, e: +e, h: +h, dessin: d === 'dessin', recit: [], piloter: '', reste: '', t: [], sources: [] };
  for (const x of L.slice(2)) { const p = x.split('|').map((y) => y.trim()); if (x[0] === '>') F.recit.push(x.slice(2)); else if (x[0] === '+') F.piloter = x.slice(2); else if (x[0] === '=') F.reste = x.slice(2); else if (x[0] === '*') F.sources.push([p[0].slice(2), p[1]]); else F.t.push({ n: p[0], v: p[1], s: p[2] === '?' ? '?' : '' }); }
  return F; });
