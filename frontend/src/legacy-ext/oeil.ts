/**
 * ŒIL sur chaque étape de la check-list (demande de l'auteur du 03/12/2026 07:28 : « Sur toutes les étapes ajouter un œil
 * afin de voir l'étape. Œil → clic → étape (procédure ou document ouverts) → ← retour à la CHECKLIST »).
 * - L'étape a un document (dossier de vol, devis de masse, carburant, FMS, roulage, approche…) : il s'ouvre.
 * - Sinon : la fiche de procédure de l'étape s'ouvre (phase, explication, sous-étapes faites ✓ ou à faire ○).
 * - Un bouton « ← Retour à la checklist » (toujours visible, en haut) referme et rouvre la check-list au même endroit.
 * Regarder une étape ne change pas la progression du vol (pas de saut d'étape).
 */
const EXT = String.raw`(function(){
  if (window.__PS_EYE__) return;
  var css = document.createElement('style');
  css.textContent = '#ckl .ps-eye{margin-left:6px;width:30px;height:26px;padding:0;border-radius:8px;border:1px solid #2b6a8a;background:#0f2533;color:#7dd3fc;font-size:15px;line-height:1;cursor:pointer;vertical-align:middle;flex:none}'
    + '#ckl .ps-eye:hover{background:#163a50}'
    + '#ps-eyeret{position:fixed;z-index:4000;left:50%;top:calc(8px + env(safe-area-inset-top,0px));transform:translateX(-50%);background:#e04ad8;color:#fff;border:0;border-radius:12px;padding:10px 16px;font:700 15px Barlow Condensed,Inter,sans-serif;letter-spacing:.05em;text-transform:uppercase;box-shadow:0 6px 20px #000a;cursor:pointer}'
    + '#ps-eyev{position:fixed;z-index:3900;inset:56px 8px auto 8px;margin:auto;max-width:560px;max-height:calc(100vh - 140px);overflow:auto;background:#0d1a26;color:#e8eef2;border:2px solid #38bdf8;border-radius:14px;padding:14px 16px;font:14px/1.5 Inter,sans-serif;box-shadow:0 12px 40px #000c}'
    + '#ps-eyev h3{margin:0 0 4px;color:#7dd3fc;font:700 20px Barlow Condensed,sans-serif;letter-spacing:.04em}#ps-eyev .ph{color:#94a3b8;font-size:12px;text-transform:uppercase;letter-spacing:.08em}'
    + '#ps-eyev ul{list-style:none;padding:0;margin:10px 0 0}#ps-eyev li{padding:6px 8px;margin:4px 0;border-radius:8px;background:#132232}#ps-eyev li.ok{color:#86efac}#ps-eyev li.ko{color:#fecaca}'
    + '#ps-eyev .tx{margin-top:8px;color:#cbd5e1}#ps-eyev .go{margin-top:12px;background:#132232;color:#fff;border:1px solid #2b3d50;border-radius:10px;padding:8px 12px;font:700 14px Barlow Condensed,sans-serif;text-transform:uppercase;cursor:pointer}';
  document.head.appendChild(css);
  function idx(st){ var b = st.querySelector('b'), m = b && /^(?:✓\s*)?(\d+)\./.exec(b.textContent.trim()); return m ? +m[1] : -1; }
  function mark(){ try { document.querySelectorAll('#ckl .st').forEach(function(st){ if (st.querySelector('.ps-eye')) return; var i = idx(st); if (i < 0) return;
    var b = document.createElement('button'); b.type = 'button'; b.className = 'ps-eye'; b.dataset.eye = i; b.textContent = '👁';
    b.title = 'Voir l\'étape ' + i + ' (procédure ou document)'; b.setAttribute('aria-label', b.title);
    var h = st.querySelector('b'); if (h) h.after(b); else st.prepend(b); }); } catch (e) {} }
  setInterval(mark, 300);
  // la check-list est redessinée souvent : l'œil est reposé aussitôt (avant l'affichage), sans clignoter
  var mo = new MutationObserver(mark);
  (function watch(){ var c = document.getElementById('ckl'); if (c) { mo.observe(c, { childList: true, subtree: true }); mark(); } else setTimeout(watch, 400); })();
  var ckl = function(){ return document.getElementById('ckl'); };
  function ret(){
    var r = document.getElementById('ps-eyeret'); if (r) r.remove();
    var v = document.getElementById('ps-eyev'); if (v) v.remove();
    try { var dv = document.getElementById('docv'); if (dv && !dv.hidden) DOCS.close(); } catch (e) {}
    var c = ckl(); if (c) c.style.visibility = '';
    try { CKL.open(); } catch (e) {}
  }
  function retBtn(){ if (document.getElementById('ps-eyeret')) return; var r = document.createElement('button'); r.type = 'button'; r.id = 'ps-eyeret'; r.textContent = '← Retour à la checklist'; r.onclick = ret; document.body.appendChild(r); }
  function esc(s){ return String(s == null ? '' : s).replace(/&/g,'&amp;').replace(/</g,'&lt;'); }
  function sheet(i){
    var s = GD.steps[i] || {}, items = s.items || [];
    var v = document.createElement('div'); v.id = 'ps-eyev'; v.setAttribute('role', 'dialog');
    var lis = items.map(function(it, j){ var ok = false; try { ok = CKL.done(i, j); } catch (e) {} return '<li class="' + (ok ? 'ok' : 'ko') + '">' + (ok ? '✓ ' : '○ ') + esc(it[0]) + '</li>'; }).join('');
    var tx = s.txt || s.d || s.why || '';
    v.innerHTML = '<div class="ph">' + esc(s.ph || 'Étape') + ' · étape ' + i + (i === GD.i ? ' (en cours)' : '') + '</div><h3>' + esc((s.t || '').replace(/^\d+\.\s*/, '')) + '</h3>'
      + (tx ? '<div class="tx">' + esc(tx) + '</div>' : '') + (lis ? '<ul>' + lis + '</ul>' : '<p class="tx">Pas de sous-étape à cocher.</p>')
      + (i !== GD.i ? '<button type="button" class="go" data-eyego="' + i + '">▶ Aller à cette étape dans le simulateur</button>' : '');
    document.body.appendChild(v);
  }
  function open(i){
    if (!GD.steps || !GD.steps[i]) return;
    try { if (window.__PS_EMB__ && __PS_EMB__.eye(GD.steps[i])) return; } catch (e) {}   /* étapes d'embarquement : écran des noms (06/12/2026) */
    var c = ckl(); if (c) c.style.visibility = 'hidden';
    var docs = []; try { docs = DOCS.forStep(GD.steps[i]) || []; } catch (e) {}
    if (docs.length) { try { DOCS.open(docs[0]); } catch (e) { sheet(i); } }
    else sheet(i);
    retBtn();
  }
  // ouverture dès l'appui (le bouton peut être redessiné entre l'appui et le relâchement) ; clic gardé pour le clavier
  var last = 0;
  function hit(e){ var b = e.target.closest && e.target.closest('.ps-eye'); if (!b) return false; e.preventDefault(); e.stopPropagation(); var now = Date.now(); if (now - last > 600) { last = now; open(+b.dataset.eye); } return true; }
  document.addEventListener('pointerdown', function(e){ hit(e); }, true);
  document.addEventListener('click', function(e){
    if (hit(e)) return;
    var g = e.target.closest && e.target.closest('[data-eyego]'); if (g) { e.preventDefault(); e.stopPropagation(); var i = +g.dataset.eyego; ret(); try { goStep(i); } catch (er) {} setTimeout(function(){ try { CKL.open(); } catch (er) {} }, 150); }
  }, true);
  window.__PS_EYE__ = { open: open, ret: ret };
})();`;

export function installOeilExt(frame: HTMLIFrameElement | null): boolean {
  const d = frame?.contentDocument, w = frame?.contentWindow as any;
  if (!d || !w || !w.CKL || !w.DOCS || typeof w.goStep !== 'function') return false;
  if (w.__PS_EYE__) return true;
  const s = d.createElement('script');
  s.textContent = EXT;
  d.body.appendChild(s);
  return !!w.__PS_EYE__;
}
