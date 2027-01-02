// CONTACT (demande de l'auteur, 22/12/2026 21:45) : espace suggestions de chaque élève — quoi améliorer, ajouter, supprimer.
// On demande le prénom et l'e-mail, rien de plus. Aucune note. Avec le serveur : envoi à l'auteur (lu dans Admin).
// Sans serveur (version autonome) : rien ne peut partir ; le texte est préparé pour être copié.
import { useEffect, useState } from 'react';
import { apiAvailable, auth, useUser } from '../auth';

const NATURES = ['Améliorer', 'Ajouter', 'Supprimer', 'Signaler un problème', 'Demande d\'éclaircissement', 'Autre'];

export function Contact() {
  const user = useUser();
  const [prenom, setPrenom] = useState(''), [email, setEmail] = useState(''), [nature, setNature] = useState(NATURES[0]), [message, setMessage] = useState('');
  const [etat, setEtat] = useState<'' | 'envoi' | 'ok' | 'hors' | 'err'>(''), [err, setErr] = useState('');
  const [serveur, setServeur] = useState<boolean | null>(null);
  useEffect(() => { apiAvailable().then(setServeur); }, []);
  // demande d'éclaircissement venue d'un rapport de compréhension (parcours, 23/12/2026)
  useEffect(() => { try { const p = JSON.parse(sessionStorage.getItem('cs-contact-prefill') || 'null'); if (p) { if (NATURES.includes(p.nature)) setNature(p.nature); if (p.message) setMessage(String(p.message).slice(0, 2000)); sessionStorage.removeItem('cs-contact-prefill'); } } catch { /* rien */ } }, []);
  useEffect(() => { if (user && !user.demo) { if (!prenom && user.name) setPrenom(user.name); if (!email && user.email) setEmail(user.email); } }, [user]);
  const texte = `Suggestion COCKPIT SCHOOL\nPrénom : ${prenom}\nE-mail : ${email}\nNature : ${nature}\n\n${message}`;
  const envoyer = async (e: React.FormEvent) => {
    e.preventDefault(); setErr('');
    if (!serveur) { setEtat('hors'); return; }
    setEtat('envoi');
    const r = await auth.suggestion({ prenom: prenom.trim(), email: email.trim(), nature, message: message.trim() });
    if (r.ok) { setEtat('ok'); setMessage(''); } else { setEtat('err'); setErr(r.message); }
  };
  return (
    <section className="page contact">
      <p className="wp-kicker">Cockpit School · Contact</p>
      <h1>Espace suggestions</h1>
      <p className="lead">Dites-moi ce qu'il faut améliorer, ajouter ou supprimer. Chaque suggestion est lue. Le projet ne note pas les élèves : cet espace sert seulement à faire progresser le projet.</p>
      <form className="ct-form" onSubmit={envoyer}>
        <div className="field"><label htmlFor="ct-prenom">Prénom</label><input id="ct-prenom" name="prenom" autoComplete="given-name" maxLength={60} required value={prenom} onChange={(e) => setPrenom(e.target.value)} /></div>
        <div className="field"><label htmlFor="ct-email">E-mail</label><input id="ct-email" name="email" type="email" autoComplete="email" maxLength={180} required value={email} onChange={(e) => setEmail(e.target.value)} /></div>
        <fieldset className="ct-nat"><legend>Votre suggestion porte sur</legend>
          {NATURES.map((n) => <label key={n}><input type="radio" name="nature" value={n} checked={nature === n} onChange={() => setNature(n)} /> {n}</label>)}
        </fieldset>
        <div className="field"><label htmlFor="ct-msg">Message</label><textarea id="ct-msg" name="message" rows={7} maxLength={2000} required value={message} onChange={(e) => setMessage(e.target.value)} placeholder="Ex. : ajouter tel appareil, corriger telle étape, supprimer tel élément…" /><small>{message.length} / 2 000</small></div>
        <p><button type="submit" className="btn" disabled={etat === 'envoi'}>{etat === 'envoi' ? 'Envoi…' : 'Envoyer la suggestion'}</button></p>
        <p className="ct-note">Seuls votre prénom et votre e-mail sont demandés, pour pouvoir vous répondre. Rien d'autre n'est collecté.</p>
      </form>
      {etat === 'ok' && <p className="ct-ok" role="status">Merci ! Votre suggestion a bien été envoyée.</p>}
      {etat === 'err' && <p className="err" role="alert">L'envoi a échoué : {err}</p>}
      {etat === 'hors' && (
        <div className="ct-hors" role="status">
          <p>Version hors ligne : aucun serveur n'est joignable, la suggestion ne peut pas partir d'ici. Copiez-la et transmettez-la à l'auteur.</p>
          <textarea readOnly rows={8} value={texte} />
          <p><button type="button" className="btn ghost" onClick={() => { void navigator.clipboard?.writeText(texte); }}>📋 Copier le texte</button></p>
        </div>
      )}
      {serveur === false && etat === '' && <p className="ct-note">Version hors ligne : l'envoi n'est possible qu'avec la version en ligne.</p>}
    </section>
  );
}
