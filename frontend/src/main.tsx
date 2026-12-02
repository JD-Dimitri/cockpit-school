import { createRoot } from 'react-dom/client';
import { App } from './App';
import './styles.css';
import { initTr } from './tr';

createRoot(document.getElementById('root')!).render(<App />);
initTr();   // TRADTOT : traduction de toute l'interface (02/12/2026)
