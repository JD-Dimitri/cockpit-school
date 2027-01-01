// Un exercice et le parcours d'ouverture de sa correction (consigne de l'auteur du 31/12/2026 ; ses phrases sont reprises mot pour mot).
// Cette page n'ouvre rien elle-même : elle demande au serveur et montre ce qu'il renvoie (cours/chapitres/exercices.ts).
import { useEffect, useRef, useState } from 'react';
import { agir, DIFFICULTES, voir, type Geste, type Reponse, type Vue } from '../cours/chapitres/exercices';
import { NOTIONS, type Exo } from '../cours/chapitres/wronskien';
import { P } from './Formule';

const mmss = (s: number) => `${Math.floor(s / 60)} min ${String(s % 60).padStart(2, '0')} s`;
export const ETOILES = (n: number) => <span className="wr-niv" role="img" aria-label={`Niveau ${n} sur 4`}>{'★'.repeat(n)}<i>{'★'.repeat(4 - n)}</i></span>;
export const aller = (id: string) => { const e = document.getElementById(id); e?.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); e?.focus({ preventScroll: true }); };
const ERREUR: Record<string, string> = { 'hors-ligne': "Le serveur ne répond pas. Les exercices reviendront avec la connexion.", compte: 'Connectez-vous pour faire les exercices.', serveur: "Votre demande n'a pas été enregistrée. Réessayez." };

