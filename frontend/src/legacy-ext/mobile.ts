/**
 * TÉLÉPHONE ET ORDINATEUR (décision de l'auteur, 07/12/2026 19:34 : « on adapte le projet en MOBILE FRIENDLY ET DESKTOP FRIENDLY »).
 *
 * Retours constatés sur téléphone : sons coupés, affichages qui se superposent, ergonomie.
 * Sur écran étroit (≤ 760 px) ou tactile en portrait, une mise en page dédiée :
 *  - en haut, une seule pile sans chevauchement : fiche du vol (compacte), barre d'arrivée (une ligne), panneau du guide
 *    (hauteur limitée, défilant) ; la liste « à vérifier » reste en haut à droite ; le bouton météo devient une icône ⚡ ;
 *  - en bas, une seule pile : barre de boutons sur UNE ligne qui défile au doigt, au-dessus la voix de l'instructeur en bandeau
 *    (repliable d'un toucher), au-dessus les deux manches tactiles ; le pilote automatique (FCU / MCP) sur une ligne défilante ;
 *  - l'encart « à surveiller » est masqué (il reste dans le guide) ; la salle de préparation garde son bouton « Fermer » visible.
 * Son : le navigateur d'un téléphone bloque le son tant qu'on n'a pas touché l'écran et le suspend quand l'appli passe en
 * arrière-plan ; le son est maintenant relancé à chaque toucher, au retour dans l'appli et après un appel.
 * Sur ordinateur, rien ne change, sauf la même règle de pile en haut à droite (bouton météo sous la liste à vérifier).
 */
