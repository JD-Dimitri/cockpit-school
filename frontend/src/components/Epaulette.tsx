// Bouton du menu sur téléphone (idée de l'auteur, 01/01/2027 16:04) : une épaulette de commandant de bord, quatre galons d'or, à la place des trois barres.
// Dessin original en vecteurs : aucune photo ni insigne de compagnie. Menu ouvert : les galons laissent place à une croix d'or.
const GALONS = [20.5, 27.5, 34.5, 41.5];
export function Epaulette({ ouvert }: { ouvert: boolean }) {
  return (
    <svg className="epaulette" width="28" height="35" viewBox="0 0 40 50" aria-hidden="true" focusable="false">
      <defs><linearGradient id="ep-or" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#ffe6a6" /><stop offset=".45" stopColor="#e3ad4d" /><stop offset="1" stopColor="#a87020" /></linearGradient></defs>
      <path d="M3 17.5Q3 15.5 5 15.5H10.2A10.6 10.6 0 1 1 29.8 15.5H35Q37 15.5 37 17.5V46.5Q37 48.5 35 48.5H5Q3 48.5 3 46.5Z" fill="#14181d" stroke="#c9963f" strokeWidth="1" />
      {/* boucle brodée */}
      <circle cx="20" cy="10.6" r="5.4" fill="none" stroke="#b47a28" strokeWidth="4.8" /><circle cx="20" cy="10.6" r="5.4" fill="none" stroke="#ffd98a" strokeWidth="4.2" strokeDasharray="1.25 .87" />
      {ouvert ? <path d="M10.5 23.5L29.5 42.5M29.5 23.5L10.5 42.5" stroke="#f0bf62" strokeWidth="4.6" strokeLinecap="round" />
        : GALONS.map((y) => <g key={y}><rect x="3.5" y={y} width="33" height="4.8" fill="url(#ep-or)" /><path d={`M3.5 ${y + 1.6}H36.5M3.5 ${y + 3.2}H36.5`} stroke="#8a5a17" strokeOpacity=".45" strokeWidth=".45" /></g>)}
    </svg>
  );
}