export function ExerciceProtege({ x }: { x: Exo }) {
  const [v, setV] = useState<Vue | null>(null), [err, setErr] = useState(''), [reste, setReste] = useState(0), [demande, setDemande] = useState(false), [champ, setChamp] = useState(''), [cases, setCases] = useState<number[]>([]), [avis, setAvis] = useState<'' | 'bon' | 'faux' | 'garde' | 'format'>('');
  const [bloc, setBloc] = useState(''), [diff, setDiff] = useState<string[]>([]), [garde, setGarde] = useState(false), fin = useRef(0), vivant = useRef(true);
  const recu = (n: Vue) => { if (!vivant.current) return; setV(n); setErr(''); fin.current = Date.now() + n.reste * 1000; setReste(n.reste); };
  const faire = async (g: Geste) => { try { const n = await agir(x.id, g); recu(n); dispatchEvent(new CustomEvent('cs-exercice')); return n; } catch (e) { if (vivant.current) setErr((e as Error).message); return null; } };
  const lire = () => voir(x.id).then((n) => { recu(n); setBloc((b) => b || n.blocage); setDiff((d) => (d.length ? d : n.difficultes)); }).catch((e: Error) => vivant.current && setErr(e.message));
  useEffect(() => { vivant.current = true; void lire(); const f = () => void voir(x.id).then(recu).catch(() => {}); addEventListener('cs-exercice', f); return () => { vivant.current = false; removeEventListener('cs-exercice', f); }; }, [x.id]);
  const court = v?.phase === 'essai' || v?.phase === 'suite';
  useEffect(() => { if (!court) return; const i = setInterval(() => { const s = Math.max(0, Math.ceil((fin.current - Date.now()) / 1000)); setReste(s); if (!s) void voir(x.id).then(recu).catch(() => {}); }, 1000); return () => clearInterval(i); }, [court, x.id]);
  const indiceDans = v?.indiceDans == null ? null : v.indicePermis ? 0 : Math.max(0, v.indiceDans - (v.reste - reste));
  const envoyer = async () => {
    let r: Reponse;
    if (x.type === 'nombre') { r = Number(champ.trim().replace(/\s/g, '').replace(',', '.')); if (!champ.trim() || !Number.isFinite(r)) { setAvis('format'); return; } } else if (x.type === 'choix') r = [...cases].sort((a, b) => a - b); else { if (!champ.trim()) { setAvis('format'); return; } r = champ.trim(); }
    const n = await faire({ geste: 'repondre', reponse: r }); if (n) { const ok = n.tentatives.at(-1)?.ok; setAvis(ok === null ? 'garde' : ok ? 'bon' : 'faux'); }
  };
  const ecrire = async () => { const n = await faire({ geste: 'blocage', texte: bloc.slice(0, 4000), difficultes: diff }); setGarde(!!n); };
  const cadre = (titre: string, aide: string) => (
    <div className="wr-bloc">
      <label htmlFor={x.id + '-b'}><b>{titre}</b></label><p className="wr-aide">{aide}</p>
      <textarea id={x.id + '-b'} rows={3} maxLength={4000} value={bloc} onChange={(e) => { setBloc(e.target.value); setGarde(false); }} />
      <fieldset><legend>La difficulté vient plutôt de :</legend>{DIFFICULTES.map(([k, n]) => <label key={k}><input type="checkbox" checked={diff.includes(k)} onChange={() => { setDiff(diff.includes(k) ? diff.filter((d) => d !== k) : [...diff, k]); setGarde(false); }} /> {n}</label>)}</fieldset>
      <button type="button" className="wr-b" onClick={() => void ecrire()}>Enregistrer</button>{garde && <span role="status"> Enregistré. Vous seul pouvez le lire.</span>}
    </div>);
  return (
    <article className="wr-exo" id={x.id} tabIndex={-1} data-phase={v?.phase}>
      <h3>{ETOILES(x.niv)} {x.t}</h3>
      {x.q.map((l, i) => <p key={i}><P c={l} /></p>)}
      {x.type === 'choix' ? <fieldset className="wr-choix"><legend>Votre réponse</legend>{x.choix!.map((c, i) => <label key={i}><input type="checkbox" checked={cases.includes(i)} onChange={() => { setCases(cases.includes(i) ? cases.filter((n) => n !== i) : [...cases, i]); setAvis(''); }} /> <P c={c} /></label>)}</fieldset>
        : x.type === 'nombre' ? <p><label htmlFor={x.id + '-r'}>Votre réponse </label><input id={x.id + '-r'} className="wr-nb" inputMode="decimal" autoComplete="off" value={champ} onChange={(e) => { setChamp(e.target.value); setAvis(''); }} onKeyDown={(e) => { if (e.key === 'Enter') void envoyer(); }} /> {x.u}</p>
          : <p><label htmlFor={x.id + '-r'}>Votre démonstration</label><textarea id={x.id + '-r'} rows={6} maxLength={4000} value={champ} onChange={(e) => { setChamp(e.target.value); setAvis(''); }} /></p>}
      <p className="wr-l"><button type="button" className="wr-b fort" disabled={!v} onClick={() => void envoyer()}>{x.type === 'texte' ? 'Enregistrer ma démonstration' : 'Vérifier ma réponse'}</button>
        {v?.phase === 'ferme' && !demande && <button type="button" className="wr-b" onClick={() => setDemande(true)}>Correction &gt; montrer</button>}</p>
      <p role="status" className={'wr-avis ' + avis}>{avis === 'bon' ? 'Exact. La correction détaillée est ouverte ci-dessous.' : avis === 'faux' ? 'Pas encore. Votre réponse est gardée dans votre rapport.' : avis === 'garde' ? 'Enregistré. Une démonstration ne se vérifie pas automatiquement : vous la comparerez à la correction.' : avis === 'format' ? (x.type === 'nombre' ? 'Écrivez un nombre, par exemple 0,25.' : 'Écrivez votre démonstration avant de l\'enregistrer.') : ''}</p>
      {err && <p className="wr-err" role="alert">{ERREUR[err] ?? ERREUR.serveur}</p>}
      {v?.phase === 'ferme' && demande && <div className="wr-pas"><p><b>Êtes-vous certain·e de vouloir regarder la correction ?</b> Ou préférez-vous continuer la réflexion et tenter de trouver la ou les réponses ?</p><p className="wr-l"><button type="button" className="wr-b" onClick={() => void faire({ geste: 'commencer' })}>Oui</button><button type="button" className="wr-b" onClick={() => void faire({ geste: 'commencer' })}>Non</button></p></div>}
      {v && v.phase !== 'ferme' && v.phase !== 'ouverte' && <div className="wr-pas">
        {v.phase === 'essai' && <><p><b>Faites un dernier essai, essayez de résoudre cet exercice !</b></p><p className="wr-temps" role="timer">{mmss(reste)}</p>{!v.prolonge && <button type="button" className="wr-b" onClick={() => void faire({ geste: 'prolonger' })}>Rallonger la réflexion de 10 minutes</button>}</>}
        {v.phase === 'attente' && <><p><b>Les dix premières minutes sont écoulées.</b> La correction s'ouvre après vingt minutes de recherche.</p><button type="button" className="wr-b fort" onClick={() => void faire({ geste: 'prolonger' })}>Rallonger la réflexion de 10 minutes</button></>}
        {v.phase === 'choix' && <><p><b>Vous avez cherché pendant vingt minutes.</b></p><p className="wr-l"><button type="button" className="wr-b fort" onClick={() => void faire({ geste: 'correction' })}>Je veux la correction</button><button type="button" className="wr-b" onClick={() => void faire({ geste: 'continuer' })}>Je vais continuer</button></p></>}
        {v.phase === 'suite' && <><p><b>Cinq minutes de plus.</b></p><p className="wr-temps" role="timer">{mmss(reste)}</p></>}
        {v.phase === 'stop' && <><p className="wr-stop">STOP</p><p>Mieux vaut revoir ce ou ces points. Il ne faut pas passer davantage de temps sur ce sujet, mais approfondir les notions liées.</p>{v.ouvrable && <button type="button" className="wr-b" onClick={() => void faire({ geste: 'correction' })}>Lire la correction</button>}</>}
        {v.indice ? <p className="wr-indice"><b>Indice.</b> <P c={v.indice} /></p> : indiceDans === 0 ? <p><button type="button" className="wr-b" onClick={() => void faire({ geste: 'indice' })}>Voir un indice</button> Votre rapport le mentionnera.</p> : indiceDans ? <p className="wr-aide">Un indice sera disponible dans {mmss(indiceDans)}.</p> : null}
        {v.phase === 'stop' ? cadre('Ajoutez ce que vous voulez', 'Cockpit School en tiendra compte : un cours, des explications ou d\'autres exercices seront ajoutés.') : cadre('Écrivez ce qui vous bloque', 'Mettre le problème en mots aide souvent à le résoudre. N\'écrivez aucun nom ni détail personnel.')}
      </div>}
      {v?.notions && <p className="wr-rev"><b>Notions à revoir :</b> {v.notions.filter((n) => NOTIONS[n]).map((n) => <button key={n} type="button" className="wr-lien" onClick={() => aller(NOTIONS[n][1])}>{NOTIONS[n][0]}</button>)}</p>}
      {v?.correction && <div className="wr-corr"><h4>Correction</h4><ol>{v.correction.map((l, i) => <li key={i}><P c={l} /></li>)}</ol>{!v.reussi && <p>Lire une correction ne suffit pas pour savoir refaire l'exercice. Reprenez-le demain, sans la regarder.</p>}</div>}
    </article>
  );
}
