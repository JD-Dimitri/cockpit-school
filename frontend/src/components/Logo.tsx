// Emblème COCKPIT SCHOOL (auteur, 01/01/2027 : « le logo doit représenter l'A320 ») : le disque, l'anneau et les ailes d'acier de la vidéo d'accueil,
// avec un A320 vu de dessus à la place de l'avion de chasse. Silhouette relevée sur le plan du projet (assets/plans/a320_dessus.webp).
// Dessin vectoriel, net à toute taille. Les couleurs ne changent pas avec le thème : c'est un emblème.
export function Logo({ taille = 40 }: { taille?: number }) {
  return (
    <svg className="logo" width={taille * 1.34} height={taille} viewBox="-11 0 86 64" aria-hidden="true" focusable="false">
      <path d="M-10 24H15L18 30H-4ZM-2 32H18.5L20 37H3ZM5 39H20.5L22 43H10ZM74 24H49L46 30H68ZM66 32H45.5L44 37H61ZM59 39H43.5L42 43H54Z" fill="#c9d0d6" stroke="#5d666e" strokeWidth=".8" />
      <circle cx="32" cy="32" r="30.5" fill="#1b232b" stroke="#a9b3bb" strokeWidth="2" />
      <circle cx="32" cy="32" r="25" fill="none" stroke="#ff9a2e" strokeWidth="2.4" />
      <path d="M38.4 27.2 38.2 21.6 38.7 20.9 40.7 20.9 41.2 21.6 40.8 28.6ZM25.6 27.2 25.8 21.6 25.3 20.9 23.3 20.9 22.8 21.6 23.2 28.6Z" fill="#9fb0bd" />
      <path d="M32.0 5.5 32.9 5.9 33.7 7.0 34.4 8.5 34.6 10.6 34.6 25.3 38.2 27.2 53.8 35.1 55.1 37.4 55.9 39.0 54.5 38.0 41.6 34.4 34.6 33.9 34.6 41.0 33.5 49.4 40.3 53.5 40.3 55.5 32.9 53.9 32.0 56.0 31.1 53.9 23.7 55.5 23.7 53.5 30.6 49.4 29.4 41.0 29.4 33.9 22.4 34.4 9.5 38.0 8.1 39.0 8.9 37.4 10.2 35.1 25.8 27.2 29.4 25.3 29.4 10.6 29.6 8.5 30.3 7.0 31.1 5.9Z" fill="#f4f7f9" />
      <path d="M29.8 9.2Q32 7.6 34.2 9.2L33.6 10.8H30.4Z" fill="#1b232b" />
    </svg>
  );
}
