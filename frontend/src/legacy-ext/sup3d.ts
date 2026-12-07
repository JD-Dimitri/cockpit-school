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
  var cool = new THREE.Color(0.016, 0.03, 0.055), amber = new THREE.Color(1.0, 0.72, 0.38);
  function ckUpdate(){
    if (typeof CK3D === 'undefined' || !CK3D.G || !CK3D.G.visible) { S3.ckTint = 0; return; }
    var n = nightK(); S3.ckTint = n;
    if (n <= 0.02) return;
    CK3D.G.traverse(function(o){ var m = o.material; if (!m || !m.userData || !m.userData.base || !m.color) return;
      if (m.userData.emis) { m.color.copy(m.userData.base).multiplyScalar(0.92).lerp(amber, 0.12 * n); }
      else { m.color.copy(m.userData.base).multiplyScalar(1 - 0.86 * n); m.color.r += cool.r * n; m.color.g += cool.g * n; m.color.b += cool.b * n; } });
  }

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
    // hauteur du haut des écrans, en repère caméra
    var top = -1e9; scr.forEach(function(S){ tmpB.setFromObject(S.m); tmpV.set(0, tmpB.max.y, 0); top = Math.max(top, tmpB.max.y); });
    camera.updateMatrixWorld();
    CK3D.G.traverse(function(o){ if (!o.isMesh || !o.visible) return;
      tmpB.setFromObject(o); if (tmpB.isEmpty()) return; tmpB.getCenter(tmpV);
      var c = tmpV.clone().applyMatrix4(camera.matrixWorldInverse);                 // centre en repère caméra (z < 0 devant)
      var dist = Math.hypot(c.x, c.z);
      if (tmpB.max.y <= top + 0.03 && c.z < 0 && dist < 1.6 && Math.abs(c.x) < 1.1 && !(o.material && o.material.userData && o.material.userData.emis)) { o.visible = false; hid.push(o); }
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
