/** Site en maintenance (auteur, 02/01/2027) : état lu sur le serveur, partagé par toutes les pages.
 *  Version autonome, sans serveur : essai sur cet appareil seulement (localStorage). */
import { useEffect, useState } from 'react';
import { apiAvailable, auth } from './auth';

export type Etat = { active: boolean; message: string; retour: string | null; depuis: string | null };
const OUVERT: Etat = { active: false, message: '', retour: null, depuis: null }, CLE = 'cs-maintenance-essai', PASSE = 'cs-maintenance-passe';
const ESSAI = !!window.__PT_DEMO__;
let etat = OUVERT, passe = false;
try { passe = sessionStorage.getItem(PASSE) === '1'; if (ESSAI) etat = { ...OUVERT, ...JSON.parse(localStorage.getItem(CLE) || '{}') }; } catch { /* stockage refusé */ }
const abonnes = new Set<() => void>(), dire = () => abonnes.forEach((f) => f());

function poser(e: Etat) { if (JSON.stringify(e) !== JSON.stringify(etat)) { etat = e; if (!e.active) laisser(false); dire(); } }
/** L'administrateur continue dans le site fermé (true), ou revient à la page de maintenance (false). */
export function laisser(v: boolean) { passe = v; try { sessionStorage.setItem(PASSE, v ? '1' : '0'); } catch { /* stockage refusé */ } dire(); }
async function relire() {
  if (ESSAI || !(await apiAvailable())) return;
  const r = await auth.maintenance();
  if (r.ok) poser(r.data);   // serveur muet : on garde le dernier état connu
}
/** Ferme ou rouvre. Rend un message d'erreur, ou null si c'est fait. */
export async function changer(active: boolean, message = '', retour: string | null = null): Promise<string | null> {
  if (ESSAI) {
    const e: Etat = active ? { active, message, retour, depuis: new Date().toISOString() } : OUVERT;
    try { localStorage.setItem(CLE, JSON.stringify(e)); } catch { /* mémoire seulement */ }
    laisser(false); poser(e); return null;
  }
  const r = await auth.fermer({ active, message, retour });
  if (!r.ok) return r.message;
  laisser(false); poser(r.data); return null;
}
let suivi = false;
export function useMaintenance(): { etat: Etat; passe: boolean; essai: boolean } {
  const [, tic] = useState(0);
  useEffect(() => {
    const f = () => tic((n) => n + 1); abonnes.add(f);
    if (!suivi) {
      suivi = true; void relire();
      setInterval(() => { if (!document.hidden) void relire(); }, 30000);
      document.addEventListener('visibilitychange', () => { if (!document.hidden) void relire(); });
      addEventListener('cs-maintenance', () => void relire());   // une réponse 503 du serveur (auth.ts)
    }
    return () => void abonnes.delete(f);
  }, []);
  return { etat, passe, essai: ESSAI };
}
