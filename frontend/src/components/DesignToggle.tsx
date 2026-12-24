// Bascule de thème 1 / 2 (demande de l'auteur, 24/12/2026 15:30) :
//   1 = thème actuel (cockpit de luxe : tôle brossée, laiton, accent rouge) ;
//   2 = thème « HUD » d'après les images de l'auteur : acier bronze-anthracite, titre chromé, sous-titre « PLANE SIMULATOR »
//       orange, liserés cyan lumineux, coins chanfreinés, onglets soulignés d'orange, bouton orange lumineux.
// Site : attribut data-design="hud" sur <html> (styles.css, fin de fichier). Simulateur : thème moteur « hud » (legacy-ext/themes.ts).
// Mémorisé sur l'appareil (localStorage « cs-design »). Indépendant du sombre / clair : le thème 2 s'applique au sombre.
import { useEffect, useState } from 'react';

export type Design = '1' | '2';
const KEY = 'cs-design';
export function getDesign(): Design { try { return localStorage.getItem(KEY) === '2' ? '2' : '1'; } catch { return '1'; } }

/** Applique le thème au site et aux cadres du simulateur (thème moteur « hud » en sombre). */
export function applyDesign(d: Design) {
  document.documentElement.dataset.design = d === '2' ? 'hud' : 'luxe';
  let clair = false; try { clair = localStorage.getItem('cs-ui') === 'clair'; } catch { /* rien */ }
  if (clair) return;
  try {
    const cur = localStorage.getItem('ps-theme2') || 'luxe';
    const t = d === '2' ? 'hud' : (cur === 'hud' ? 'luxe' : cur);
    localStorage.setItem('ps-theme2', t);
    document.querySelectorAll('iframe').forEach((f) => { try { (f.contentWindow as any)?.__PS_THEMES__?.apply(t); } catch { /* autre origine */ } });
  } catch { /* stockage indisponible */ }
}

export function DesignToggle({ className = '' }: { className?: string }) {
  const [d, setD] = useState<Design>(getDesign);
  useEffect(() => { const on = (e: Event) => setD((e as CustomEvent<Design>).detail); addEventListener('cs-design', on); return () => removeEventListener('cs-design', on); }, []);
  useEffect(() => { applyDesign(d); try { localStorage.setItem(KEY, d); } catch { /* mémoire seulement */ } dispatchEvent(new CustomEvent('cs-design', { detail: d })); }, [d]);
  return (
    <div className={'design-toggle' + (className ? ' ' + className : '')} role="radiogroup" aria-label="Thème de l'interface">
      {(['1', '2'] as Design[]).map((k) => (
        <button key={k} type="button" role="radio" aria-checked={d === k} className={d === k ? 'on' : ''}
          title={k === '1' ? 'Thème 1 : cockpit de luxe (actuel)' : 'Thème 2 : HUD acier, orange et cyan'}
          onClick={(e) => { e.stopPropagation(); setD(k);
            /* le thème 2 est un thème sombre : s'il était en clair, on repasse en sombre */
            if (k === '2') { try { if (localStorage.getItem('cs-ui') === 'clair') dispatchEvent(new CustomEvent('cs-ui', { detail: 'sombre' })); } catch { /* rien */ } } }}>{k}</button>
      ))}
    </div>
  );
}
