import { useEffect } from 'react';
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
export function BackButton() {
  const [, t] = useLang();
  useEffect(() => {
    if (on) return;
    on = true; record(); addEventListener('hashchange', record);
  }, []);
  const back = () => {
    const prev = trail[trail.length - 2];
    if (prev && !ACCOUNT.test(prev)) history.back();
    else location.hash = parent();
  };
  return <button type="button" className="back" onClick={back}><span aria-hidden="true">←</span> {t('nav.back')}</button>;
}
