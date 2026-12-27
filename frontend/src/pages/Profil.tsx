/** MON PROFIL PILOTE (GO_PRO monde géographique et avatar § 9 et 10, 19/12/2026).
 * Avatar standard choisi explicitement : il n'est jamais déduit du prénom ; apparence décrite ou proposée depuis une photo analysée sur l'appareil (avatar/). Ce n'est pas une qualification aéronautique. */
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
import { Avatar } from '../avatar/Avatar';
import type { Apparence } from '../avatar/modele';

export interface ProfilP { nom: string; avatar: 'm' | 'f' | ''; role: 'cdb' | 'opl'; niveau: 'debut' | 'base' | 'confirme'; photo?: string; apparence?: Apparence }
const VIDE: ProfilP = { nom: '', avatar: '', role: 'cdb', niveau: 'debut' };
/** Photo choisie par l'élève : recadrée en carré et réduite sur son appareil (moins de 6 Ko), jamais envoyée ailleurs que dans son profil. */
async function reduire(f: File): Promise<string> { const u = URL.createObjectURL(f); try { const i = new Image(); i.src = u; await i.decode(); const n = 128, c = document.createElement('canvas'); c.width = c.height = n; const k = Math.min(i.naturalWidth, i.naturalHeight), g = c.getContext('2d')!; g.fillStyle = '#fff'; g.fillRect(0, 0, n, n); g.imageSmoothingQuality = 'high'; g.drawImage(i, (i.naturalWidth - k) / 2, (i.naturalHeight - k) / 2, k, k, 0, 0, n, n); for (let q = 0.82; q > 0.1; q -= 0.08) { const d = c.toDataURL('image/jpeg', q); if (d.length < 6000) return d; } return ''; } catch { return ''; } finally { URL.revokeObjectURL(u); } }
const carnet = (): { h?: number; ac?: string }[] => { try { return JSON.parse(localStorage.getItem('ps-carnet') || '[]'); } catch { return []; } };

export function Profil() {
  const s = useEtat(), [p, setP] = useState<ProfilP>(VIDE), [etatS, setE] = useState(''), [ph, setPh] = useState(''), L = carnet();
  useEffect(() => { void (async () => { const d = await prefs.lire('profil'); let nom = d?.nom ?? ''; if (!nom) try { const m = await auth.me(); if (m.ok) nom = (m.data as { name?: string }).name ?? ''; } catch { /* sans compte */ } setP({ ...VIDE, ...d, nom }); })(); }, []);
  const maj = (o: Partial<ProfilP>) => { setP({ ...p, ...o }); setE(''); };
  const lus = Object.keys(CHAP).filter((c) => s.prog(c)?.read).length, ex = EXOS.map((e) => s.prog('x:' + e.id)).filter(Boolean), dem = NOTIONS.filter((n) => s.prog('n:' + n.id)?.status === 'demontree'), rev = NOTIONS.filter((n) => s.prog('n:' + n.id)?.status === 'revoir');
  const h = L.reduce((a, f) => a + (f.h || 0), 0), acs = [...new Set(L.map((f) => f.ac).filter(Boolean))];
  return <article className="pc-a solo profil"><h1>{t('p.titre')}</h1><p className="wp-sub">{t('p.sous')}</p>
    <form onSubmit={(e) => { e.preventDefault(); try { localStorage.setItem('ps-place', p.role === 'opl' ? 'fo' : 'cap'); } catch { /* stockage indisponible */ } void prefs.ecrire('profil', { ...p, nom: p.nom.trim().slice(0, 60) }).then((x) => setE(x === 'compte' ? 'p.compte' : 'p.appareil')); }}>
      <p><label><b>{t('p.nom')}</b><br /><input className="ex-i" style={{ width: 'min(320px,100%)', textAlign: 'left' }} maxLength={60} autoComplete="name" value={p.nom} onChange={(e) => maj({ nom: e.target.value })} /></label></p>
      <fieldset className="av-l"><legend><b>{t('p.avatar')}</b></legend>{([['m', pm, 'p.homme'], ['f', pf, 'p.femme']] as const).map(([k, i, n]) => <label key={k} className={p.avatar === k ? 'on' : ''}><input type="radio" name="avatar" value={k} checked={p.avatar === k} onChange={() => maj({ avatar: k })} /><img src={i} alt="" width={168} height={256} /><span>{t(n)}</span></label>)}</fieldset>
      <div className="av-photo">{p.photo && <img src={p.photo} alt="" width={96} height={96} />}<div><label htmlFor="av-ph"><b>Ma photo</b></label><br /><input id="av-ph" type="file" accept="image/*" onChange={(e) => { const f = e.target.files?.[0]; if (f) void reduire(f).then((d) => { if (d) maj({ photo: d }); else setP({ ...p }); setPh(d ? '' : 'Cette image ne peut pas être lue. Essaie une photo JPEG ou PNG.'); }); }} /><p className="wp-sub">Facultatif. Elle est réduite sur ton appareil et s'affiche dans ton profil et au début de chaque vol.</p>{ph && <p role="alert">{ph}</p>}{p.photo && <button type="button" onClick={() => maj({ photo: '' })}>Retirer la photo</button>}</div></div>
      <p><label><b>{t('p.role')}</b><br /><select value={p.role} onChange={(e) => maj({ role: e.target.value as ProfilP['role'] })}><option value="cdb">{t('p.cdb')}</option><option value="opl">{t('p.opl')}</option></select></label></p>
      <p><label><b>{t('p.niveau')}</b><br /><select value={p.niveau} onChange={(e) => maj({ niveau: e.target.value as ProfilP['niveau'] })}><option value="debut">{t('p.debut')}</option><option value="base">{t('p.base')}</option><option value="confirme">{t('p.confirme')}</option></select></label></p>
      <Avatar sexe={p.avatar} role={p.role} a={p.apparence} maj={(a) => maj({ apparence: a })} />
      <p><button className="pc-b" disabled={!p.avatar}>{t('p.enregistrer')}</button> <span role="status">{etatS && t(etatS)}</span></p>{!p.avatar && <p className="notr">{t('p.choisir')}</p>}
    </form>
    <h2>{t('p.suivi')}</h2><table className="wp-t"><tbody>{([['p.lus', lus], ['p.exos', ex.length + ' / ' + EXOS.length], ['p.heures', h.toFixed(1).replace('.', ',') + ' h'], ['p.vols', L.length], ['p.avions', acs.join(', ') || '—'], ['p.acquis', dem.length], ['p.revoir', rev.length]] as const).map(([k, v]) => <tr key={k}><th scope="row">{t(k)}</th><td className="notr">{v}</td></tr>)}</tbody></table>
    <p className="wp-sub">{t('p.limite')}</p></article>;
}
