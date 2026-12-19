/** MON PROFIL PILOTE (GO_PRO monde géographique et avatar § 9 et 10, 19/12/2026).
 * Avatar standard choisi explicitement : il n'est jamais déduit du prénom. Aucune photographie. Ce n'est pas une qualification aéronautique. */
import { useEffect, useState } from 'react';
import { prefs } from '../prefs';
import { auth } from '../auth';
import { useEtat } from '../cours/pro/etat';
import { CHAP } from './CoursPro';
import { t } from '../cours/pro/outils';
import { EXOS } from '../cours/pro/exercices';
import { NOTIONS } from '../cours/pro/notions';
import pm from '../../assets/avatars/pilote-m.webp';
import pf from '../../assets/avatars/pilote-f.webp';

export interface ProfilP { nom: string; avatar: 'm' | 'f' | ''; role: 'cdb' | 'opl'; niveau: 'debut' | 'base' | 'confirme' }
const VIDE: ProfilP = { nom: '', avatar: '', role: 'cdb', niveau: 'debut' };
const carnet = (): { h?: number; ac?: string }[] => { try { return JSON.parse(localStorage.getItem('ps-carnet') || '[]'); } catch { return []; } };

export function Profil() {
  const s = useEtat(), [p, setP] = useState<ProfilP>(VIDE), [etatS, setE] = useState(''), L = carnet();
  useEffect(() => { void (async () => { const d = await prefs.lire('profil'); let nom = d?.nom ?? ''; if (!nom) try { const m = await auth.me(); if (m.ok) nom = (m.data as { name?: string }).name ?? ''; } catch { /* sans compte */ } setP({ ...VIDE, ...d, nom }); })(); }, []);
  const maj = (o: Partial<ProfilP>) => { setP({ ...p, ...o }); setE(''); };
  const lus = Object.keys(CHAP).filter((c) => s.prog(c)?.read).length, ex = EXOS.map((e) => s.prog('x:' + e.id)).filter(Boolean), dem = NOTIONS.filter((n) => s.prog('n:' + n.id)?.status === 'demontree'), rev = NOTIONS.filter((n) => s.prog('n:' + n.id)?.status === 'revoir');
  const h = L.reduce((a, f) => a + (f.h || 0), 0), acs = [...new Set(L.map((f) => f.ac).filter(Boolean))];
  return <article className="pc-a solo profil"><h1>{t('p.titre')}</h1><p className="wp-sub">{t('p.sous')}</p>
    <form onSubmit={(e) => { e.preventDefault(); void prefs.ecrire('profil', { ...p, nom: p.nom.trim().slice(0, 60) }).then((x) => setE(x === 'compte' ? 'p.compte' : 'p.appareil')); }}>
      <p><label><b>{t('p.nom')}</b><br /><input className="ex-i" style={{ width: 'min(320px,100%)', textAlign: 'left' }} maxLength={60} autoComplete="name" value={p.nom} onChange={(e) => maj({ nom: e.target.value })} /></label></p>
      <fieldset className="av-l"><legend><b>{t('p.avatar')}</b></legend>{([['m', pm, 'p.homme'], ['f', pf, 'p.femme']] as const).map(([k, i, n]) => <label key={k} className={p.avatar === k ? 'on' : ''}><input type="radio" name="avatar" value={k} checked={p.avatar === k} onChange={() => maj({ avatar: k })} /><img src={i} alt="" width={168} height={256} /><span>{t(n)}</span></label>)}</fieldset>
      <p><label><b>{t('p.role')}</b><br /><select value={p.role} onChange={(e) => maj({ role: e.target.value as ProfilP['role'] })}><option value="cdb">{t('p.cdb')}</option><option value="opl">{t('p.opl')}</option></select></label></p>
      <p><label><b>{t('p.niveau')}</b><br /><select value={p.niveau} onChange={(e) => maj({ niveau: e.target.value as ProfilP['niveau'] })}><option value="debut">{t('p.debut')}</option><option value="base">{t('p.base')}</option><option value="confirme">{t('p.confirme')}</option></select></label></p>
      <p><button className="pc-b" disabled={!p.avatar}>{t('p.enregistrer')}</button> <span role="status">{etatS && t(etatS)}</span></p>{!p.avatar && <p className="notr">{t('p.choisir')}</p>}
    </form>
    <h2>{t('p.suivi')}</h2><table className="wp-t"><tbody>{([['p.lus', lus], ['p.exos', ex.length + ' / ' + EXOS.length], ['p.heures', h.toFixed(1).replace('.', ',') + ' h'], ['p.vols', L.length], ['p.avions', acs.join(', ') || '—'], ['p.acquis', dem.length], ['p.revoir', rev.length]] as const).map(([k, v]) => <tr key={k}><th scope="row">{t(k)}</th><td className="notr">{v}</td></tr>)}</tbody></table>
    <p className="wp-sub">{t('p.limite')}</p></article>;
}
