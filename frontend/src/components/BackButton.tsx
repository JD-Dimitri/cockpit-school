import { useEffect, useSyncExternalStore } from 'react';
import { useLang } from '../i18n';

/**
 * « ← Retour » sur toutes les pages sauf l'accueil (demande de l'auteur, 19/12/2026).
 * Revient à la page précédente DU SITE ; si la page a été ouverte directement par son adresse, remonte d'un niveau
 * (#/cours/a/b → #/cours/a → #/cours → accueil) au lieu de quitter le site. Les pages de connexion ne sont jamais une
 * destination de retour : on n'y renvoie pas un élève déjà connecté.
 */
const trail: string[] = [];
const ACCOUNT = /^#\/(connexion|inscription|mot-de-passe-oublie|reinitialiser)/;
const norm = () => location.hash || '#/';
let on = false;
function record() {
  const h = norm();
  if (trail[trail.length - 1] === h) return;
  if (trail[trail.length - 2] === h) trail.pop();   // retour du navigateur ou du bouton
  else trail.push(h);
}
function parent(): string {
  const p = norm().replace(/^#\/?/, '').split('/').filter(Boolean);
  return '#/' + p.slice(0, -1).join('/');
}
/** Retour demandé par une page (atelier, QCM… fermés) : la page précédente du site, sauf si c'était le simulateur. */
export function revenir(defaut: string) {
  const prev = trail[trail.length - 2];
  if (prev && !ACCOUNT.test(prev) && !prev.startsWith('#/simulateur')) history.back(); else location.hash = defaut;
}
/* 02/01/2027 (auteur) : Retour est dans la page, plus dans l'en-tête, et l'élève peut le mettre en bas, juste avant le pied de page. Le choix est gardé sur l'appareil. */
const CLE = 'cs-retour-bas';
let bas = false;
try { bas = localStorage.getItem(CLE) === '1'; } catch { /* stockage refusé */ }
const abonnes = new Set<() => void>();
function placer(v: boolean) {
  bas = v;
  try { localStorage.setItem(CLE, v ? '1' : '0'); } catch { /* stockage refusé */ }
  abonnes.forEach((f) => f());
  setTimeout(() => { const b = document.querySelector<HTMLElement>('.retour-page .retour-place'); b?.focus({ preventScroll: true }); b?.scrollIntoView({ block: 'center' }); }, 60);
}
export function BackButton({ place }: { place: 'haut' | 'bas' }) {
  const [, t] = useLang();
  useEffect(() => {
    if (on) return;
    on = true; record(); addEventListener('hashchange', record);
  }, []);
  const enBas = useSyncExternalStore((f) => { abonnes.add(f); return () => { abonnes.delete(f); }; }, () => bas);
  const back = () => {
    const prev = trail[trail.length - 2];
    if (prev && !ACCOUNT.test(prev)) history.back();
    else location.hash = parent();
  };
  if (enBas !== (place === 'bas')) return null;
  const aide = enBas ? 'Remettre le bouton Retour en haut de la page' : 'Mettre le bouton Retour en bas de la page';
  return (
    <div className="retour-page noprint">
      <button type="button" className="back" onClick={back}><span aria-hidden="true">←</span> {t('nav.back')}</button>
      <button type="button" className="back retour-place" aria-label={aide} title={aide} onClick={() => placer(!enBas)}><span aria-hidden="true">{enBas ? '↑' : '↓'}</span></button>
    </div>
  );
}
