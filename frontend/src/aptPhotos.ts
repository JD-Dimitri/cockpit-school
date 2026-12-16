/** Photos réelles des aéroports (16/12/2026, demande de l'auteur : « mettre des photos des aéroports, une fiche par aéroport »).
 *  Wikimedia Commons, chargées depuis Commons (non copiées) ; auteur, date et licence affichés sous chaque photo, lien vers la page du fichier. */
export interface AptPhoto { src: string; orig: string; page: string; by: string; lic: string; cap: string }
export const APT_PHOTOS: Record<string, AptPhoto[]> = {
 "KJFK": [
  {
   "src": "https://upload.wikimedia.org/wikipedia/commons/thumb/5/5f/JFK_Terminal_7_aerial_view.jpg/960px-JFK_Terminal_7_aerial_view.jpg",
   "page": "https://commons.wikimedia.org/wiki/File:JFK_Terminal_7_aerial_view.jpg",
   "by": "Quintin Soloviev, 16/11/2020",
   "lic": "licence libre (voir la page du fichier)",
   "cap": "Vue aérienne du terminal 7",
   "orig": "https://upload.wikimedia.org/wikipedia/commons/5/5f/JFK_Terminal_7_aerial_view.jpg"
  },
  {
   "src": "https://upload.wikimedia.org/wikipedia/commons/thumb/1/1b/JFK_Airport_-_USGS_8_April_1994.jpg/960px-JFK_Airport_-_USGS_8_April_1994.jpg",
   "page": "https://commons.wikimedia.org/wiki/File:JFK_Airport_-_USGS_8_April_1994.jpg",
   "by": "USGS, 08/04/1994",
   "lic": "domaine public",
   "cap": "Orthophotographie verticale : pistes 4/22 et 13/31",
   "orig": "https://upload.wikimedia.org/wikipedia/commons/1/1b/JFK_Airport_-_USGS_8_April_1994.jpg"
  }
 ],
 "LFPG": [
  {
   "src": "https://upload.wikimedia.org/wikipedia/commons/thumb/c/c9/Aerial_view_of_Paris-Charles_de_Gaulle_airport.jpg/960px-Aerial_view_of_Paris-Charles_de_Gaulle_airport.jpg",
   "page": "https://commons.wikimedia.org/wiki/File:Aerial_view_of_Paris-Charles_de_Gaulle_airport.jpg",
   "by": "Martin Abegglen (Flickr), 26/06/2010",
   "lic": "licence libre (voir la page du fichier)",
   "cap": "Vue aérienne de l'aéroport",
   "orig": "https://upload.wikimedia.org/wikipedia/commons/c/c9/Aerial_view_of_Paris-Charles_de_Gaulle_airport.jpg"
  }
 ],
 "LFPO": [
  {
   "src": "https://upload.wikimedia.org/wikipedia/commons/thumb/b/b1/Aerial_view_of_Paris-Orly_Airport_1.jpg/960px-Aerial_view_of_Paris-Orly_Airport_1.jpg",
   "page": "https://commons.wikimedia.org/wiki/File:Aerial_view_of_Paris-Orly_Airport_1.jpg",
   "by": "Don-vip, 01/09/2022",
   "lic": "licence libre (voir la page du fichier)",
   "cap": "Vue aérienne au décollage",
   "orig": "https://upload.wikimedia.org/wikipedia/commons/b/b1/Aerial_view_of_Paris-Orly_Airport_1.jpg"
  },
  {
   "src": "https://upload.wikimedia.org/wikipedia/commons/thumb/2/20/A%C3%A9rogare_Ouest_Orly.JPG/960px-A%C3%A9rogare_Ouest_Orly.JPG",
   "page": "https://commons.wikimedia.org/wiki/File:A%C3%A9rogare_Ouest_Orly.JPG",
   "by": "PierreAeroport (Wikipédia), 2006",
   "lic": "domaine public",
   "cap": "Aérogare Ouest (Orly 1-2-3)",
   "orig": "https://upload.wikimedia.org/wikipedia/commons/2/20/A%C3%A9rogare_Ouest_Orly.JPG"
  }
 ],
 "KLGA": [
  {
   "src": "https://upload.wikimedia.org/wikipedia/commons/thumb/9/9f/LaGuardia_Airport.JPG/960px-LaGuardia_Airport.JPG",
   "page": "https://commons.wikimedia.org/wiki/File:LaGuardia_Airport.JPG",
   "by": "Patrick Handrigan, 24/08/2014",
   "lic": "licence libre (voir la page du fichier)",
   "cap": "Vue aérienne de LaGuardia",
   "orig": "https://upload.wikimedia.org/wikipedia/commons/9/9f/LaGuardia_Airport.JPG"
  },
  {
   "src": "https://upload.wikimedia.org/wikipedia/commons/thumb/8/80/LaGuardia_Airport_%2831059535714%29.jpg/960px-LaGuardia_Airport_%2831059535714%29.jpg",
   "page": "https://commons.wikimedia.org/wiki/File:LaGuardia_Airport_%2831059535714%29.jpg",
   "by": "redlegsfan21 (Flickr), 26/09/2016",
   "lic": "CC BY-SA 2.0",
   "cap": "LaGuardia",
   "orig": "https://upload.wikimedia.org/wikipedia/commons/8/80/LaGuardia_Airport_%2831059535714%29.jpg"
  }
 ],
 "FMEE": [
  {
   "src": "https://upload.wikimedia.org/wikipedia/commons/thumb/2/21/A%C3%A9roport_de_La_R%C3%A9union-Roland-Garros_01.jpg/960px-A%C3%A9roport_de_La_R%C3%A9union-Roland-Garros_01.jpg",
   "page": "https://commons.wikimedia.org/wiki/File:A%C3%A9roport_de_La_R%C3%A9union-Roland-Garros_01.jpg",
   "by": "Rémih, 26/02/2026",
   "lic": "licence libre (voir la page du fichier)",
   "cap": "Aéroport Roland-Garros, Sainte-Marie",
   "orig": "https://upload.wikimedia.org/wikipedia/commons/2/21/A%C3%A9roport_de_La_R%C3%A9union-Roland-Garros_01.jpg"
  }
 ],
 "LFPN": [
  {
   "src": "https://upload.wikimedia.org/wikipedia/commons/thumb/0/05/Toussus-le-Noble.jpg/960px-Toussus-le-Noble.jpg",
   "page": "https://commons.wikimedia.org/wiki/File:Toussus-le-Noble.jpg",
   "by": "Ash Crow, 15/06/2014",
   "lic": "licence libre (voir la page du fichier)",
   "cap": "Vue aérienne de Toussus-le-Noble",
   "orig": "https://upload.wikimedia.org/wikipedia/commons/0/05/Toussus-le-Noble.jpg"
  },
  {
   "src": "https://upload.wikimedia.org/wikipedia/commons/thumb/3/3d/Toussus-le-Noble_A%C3%A9rodrome.jpg/960px-Toussus-le-Noble_A%C3%A9rodrome.jpg",
   "page": "https://commons.wikimedia.org/wiki/File:Toussus-le-Noble_A%C3%A9rodrome.jpg",
   "by": "Henry Salomé, 14/12/2006",
   "lic": "CC BY-SA 3.0 / 2.5 / GFDL",
   "cap": "Aérodrome de Toussus-le-Noble",
   "orig": "https://upload.wikimedia.org/wikipedia/commons/3/3d/Toussus-le-Noble_A%C3%A9rodrome.jpg"
  }
 ],
 "KJRB": [
  {
   "src": "https://upload.wikimedia.org/wikipedia/commons/thumb/c/c2/Downtown_Manhattan_Heliport_2011-08-29.JPG/960px-Downtown_Manhattan_Heliport_2011-08-29.JPG",
   "page": "https://commons.wikimedia.org/wiki/File:Downtown_Manhattan_Heliport_2011-08-29.JPG",
   "by": "© Michael Pätzold, 29/08/2011",
   "lic": "licence libre, attribution obligatoire",
   "cap": "Héliport sur le Pier 6",
   "orig": "https://upload.wikimedia.org/wikipedia/commons/c/c2/Downtown_Manhattan_Heliport_2011-08-29.JPG"
  }
 ],
 "JFKH": [
  {
   "src": "https://upload.wikimedia.org/wikipedia/commons/thumb/5/5f/JFK_Terminal_7_aerial_view.jpg/960px-JFK_Terminal_7_aerial_view.jpg",
   "page": "https://commons.wikimedia.org/wiki/File:JFK_Terminal_7_aerial_view.jpg",
   "by": "Quintin Soloviev, 16/11/2020",
   "lic": "licence libre (voir la page du fichier)",
   "cap": "Vue aérienne du terminal 7",
   "orig": "https://upload.wikimedia.org/wikipedia/commons/5/5f/JFK_Terminal_7_aerial_view.jpg"
  },
  {
   "src": "https://upload.wikimedia.org/wikipedia/commons/thumb/1/1b/JFK_Airport_-_USGS_8_April_1994.jpg/960px-JFK_Airport_-_USGS_8_April_1994.jpg",
   "page": "https://commons.wikimedia.org/wiki/File:JFK_Airport_-_USGS_8_April_1994.jpg",
   "by": "USGS, 08/04/1994",
   "lic": "domaine public",
   "cap": "Orthophotographie verticale : pistes 4/22 et 13/31",
   "orig": "https://upload.wikimedia.org/wikipedia/commons/1/1b/JFK_Airport_-_USGS_8_April_1994.jpg"
  }
 ],
 "LFRJ": [
  {
   "src": "https://upload.wikimedia.org/wikipedia/commons/thumb/0/0e/2012-07-16_BANLandivisiau-Retired-Jets.JPG/960px-2012-07-16_BANLandivisiau-Retired-Jets.JPG",
   "orig": "https://upload.wikimedia.org/wikipedia/commons/0/0e/2012-07-16_BANLandivisiau-Retired-Jets.JPG",
   "page": "https://commons.wikimedia.org/wiki/File:2012-07-16_BANLandivisiau-Retired-Jets.JPG",
   "by": "auteur indiqué sur la page du fichier, 16/07/2012",
   "lic": "licence libre (voir la page du fichier)",
   "cap": "BAN Landivisiau : avions retirés du service exposés sur la base"
  }
 ]
};
