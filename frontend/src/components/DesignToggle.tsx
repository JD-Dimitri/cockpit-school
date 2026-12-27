// Bascule de thème 1 / 2 (demande de l'auteur, 24/12/2026 15:30) :
//   1 = thème actuel (cockpit de luxe : tôle brossée, laiton, accent rouge) ;
//   2 = thème « HUD » d'après les images de l'auteur : acier bronze-anthracite, titre chromé, sous-titre « PLANE SIMULATOR »
//       orange, liserés cyan lumineux, coins chanfreinés, onglets soulignés d'orange, bouton orange lumineux.
//   3 = thème « Noir et or, luxe » (auteur, 27/12/2026 19:40) : noir profond, filets et titres dorés.
// Site : attribut data-design="hud" sur <html> (styles.css, fin de fichier). Simulateur : thème moteur « hud » (legacy-ext/themes.ts).
// Mémorisé sur l'appareil (localStorage « cs-design »). Indépendant du sombre / clair : le thème 2 s'applique au sombre.
import { useEffect, useState } from 'react';
import { applyUi, getUi } from './ThemeToggle';
import { encre, toucher } from './encre';

export type Design = '1' | '2' | '3';
const SITE: Record<Design, string> = { '1': 'luxe', '2': 'hud', '3': 'or' };
const NOM: Record<Design, string> = { '1': 'Thème 1 : cockpit de luxe', '2': 'Thème 2 : HUD acier, doré et cyan', '3': 'Thème 3 : noir et or, luxe' };
const KEY = 'cs-design';
export function getDesign(): Design { try { const d = localStorage.getItem(KEY); return d === '2' || d === '3' ? d : '1'; } catch { return '1'; } }

/** Applique le thème au site et aux cadres du simulateur (thème moteur « hud » en sombre). */
export function applyDesign(d: Design) {
  document.documentElement.dataset.design = SITE[d];
  let clair = false; try { clair = localStorage.getItem('cs-ui') === 'clair'; } catch { /* rien */ }
  if (clair) return;
  try {
    const cur = localStorage.getItem('ps-theme2') || 'luxe';
    const t = d !== '1' ? SITE[d] : cur === 'hud' || cur === 'or' ? 'luxe' : cur;
    localStorage.setItem('ps-theme2', t);
    document.querySelectorAll('iframe').forEach((f) => { try { (f.contentWindow as any)?.__PS_THEMES__?.apply(t); } catch { /* autre origine */ } });
  } catch { /* stockage indisponible */ }
}

export function DesignToggle({ className = '' }: { className?: string }) {
  const [d, setD] = useState<Design>(getDesign);
  useEffect(() => { const on = (e: Event) => setD((e as CustomEvent<Design>).detail); addEventListener('cs-design', on); return () => removeEventListener('cs-design', on); }, []);
  useEffect(() => { applyDesign(d); try { localStorage.setItem(KEY, d); } catch { /* mémoire seulement */ } dispatchEvent(new CustomEvent('cs-design', { detail: d })); }, [d]);
  /* encre de la maquette J3DS (26/12/2026) : le thème 1 arrive par la droite, le thème 2 par la gauche */
  const choisir = (k: Design) => {
    const clair = getUi() === 'clair', sombre = clair && k !== '1'; if (k === d && !sombre) return;   /* les thèmes 2 et 3 sont sombres : si le site était en clair, il repasse en sombre */
    const go = () => { try { localStorage.setItem(KEY, k); } catch { /* mémoire seulement */ } if (sombre) { applyUi('sombre'); dispatchEvent(new CustomEvent('cs-ui', { detail: 'sombre' })); } applyDesign(k); setD(k); };
    if (clair && !sombre) go(); else encre(k < d ? 'right' : 'left', go);   /* en clair, choisir 1 ne change rien à l'écran : pas d'encre */
  };
  return (
    <div className={'design-toggle' + (className ? ' ' + className : '')} role="radiogroup" aria-label="Thème de l'interface">
      {(['1', '2', '3'] as Design[]).map((k) => (
        <button key={k} type="button" role="radio" aria-checked={d === k} className={d === k ? 'on' : ''}
          title={NOM[k]} aria-label={NOM[k]}
          {...toucher(() => choisir(k))}>{k}</button>
      ))}
    </div>
  );
}