export const MOBILE_EXT = String.raw`(function(){
  if (window.__PS_MOB__) return;
  var MB = window.__PS_MOB__ = { on: false, moves: 0, sound: 0, err: '' };
  var css = document.createElement('style'); css.id = 'ps-mob-css';
  css.textContent = [
    'html.ps-mob #hud{left:6px!important;top:calc(6px + env(safe-area-inset-top,0px))!important;padding:4px 8px!important;font-size:10.5px!important;max-width:calc(100vw - 110px);gap:0 10px!important;zoom:1!important}',
    'html.ps-mob #hud .v{font-size:12px!important} html.ps-mob #hud .k{font-size:8.5px!important}',
    'html.ps-mob #ps-wxb{width:44px!important;min-width:44px!important;padding:0!important;font-size:0!important;right:8px!important}',
    'html.ps-mob #ps-wxb::before{content:"⚡";font-size:20px}',
    'html.ps-mob #ps-eta{left:6px!important;right:6px!important;max-width:none!important;font-size:11px!important;padding:3px 8px!important;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
    'html.ps-mob #guide{left:6px!important;right:6px!important;width:auto!important;max-width:none!important;max-height:36vh!important;overflow:auto!important;font-size:13px}',
    'html.ps-mob #ps-nar{left:6px!important;right:6px!important;transform:none!important;max-width:none!important;max-height:19vh;overflow:auto;font-size:12.5px!important;padding:6px 10px!important}',
    'html.ps-mob #ps-nar.ps-fold{max-height:30px;overflow:hidden}',
    'html.ps-mob #legck{display:none!important}',
    'html.ps-mob #mapw{top:calc(142px + env(safe-area-inset-top,0px))!important;width:min(360px,74vw)!important;right:6px!important}',
    'html.ps-mob #mapw .mh{flex-wrap:wrap!important;row-gap:3px}',   /* 16/12 20:18 : carte sous le bouton météo, plus large */
    'html.ps-mob #bar{left:4px!important;right:4px!important;bottom:calc(4px + env(safe-area-inset-bottom,0px))!important;flex-wrap:nowrap!important;overflow-x:auto!important;overflow-y:hidden!important;gap:6px!important;padding:6px!important;-webkit-overflow-scrolling:touch;scrollbar-width:none;-webkit-mask-image:linear-gradient(to right,#000 86%,transparent);mask-image:linear-gradient(to right,#000 86%,transparent)}',
    'html.ps-mob #bar::-webkit-scrollbar{display:none}',
    'html.ps-mob #bar > *{flex:0 0 auto!important;white-space:nowrap}',
    'html.ps-mob #bar.compact > *{display:inline-flex!important} html.ps-mob #bar #b-more{display:none!important}',
    'html.ps-mob #bar button{font-size:12.5px!important;padding:8px 11px!important;min-height:40px}',
    'html.ps-mob #stL,html.ps-mob #stR{width:84px!important;height:84px!important}',
    'html.ps-mob #p3fcu{left:0!important;width:100vw!important}',
    'html.ps-mob #p3fcu #fcu,html.ps-mob #fcu.fcu320{left:0!important;transform:none!important;flex-wrap:nowrap!important;overflow-x:auto!important;max-width:100vw!important;zoom:.86!important}',
    'html.ps-mob #fcu .mcp{flex-wrap:nowrap!important}',
    'html.ps-mob #ps-prep [data-close]{position:fixed!important;top:calc(8px + env(safe-area-inset-top,0px))!important;right:46px!important;left:auto!important;z-index:6!important;width:auto!important;height:auto!important;padding:0!important}',
    'html.ps-mob #ps-prep [data-close] span{font-size:11px!important;padding:6px 8px!important;line-height:1.15;display:inline-block;max-width:92px;background:#1e1c19f0}',
    'html.ps-mob #ps-prep{padding-bottom:28vh!important}',
    'html.ps-mob #ps-prep h2,html.ps-mob #ps-prep h1{font-size:22px!important;padding-right:96px}'
  ].join('\n');
  document.head.appendChild(css);
  /* commandes tactiles et réactives partout (téléphone et ordinateur) : pas de délai de 300 ms, retour visuel immédiat à l'appui,
     cibles d'au moins 40 px au doigt sur le plafonnier, le pédestal, le FCU et les écrans de commande */
  var tc = document.createElement('style'); tc.id = 'ps-touch-css';
  tc.textContent = [
    'button,select,[data-sw],[data-pd],.sw,.pb,#ovh *,#ped *,#fcu *,#mcdu *,#bar *{touch-action:manipulation;-webkit-tap-highlight-color:transparent}',
    '#ovh button:active,#ped button:active,#fcu button:active,#mcdu button:active,[data-sw]:active,[data-pd]:active,.sw:active{transform:scale(.93);filter:brightness(1.35);transition:transform .04s}',
    '#ovh button,#ped button,#fcu button,[data-sw],[data-pd]{transition:transform .08s,filter .08s}',
    'html.ps-mob #ovh button,html.ps-mob #ped button,html.ps-mob #fcu button,html.ps-mob #mcdu button,html.ps-mob #ovh select,html.ps-mob #ped select{min-height:40px;min-width:40px;font-size:13px!important}',
    'html.ps-mob #ovh,html.ps-mob #ped{-webkit-overflow-scrolling:touch;overscroll-behavior:contain}',
    'html.ps-mob #ovh [data-sw],html.ps-mob #ped [data-pd]{min-height:40px}'
  ].join('\n'); document.head.appendChild(tc);
  /* petit retour vibrant (Android) à chaque appui sur une commande du poste */
  document.addEventListener('pointerdown', function(e){ try { if (e.pointerType !== 'touch' || !navigator.vibrate) return; if (e.target.closest && e.target.closest('#ovh button,#ped button,#fcu button,#mcdu button,[data-sw],[data-pd],.sw')) navigator.vibrate(8); } catch (er) {} }, { capture: true, passive: true });

  function isMob(){ var w = innerWidth, h = innerHeight; return w <= 760 || (matchMedia && matchMedia('(pointer:coarse)').matches && w < 900 && h > w); }
  function vis(e){ if (!e || e.hidden) return false; var s = getComputedStyle(e); if (s.display === 'none' || s.visibility === 'hidden' || +s.opacity < 0.05) return false; var r = e.getBoundingClientRect(); return r.width > 4 && r.height > 4; }
  function setPx(e, k, v){ var t = Math.round(v) + 'px'; if (e.style.getPropertyValue(k) !== t) { e.style.setProperty(k, t, 'important'); MB.moves++; } }
  function clear(e, k){ if (e && e.style.getPropertyValue(k)) e.style.removeProperty(k); }
  var $ = function(id){ return document.getElementById(id); };
  function layout(){
    var on = isMob(); document.documentElement.classList.toggle('ps-mob', on); MB.on = on;
    var hud = $('hud'), eta = $('ps-eta'), gd = $('guide'), wxb = $('ps-wxb'), ckl = $('b-ckl'), bar = $('bar'), nar = $('ps-nar'), sl = $('stL'), sr = $('stR'), fcu = $('p3fcu');
    /* en haut à droite (ordinateur et téléphone) : bouton météo sous la liste à vérifier */
    /* 16/12 20:18 : si la liste à vérifier a été déplacée ailleurs (glissée au milieu), le bouton météo reste en haut à droite (il disparaissait sous le guide) */
    var ckr = ckl && vis(ckl) ? ckl.getBoundingClientRect() : null, ckTop = ckr && ckr.right > innerWidth - 90 && ckr.top < 160;
    if (wxb && wxb.classList.contains('ps-place')) { /* déplacé hors d'un panneau ouvert */ } else if (wxb && ckTop) setPx(wxb, 'top', ckr.bottom + 6); else if (wxb) clear(wxb, 'top');
    /* pile du haut (téléphone ET ordinateur) : fiche du vol, barre d'arrivée, guide — jamais l'un sur l'autre */
    var y = 6;
    if (vis(hud)) y = hud.getBoundingClientRect().bottom + 4;
    /* 27/12/2026 20:00 (capture de l'auteur) : sur téléphone, la barre d'arrivée passait sous la liste à vérifier, « OFF » et le drapeau. Elle se place sous la rangée de boutons du haut. */
    if (on && !vis(hud)) { [].forEach.call(document.body.children, function(e){ if (e === eta || e.tagName !== 'BUTTON' || e === wxb || !vis(e)) return; var r = e.getBoundingClientRect(); if (r.top < 40 && r.height < 60) y = Math.max(y, r.bottom + 4); }); y = Math.max(y, 36); }
    if (vis(eta)) { setPx(eta, 'top', y); var wr = on && vis(wxb) ? wxb.getBoundingClientRect() : null, er = eta.getBoundingClientRect(); if (wr && wr.left > innerWidth / 2 && wr.top < er.bottom && wr.bottom > er.top) setPx(eta, 'right', innerWidth - wr.left + 6); else clear(eta, 'right'); y = eta.getBoundingClientRect().bottom + 4; }
    if (gd && vis(gd) && gd.getBoundingClientRect().top < y - 1) { setPx(gd, 'top', y); }   // seulement s'il chevauche : le guide reste déplaçable vers le bas
    if (!on) { [nar, sl, sr].forEach(function(e){ if (e) clear(e, 'bottom'); }); return; }
    /* pile du bas */
    var bh = vis(bar) ? innerHeight - bar.getBoundingClientRect().top : 8; document.documentElement.style.setProperty('--psbar', Math.round(bh) + 'px');
    var yb = bh + 6;
    if (fcu && fcu.classList.contains('open')) { setPx(fcu, 'bottom', yb + 4); var f2 = $('fcu'); if (f2 && vis(f2)) yb += f2.getBoundingClientRect().height + 8; }
    if (nar && vis(nar) && !window.__PS_SOUS__) { /* 20/12 : place choisie par soustitres.ts */ setPx(nar, 'bottom', yb); clear(nar, 'top'); yb += nar.getBoundingClientRect().height + 6; }
    [sl, sr].forEach(function(s){ if (s && vis(s)) { setPx(s, 'bottom', yb); s.style.setProperty('top', 'auto', 'important'); } });
  }
  /* voix de l'instructeur : repliable d'un toucher sur téléphone */
  document.addEventListener('click', function(e){ var n = e.target.closest && e.target.closest('#ps-nar'); if (!n || !MB.on || e.target.closest('button')) return; n.classList.toggle('ps-fold'); }, true);
  /* ---------- son ---------- */
  function wake(){ try { if (typeof SND !== 'undefined' && SND.unlock) SND.unlock(); var ctxs = []; if (typeof AUD !== 'undefined' && AUD) ctxs.push(AUD); if (typeof SND !== 'undefined' && SND.ctx) ctxs.push(SND.ctx);
      ctxs.forEach(function(c){ if (c && c.state !== 'running' && c.resume) { c.resume(); MB.sound++; } }); } catch (e) { MB.err = String(e && e.message || e); } }
  ['pointerdown', 'touchend', 'keydown'].forEach(function(t){ addEventListener(t, wake, { capture: true, passive: true }); });
  document.addEventListener('visibilitychange', function(){ if (!document.hidden) setTimeout(wake, 60); });
  addEventListener('pageshow', function(){ setTimeout(wake, 60); }); addEventListener('focus', function(){ setTimeout(wake, 60); });
  MB.wake = wake; MB.layout = layout;
  setInterval(function(){ try { layout(); } catch (e) { MB.err = String(e && e.message || e); } }, 400);
  addEventListener('resize', function(){ setTimeout(layout, 50); });
  layout();
})();`;
