/** Préférences rattachées au compte (réglages audio, profil pilote) : GET / PUT /api/v1/preferences/<clé>.
 * Sans serveur ou sans compte, elles restent sur l'appareil. Le simulateur (iframe) y accède par window.__PS_PREFS__. */
import { apiAvailable, auth } from './auth';
export type CleP = 'audio' | 'profil';
const loc = (k: CleP) => 'ps-pref-' + k;
async function connecte() { try { return (await apiAvailable()) && (await auth.me()).ok; } catch { return false; } }
export const prefs = {
  async lire(k: CleP): Promise<any> {
    let ici: any = null; try { ici = JSON.parse(localStorage.getItem(loc(k)) || 'null'); } catch { /* stockage indisponible */ }
    if (!(await connecte())) return ici;
    try { const r = await fetch('api/v1/preferences/' + k, { credentials: 'same-origin', headers: { Accept: 'application/json' } }); if (r.ok) { const d = await r.json(); return d.data ?? ici; } } catch { /* hors ligne */ }
    return ici;
  },
  /** Renvoie « compte » si la valeur est enregistrée sur le serveur, « appareil » sinon. */
  async ecrire(k: CleP, data: unknown): Promise<'compte' | 'appareil'> {
    try { localStorage.setItem(loc(k), JSON.stringify(data)); } catch { /* stockage indisponible */ }
    if (!(await connecte())) return 'appareil';
    try { const r = await fetch('api/v1/preferences/' + k, { method: 'PUT', credentials: 'same-origin', headers: { Accept: 'application/json', 'Content-Type': 'application/json' }, body: JSON.stringify({ data }) }); return r.ok ? 'compte' : 'appareil'; } catch { return 'appareil'; }
  },
};
(window as any).__PS_PREFS__ = prefs;
