import { createRoot } from 'react-dom/client';
import { App } from './App';
import './styles.css';
import { initTr } from './tr';
import { applyUi, getUi } from './components/ThemeToggle';
import { applyDesign, getDesign } from './components/DesignToggle';

applyUi(getUi());   // thème sombre / clair posé avant le premier rendu (22/12/2026)
applyDesign(getDesign());   // thème 1 / 2 posé avant le premier rendu (24/12/2026)

createRoot(document.getElementById('root')!).render(<App />);
initTr();   // TRADTOT : traduction de toute l'interface (02/12/2026)
