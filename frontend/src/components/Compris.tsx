import { useEffect, useState } from 'react';
import { lireMarques, marquer } from '../cours/revoir';
/** Deux boutons au bas de chaque chapitre : ce qui n'est pas compris part dans le rapport « À revoir ». */
export function BoutonsCompris({ cle, titre, groupe, href }: { cle: string; titre?: string; groupe: string; href: string }) {
  const [v, setV] = useState<0 | 1 | undefined>(() => lireMarques()[cle]?.v);
  useEffect(() => { const f = () => setV(lireMarques()[cle]?.v); f(); window.addEventListener('cs-marques', f); return () => window.removeEventListener('cs-marques', f); }, [cle]);
  const m = (x: 0 | 1) => marquer(cle, v === x ? null : { v: x, t: titre || [document.querySelector('main h1, .page h1'), document.querySelector('.at-ch [aria-current] b')].map((e) => e?.textContent?.trim()).filter(Boolean).join(' : ') || cle, g: groupe, h: href });
  return <aside className="cpq" aria-label="Ai-je compris ?"><b>Ce chapitre est-il clair pour toi ?</b><span><button type="button" className="oui" aria-pressed={v === 1} onClick={() => m(1)}>✓ Compris</button><button type="button" className="non" aria-pressed={v === 0} onClick={() => m(0)}>✗ Pas compris</button></span>{v === 0 && <p role="status">C'est noté. Tu le retrouveras dans <a href="#/cours/notions">ton rapport « À revoir »</a>.</p>}</aside>;
}
