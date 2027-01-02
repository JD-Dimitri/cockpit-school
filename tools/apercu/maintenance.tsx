// Aperçu autonome de la page de maintenance (auteur, 02/01/2027 12:32) : même composant que le site.
import { createRoot } from 'react-dom/client';
import '../../frontend/src/styles.css';
import { Maintenance } from '../../frontend/src/pages/Maintenance';
createRoot(document.getElementById('root')!).render(<Maintenance etat={{ active: true }} acces={null} />);
