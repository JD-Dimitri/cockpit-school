// Interrupteur de thème sombre / clair (demande de l'auteur, 22/12/2026 21:30 : « bouton toggle ( O ) dark theme / clear theme
// pour gérer le visuel »). Placé à gauche du drapeau de langue, sur toutes les pages, simulateur compris.
// Site : attribut data-ui="clair" sur <html> (variables CSS, styles.css). Simulateur : thème « clair » du moteur
// (legacy-ext/themes.ts), appliqué dans chaque cadre ouvert. Mémorisé sur l'appareil (localStorage « cs-ui »).
// En revenant au sombre, le simulateur reprend le thème sombre choisi avant (luxe, pilote gradé ou militaire).
import { useEffect, useState } from 'react';
import { encre, toucher } from './encre';
import { reglerSonTheme, sonTheme } from './reacteur';

export type Ui = 'sombre' | 'clair';
const KEY = 'cs-ui', PREV = 'cs-ui-sim-prev';

export function getUi(): Ui { try { return localStorage.getItem(KEY) === 'clair' ? 'clair' : 'sombre'; } catch { return 'sombre'; } }

/** Applique le thème au site et aux cadres du simulateur. */
export function applyUi(u: Ui) {
  document.documentElement.dataset.ui = u;
  document.documentElement.style.colorScheme = u === 'clair' ? 'light' : 'dark';
  let simTheme = 'luxe';
  try {
    const cur = localStorage.getItem('ps-theme2') || 'luxe';
    if (u === 'clair') { if (cur !== 'clair') localStorage.setItem(PREV, cur); simTheme = 'clair'; }
    else { const d = localStorage.getItem('cs-design'), av = cur === 'clair' ? localStorage.getItem(PREV) || 'luxe' : cur; simTheme = d === '2' ? 'hud' : d === '3' ? 'or' : av === 'hud' || av === 'or' ? 'luxe' : av; }  /* thème 2 (24/12/2026) : « hud » dans le simulateur */
    localStorage.setItem('ps-theme2', simTheme);
  } catch { /* stockage indisponible : thème de la session seulement */ }
  document.querySelectorAll('iframe').forEach((f) => { try { (f.contentWindow as any)?.__PS_THEMES__?.apply(simTheme); } catch { /* cadre d'une autre origine */ } });
}

export function ThemeToggle({ className = '' }: { className?: string }) {
  const [ui, setUi] = useState<Ui>(getUi), [son, setSon] = useState(sonTheme);
  // deux interrupteurs possibles (en-tête sur PC, panneau du menu sur téléphone) : ils restent d'accord
  useEffect(() => { const on = (e: Event) => setUi((e as CustomEvent<Ui>).detail); addEventListener('cs-ui', on); return () => removeEventListener('cs-ui', on); }, []);
  useEffect(() => { applyUi(ui); try { localStorage.setItem(KEY, ui); } catch { /* mémoire seulement */ } dispatchEvent(new CustomEvent('cs-ui', { detail: ui })); }, [ui]);
  const clair = ui === 'clair';
  return (<>
    <button type="button" className={'ui-toggle' + (clair ? ' on' : '') + (className ? ' ' + className : '')} role="switch" aria-checked={clair}
      aria-label={clair ? 'Thème clair (passer au thème sombre)' : 'Thème sombre (passer au thème clair)'}
      title={clair ? 'Thème clair : toucher pour le thème sombre' : 'Thème sombre : toucher pour le thème clair'}
      {...toucher(() => { const u: Ui = clair ? 'sombre' : 'clair'; encre(u === 'clair' ? 'right' : 'left', () => { applyUi(u); setUi(u); }, u === 'clair'); })}>
      <span className="ui-ic" aria-hidden="true">☾</span><span className="ui-track" aria-hidden="true"><span className="ui-knob" /></span><span className="ui-ic" aria-hidden="true">☀</span>
    </button>
    {/* 28/12/2026 : bruit de l'air chaud, au passage du sombre au clair */}
    <button type="button" className={'ui-son' + (className ? ' ' + className : '')} aria-pressed={son} aria-label="Bruit du changement de thème" title={son ? 'Bruit de l\'air chaud : activé. Toucher pour le couper' : 'Bruit de l\'air chaud : coupé. Toucher pour l\'activer'} onClick={(e) => { e.stopPropagation(); reglerSonTheme(!son); setSon(!son); }}>{son ? '🔊' : '🔇'}</button>
  </>);
}
