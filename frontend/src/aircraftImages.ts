/**
 * Illustrations des appareils (vignettes des fiches de choix et fiche de présentation).
 * Images fournies par l'auteur (illustrations générées, 19/11/2026) : ce ne sont pas des photos.
 * Exception : le Rafale M, photo réelle du domaine public (demande de l'auteur du 16/12/2026), créditée dans AIRCRAFT_CREDITS.
 * Recadrées et réduites (WebP 560 px) ; intégrées au code pour fonctionner aussi dans la version autonome.
 */
import a320 from '../assets/appareils/a320.webp';
import a350 from '../assets/appareils/a350.webp';
import a330 from '../assets/appareils/a330.webp';
import b777 from '../assets/appareils/b777.webp';
import lj60 from '../assets/appareils/lj60.webp';
import c172 from '../assets/appareils/c172.webp';
import h125 from '../assets/appareils/h125.webp';
import r44 from '../assets/appareils/r44.webp';
import s76 from '../assets/appareils/s76.webp';
import rafale from '../assets/appareils/rafale.webp';

export const AIRCRAFT_IMAGES: Record<string, string> = { a320, a350, a330, b777, lj60, c172, h125, r44, s76, rafale };
export const IMAGE_CREDIT = 'Illustration générée, pas une photo';
/** Vraies photos : auteur, licence et page d'origine. Les appareils absents d'ici portent la mention IMAGE_CREDIT. */
export const AIRCRAFT_CREDITS: Record<string, { text: string; url: string; alt: string }> = {
  a330: {
    text: 'Rendu du modèle 3D du simulateur (silhouette simplifiée), pas une photo',
    url: '',
    alt: 'Airbus A330-900 (A330neo) aux couleurs bleues évoquant Corsair, rendu du simulateur',
  },
  rafale: {
    text: 'Photo : U.S. Navy / David Mora, 10/05/2018, domaine public (Wikimedia Commons), recadrée',
    url: 'https://commons.wikimedia.org/wiki/File:Dassault_Rafale_M_of_Flottille_17F_lands_aboard_USS_George_H.W._Bush_(CVN-77)_in_the_Atlantic_Ocean_on_10_May_2018_(180510-N-UV609-0540).JPG',
    alt: 'Rafale M de la flottille 17F à l’appontage sur le porte-avions USS George H.W. Bush',
  },
};
export const imageCredit = (k: string) => AIRCRAFT_CREDITS[k]?.text ?? IMAGE_CREDIT;
