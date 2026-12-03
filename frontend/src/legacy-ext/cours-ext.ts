/**
 * Académie du simulateur (03/12/2026) : mêmes ajouts que les cours du site — encadrés « Détail du calcul »,
 * corrections d'exactitude et termes soulignés cliquables (glossaire). Les modules de l'Académie (ACAD.PARTS) sont
 * enrichis directement ; le glossaire n'agit que dans le panneau de l'Académie (#acad), les documents et la check-list
 * gardant leurs sigles cliquables d'origine.
 */
import { enrichHtml } from '../cours-plus';
import { glossData, makeGlossary } from '../glossaire';

const GL_SRC = '(' + makeGlossary.toString() + ')';

export function installCoursExt(frame: HTMLIFrameElement | null): boolean {
  const d = frame?.contentDocument, w = frame?.contentWindow as any;
  if (!d || !w || !w.ACAD || !Array.isArray(w.ACAD.PARTS)) return false;
  if (w.__PS_COURS__) return true;
  const enrich = () => { try { for (const p of w.ACAD.PARTS) for (const m of p.mods || []) if (typeof m.h === 'string') m.h = enrichHtml(m.id, m.h); } catch { /* données absentes */ } };
  enrich();
  w.setInterval(enrich, 4000);   // parties ajoutées plus tard
  const s = d.createElement('script');
  s.textContent = 'window.__PS_GLOSSDATA__=' + JSON.stringify(glossData()) + ';' + GL_SRC + '(window, window.__PS_GLOSSDATA__);'
    + '(function(){ var run=function(){ var a=document.getElementById("acad"); if(a&&!a.hidden&&window.__GLOSS__) __GLOSS__.mark(a); };'
    + ' var t=0; new MutationObserver(function(){ clearTimeout(t); t=setTimeout(run,60); }).observe(document.body,{childList:true,subtree:true}); run(); })();'
    + 'var st=document.createElement("style"); st.textContent=".calcd{display:block;margin:8px 0 10px;padding:8px 10px;border-left:3px solid #fbbf24;background:#1f1a0b;border-radius:6px;line-height:1.5}.calcd>b{display:block;color:#fbbf24;margin-bottom:4px}.calcd .st{display:flex;gap:8px;margin:3px 0}.calcd .st i{flex:none;font-style:normal;font-weight:700;color:#0b131b;background:#fbbf24;border-radius:50%;width:20px;height:20px;display:grid;place-items:center;font-size:12px;margin-top:2px}"; document.head.appendChild(st);';
  d.body.appendChild(s);
  w.__PS_COURS__ = true;
  return true;
}
