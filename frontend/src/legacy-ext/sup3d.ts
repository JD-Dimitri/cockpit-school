/**
 * GO_3D_SUP (raccourci ->go_3d_sup, demande de l'auteur du 07/12/2026 09:33) — implémentations 3D supplémentaires,
 * d'après la planche de références n° 2 (docs/r3di/REFERENCES_2.md, registre docs/r3di/GO_3D_SUP.md).
 *
 * Lot S1 — lumière et ambiance de nuit :
 *  - S1.2 cockpit éclairé par ses écrans : de nuit, en vue cockpit, les parois et la planche tombent presque au noir avec une
 *    teinte froide (lumière des dalles), les éléments rétroéclairés (casquette, FCU/MCP, voyants) restent lumineux, légèrement
 *    ambrés. Remplace l'atténuation uniforme d'origine, sans toucher aux formes.
 *  - S1.4 lune : disque dessiné (formes originales), placé à l'opposé du soleil, visible seulement de nuit, avec un halo léger.
 * Rien n'est supprimé : le moteur garde son calcul jour / nuit (vraie position du soleil) ; cette extension s'applique après.
 */
export const SUP3D_EXT = String.raw`(function(){
  if (window.__PS_SUP3D__ || typeof THREE === 'undefined' || typeof SKY === 'undefined' || typeof skyScene === 'undefined' || typeof placeCamera !== 'function') return;
  var S3 = window.__PS_SUP3D__ = { moon: null, ckTint: 0 };
  function nightK(){ try { return SKY.u.night.value || 0; } catch (e) { return 0; } }

  /* ---------- S1.4 : lune ---------- */
  var cv = document.createElement('canvas'); cv.width = cv.height = 128; var q = cv.getContext('2d');
  var gr = q.createRadialGradient(64, 64, 20, 64, 64, 64);
  gr.addColorStop(0, 'rgba(255,248,230,0.30)'); gr.addColorStop(0.45, 'rgba(255,248,230,0.07)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
  q.fillStyle = gr; q.fillRect(0, 0, 128, 128);
  q.beginPath(); q.arc(64, 64, 26, 0, 7); q.fillStyle = '#ebe7dc'; q.fill();
  var sd = 7; function rnd(){ sd = (sd * 16807) % 2147483647; return sd / 2147483647; }
  for (var i = 0; i < 16; i++) { var a = rnd() * 6.283, r = rnd() * 21, cr = 2 + rnd() * 6;
    q.beginPath(); q.arc(64 + Math.cos(a) * r, 64 + Math.sin(a) * r, cr, 0, 7); q.fillStyle = 'rgba(140,136,126,' + (0.18 + rnd() * 0.22).toFixed(2) + ')'; q.fill(); }
  var mm = new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(cv), transparent: true, opacity: 0, depthWrite: false, depthTest: false, fog: false });
  var moon = new THREE.Sprite(mm); moon.scale.set(3400, 3400, 1); moon.renderOrder = -8; moon.visible = false; skyScene.add(moon); S3.moon = moon;
  var dir = new THREE.Vector3();
  function moonUpdate(){
    var n = nightK(); moon.visible = n > 0.05; if (!moon.visible) return;
    var s = SKY.u.sun.value; dir.set(-s.x, 0, -s.z); if (dir.lengthSq() < 1e-6) dir.set(1, 0, 0); dir.normalize();
    dir.y = 0.62; dir.normalize();                                                   // ≈ 32° au-dessus de l'horizon, à l'opposé du soleil
    moon.position.copy(camera.position).addScaledVector(dir, 8e4); mm.opacity = Math.min(1, n * 1.1);
  }

  /* ---------- S1.2 : cockpit éclairé par ses écrans ---------- */
  /* COCKPIT-NUIT-01 (auteur, 21/12/2026 : « dans tous les cockpits, le vrai thème, les lumières du plafonnier, les voyants en mode nuit ») :
     un seul calcul d'éclairage de nuit pour les deux postes (CK3D et poste 3D détaillé), appliqué après le moteur. Sources :
     - éclairage intégré des panneaux (rétroéclairage des inscriptions), allumé dès que le poste est sous tension, de la teinte propre à
       l'appareil : blanc chaud sur Airbus, Boeing et Learjet ; rouge-orangé sur Cessna 172 et R44 ; vert compatible jumelles de vision
       nocturne sur Rafale, H125 et S-76 [ESTIMÉ d'après les photographies publiques de postes de nuit] ; réglable par OVHD INTEG LT (A320) et PANEL LT (Cessna 172, LJ60, hélicoptères) ;
     - plafonnier (DOME : OFF, DIM, BRT) : lumière chaude sur tout le poste ; de nuit, les équipages le laissent éteint ou tamisé ;
     - projecteurs de planche (FLOOD) ;
     - voyants : ANN LT sur DIM les atténue (environ 60 %) ; TEST les allume tous (logique du moteur).
     Sans courant, il ne reste que la lumière des écrans et de l'extérieur. */
  var cool = new THREE.Color(0.016, 0.03, 0.055), amber = new THREE.Color(1.0, 0.72, 0.38), warm = new THREE.Color(1.0, 0.84, 0.62), tmpC = new THREE.Color();
  var TEINTE = { a320: [1, 0.93, 0.8], a350: [1, 0.93, 0.82], a330: [1, 0.93, 0.82], b777: [1, 0.92, 0.78], lj60: [1, 0.9, 0.75], c172: [1, 0.38, 0.26], r44: [1, 0.45, 0.3], rafale: [0.55, 1, 0.62], h125: [0.55, 1, 0.62], s76: [0.55, 1, 0.62] };
  function eclairage(){ var k = typeof ACK !== 'undefined' ? ACK : '', sy = typeof SYS !== 'undefined' ? SYS : {}, pw = true; try { if (typeof hasPower === 'function') pw = !!hasPower(); } catch (e) {}
    var d = sy.dome, dome = d === 'BRT' ? 1 : d === 'DIM' ? 0.45 : 0, fl = sy.flood, flood = typeof fl === 'number' ? Math.max(0, Math.min(1, fl / 10)) : (fl === true || fl === 'ON') ? 0.7 : 0,
      integ = typeof sy.ovhInteg === 'number' ? Math.max(0, Math.min(1, sy.ovhInteg / 10)) : sy.panelLt ? ({ OFF: 0, DIM: 0.45, BRT: 1 }[sy.panelLt] ?? 0.6) : 0.6, t = TEINTE[k] || TEINTE.a320, ann = sy.annLt === 'DIM' ? 0.6 : 1;
    if (!pw) { dome = 0; flood = 0; integ = 0; }
    return { dome: dome, flood: flood, integ: integ, t: t, ann: ann, pw: pw }; }
  S3.eclairage = eclairage;
  function teinter(m, n, L){
    if (m.userData.emis) { m.color.copy(m.userData.base).multiplyScalar(0.92 * (n > 0.5 ? L.ann : 1)).lerp(amber, 0.12 * n); return; }
    var b = m.userData.base, kI = 0.22 * L.integ, kD = 0.5 * L.dome, kF = 0.3 * L.flood, base = 1 - 0.76 * n; /* 29/12/2026 19:50 : œil habitué à la nuit, le poste n'est jamais entièrement noir */
    m.color.setRGB(b.r * (base + n * (kI * L.t[0] + kD * warm.r + kF)), b.g * (base + n * (kI * L.t[1] + kD * warm.g + kF * 0.95)), b.b * (base + n * (kI * L.t[2] + kD * warm.b + kF * 0.85)));
    m.color.r += cool.r * n; m.color.g += cool.g * n; m.color.b += cool.b * n; }
  S3.teinter = teinter;
  function ckUpdate(){
    var n = nightK(), L = eclairage(), P = window.P3D && P3D.P; S3.ckTint = n; S3.lum = L;
    var ann = document.getElementById('ovh'); if (ann) { ann.classList.toggle('ps-ann-dim', n > 0.5 && L.ann < 1); ann.classList.toggle('ps-dome', n > 0.5 && L.dome > 0); ann.classList.toggle('ps-sans-courant', !L.pw); ann.style.setProperty('--ps-integ', String(L.integ)); }
    if (n <= 0.02) return;
    if (typeof CK3D !== 'undefined' && CK3D.G && CK3D.G.visible) CK3D.G.traverse(function(o){ var m = o.material; if (!m || !m.userData || !m.userData.base || !m.color) return; teinter(m, n, L); });
    if (P && P.visible) P.traverse(function(o){ var m = o.material; if (!m || !m.userData || !m.userData.base || !m.color) return; teinter(m, n, L); });
  }
  /* voyants du panneau plafond 2D en mode nuit : légendes allumées qui brillent, inscriptions éclairées selon INTEG LT, atténuation ANN LT DIM */
  var cssN = document.createElement('style');
  cssN.textContent = '#ovh.night .sw button.pbs.g .d{text-shadow:0 0 9px #3ddc84,0 0 2px #3ddc84}#ovh.night .sw button.pbs.o .d,#ovh.night .sw button.pbs .u{text-shadow:0 0 8px currentColor}'
    + '#ovh.night .sw > div,#ovh.night label,#ovh.night h4{color:rgba(255,236,205,calc(.35 + .65 * var(--ps-integ,.6)))}'
    + '#ovh.night.ps-ann-dim .sw button.pbs .d,#ovh.night.ps-ann-dim .sw button.pbs .u{filter:brightness(.6)}'
    + '#ovh.night.ps-dome{background:linear-gradient(#4a4238,#3a342c)}#ovh.ps-sans-courant .sw button.pbs .d,#ovh.ps-sans-courant .sw button.pbs .u{opacity:.25;text-shadow:none}';
  document.head.appendChild(cssN);

  /* ---------- S5.0 : le poste 3D n'est plus masqué par l'ancien cockpit simplifié ----------
     Constat (07/12/2026) : en mode « POSTE 3D », la planche simplifiée de CK3D (boîtes sous la casquette) se trouvait devant
     les vrais écrans du poste 3D (PFD, ND, ECAM…), qui restaient invisibles. On masque seulement les éléments de CK3D situés
     sous la casquette et devant le pilote ; montants, vitres, casquette et FCU restent. Tout est rétabli hors mode poste 3D. */
  var hid = [], hidKey = '', tries = 0;
  function unhide(){ hid.forEach(function(o){ o.visible = true; }); hid = []; hidKey = ''; }
  var tmpB = new THREE.Box3(), tmpV = new THREE.Vector3();
  function occlusionFix(){
    var P = window.P3D, act = !!(P && P.active && P.active()) && typeof CK3D !== 'undefined' && CK3D.G && CK3D.G.visible;
    if (!act) { if (hid.length) unhide(); return; }
    var key = (typeof A !== 'undefined' && A.k || '') + ':' + CK3D.G.children.length + ':' + (P.screens ? P.screens().length : 0);
    if (key === hidKey && (hid.length || (++tries % 30))) return; unhide(); hidKey = key;
    var scr = P.screens ? P.screens() : []; if (!scr.length) return;
    /* 25/12/2026 : calcul dans le repère du poste. Avant, il était fait en repère caméra et monde : selon la direction du regard ou l'inclinaison de l'avion à cet instant,
       la règle effaçait aussi les écrans et leurs cadres (A320 sans PFD ni ND, par intermittence). Sont masquées les pièces du poste générique placées devant les écrans ou au même niveau (la planche unie les recouvrait). */
    CK3D.G.updateMatrixWorld(true); camera.updateMatrixWorld(); var inv = CK3D.G.matrixWorld.clone().invert(), cam = camera.getWorldPosition(new THREE.Vector3()).applyMatrix4(inv), mm = new THREE.Matrix4();
    function boite(o){ if (!o.geometry.boundingBox) o.geometry.computeBoundingBox(); return tmpB.copy(o.geometry.boundingBox).applyMatrix4(mm.multiplyMatrices(inv, o.matrixWorld)); }
    var top = -1e9, pres = 1e9, ecr = scr.map(function(S){ return S.m; }); ecr.forEach(function(m){ if (!m || !m.geometry) return; m.updateWorldMatrix(true, false); boite(m).getCenter(tmpV); top = Math.max(top, tmpB.max.y); pres = Math.min(pres, cam.z - tmpV.z); });
    CK3D.G.traverse(function(o){ if (!o.isMesh || !o.visible || !o.geometry || ecr.indexOf(o) >= 0) return;
      if (o.userData.garde7 || o.name === 'fond_casquette' || /^poste_glb/.test((o.parent && o.parent.name) || '')) return;   /* cette règle effaçait boutons, molettes et fenêtres du panneau de pilote automatique */
      if (boite(o).isEmpty()) return; tmpB.getCenter(tmpV); var dz = cam.z - tmpV.z, dx = tmpV.x - cam.x, dist = Math.hypot(dx, dz);
      if (tmpB.max.y <= top + (dz > pres - 0.12 ? 0.4 : 0.03) && dz > 0 && dz < pres + 0.12 && dist < 1.6 && Math.abs(dx) < 1.1 && !(o.material && o.material.userData && o.material.userData.emis)) { o.visible = false; hid.push(o); }
    });
    S3.hidden = hid.length;
  }

  /* ---------- S1.2 bis : halo des écrans du poste 3D (la lumière des dalles déborde sur la planche, de nuit) ---------- */
  var gc = document.createElement('canvas'); gc.width = gc.height = 64; var gq = gc.getContext('2d');
  var gg = gq.createRadialGradient(32, 32, 4, 32, 32, 32); gg.addColorStop(0, 'rgba(150,190,255,0.55)'); gg.addColorStop(0.5, 'rgba(90,140,230,0.18)'); gg.addColorStop(1, 'rgba(0,0,0,0)');
  gq.fillStyle = gg; gq.fillRect(0, 0, 64, 64);
  var glowTex = new THREE.CanvasTexture(gc), glows = [];
  function glowUpdate(){
    var P = window.P3D, act = !!(P && P.active && P.active());
    var scr = act && P.screens ? P.screens() : [], n = nightK();
    glows = glows.filter(function(g){ if (!g.parent || scr.indexOf(g.userData.scr) < 0) { if (g.parent) g.parent.remove(g); return false; } return true; });
    scr.forEach(function(S){ if (S.m.userData.supGlow) return;
      var w = S.m.geometry.parameters.width || 0.2, h = S.m.geometry.parameters.height || 0.2;
      var gl = new THREE.Mesh(new THREE.PlaneGeometry(w * 1.9, h * 1.9), new THREE.MeshBasicMaterial({ map: glowTex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0 }));
      gl.position.z = -0.004; gl.renderOrder = 2; gl.userData.scr = S; S.m.add(gl); S.m.userData.supGlow = gl; glows.push(gl); });
    var on = typeof hasPower === 'function' ? hasPower() : true;
    glows.forEach(function(g){ g.material.opacity = on ? 0.55 * n : 0; g.visible = on && n > 0.05; });
  }

  var _pc = placeCamera;
  placeCamera = function(){ var r = _pc.apply(this, arguments); try { moonUpdate(); ckUpdate(); occlusionFix(); glowUpdate(); } catch (e) { S3.err = String(e); } return r; };
})();`;
