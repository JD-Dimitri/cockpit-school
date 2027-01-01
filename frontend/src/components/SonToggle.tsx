// SON DU SITE : un seul état pour toute la page (auteur, 01/01/2027, design définitif).
// À l'arrivée et à chaque rechargement : haut-parleur rouge barré, aucun son. Un clic : vert, non barré, le son s'entend. Un autre clic : rouge, coupure immédiate.
// Le bouton ne contient que l'icône : ni mot, ni main, ni flèche, ni animation. Le libellé n'existe que pour les lecteurs d'écran.
// Concernés : la vidéo d'accueil et le bruit du changement de thème. Le simulateur garde ses propres réglages de son.
import { useEffect, useState } from 'react';
import { useLang } from '../i18n';
import { taire } from './reacteur';

let actif = false;   // jamais mémorisé : le silence est la règle à l'arrivée
export const sonSite = () => actif;
export function reglerSonSite(o: boolean) { actif = o; if (!o) taire(); dispatchEvent(new CustomEvent('cs-son', { detail: o })); }
/** État du son du site, suivi en direct. */
export function useSonSite(): boolean {
  const [o, setO] = useState(actif);
  useEffect(() => { const f = (e: Event) => setO((e as CustomEvent<boolean>).detail); addEventListener('cs-son', f); return () => removeEventListener('cs-son', f); }, []);
  return o;
}

export function SonToggle() {
  const o = useSonSite(), [, t] = useLang();
  return (
    <button type="button" className={o ? 'son-site on' : 'son-site'} aria-pressed={o} aria-label={t('son.site')} onClick={() => reglerSonSite(!o)}>
      <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" focusable="false">
        <path d="M3 9.2h3.8L12 4.8v14.4l-5.2-4.4H3z" fill="currentColor" />
        {o ? <path d="M15 8.6a4.8 4.8 0 0 1 0 6.8M17.8 5.9a8.6 8.6 0 0 1 0 12.2" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          : <path d="M15 8.6a4.8 4.8 0 0 1 0 6.8M4 3.5l16 17" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />}
      </svg>
    </button>
  );
}
