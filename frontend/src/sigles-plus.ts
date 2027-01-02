/** SIGLES DU PROJET (auteur, 28/12/2026 14:43 : « tous les sigles, sans exception, soulignés, cliquables, avec une petite boîte qui donne la définition ; ajoutés au glossaire »).
 *  Une ligne par sigle : SIGLE | nom complet | ce que c'est, en mots simples. Complète data/glossary.json (158 sigles d'origine). Contrôle : tests/sigles.mjs et tests/e2e_sigles.py.
 *  Définitions relues d'après l'usage courant de l'OACI, de l'EASA et des constructeurs [RÉFÉRENCÉ] ; à valider par un instructeur. */
const L = `
FAA|Federal Aviation Administration|L'administration de l'aviation civile des États-Unis. Elle écrit les règles, certifie les avions, délivre les licences et contrôle le trafic aérien américain.
DGAC|Direction générale de l'aviation civile|L'administration française de l'aviation civile : règles, sécurité, contrôle aérien, licences.
DSNA|Direction des services de la navigation aérienne|La partie de la DGAC qui assure le contrôle aérien en France.
DSAC|Direction de la sécurité de l'aviation civile|La partie de la DGAC qui surveille les compagnies, les écoles et les aérodromes.
ENAC|École nationale de l'aviation civile|École publique, à Toulouse, qui forme pilotes de ligne, contrôleurs et ingénieurs.
AESA|Agence de l'Union européenne pour la sécurité aérienne|Nom français de l'EASA : elle écrit les règles européennes et certifie les aéronefs.
ICAO|International Civil Aviation Organization|Nom anglais de l'OACI, l'organisation des Nations unies qui fixe les règles mondiales de l'aviation civile.
IATA|International Air Transport Association|L'association mondiale des compagnies aériennes. Elle attribue les codes à trois lettres des aéroports, comme CDG.
CAA|Civil Aviation Authority|Autorité de l'aviation civile, par exemple au Royaume-Uni.
AAIB|Air Accidents Investigation Branch|Le bureau d'enquêtes sur les accidents aériens du Royaume-Uni.
ATSB|Australian Transport Safety Bureau|Le bureau australien d'enquêtes sur la sécurité des transports.
TSB|Transportation Safety Board|Le bureau canadien d'enquêtes sur la sécurité des transports.
BFU|Bundesstelle für Flugunfalluntersuchung|Le bureau allemand d'enquêtes sur les accidents d'aviation.
ANSV|Agenzia nazionale per la sicurezza del volo|Le bureau italien d'enquêtes sur la sécurité des vols.
CIAIAC|Comisión de Investigación de Accidentes e Incidentes de Aviación Civil|Le bureau espagnol d'enquêtes sur les accidents d'aviation civile.
JTSB|Japan Transport Safety Board|Le bureau japonais d'enquêtes sur la sécurité des transports.
NASA|National Aeronautics and Space Administration|L'agence spatiale et aéronautique des États-Unis. Elle étudie aussi la sécurité des vols.
NOAA|National Oceanic and Atmospheric Administration|L'agence américaine de l'océan et de l'atmosphère : météo, mers, relief.
USGS|United States Geological Survey|Le service géologique des États-Unis : cartes, relief, images aériennes.
IGN|Institut national de l'information géographique et forestière|Le service public français des cartes, des altitudes et des photos aériennes.
OMM|Organisation météorologique mondiale|L'organisation des Nations unies pour la météo. Elle fixe les codes communs, comme METAR.
ONU|Organisation des Nations unies|Organisation qui réunit presque tous les pays du monde. L'OACI en dépend.
OMS|Organisation mondiale de la santé|L'organisation des Nations unies pour la santé.
ISO|International Organization for Standardization|L'organisation internationale de normalisation. Elle publie des normes communes.
ECMWF|European Centre for Medium-Range Weather Forecasts|Le Centre européen pour les prévisions météorologiques à moyen terme.
WAFC|World Area Forecast Centre|Centre mondial de prévision : il produit les cartes de vent et de temps significatif pour l'aviation (Londres et Washington).
SERA|Standardised European Rules of the Air|Les règles de l'air communes à l'Europe (règlement (UE) n° 923/2012).
PANS-OPS|Procedures for Air Navigation Services — Aircraft Operations|Le document de l'OACI (Doc 8168) qui dit comment construire et voler les procédures aux instruments.
CFR|Code of Federal Regulations|Le recueil des règlements américains. Le titre 14 concerne l'aviation.
CS-25|Certification Specifications 25|Les règles européennes de certification des gros avions.
CS-23|Certification Specifications 23|Les règles européennes de certification des petits avions.
AMC|Acceptable Means of Compliance|Moyen accepté par l'EASA pour respecter une règle.
GM|Guidance Material|Texte de l'EASA qui explique une règle.
STC|Supplemental Type Certificate|Autorisation de modifier un modèle d'aéronef déjà certifié.
TCDS|Type Certificate Data Sheet|Fiche officielle d'un modèle certifié : masses, vitesses, moteurs, limites.
SIA|Service de l'information aéronautique|Le service français qui publie les cartes, l'AIP et les NOTAM.
VAC|Visual Approach Chart|Carte d'approche à vue d'un aérodrome.
IAC|Instrument Approach Chart|Carte d'approche aux instruments.
AIRAC|Aeronautical Information Regulation and Control|Calendrier mondial : les cartes changent tous les 28 jours, à date fixe.
QCM|Questionnaire à choix multiples|Des questions avec plusieurs réponses proposées.
ATPL|Airline Transport Pilot Licence|Licence de pilote de ligne. Elle permet d'être commandant de bord d'un avion de ligne.
CPL|Commercial Pilot Licence|Licence de pilote professionnel : elle permet d'être payé pour voler.
LAPL|Light Aircraft Pilot Licence|Licence européenne de pilote d'aéronef léger.
MCC|Multi-Crew Cooperation|Formation au travail à deux dans un poste de pilotage.
FCL|Flight Crew Licensing|Les règles européennes sur les licences des pilotes (partie FCL).
ATO|Approved Training Organisation|École de pilotage approuvée par l'autorité.
DTO|Declared Training Organisation|École ou club déclaré à l'autorité, pour les licences légères.
CFI|Certified Flight Instructor|Instructeur de vol aux États-Unis.
FI|Flight Instructor|Instructeur de vol.
AME|Aero-Medical Examiner|Médecin agréé qui examine les pilotes.
CEMPN|Centre d'expertise médicale du personnel navigant|Centre qui délivre l'aptitude médicale des pilotes et de l'équipage de cabine.
PNC|Personnel navigant commercial|L'équipage de cabine : hôtesses et stewards. Leur premier rôle est la sécurité.
PNT|Personnel navigant technique|L'équipage du poste de pilotage.
PF|Pilot Flying|Le pilote qui tient les commandes.
PM|Pilot Monitoring|Le pilote qui surveille, parle à la radio et lit les check-lists.
PIC|Pilot In Command|Le commandant de bord, responsable du vol.
FO|First Officer|Le copilote, ou officier pilote de ligne.
CAPT|Captain|Le commandant de bord, assis à gauche.
SOP|Standard Operating Procedures|Procédures normales de la compagnie : qui fait quoi, dans quel ordre.
TEM|Threat and Error Management|Méthode pour prévoir les dangers et rattraper les erreurs.
FDP|Flight Duty Period|Temps de service de vol, limité pour éviter la fatigue.
WOCL|Window of Circadian Low|Entre 2 h et 6 h du matin : le moment où l'on est le moins éveillé.
FCOM|Flight Crew Operating Manual|Manuel d'utilisation de l'équipage, écrit par le constructeur.
FCTM|Flight Crew Training Manual|Manuel de formation de l'équipage : comment piloter l'appareil.
QRH|Quick Reference Handbook|Guide rapide du poste : les check-lists à suivre en cas de panne.
AFM|Aircraft Flight Manual|Manuel de vol officiel de l'appareil, approuvé par l'autorité.
POH|Pilot's Operating Handbook|Manuel d'utilisation d'un avion léger, pour son pilote.
AMM|Aircraft Maintenance Manual|Manuel d'entretien utilisé par les mécaniciens.
SRM|Structural Repair Manual|Manuel de réparation de la structure.
CDL|Configuration Deviation List|Liste des petites pièces extérieures qui peuvent manquer pour un vol, avec les limites à respecter.
MMEL|Master Minimum Equipment List|Liste de référence du constructeur des équipements qui peuvent être en panne au départ.
AOG|Aircraft On Ground|Avion immobilisé par une panne : la réparation est urgente.
EFB|Electronic Flight Bag|Tablette du pilote : cartes, documents et calculs.
OFP|Operational Flight Plan|Plan de vol exploitation : la route, les temps et le carburant, point par point.
PAX|Passengers|Les passagers.
POB|Persons On Board|Nombre total de personnes à bord.
ULD|Unit Load Device|Conteneur ou palette qui porte les bagages et le fret en soute.
GENDEC|General Declaration|Déclaration générale : document officiel du vol pour la douane et la police.
PPR|Prior Permission Required|Il faut demander l'autorisation avant de venir sur cet aérodrome.
ARO|ATS Reporting Office|Bureau où l'on dépose le plan de vol.
IFPS|Integrated Initial Flight Plan Processing System|Le système européen qui reçoit et vérifie les plans de vol.
FBO|Fixed-Base Operator|Société qui accueille les avions privés sur un aéroport : carburant, stationnement, salon.
FOD|Foreign Object Debris|Objet qui traîne sur une piste et peut abîmer un moteur ou un pneu.
VHF|Very High Frequency|Très haute fréquence, 30 à 300 MHz. C'est la radio habituelle des avions, de 118 à 137 MHz.
UHF|Ultra High Frequency|Ultra haute fréquence, 300 à 3 000 MHz. Radio surtout militaire.
HF|High Frequency|Haute fréquence, 3 à 30 MHz. Radio à très longue portée, utile au-dessus des océans.
AM|Amplitude Modulation|Modulation d'amplitude : la façon dont la voix est mise sur l'onde radio en aviation.
RMP|Radio Management Panel|Panneau de réglage des radios sur Airbus.
ACP|Audio Control Panel|Panneau qui choisit la radio que l'on écoute et sur laquelle on parle.
CPDLC|Controller-Pilot Data Link Communications|Messages écrits entre le pilote et le contrôleur, à la place de la voix.
ACARS|Aircraft Communications Addressing and Reporting System|Messages courts échangés entre l'avion et le sol.
ATS|Air Traffic Services|Les services de la circulation aérienne : contrôle, information et alerte.
TWR|Tower|La tour de contrôle : elle gère la piste et ses environs.
APP|Approach|Le contrôle d'approche, autour d'un grand aéroport.
ACC|Area Control Centre|Centre de contrôle en route.
GND|Ground|Le sol, ou le contrôleur du sol qui guide le roulage.
CTR|Control Zone|Zone de contrôle autour d'un aérodrome, à partir du sol.
TMA|Terminal Manoeuvring Area|Région de contrôle au-dessus d'un ou de plusieurs grands aérodromes.
AWY|Airway|Voie aérienne : une route du ciel.
RVSM|Reduced Vertical Separation Minimum|Espacement vertical réduit à 1 000 ft entre les FL 290 et 410.
ETOPS|Extended-range Twin-engine Operational Performance Standards|Règles pour voler loin de tout terrain avec un avion à deux moteurs.
EDTO|Extended Diversion Time Operations|Nom actuel, à l'OACI, des vols loin d'un terrain de déroutement (ETOPS).
MNPS|Minimum Navigation Performance Specifications|Précision de navigation demandée au-dessus de l'Atlantique Nord.
SAR|Search And Rescue|Recherche et sauvetage.
SSLIA|Service de sauvetage et de lutte contre l'incendie des aéronefs|Les pompiers de l'aérodrome.
PAR|Precision Approach Radar|Radar d'approche de précision : un contrôleur guide l'avion à la voix. Ce peut être aussi le code de la ville de Paris.
SPECI|Special report|Bulletin météo d'aérodrome publié quand le temps change vite.
SIGMET|Significant Meteorological Information|Message d'alerte : orage, givrage fort, turbulence forte ou cendres.
AIRMET|Airmen's Meteorological Information|Message d'alerte pour les vols à basse altitude.
MET|Météorologie|Tout ce qui concerne le temps, en abrégé.
VMC|Visual Meteorological Conditions|Conditions météo assez bonnes pour voler à vue.
IMC|Instrument Meteorological Conditions|Conditions où l'on doit voler aux instruments : nuages, brouillard, mauvaise visibilité.
ISA|International Standard Atmosphere|Atmosphère type : 15 °C et 1 013,25 hPa au niveau de la mer, −2 °C tous les 1 000 ft.
TCU|Towering Cumulus|Gros nuage bourgeonnant, qui peut devenir un orage.
TS|Thunderstorm|Orage, dans un bulletin météo.
TSRA|Thunderstorm with Rain|Orage avec pluie.
SHRA|Showers of Rain|Averses de pluie.
FZRA|Freezing Rain|Pluie qui gèle au contact : très dangereuse pour l'avion.
FZDZ|Freezing Drizzle|Bruine qui gèle au contact.
VRB|Variable|Vent de direction variable.
RMK|Remark|Remarque en fin de bulletin météo.
QFE|Pression au niveau de l'aérodrome|Avec ce réglage, l'altimètre indique 0 quand l'avion est posé.
QFU|Direction de la piste|Cap magnétique de la piste en service.
TAT|Total Air Temperature|Température totale : celle de l'air chauffé par la vitesse de l'avion.
SAT|Static Air Temperature|Température réelle de l'air extérieur.
OAT|Outside Air Temperature|Température de l'air extérieur.
CAT|Clear Air Turbulence ou Category|Turbulence en air clair, sans nuage. Suivi de I, II ou III : catégorie d'approche de précision.
RWYCC|Runway Condition Code|Code de 0 à 6 qui décrit l'état de la piste : 6 sèche, 0 très glissante.
GRF|Global Reporting Format|Façon mondiale de décrire l'état d'une piste mouillée ou enneigée.
MTO|Météo|La météo, en abrégé.
GPS|Global Positioning System|Système américain de satellites qui donne la position.
GNSS|Global Navigation Satellite System|Tous les systèmes de satellites de navigation : GPS, Galileo et les autres.
DME|Distance Measuring Equipment|Équipement radio qui donne la distance jusqu'à une balise.
NDB|Non-Directional Beacon|Balise radio simple, qui émet dans toutes les directions.
ADF|Automatic Direction Finder|Instrument qui montre la direction d'une balise NDB.
MLS|Microwave Landing System|Système d'atterrissage à micro-ondes, presque abandonné.
RNAV|Area Navigation|Navigation de surface : l'avion suit la route voulue, sans passer au-dessus des balises.
RNP|Required Navigation Performance|Précision de navigation demandée, surveillée à bord par l'avion.
PBN|Performance-Based Navigation|Navigation fondée sur la précision demandée (RNAV et RNP).
LNAV|Lateral Navigation|Guidage horizontal : l'avion suit la route.
VNAV|Vertical Navigation|Guidage vertical : l'avion suit le profil de montée ou de descente.
PAPI|Precision Approach Path Indicator|Quatre feux près de la piste : deux blancs et deux rouges, tu es sur la bonne pente.
VASI|Visual Approach Slope Indicator|Feux plus anciens qui montrent la bonne pente d'approche.
MSA|Minimum Sector Altitude|Altitude minimale de sécurité dans un secteur, avec au moins 300 m au-dessus des obstacles.
AMSL|Above Mean Sea Level|Au-dessus du niveau moyen de la mer.
AGL|Above Ground Level|Au-dessus du sol.
HDG|Heading|Le cap : la direction du nez de l'avion.
TRK|Track|La route : la direction réelle suivie au sol.
WPT|Waypoint|Point de passage de la route.
TORA|Take-Off Run Available|Longueur de piste utilisable pour rouler au décollage.
TODA|Take-Off Distance Available|Distance utilisable au décollage, avec la zone dégagée après la piste.
ASDA|Accelerate-Stop Distance Available|Distance utilisable pour accélérer puis s'arrêter.
TODR|Take-Off Distance Required|Distance nécessaire au décollage.
ASDR|Accelerate-Stop Distance Required|Distance nécessaire pour accélérer puis s'arrêter.
LDR|Landing Distance Required|Distance nécessaire à l'atterrissage.
RTO|Rejected Take-Off|Décollage interrompu. C'est aussi la position du frein automatique qui freine au maximum dans ce cas.
VMO|Velocity Maximum Operating|Vitesse maximale en service.
MMO|Mach Maximum Operating|Nombre de Mach maximal en service.
VNE|Velocity Never Exceed|Vitesse à ne jamais dépasser.
VFE|Velocity Flaps Extended|Vitesse maximale avec les volets sortis.
VMCG|Minimum Control speed on Ground|Vitesse minimale pour garder l'axe au sol avec un moteur en panne.
VMCA|Minimum Control speed in the Air|Vitesse minimale pour garder le contrôle en vol avec un moteur en panne.
EAS|Equivalent Airspeed|Vitesse équivalente : vitesse corrigée de la compression de l'air.
KT|Knots|Nœuds. 1 nœud = 1,852 km/h.
RPM|Revolutions Per Minute|Tours par minute.
V/S|Vertical Speed|Vitesse verticale, en pieds par minute.
FPA|Flight Path Angle|Angle de la trajectoire par rapport à l'horizontale.
TSFC|Thrust Specific Fuel Consumption|Carburant brûlé pour chaque unité de poussée et chaque heure.
ACN|Aircraft Classification Number|Nombre qui dit combien un avion fatigue la chaussée. Il est remplacé par l'ACR.
PCN|Pavement Classification Number|Nombre qui dit ce que la chaussée supporte. Il est remplacé par le PCR.
ACR|Aircraft Classification Rating|Nombre qui dit combien un avion fatigue la chaussée.
PCR|Pavement Classification Rating|Nombre qui dit ce que la chaussée supporte.
ZFWCG|Zero Fuel Weight Centre of Gravity|Position du centre de gravité, réservoirs vides.
FOB|Fuel On Board|Carburant à bord.
CDG|Paris Charles-de-Gaulle|Code IATA de l'aéroport de Roissy.
ORY|Paris-Orly|Code IATA de l'aéroport d'Orly.
JFK|John F. Kennedy|Code IATA du grand aéroport international de New York.
NCE|Nice-Côte d'Azur|Code IATA de l'aéroport de Nice.
JRB|Downtown Manhattan|Code de l'héliport du sud de Manhattan, à New York.
EFIS|Electronic Flight Instrument System|Les écrans qui remplacent les cadrans de pilotage. C'est aussi le panneau qui règle ces écrans.
EICAS|Engine Indicating and Crew Alerting System|Écran Boeing qui montre les moteurs et les alarmes.
E/WD|Engine/Warning Display|Écran du haut, au centre : moteurs et alarmes, sur Airbus.
MFD|Multi-Function Display|Écran qui peut montrer plusieurs pages.
HUD|Head-Up Display|Affichage tête haute : les informations sont projetées devant les yeux.
ISIS|Integrated Standby Instrument System|Instrument de secours qui montre assiette, vitesse et altitude.
FMA|Flight Mode Annunciator|Ligne en haut du PFD : elle dit ce que font le pilote automatique et la poussée.
FMGC|Flight Management and Guidance Computer|Calculateur Airbus qui gère la route et guide l'avion.
FWC|Flight Warning Computer|Calculateur qui déclenche les alarmes.
DMC|Display Management Computer|Calculateur qui fabrique les images des écrans Airbus.
DU|Display Unit|Un écran du poste.
ECP|ECAM Control Panel|Panneau de commande de l'ECAM.
KCCU|Keyboard and Cursor Control Unit|Clavier avec une boule, pour commander les écrans de l'A350.
OIS|Onboard Information System|Écran des documents de bord de l'A350.
LSK|Line Select Key|Touche au bord du MCDU, en face d'une ligne.
VEMD|Vehicle and Engine Multifunction Display|Écran du H125 qui montre l'état de la machine et du moteur.
FLI|First Limit Indicator|Sur hélicoptère Airbus : l'aiguille qui montre la première limite du moteur à ne pas dépasser.
FD|Flight Director|Directeur de vol : des barres qui montrent où mettre le nez.
YD|Yaw Damper|Amortisseur de lacet : il empêche la queue de se balancer.
AFCS|Automatic Flight Control System|Système de pilotage automatique.
A/THR|Autothrust|Poussée automatique, sur Airbus.
A/T|Autothrottle|Manettes de poussée automatiques, sur Boeing.
A/P|Autopilot|Pilote automatique.
AP/FD|Autopilot / Flight Director|Pilote automatique et directeur de vol.
TO/GA|Take-Off / Go-Around|Poussée maximale pour décoller ou remettre les gaz.
FLCH|Flight Level Change|Mode Boeing : changer de niveau en gardant la vitesse.
SPD|Speed|La vitesse.
CLB|Climb|La montée, ou la poussée de montée.
CRZ|Cruise|La croisière.
CSTR|Constraint|Contrainte de vitesse ou d'altitude sur la route.
RAT|Ram Air Turbine|Petite hélice de secours qui sort dans le vent et fabrique de l'électricité ou de la pression.
IDG|Integrated Drive Generator|Générateur électrique entraîné par le moteur.
GPU|Ground Power Unit|Groupe électrique au sol, branché à l'avion.
GCU|Generator Control Unit|Boîtier qui surveille un générateur.
TRU|Transformer Rectifier Unit|Appareil qui change le courant alternatif en courant continu.
AC|Alternating Current|Courant alternatif.
DC|Direct Current|Courant continu.
AC BUS|Alternating Current Bus|Barre qui distribue le courant alternatif.
DC BUS|Direct Current Bus|Barre qui distribue le courant continu.
PTU|Power Transfer Unit|Pompe qui transmet la pression d'un circuit hydraulique à un autre. Elle fait le bruit d'un chien qui aboie sur A320.
EDP|Engine-Driven Pump|Pompe hydraulique entraînée par le moteur.
HYD|Hydraulic|Le circuit hydraulique : un liquide sous pression qui bouge les gouvernes et le train.
ADIRU|Air Data Inertial Reference Unit|Calculateur qui donne vitesse, altitude, assiette et position.
ADR|Air Data Reference|La partie qui calcule vitesse et altitude à partir de la pression de l'air.
ATT|Attitude|L'assiette et l'inclinaison de l'avion.
ELAC|Elevator Aileron Computer|Calculateur Airbus de la profondeur et des ailerons.
SEC|Spoiler Elevator Computer|Calculateur Airbus des spoilers et de la profondeur.
FAC|Flight Augmentation Computer|Calculateur Airbus de la direction et des vitesses limites.
SFCC|Slat Flap Control Computer|Calculateur des becs et des volets.
FCC|Flight Control Computer|Calculateur des commandes de vol.
PRIM|Primary flight control computer|Calculateur principal des commandes de vol.
LGCIU|Landing Gear Control and Interface Unit|Calculateur du train d'atterrissage.
BSCU|Braking and Steering Control Unit|Calculateur du freinage et de la direction au sol.
ABS|Anti-lock Braking System|Système qui empêche les roues de se bloquer.
LAF|Load Alleviation Function|Fonction qui réduit l'effort sur l'aile dans la turbulence.
F/CTL|Flight Controls|Les commandes de vol.
FBW|Fly-By-Wire|Commandes de vol électriques : le manche envoie des signaux à des calculateurs.
HOTAS|Hands On Throttle And Stick|Toutes les commandes utiles sont sur le manche et la manette : le pilote de chasse ne lâche rien.
EEC|Electronic Engine Control|Calculateur du moteur.
ECU|Engine Control Unit|Calculateur du moteur.
DEEC|Digital Electronic Engine Control|Calculateur numérique du moteur.
FMU|Fuel Metering Unit|Appareil qui dose le carburant du moteur.
EPR|Engine Pressure Ratio|Rapport de pression du moteur : il mesure la poussée.
TIT|Turbine Inlet Temperature|Température à l'entrée de la turbine.
T4|Température à l'entrée de la turbine|Sur hélicoptère, la température du moteur que l'on surveille au démarrage.
TOT|Turbine Outlet Temperature|Température à la sortie de la turbine.
HPT|High Pressure Turbine|Turbine haute pression.
LPT|Low Pressure Turbine|Turbine basse pression.
BPR|Bypass Ratio|Taux de dilution : air qui passe autour du moteur comparé à l'air qui passe dedans.
AGB|Accessory Gearbox|Boîte d'engrenages qui entraîne pompes et générateur.
MGB|Main Gearbox|Boîte de transmission principale d'un hélicoptère.
BTP|Boîte de transmission principale|Elle réduit la vitesse de la turbine pour entraîner le rotor de l'hélicoptère.
RTM|Rotor|Le rotor, en abrégé.
NR|Vitesse de rotation du rotor|Elle doit rester dans l'arc vert : c'est elle qui fait voler l'hélicoptère.
AIL|Aileron|L'aileron, en abrégé.
CARB|Carburetor|Le carburateur.
MAP|Manifold Absolute Pressure|Pression d'admission d'un moteur à pistons.
AFT|Aft|Vers l'arrière.
FWD|Forward|Vers l'avant.
PACK|Pressurization and Air Conditioning Kit|Groupe qui refroidit l'air et alimente la cabine.
ECS|Environmental Control System|Système de l'air de la cabine : pression, température.
CPC|Cabin Pressure Controller|Calculateur de la pression de la cabine.
OBOGS|On-Board Oxygen Generating System|Système qui fabrique l'oxygène du pilote à partir de l'air du moteur.
TUC|Time of Useful Consciousness|Temps pendant lequel on peut encore agir sans oxygène : 30 à 60 secondes à 35 000 ft.
PSU|Passenger Service Unit|Bloc au-dessus du siège : lampe, air, masque.
FAP|Flight Attendant Panel|Panneau de l'équipage de cabine : lumières, annonces, portes.
ELT|Emergency Locator Transmitter|Balise de détresse qui donne la position après un accident, sur 406 MHz.
CVR|Cockpit Voice Recorder|Enregistreur des voix et des sons du poste de pilotage : une des deux boîtes noires.
FDR|Flight Data Recorder|Enregistreur des paramètres du vol : une des deux boîtes noires.
FDM|Flight Data Monitoring|Analyse régulière des données de vol pour améliorer la sécurité.
CFIT|Controlled Flight Into Terrain|Collision avec le sol d'un avion qui fonctionnait bien.
LOC-I|Loss Of Control In-flight|Perte de contrôle en vol.
MAYDAY|Venez m'aider|Appel de détresse, dit trois fois : danger grave et immédiat.
PAN|Panne ou problème urgent|Dit « PAN PAN », trois fois : appel d'urgence, sans danger immédiat.
SOS|Signal de détresse en morse|Trois points, trois traits, trois points.
WXR|Weather Radar|Radar météo de l'avion.
PWS|Predictive Windshear System|Système qui annonce un cisaillement de vent devant l'avion.
TERR|Terrain|Le relief affiché sur l'écran de navigation.
TFC|Traffic|Les autres avions affichés à l'écran.
MSAW|Minimum Safe Altitude Warning|Alarme du contrôleur quand un avion est trop bas.
TA/RA|Traffic Advisory / Resolution Advisory|Alerte de trafic, puis ordre de monter ou de descendre pour éviter une collision.
ANTI-ICE|Antigivrage|Système qui empêche la glace de se former.
DISC|Disconnect|Débrancher, par exemple le pilote automatique.
STS|Status|Page qui résume l'état de l'avion.
CKPT|Cockpit|Le poste de pilotage.
EMER|Emergency|Urgence.
NORM|Normal|Position normale.
ALTN|Alternate|De secours, ou terrain de dégagement.
OVRD|Override|Forcer une position malgré l'automatisme.
PWR|Power|La puissance ou le courant.
PRESS|Pressurization|La pression de la cabine.
OXY|Oxygen|L'oxygène.
CAB|Cabin|La cabine.
XFR|Transfer|Transfert.
BRT|Brightness|La luminosité.
F/D|Flight Director|Directeur de vol.
G/S|Glide Slope ou Ground Speed|Selon le sujet : pente de descente radio, ou vitesse au sol.
L/G|Landing Gear|Le train d'atterrissage.
MLG|Main Landing Gear|Le train principal, sous les ailes ou le fuselage.
NLG|Nose Landing Gear|Le train avant.
P/B|Push Button|Bouton-poussoir.
U/S|Unserviceable|Hors service.
WIP|Work In Progress|Travaux en cours.
CLSD|Closed|Fermé.
SRV|Service|Service.
XWB|eXtra Wide Body|Fuselage extra-large : l'A350.
RBE2|Radar à balayage électronique deux plans|Le radar du Rafale.
OSF|Optronique secteur frontal|Caméra et télémètre dans le nez du Rafale.
SPECTRA|Système de protection et d'évitement des conduites de tir du Rafale|Le système qui protège le Rafale des menaces.
OTAN|Organisation du traité de l'Atlantique Nord|Alliance militaire de pays d'Europe et d'Amérique du Nord.
BAN|Base d'aéronautique navale|Base aérienne de la Marine, comme Landivisiau.
MRTT|Multi Role Tanker Transport|Avion ravitailleur et de transport, dérivé de l'A330.
CATOBAR|Catapult Assisted Take-Off But Arrested Recovery|Porte-avions avec catapultes et brins d'arrêt.
STOL|Short Take-Off and Landing|Décollage et atterrissage courts.
VTOL|Vertical Take-Off and Landing|Décollage et atterrissage verticaux.
eVTOL|electric Vertical Take-Off and Landing|Appareil électrique à décollage vertical.
ULM|Ultra-léger motorisé|Aéronef très léger, à une ou deux places.
UAS|Unmanned Aircraft System|Drone et tout ce qui sert à le piloter.
HOGE|Hover Out of Ground Effect|Vol stationnaire haut, sans l'aide du coussin d'air du sol.
HIGE|Hover In Ground Effect|Vol stationnaire près du sol, aidé par le coussin d'air.
LTE|Loss of Tail rotor Effectiveness|Perte d'efficacité du rotor de queue de l'hélicoptère.
URSS|Union des républiques socialistes soviétiques|Ancien pays (1922-1991), dont la Russie était la plus grande partie.
TWA|Trans World Airlines|Ancienne compagnie américaine, disparue en 2001.
KLM|Koninklijke Luchtvaart Maatschappij|La compagnie aérienne des Pays-Bas.
DHL|Dalsey, Hillblom et Lynn|Transporteur de colis, qui a ses propres avions.
UTA|Union de transports aériens|Selon le sujet : ancienne compagnie française, ou région supérieure de contrôle.
SAS|Scandinavian Airlines System|La compagnie du Danemark, de la Norvège et de la Suède.
ATR|Avions de transport régional|Constructeur franco-italien d'avions à hélices.
BAC|British Aircraft Corporation|Ancien constructeur britannique, qui a fait le Concorde avec Sud-Aviation.
IVAO|International Virtual Aviation Organisation|Réseau de vol simulé en ligne.
MSFS|Microsoft Flight Simulator|Un simulateur de vol.
CO|Monoxyde de carbone|Gaz sans odeur, très dangereux : il empêche le sang de porter l'oxygène.
UV|Ultraviolets|Lumière invisible du soleil, plus forte en altitude.
ADN|Acide désoxyribonucléique|La molécule qui porte les informations du corps.
ECG|Électrocardiogramme|Tracé de l'activité du cœur.
ORL|Oto-rhino-laryngologie|Médecine des oreilles, du nez et de la gorge.
API|Alphabet phonétique international ou Application Programming Interface|Selon le sujet : signes pour écrire les sons, ou porte d'entrée d'un programme.
PDF|Portable Document Format|Format de document qui garde la même mise en page partout.
JSON|JavaScript Object Notation|Façon d'écrire des données que lisent les programmes.
HTML|HyperText Markup Language|Le langage qui décrit le contenu d'une page web.
SQL|Structured Query Language|Le langage des bases de données.
SVG|Scalable Vector Graphics|Dessin fait de formes, net à toutes les tailles.
URL|Uniform Resource Locator|L'adresse d'une page web.
PNG|Portable Network Graphics|Format d'image sans perte.
JPEG|Joint Photographic Experts Group|Format d'image compressé, pour les photos.
JPG|Joint Photographic Experts Group|Format d'image compressé, pour les photos.
CSV|Comma-Separated Values|Tableau écrit en texte simple.
GPX|GPS Exchange Format|Fichier de points et de traces GPS.
ZIP|Archive compressée|Un fichier qui en contient plusieurs, plus léger.
RGPD|Règlement général sur la protection des données|Règle européenne qui protège les informations personnelles.
CNIL|Commission nationale de l'informatique et des libertés|L'autorité française qui protège les données personnelles.
PC|Personal Computer, ou physique-chimie|Selon le sujet : ordinateur personnel, ou filière de classe préparatoire.
RAM|Random Access Memory|Mémoire de travail d'un ordinateur.
ODbL|Open Database License|Licence des données ouvertes d'OpenStreetMap.
MIT|Massachusetts Institute of Technology|Université américaine. Une licence de logiciel libre porte son nom.
CC0|Creative Commons Zero|L'auteur renonce à ses droits : tout le monde peut utiliser l'œuvre.
CC BY|Creative Commons Attribution|Œuvre utilisable à condition de citer l'auteur.
BY-SA|Attribution, partage dans les mêmes conditions|Il faut citer l'auteur et garder la même licence.
GPL|General Public License|Licence de logiciel libre.
BSD|Berkeley Software Distribution|Licence de logiciel libre.
OSM|OpenStreetMap|Carte du monde faite par des bénévoles, libre d'utilisation.
CDN|Content Delivery Network|Réseau de serveurs qui rapproche les fichiers du lecteur.
IHM|Interface homme-machine|Ce que l'on voit et touche pour commander une machine.
CSS|Cascading Style Sheets|Le langage qui donne leur apparence aux pages web.
PCSI|Physique, chimie et sciences de l'ingénieur|Première année de classe préparatoire scientifique, en France.
MPSI|Mathématiques, physique et sciences de l'ingénieur|Première année de classe préparatoire scientifique, en France.
CIRFA|Centre d'information et de recrutement des forces armées|Les bureaux où l'on se renseigne pour entrer dans l'armée française.
BTA|Boîte de transmission arrière|Elle entraîne le rotor de queue de l'hélicoptère.
CMA|Corde moyenne aérodynamique|Largeur moyenne de l'aile. Le centrage se donne en pourcentage de cette largeur.
BST|Bureau de la sécurité des transports|Le bureau canadien d'enquêtes sur la sécurité des transports.
ALAR|Approach and Landing Accident Reduction|Programme de la Flight Safety Foundation pour réduire les accidents en approche et à l'atterrissage.
AIM|Aeronautical Information Manual|Manuel d'information de la FAA pour les pilotes.
ELG|Écran latéral gauche|Écran tactile du Rafale : moteurs.
ETM|Écran tête moyenne|Grand écran central du Rafale : situation tactique.
ELD|Écran latéral droit|Écran tactile du Rafale : configuration et systèmes.
BP|Basse pression|Partie du moteur qui tourne avec la soufflante.
HP|Haute pression|Partie du moteur qui tourne le plus vite, près de la chambre de combustion.
CL|Climb ou coefficient de portance|Selon le sujet : position « montée » des manettes, ou nombre qui dit combien l'aile porte.
ALI|Amplificateur linéaire intégré|Composant électronique qui agrandit un signal.
BCL|Battery Charge Limiter|Calculateur qui surveille la charge d'une batterie.
W/S|Windshear|Cisaillement de vent : le vent change brusquement.
MJ|Mégajoule|Unité d'énergie : un million de joules.
MW|Mégawatt|Unité de puissance : un million de watts.
kW|Kilowatt|Unité de puissance : mille watts.
SL|Sensitivity Level|Niveau de sensibilité du TCAS, qui change avec l'altitude.
GP|Glide Path|Guidage de descente de l'ILS.
CTOT|Calculated Take-Off Time|Heure de décollage donnée par le contrôle européen.
MH370|Malaysia Airlines 370|Numéro du vol disparu le 8 mars 2014.
PIL|Pilote|Le pilote, dans le journal des messages radio.
PLT|Pilot|Le pilote, en abrégé.
RAS|Rien à signaler|Tout est normal.
APRS|Approbation pour remise en service|Signature du mécanicien : l'avion peut revoler. En anglais, CRS.
ECL|Engine Condition Lever|Manette du H125 et d'autres appareils qui règle l'état du moteur : arrêt, ralenti, vol.
RCL|Recall|Touche qui rappelle les alarmes effacées.
STD|Standard|Réglage standard de l'altimètre : 1 013 hPa.
CLR|Clear|Effacer. En radio, « clearance » : autorisation.
GW|Gross Weight|Masse totale actuelle de l'avion.
EFOB|Estimated Fuel On Board|Carburant prévu à bord à un point de la route.
AV/AR|Avant / arrière|À l'avant et à l'arrière de l'appareil.
WSHLD|Windshield|Pare-brise.
F-PLN|Flight Plan|Page du plan de vol dans le calculateur.
OPT|Optimum|Niveau de vol le plus économique.
RSV|Reserve|Réserve de carburant.
ROL|Roll|Mode qui garde l'inclinaison des ailes.
VS|Vertical Speed|Vitesse verticale, ou mode qui la maintient.
AVI|Live animals|Code des animaux vivants transportés en soute.
EVASAN|Évacuation sanitaire|Transport urgent d'un malade ou d'un blessé.
WSPD|Wind Speed|Vitesse du vent.
CSN|Callsign|Indicatif radio du vol.
DIR TO|Direct To|Aller directement à un point.
OCC|Operations Control Centre|Le centre qui suit tous les vols d'une compagnie.
OPS|Operations|Les opérations aériennes.
CONT|Contingency|Réserve de route : carburant pour les imprévus.
FINRES|Final Reserve|Réserve finale : 30 minutes de vol, à ne jamais entamer.
MACTOW|Mean Aerodynamic Chord at Take-Off Weight|Centrage au décollage, en pourcentage de la corde.
SFAR|Special Federal Aviation Regulation|Règle spéciale de la FAA, pour un cas précis.
SAFO|Safety Alert for Operators|Message d'alerte de la FAA aux exploitants.
IMSAFE|Illness, Medication, Stress, Alcohol, Fatigue, Emotion|Six questions à se poser avant de voler : maladie, médicament, stress, alcool, fatigue, émotion.
BOAC|British Overseas Airways Corporation|Ancienne compagnie britannique, devenue British Airways.
PDOK|Publieke Dienstverlening Op de Kaart|Service public néerlandais des cartes.
PNOA|Plan Nacional de Ortofotografía Aérea|Programme espagnol de photos aériennes.
GSI|Geospatial Information Authority of Japan|Service japonais des cartes.
EOX|EOX IT Services|Société autrichienne qui prépare des images de satellite.
USA|United States of America|Les États-Unis d'Amérique.
USS|United States Ship|Navire de la marine américaine.
UPS|United Parcel Service|Transporteur américain de colis.
LTS|Lights|Les feux et lumières.
LT|Light|Lumière.
FT|Feet|Pieds. 1 ft = 0,3048 m.
TK|Tank|Réservoir.
BRK|Brake|Frein.
CTL|Control|Commande.
SYS|System|Système.
TEMP|Temperature|Température.
PERF|Performance|Page ou calcul des performances de l'avion.
INIT|Initialization|Page où l'on entre les données au début du vol.
MAX|Maximum|La plus grande valeur permise.
MIN|Minimum|La plus petite valeur permise.
FIMP|Maurice|Code de l'OACI, à quatre lettres, de cet aérodrome.
CYYT|Saint-Jean de Terre-Neuve, au Canada|Code de l'OACI, à quatre lettres, de cet aérodrome.
LFMN|Nice-Côte d'Azur|Code de l'OACI, à quatre lettres, de cet aérodrome.
KTEB|Teterboro, près de New York|Code de l'OACI, à quatre lettres, de cet aérodrome.
KPBI|Palm Beach, en Floride|Code de l'OACI, à quatre lettres, de cet aérodrome.
KAUS|Austin-Bergstrom, au Texas|Code de l'OACI, à quatre lettres, de cet aérodrome.
KFLL|Fort Lauderdale, en Floride|Code de l'OACI, à quatre lettres, de cet aérodrome.
LFRB|Brest-Bretagne|Code de l'OACI, à quatre lettres, de cet aérodrome.
LFOX|Étampes-Mondésir|Code de l'OACI, à quatre lettres, de cet aérodrome.
LFRJ|Landivisiau, base aéronavale|Code de l'OACI, à quatre lettres, de cet aérodrome.
LFML|Marseille-Provence|Code de l'OACI, à quatre lettres, de cet aérodrome.
MYEH|North Eleuthera, aux Bahamas|Code de l'OACI, à quatre lettres, de cet aérodrome.
LEMD|Madrid|Code de l'OACI, à quatre lettres, de cet aérodrome.
LAX|Los Angeles International|Code IATA de l'aéroport de Los Angeles.
EPL|Élève pilote de ligne|Personne formée au métier de pilote de ligne, par exemple à l'ENAC.
EPL/S|Élève pilote de ligne, filière scientifique|Concours de l'ENAC après des études scientifiques, sans expérience de vol.
EPL/U|Élève pilote de ligne, titulaire du théorique|Concours de l'ENAC pour ceux qui ont déjà le théorique ATPL.
EPL/P|Élève pilote de ligne, déjà professionnel|Concours de l'ENAC pour ceux qui ont une licence professionnelle.
NCBI|National Center for Biotechnology Information|Bibliothèque médicale publique des États-Unis, en ligne.
NCO|Non-Commercial Operations|Partie des règles européennes pour les vols non commerciaux d'appareils simples.
MPA|Motor-Powered Aircraft|Dans les règles européennes : aéronefs à moteur.
MEP|Multi-Engine Piston|Avion à plusieurs moteurs à pistons.
SEP|Single-Engine Piston|Avion à un moteur à pistons.
DOI|Dry Operating Index|Nombre qui résume le centrage de l'avion prêt, sans passagers ni carburant.
TTL|Total|Le total.
LAW|Landing Weight|Masse à l'atterrissage.
INOP|Inoperative|En panne, hors service.
ADC|Aerodrome Chart|Carte d'aérodrome : pistes et voies de circulation.
UIR|Upper Information Region|Région supérieure d'information de vol.
MEA|Minimum En-route Altitude|Altitude minimale sur une route aux instruments.
MORA|Minimum Off-Route Altitude|Altitude minimale de sécurité en dehors des routes.
APN|Apron|Aire de trafic, où l'on gare les avions.
HS|Hot Spot|Point chaud : endroit de l'aérodrome où les erreurs sont fréquentes.
OBST|Obstacle|Obstacle.
PERM|Permanent|Permanent.
EST|Estimated|Heure estimée.
EOBT|Estimated Off-Block Time|Heure prévue du départ du poste de stationnement.
ETO|Estimated Time Over|Heure prévue de passage à un point.
ATA|Actual Time of Arrival|Heure réelle d'arrivée ou de passage.
ATD|Actual Time of Departure|Heure réelle de départ.
TOC|Top Of Climb|Fin de la montée, début de la croisière.
TOD|Top Of Descent|Début de la descente.
AD|Aérodrome|Aérodrome, dans les documents officiels.
SN|Snow|Neige, dans un bulletin météo.
BIA|Brevet d'initiation aéronautique|Premier diplôme d'aviation pour les jeunes, en France.
CEP|Conseil en évolution professionnelle|Aide gratuite pour changer de métier.
CDI|Contrat à durée indéterminée|Contrat de travail sans date de fin.
CPF|Compte personnel de formation|Argent de chaque salarié pour se former, en France.
APS|Airline Pilot Standard|Formation renforcée au travail en équipage, après la MCC.
INP|Institut national polytechnique|Groupe d'écoles d'ingénieurs.
MPI|Mathématiques, physique, informatique|Filière de classe préparatoire scientifique.
MP|Mathématiques, physique|Filière de classe préparatoire scientifique.
PSI|Physique et sciences de l'ingénieur, ou psi|Selon le sujet : filière de classe préparatoire, ou unité de pression.
EEE|Espace économique européen|L'Union européenne, avec l'Islande, le Liechtenstein et la Norvège.
ECTS|European Credit Transfer System|Points d'études reconnus dans toute l'Europe.
CEN|Certificat d'examen de navigabilité|Document qui prouve que l'avion a été vérifié. En anglais, ARC.
ARC|Airworthiness Review Certificate|Certificat d'examen de navigabilité. Sur l'écran ND : carte en arc de cercle.
SMS|Safety Management System|Système de gestion de la sécurité.
SHELL|Software, Hardware, Environment, Liveware|Modèle des liens entre le pilote, les règles, la machine, le milieu et les autres personnes.
DOC|Designated Operational Coverage|Portée garantie d'une balise radio.
IA|Intelligence artificielle|Programme qui imite certains raisonnements humains. Il peut se tromper.
UK|United Kingdom|Le Royaume-Uni.
US|United States|Les États-Unis.
SM|Statute Mile|Mile terrestre : 1 609 m.
TODC|Take-Off Data Calculation|Calcul des données de décollage.
PROB|Probability|Probabilité, dans une TAF : PROB30 veut dire 30 % de chances.
CS|Certification Specifications|Règles européennes de certification.
DOF|Date Of Flight|Date du vol, dans le plan de vol.
REG|Registration|Immatriculation de l'appareil.
ORO|Organisation Requirements for air Operations|Partie des règles européennes sur l'organisation des compagnies.
CTC|Contact|Contacter.
RSD|Rafale Solo Display|Présentation en vol d'un Rafale seul, par un pilote de l'armée de l'Air et de l'Espace, devant le public des meetings aériens.
NCC|Non-Commercial operations with Complex aircraft|Règles européennes pour voler sans vendre de billets avec un avion complexe, comme un jet d'entreprise.
SPO|Specialised Operations|Règles européennes du travail aérien : photo, levage, épandage, lutte contre le feu.
SIV|Service d'information de vol|Un contrôleur à la radio te donne météo et trafic. Il informe, il ne te sépare pas des autres.
RMZ|Radio Mandatory Zone|Zone où la radio est obligatoire.
TMZ|Transponder Mandatory Zone|Zone où le transpondeur est obligatoire.
INCERFA|Phase d'incertitude|Premier niveau d'alerte : on n'a plus de nouvelles d'un aéronef.
ALERFA|Phase d'alerte|Deuxième niveau : on est inquiet pour un aéronef et ses occupants.
DETRESFA|Phase de détresse|Troisième niveau : danger presque certain, les secours partent.
NADP|Noise Abatement Departure Procedure|Procédure de départ qui réduit le bruit au sol. La 1 protège les maisons proches, la 2 les plus éloignées.
RAIM|Receiver Autonomous Integrity Monitoring|Le récepteur GPS vérifie lui-même, avec des satellites en plus, que sa position est fiable.
EGNOS|European Geostationary Navigation Overlay Service|Système européen qui corrige le GPS et prévient s'il se trompe.
GAMET|Prévision de zone pour les basses altitudes|Message météo en langage abrégé, pour ceux qui volent bas.
VOLMET|Météo pour aéronefs en vol|Émission radio qui lit en boucle la météo de plusieurs aérodromes.
FORDEC|Facts, Options, Risks, Decision, Execution, Check|Aide pour décider à plusieurs : faits, options, risques, décision, exécution, contrôle.
CCA|Cabin Crew Attestation|Certificat européen de membre d'équipage de cabine, pour devenir hôtesse de l'air ou steward.
ICNA|Ingénieur du contrôle de la navigation aérienne|Le métier de contrôleur aérien dans les grands centres et aéroports français.
TSEEAC|Technicien supérieur des études et de l'exploitation de l'aviation civile|Métier de la DGAC : contrôle sur des aérodromes moins chargés, sécurité, études.
IESSA|Ingénieur électronicien des systèmes de la sécurité aérienne|Il installe et répare radars, radios et aides à l'atterrissage.
OSAC|Organisme pour la sécurité de l'aviation civile|Il contrôle, pour l'État français, l'entretien des aéronefs et ses ateliers.
UL91|Unleaded 91|Essence d'aviation sans plomb, pour les moteurs qui l'acceptent.
CIDJ|Centre d'information et de documentation pour la jeunesse|Site et lieu d'information sur les métiers et les études.
CAP|Certificat d'aptitude professionnelle|Diplôme qui apprend un métier, en deux ans après la troisième.
BTS|Brevet de technicien supérieur|Diplôme professionnel en deux ans après le bac.
BUT|Bachelor universitaire de technologie|Diplôme universitaire en trois ans après le bac.
SMIC|Salaire minimum interprofessionnel de croissance|Le salaire le plus bas autorisé en France.
SIB|Safety Information Bulletin|Bulletin de l'EASA qui signale un risque et recommande une façon de faire.
FTL|Flight Time Limitations|Règles qui limitent le temps de travail des équipages et imposent leur repos.
`;
/** Sigle → [titre de la boîte, définition]. Le premier rang gagne (une ligne répétée ne remplace pas la précédente). */
export const SIGLES_PLUS: Record<string, [string, string]> = {};
for (const l of L.trim().split('\n')) { const [k, n, d] = l.split('|'); if (!SIGLES_PLUS[k]) SIGLES_PLUS[k] = [`${k} — ${n}`, d]; }
