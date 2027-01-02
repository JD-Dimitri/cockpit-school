import { createRoot } from 'react-dom/client';
import { App } from './App';
import './styles.css';
import { initTr } from './tr';
import { applyUi, getUi } from './components/ThemeToggle';
import { applyDesign, getDesign } from './components/DesignToggle';
import { preparerEncre } from './components/encre';

applyUi(getUi());   // thème sombre / clair posé avant le premier rendu (22/12/2026)
applyDesign(getDesign());   // thème 1 / 2 posé avant le premier rendu (24/12/2026)

createRoot(document.getElementById('root')!).render(<App />);
preparerEncre();   // passage d'un thème à l'autre comme une encre (26/12/2026)
initTr();   // TRADTOT : traduction de toute l'interface (02/12/2026)
