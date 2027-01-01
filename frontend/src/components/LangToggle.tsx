// Sélecteur de langue (I18N étape 2, 26/11/2026) : drapeau rond de la langue active ; un toucher déploie les autres
// drapeaux ronds, à l'horizontale sur PC, à la verticale sur téléphone (« les drapeaux O déployables verticalement à droite »). Échap ou toucher ailleurs : referme.
import { useEffect, useRef, useState } from 'react';
import { FLAGS, LANGS, setLang, useLang, type Lang } from '../i18n';

export function LangToggle() {
  const [lang, t] = useLang();
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const cur = LANGS.find((x) => x.code === lang) ?? LANGS[0];

  useEffect(() => {
    if (!open) return;
    const out = (e: PointerEvent) => { if (e.target instanceof Node && !root.current?.contains(e.target)) setOpen(false); };
    const esc = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false); };
    // sans choix pendant 5 secondes, la liste se referme seule (auteur, 01/01/2027 16:59) ; parcourir les drapeaux au clavier relance les 5 secondes
    const fermer = () => { const dedans = root.current?.querySelector('.lang-list')?.contains(document.activeElement); setOpen(false); if (dedans) root.current?.querySelector<HTMLButtonElement>('.lang-cur')?.focus(); };
    let fin = setTimeout(fermer, 5000);
    const relance = () => { clearTimeout(fin); fin = setTimeout(fermer, 5000); };
    const el = root.current; el?.addEventListener('focusin', relance);
    document.addEventListener('pointerdown', out);
    document.addEventListener('keydown', esc);
    return () => { clearTimeout(fin); el?.removeEventListener('focusin', relance); document.removeEventListener('pointerdown', out); document.removeEventListener('keydown', esc); };
  }, [open]);

  // le toucher sur un drapeau autorise le navigateur à préparer sa traduction intégrée (repli des textes non relus, tr/core.ts)
  const pick = (l: Lang) => { try { (window as any).__TR__?.prepare(l); } catch { /* sans API : dictionnaires seuls */ } setLang(l); setOpen(false); };
  return (
    <div className={open ? 'lang-toggle open' : 'lang-toggle'} ref={root}>
      <button type="button" className="lang-cur" aria-haspopup="listbox" aria-expanded={open}
        aria-label={t('lang.label') + ' : ' + cur.name} title={t('lang.label') + ' : ' + cur.name + (lang !== 'fr' ? ' — ' + t('lang.mt') : '')} onClick={() => setOpen(!open)}>
        <img src={FLAGS[lang]} alt="" width={21} height={21} />
      </button>
      {open && (
        <ul className="lang-list" role="listbox" aria-label={t('lang.label')}>
          {LANGS.filter((x) => x.code !== lang).map((x) => (
            <li key={x.code} role="option" aria-selected={false}>
              <button type="button" onClick={() => pick(x.code)} title={x.name} aria-label={x.name} lang={x.code}>
                <img src={FLAGS[x.code]} alt="" width={21} height={21} />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
