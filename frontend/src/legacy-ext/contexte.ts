/** IMAGE PERDUE PUIS RENDUE (auteur, 01/01/2027 18:03, capture « webgl : contexte graphique perdu (mémoire du téléphone) : rechargez la page »).
 *  Un téléphone peut retirer la mémoire graphique à une page. AVANT : message d'erreur technique, vol qui continuait sans image, reflets noirs au retour.
 *  MAINTENANT : le vol se met en pause, un message simple s'affiche ; dès que le téléphone rend la mémoire, tout est redessiné avec une définition un peu plus basse (gardée pour ce
 *  téléphone), les reflets sont refaits et le vol reprend. Sans retour au bout de 8 s : bouton « Recharger ». La mémoire d'un vol quitté est rendue tout de suite. */
export const CONTEXTE_EXT = String.raw`(function(){
if (window.__PS_CTX__ || typeof renderer === 'undefined') return;
var D = document, X = window.__PS_CTX__ = { pertes: 0, retours: 0, perdu: false }, cv = renderer.domElement, box = null, t0 = 0, pause = false;
function dire(t, rech){ if (!t) { if (box) box.remove(); box = null; return; } if (!box) { box = D.createElement('div'); box.id = 'ps-ctx'; box.setAttribute('role', 'status'); box.style.cssText = 'position:fixed;z-index:130;left:50%;top:38%;transform:translate(-50%,-50%);width:min(340px,calc(100vw - 32px));box-sizing:border-box;padding:18px;border-radius:12px;background:#171b20;color:#fff;border:1px solid #8fa4b8;font:16px/1.45 Inter,system-ui,sans-serif;text-align:center'; D.body.appendChild(box); }
  box.textContent = t; if (rech) { var b = D.createElement('button'); b.type = 'button'; b.textContent = 'Recharger'; b.style.cssText = 'display:block;margin:14px auto 0;min-height:44px;padding:8px 22px;border-radius:8px;border:0;background:#c8261f;color:#fff;font:700 16px Inter,sans-serif'; b.onclick = function(){ try { parent.location.reload(); } catch (e) { location.reload(); } }; box.appendChild(b); } }
cv.addEventListener('webglcontextlost', function(e){ e.preventDefault(); if (X.fin) return; X.pertes++; X.perdu = true; pause = paused; paused = true; dire('Ton téléphone a repris la mémoire de l\'image. Le vol est en pause, il revient tout seul.'); clearTimeout(t0); t0 = setTimeout(function(){ if (X.perdu) dire('L\'image n\'est pas revenue. Ferme les autres onglets, puis recharge.', true); }, 8000); }, false);
cv.addEventListener('webglcontextrestored', function(){ setTimeout(function(){ X.perdu = false; X.retours++; clearTimeout(t0);
  try { __PS_GFX__.plafonner(X.pertes > 1 ? 1.1 : 1.5); } catch (e) {} if (X.pertes > 1 && window.__PS_OMBRE__) __PS_OMBRE__.on = false;   /* ombres coupées pour ce vol seulement */
  try { __PS_MICRO_ENV__(); } catch (e) {} try { var a = window.__PS_OMBRE__ && __PS_OMBRE__.cartes; if (a) a.forEach(function(q){ if (q.rt) { q.rt.dispose(); q.rt = null; } q.t = 0; }); } catch (e) {}
  dire(''); paused = pause; try { flash('Image revenue', 'g'); } catch (e) {} }, 60); }, false);
/* vol quitté : la mémoire graphique est rendue aussitôt, sans attendre le ménage du navigateur */
addEventListener('pagehide', function(e){ if (e.persisted) return; X.fin = true; try { renderer.forceContextLoss(); } catch (x) {} });
})();`;
export const CONTEXTE_PATCH: [string, string][] = [
  ["loopErr('webgl','contexte graphique perdu (mémoire du téléphone) : rechargez la page');", ''],
  ['dpr:()=>Math.min(P[G.profil].dpr,devicePixelRatio||1), maxAniso:16,', "plafond:(()=>{ try{ return +localStorage.getItem('cs-gfx-plafond')||9; }catch(e){ return 9; } })(), plafonner(v){ G.plafond=Math.min(G.plafond,v); try{ localStorage.setItem('cs-gfx-plafond',G.plafond); }catch(e){} try{ renderer.setPixelRatio(G.dpr()); window.dispatchEvent(new Event('resize')); }catch(e){} }, dpr:()=>Math.min(P[G.profil].dpr,G.plafond,devicePixelRatio||1), maxAniso:16,"],
  ["G.profil=n; try{ localStorage.setItem('cs-gfx',n); }catch(e){}", "G.profil=n; G.plafond=9; try{ localStorage.setItem('cs-gfx',n); localStorage.removeItem('cs-gfx-plafond'); }catch(e){}"],
];
