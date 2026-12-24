import { useEffect, useRef, useState } from 'react';
import { useLang } from '../i18n';

/** Une vidéo par langue fournie par l'auteur (24/12/2026 : français, anglais, arabe). Les autres langues gardent la version française. */
const VIDEOS: Record<string, [string, string]> = {
  fr: ['media/entree.mp4', 'media/entree-fin.jpg'],
  en: ['media/entree-en.mp4', 'media/entree-en-fin.jpg'],
  ar: ['media/entree-ar.mp4', 'media/entree-ar-fin.jpg'],
};

/**
 * Vidéo d'entrée du hero (demande de l'auteur, 24/12/2026) : lancée à l'arrivée, sans le son (les navigateurs l'exigent),
 * jouée une fois puis arrêtée sur son image finale « Embarquez dès maintenant ».
 * Mouvement réduit demandé par le système : pas de lecture automatique, l'image finale reste affichée.
 */
export function IntroVideo() {
  const [lang, t] = useLang();
  const [src, poster] = VIDEOS[lang] ?? VIDEOS.fr;
  const v = useRef<HTMLVideoElement>(null);
  const [muted, setMuted] = useState(true);
  useEffect(() => {
    const e = v.current;
    if (!e || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    e.play().catch(() => { /* lecture refusée : l'image finale reste affichée */ });
  }, [src]); /* changement de drapeau : la vidéo de la langue démarre */
  const replay = () => { const e = v.current; if (!e) return; e.currentTime = 0; e.play().catch(() => {}); };
  const sound = () => { const e = v.current; if (!e) return; e.muted = !e.muted; setMuted(e.muted); if (!e.muted && e.ended) replay(); };
  return (
    <figure className="intro-video">
      <video ref={v} key={src} src={src} poster={poster} muted playsInline preload="auto" aria-label={t('intro.alt')} />
      <figcaption>
        <button type="button" onClick={replay}>⟲ {t('intro.replay')}</button>
        <button type="button" onClick={sound} aria-pressed={!muted}>{muted ? '🔊 ' + t('intro.sound') : '🔇 ' + t('intro.mute')}</button>
      </figcaption>
    </figure>
  );
}
