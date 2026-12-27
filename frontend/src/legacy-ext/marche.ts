/**
 * MARCHE-PILOTE (demande de l'auteur, 07/12/2026 13:36) : « Le déplacement à pied de tous les personnages, y compris le pilote
 * lors de la visite de contrôle, doit pouvoir se faire à pied. »
 *
 * Avant : le tour avion se faisait en vue subjective, caméra à 1,70 m, sans corps : le pilote « glissait ».
 * Maintenant : pendant le tour avion (vue « walk »), le commandant de bord est un personnage articulé (mêmes modèles que
 * l'équipage et les passagers, CC0) qui marche réellement : animation de marche quand il avance (plus rapide avec Maj),
 * immobile quand il s'arrête, geste de contrôle à chaque point de la visite. Son sexe suit la fiche équipage.
 * La caméra suit le pilote à la 3e personne (par défaut) ; le bouton « 👁 Vue » ou la touche V repasse en vue subjective.
 * Les commandes de déplacement, les points de contrôle et la marche automatique du moteur ne changent pas.
 * Repli : si les personnages 3D ne sont pas chargés (ou en cas d'erreur), le tour reste en vue subjective comme avant.
 */
export const MARCHE_EXT = String.raw`(function(){
  if (window.__PS_MARCHE__ || typeof THREE === 'undefined' || typeof GD === 'undefined' || typeof placeWalkCam !== 'function') return;
  var MW = window.__PS_MARCHE__ = { tp: true, h: null, g: null, sex: '', last: null, seen: 0, act: '', moving: false, err: '' };
  try { var sv = localStorage.getItem('ps-marche-tp'); if (sv === '0') MW.tp = false; } catch (e) {}

  function capSex(){                            // sexe d'après le prénom du commandant de bord (même règle que le plan de cabine)
    try { if (window.__PS_PROFIL__ && __PS_PROFIL__.moi) { var me = __PS_PROFIL__.moi(); MW.name = me.nom; MW.rang = me.rang; return me.sexe; } } catch (e) {}
    try { var c = window.__PS_CREW__ ? (__PS_CREW__() || {}) : {}, n = String(c.cdb || '').trim(); MW.name = n;
      if (n && window.__PS_SEXE__) return /f$/.test(__PS_SEXE__(n)) ? 'f' : 'm'; } catch (e) {}
    return 'm';
  }
  function ensure(){
    var HU = window.__PS_HUMAN__; if (!HU) return false;
    if (!HU.ready()) { HU.load(); return false; }
    var sx = capSex(), me = window.__PS_PROFIL__ && __PS_PROFIL__.moi ? __PS_PROFIL__.moi() : {};
    if (MW.g && MW.sex === sx && MW.rg === (MW.rang || 4) && MW.cle === me.cle) { if (!MW.g.parent) scene.add(MW.g); return true; }
    drop();
    var h = HU.make({ sex: sx, crew: true, pilot: true, seed: 0.37, rank: MW.rg = MW.rang || 4, eleve: !!me.eleve }); if (!h) return false; MW.cle = me.cle;
    var g = new THREE.Group(); g.add(h.obj); g.name = 'ps-pilote-marche'; scene.add(g);
    h.obj.userData.dehors = 1; h.obj.userData.sol = 0.012; /* dessus du béton de l'aire */ MW.h = h; MW.g = g; MW.sex = sx; MW.act = ''; play('Idle_Loop'); return true;
  }
  function drop(){ if (MW.g && MW.g.parent) MW.g.parent.remove(MW.g); if (MW.h && window.__PS_HUMAN__) __PS_HUMAN__.drop(MW.h); MW.g = null; MW.h = null; MW.act = ''; }
  function play(n){ if (!MW.h || MW.act === n) return; MW.act = n; try { MW.h.play(n, 0.25); } catch (e) {} }

  /* 16/12/2026 07:11 (« le pilote au sol lors du contrôle visuel doit être visible (marche) ») : le pilote est aussi montré en vues
     Extérieur et Vue du sol pendant les étapes à pied (arrivée au parking, tour avion), là où il se trouve. */
  function walkStep(){ try { var st = GD.on && GD.steps && GD.steps[GD.i]; return !!(st && st.walk); } catch (e) { return false; } }
  function showHere(){ if (typeof view === 'undefined') return false; return view === 'walk' || ((view === 'ext' || view === 'sol') && walkStep()); }
  var interactUntil = 0;
  function tick(){
    if (!showHere() || !GD.walk) { if (MW.g && MW.g.parent) MW.g.parent.remove(MW.g); MW.last = null; return; }
    if (!ensure()) return;
    var w = GD.walk, now = performance.now();
    if (!MW.last) MW.last = { x: w.x, z: w.z, t: now };
    var dx = w.x - MW.last.x, dz = w.z - MW.last.z, dt = Math.max(1e-3, (now - MW.last.t) / 1000), sp = Math.hypot(dx, dz) / dt;
    MW.last = { x: w.x, z: w.z, t: now };
    MW.g.position.set(w.x, 0, w.z);
    if (sp > 0.25) { var ry = Math.atan2(dx, dz), cur = MW.g.rotation.y, d = ry - cur; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI; MW.g.rotation.y = cur + d * Math.min(1, dt * 10); }
    else if (MW.face) { var rf = Math.atan2(MW.face.x - w.x, MW.face.z - w.z), df = rf - MW.g.rotation.y; while (df > Math.PI) df -= 2 * Math.PI; while (df < -Math.PI) df += 2 * Math.PI; MW.g.rotation.y += df * Math.min(1, dt * 3); }   /* à l'arrêt : il fait face à la pièce qu'il contrôle */
    var n = GD.seen ? GD.seen.size : 0;
    if (n > MW.seen) { interactUntil = now + 1800; }
    MW.seen = n;
    if (sp > 0.1) MW.tm = now; MW.moving = now - (MW.tm || -1e9) < 250;   /* une image sans déplacement ne coupe plus la marche (l'animation hésitait entre marche et attente) */
    if (now < interactUntil && !MW.moving) play('Interact');
    else if (MW.moving) { play('Walk_Formal_Loop'); }   /* vitesse du geste = vitesse du déplacement : pas.ts */
    else play(now < interactUntil + 4000 ? 'Idle_LookAround_Loop' : 'Idle_Loop');
    MW.g.visible = view !== 'walk' || MW.tp;    // en vue subjective, on ne voit pas son propre corps (comme avant)
  }

  /* caméra à la 3e personne : derrière et au-dessus du pilote, orientée par le regard (glisser / flèches comme avant) */
  var _pw = placeWalkCam, eL = new THREE.Euler(), tgt = new THREE.Vector3();
  placeWalkCam = function(){
    _pw.apply(this, arguments);
    try { tick(); } catch (e) { MW.err = String(e); }
    if (!MW.tp || !MW.g || !MW.g.parent) return;
    var yaw = GD.walk.yaw + LK.yaw, pitch = Math.max(-0.6, Math.min(0.5, LK.pitch * -0.8)), back = 3.4, up = 1.15 - pitch * 2.2;
    camera.position.set(GD.walk.x + Math.sin(yaw) * back, up + 1.0, GD.walk.z + Math.cos(yaw) * back);
    tgt.set(GD.walk.x, 1.45, GD.walk.z); camera.lookAt(tgt);
  };

  /* bouton « 👁 Vue » (3e personne / subjective) affiché pendant le tour avion, et touche V */
  function setTp(v){ MW.tp = v; try { localStorage.setItem('ps-marche-tp', v ? '1' : '0'); } catch (e) {} btn(); }
  var b = null;
  function btn(){
    if (!b) { b = document.createElement('button'); b.id = 'ps-marche-vue'; b.type = 'button';
      b.style.cssText = 'position:fixed;right:12px;top:58px;z-index:60;padding:8px 12px;border-radius:10px;border:1px solid #4aa3ff;background:#1f1d1aee;color:#d8ecff;font:600 13px system-ui;cursor:pointer';
      b.onclick = function(e){ e.stopPropagation(); setTp(!MW.tp); }; document.body.appendChild(b); }
    var on = typeof view !== 'undefined' && view === 'walk';
    b.hidden = !on; b.textContent = MW.tp ? '👁 Vue : pilote (3e personne)' : '👁 Vue : subjective';
    b.title = 'Basculer entre la vue derrière le pilote et la vue à travers ses yeux (touche V)';
  }
  setInterval(function(){ try { btn(); if (!showHere() && MW.g && MW.g.parent) MW.g.parent.remove(MW.g); } catch (e) {} }, 400);
  var _pcM = placeCamera; placeCamera = function(){ var r = _pcM.apply(this, arguments); try { if (typeof view !== 'undefined' && view !== 'walk' && showHere()) tick(); } catch (e) { MW.err = String(e); } return r; };
  MW.tick = tick; MW.showHere = showHere;
  document.addEventListener('keydown', function(e){ if ((e.key === 'v' || e.key === 'V') && typeof view !== 'undefined' && view === 'walk' && !/INPUT|TEXTAREA|SELECT/.test((e.target && e.target.tagName) || '')) setTp(!MW.tp); });
})();`;
