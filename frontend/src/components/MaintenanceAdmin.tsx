/** Réglage de la maintenance dans l'espace administrateur, et bandeau de l'administrateur pendant la maintenance. */
import { useState } from 'react';
import { changer, laisser, useMaintenance } from '../maintenance';

const local = (iso: string | null) => { if (!iso) return ''; const d = new Date(iso); return isNaN(+d) ? '' : new Date(+d - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16); };
export function ReglageMaintenance() {
  const { etat, essai } = useMaintenance(), [m, setM] = useState(etat.message), [r, setR] = useState(local(etat.retour)), [e, setE] = useState(''), [k, setK] = useState(false);
  const faire = async (a: boolean) => { setK(true); setE(''); const x = await changer(a, m.trim(), r ? new Date(r).toISOString() : null); if (x) setE(x); setK(false); };
  return (
    <div className={'ma' + (etat.active ? ' ma-on' : '')}>
      <p className="ma-e" role="status"><i aria-hidden="true" />{etat.active ? 'Le site est en maintenance.' : 'Le site est ouvert.'}</p>
      <label>Message aux visiteurs (facultatif)<textarea value={m} maxLength={300} rows={2} onChange={(x) => setM(x.target.value)} placeholder="Sans message, le texte habituel s'affiche dans la langue du visiteur." /></label>
      <label>Retour prévu (facultatif)<input type="datetime-local" value={r} onChange={(x) => setR(x.target.value)} /></label>
      <p className="ma-b">
        {etat.active ? <><button type="button" className="btn" disabled={k} onClick={() => faire(false)}>Rouvrir le site</button><button type="button" className="btn ghost" disabled={k} onClick={() => faire(true)}>Mettre à jour la page</button></>
          : <button type="button" className="btn" disabled={k} onClick={() => faire(true)}>Mettre le site en maintenance</button>}
      </p>
      {e && <p role="alert">{e}</p>}
      <p className="crumb">{essai ? 'Version hors ligne : l\'essai ne concerne que cet appareil.' : 'La page s\'affiche aussitôt ici, et en 30 secondes au plus chez les visiteurs. Un vol en cours est interrompu. Toi seul peux continuer à utiliser le site.'}</p>
    </div>);
}
/** page : au-dessus de la page de maintenance ; site : pendant que l'administrateur travaille dans le site fermé. */
export function BandeauMaintenance({ lieu }: { lieu: 'page' | 'site' }) {
  const [e, setE] = useState('');
  return (
    <div className="ma-bandeau noprint" role="region" aria-label="Maintenance, administrateur">
      <span>{e || (lieu === 'page' ? 'Voici ce que voient les visiteurs.' : 'Site en maintenance : toi seul y as accès.')}</span>
      <button type="button" onClick={() => { if (lieu === 'page') location.hash = '#/admin'; laisser(lieu === 'page'); }}>{lieu === 'page' ? 'Entrer dans l\'administration' : 'Voir la page'}</button>
      <button type="button" className="ma-o" onClick={async () => setE((await changer(false)) || '')}>Rouvrir le site</button>
    </div>);
}
