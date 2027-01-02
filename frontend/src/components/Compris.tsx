import { useEffect, useState } from 'react';
import { lireMarques, marquer, CHOIX, type Rang } from '../cours/revoir';
import { etat, useEtat } from '../cours/pro/etat';

/** Clé de note acceptée par l'API (40 caractères, minuscules, chiffres, tirets) ; l'adresse complète est gardée dans « anchor ». */
const court = (s: string) => { const k = s.toLowerCase().normalize('NFD').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''); if (k.length <= 40) return k; let h = 0; for (const c of k) h = (h * 31 + c.charCodeAt(0)) >>> 0; return k.slice(0, 32) + '-' + h.toString(36).slice(0, 7); };
/** « Mes notes » à la fin de chaque chapitre (auteur, 27/12/2026 18:28) : mêmes notes que le bloc-notes du COURS. */
function NotesChapitre({ cle }: { cle: string }) {
  const s = useEtat(), course = court(cle.split('/')[0]), chapter = court(cle), L = s.notes({ chapter });
  const anchor = cle.replace(/\//g, ':');
  return <div className="cpn"><p className="cpn-t"><b>Mes notes</b> <button type="button" className="pc-mini" onClick={() => s.ajouter({ course, chapter, ...(/^[A-Za-z0-9:_-]{1,80}$/.test(anchor) ? { anchor } : {}) })}>Ajouter une note</button>{L.length > 0 && <a href="#/cours/notes">Toutes mes notes</a>}</p>
    {L.map((n) => <p key={n.id} className="cpn-n"><textarea className="notr" defaultValue={n.text} rows={3} maxLength={10000} aria-label="Ma note" placeholder="Écris ici ce que tu veux retenir." onChange={(e) => etat.ecrire(n.id, e.target.value)} /><button type="button" className="pc-mini" onClick={() => { if (!n.text || confirm('Supprimer cette note ?')) etat.supprimer(n.id); }}>Supprimer</button></p>)}</div>;
}
/** Quatre choix au bas de chaque chapitre (auteur, 27/12/2026 18:28) : pas compris, à revoir, compris, acquis. Aucune note chiffrée. */
export function BoutonsCompris({ cle, titre, groupe, href, sansNotes }: { cle: string; titre?: string; groupe: string; href: string; sansNotes?: boolean }) {
  const [v, setV] = useState<Rang | undefined>(() => lireMarques()[cle]?.v);
  useEffect(() => { const f = () => setV(lireMarques()[cle]?.v); f(); window.addEventListener('cs-marques', f); return () => window.removeEventListener('cs-marques', f); }, [cle]);
  const m = (x: Rang) => marquer(cle, v === x ? null : { v: x, t: titre || [document.querySelector('main h1, .page h1'), document.querySelector('.at-ch [aria-current] b')].map((e) => e?.textContent?.trim()).filter(Boolean).join(' : ') || cle, g: groupe, h: href });
  return <aside className="cpq" aria-label="Où en es-tu ?"><b>Où en es-tu avec ce chapitre ?</b><span role="group">{CHOIX.map(([x, n, c, signe]) => <button key={x} type="button" className={c} aria-pressed={v === x} onClick={() => m(x)}>{signe} {n}</button>)}</span>
    {(v === 0 || v === 2) && <p role="status">C'est noté. Tu le retrouveras dans <a href="#/cours/notions">ton rapport</a>.</p>}{!sansNotes && <NotesChapitre cle={cle} />}</aside>;
}
