/**
 * GO_3D_SUP — LOT S6 « Cabine » (->go_ss_aut, 07/12/2026).
 *
 * S6.1 Éclairage d'ambiance selon la phase, comme en ligne : plein blanc à l'embarquement ; tamisé (bleuté) au roulage, au
 *      décollage et à l'atterrissage de nuit (procédure : les yeux s'habituent à l'obscurité en cas d'évacuation) ; de nuit en
 *      croisière, éclairage d'ambiance tamisé, à peine lavande sur A350 et B777, à peine ambré sur les autres (19/12/2026 : la cabine
 *      n'est plus peinte en violet) ; plein jour sinon.
 *      Bandeaux lumineux le long des coffres à bagages, de la couleur de l'ambiance.
 * S6.2 Consignes « ceinture » et « non-fumeur » au-dessus des rangées, allumées selon les interrupteurs du poste (SIGNS) ;
 *      liseuses allumées au-dessus d'environ un passager sur cinq de nuit en croisière (cône de lumière).
 * Transitions douces. Rien n'est retiré : l'éclairage du moteur est seulement teinté par-dessus.
 */
export const CABINELUM_EXT = String.raw`(function(){
  if (window.__PS_CABLUM__ || typeof THREE === 'undefined' || !window.CABIN || typeof placeCamera !== 'function') return;
  var T = THREE, CL = window.__PS_CABLUM__ = { mode: '', tint: new T.Color(1, 1, 1), sig: '', strips: [], signs: [], reads: [], err: '' };
  var cur = new T.Color(1, 1, 1);
  function phase(){
    var night = (typeof SKY !== 'undefined' && SKY.u && SKY.u.night) ? SKY.u.night.value : 0;
    var agl = 0; try { agl = (S.alt - elevAt(S.lat, S.lon)) / FT; } catch (e) {}
    var engines = !!(S.eng && (S.eng[0] || S.eng[1]));
    if (S.onGround && (S.V || 0) < 2 && !engines) return { mode: 'embarquement', c: [1, 1, 0.96], night: night };
    /* 29/12/2026 21:36 (auteur : « l'avion ne doit pas être éclairé en permanence ; la nuit, les passagers font le noir ») : après le service, l'équipage éteint ; il rallume une heure avant l'arrivée. De jour, sur un vol long, la cabine est tamisée entre les repas. */
    var NC = window.__PS_NUITC__, F = NC && NC.force || '', svc = !!(window.__PS_VIE__ && __PS_VIE__.svc), V = null, reste = 9; try { V = __PS_SIEGES__.vol(); reste = V.v > 200 ? V.reste / V.v : 9; } catch (e) {} var long = false; try { long = __PS_INTER__.plan().h >= 6; } catch (e) {}
    if (F === 'plein') return { mode: 'jour', c: [0.96, 0.96, 0.95], night: night }; if (F === 'tamise') return { mode: 'ambiance', c: [0.50, 0.49, 0.55], night: night }; if (F === 'nuit') return { mode: 'nuit', c: [0.135, 0.14, 0.19], night: night };
    if (!S.onGround && agl >= 10000 && !svc && reste > 1.1) { if (night > 0.35) return { mode: 'nuit', c: [0.135, 0.14, 0.19], night: night }; if (long) return { mode: 'ambiance', c: [0.60, 0.59, 0.63], night: night }; }
    if (night > 0.35 && (S.onGround || agl < 10000)) return { mode: 'tamise', c: [0.36, 0.4, 0.52], night: night };
    if (night > 0.35) { var purple = /a350|a330|b777/.test(ACK); return { mode: 'ambiance', c: purple ? [0.52, 0.50, 0.60] : [0.60, 0.54, 0.46], night: night }; }   /* 19/12/2026 (consigne : « ne pas appliquer systématiquement une couleur violette à toute la cabine ») : lumière tamisée à peine teintée ; l'accent coloré reste sur les bandeaux */
    return { mode: 'jour', c: [0.94, 0.94, 0.93], night: night };
  }
  function signTex(on){ var c = document.createElement('canvas'); c.width = 128; c.height = 48; var g = c.getContext('2d');
    g.fillStyle = '#353330'; g.fillRect(0, 0, 128, 48); g.fillStyle = on ? '#f4f6f8' : '#4a4f56';
    g.font = '700 26px Inter,sans-serif'; g.textAlign = 'center'; g.fillText('🚭', 34, 34); g.fillText('🔒', 94, 34);
    g.strokeStyle = on ? '#f4f6f8' : '#4a4f56'; g.lineWidth = 2; g.strokeRect(4, 4, 120, 40); return new T.CanvasTexture(c); }
  var TEX_ON = signTex(true), TEX_OFF = signTex(false);
  var spotTex = (function(){ var c = document.createElement('canvas'); c.width = c.height = 64; var g = c.getContext('2d'), gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    gr.addColorStop(0, 'rgba(255,240,200,1)'); gr.addColorStop(0.3, 'rgba(255,230,180,.5)'); gr.addColorStop(1, 'rgba(255,230,180,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); return new T.CanvasTexture(c); })();
  function build(){
    [CL.strips, CL.signs, CL.reads].forEach(function(L){ L.forEach(function(o){ if (o.parent) o.parent.remove(o); }); });
    CL.strips = []; CL.signs = []; CL.reads = [];
    var C = CABIN.cam && CABIN.cam(); if (!C || !C.rows) return; var G = CABIN.G, floor = C.y - 1.62, top = C.y + 0.42, half = (C.w || 3) / 2;
    if (C.w < 1.6) return;                                    // petites cabines (hélicoptères, Learjet) : pas de bandeau ni de consignes par rangée
    [-1, 1].forEach(function(sd){ var len = Math.abs(C.zmax - C.zmin) + 2, m = new T.Mesh(new T.BoxGeometry(0.03, 0.02, len), new T.MeshBasicMaterial({ color: 0xffffff }));
      var GE = window.__PS_GEO__, gp = GE && GE.P[ACK]; if (gp && gp.bins) m.position.set(sd * (GE.binX(ACK, GE.H) + 0.12), floor + GE.H - 0.135, (C.zmin + C.zmax) / 2); else m.position.set(C.x + sd * (half - 0.55), top, (C.zmin + C.zmax) / 2);   /* gorge lumineuse au-dessus des coffres */ G.add(m); CL.strips.push(m); });
    C.rows.forEach(function(r, i){ if (i % 2) return; [-1, 1].forEach(function(sd){ var s = new T.Mesh(new T.PlaneGeometry(0.16, 0.06), new T.MeshBasicMaterial({ map: TEX_OFF, side: T.DoubleSide }));
      var GE = window.__PS_GEO__, gp = GE && GE.P[ACK]; if (gp && gp.bins) s.position.set(sd * (GE.binX(ACK, GE.H) + 0.2), floor + GE.H - 0.64, r.z); else if (gp) s.position.set(C.x + sd * (half * 0.45), floor + GE.ceilingY(ACK, C.x + sd * half * 0.45) - 0.05, r.z); else s.position.set(C.x + sd * (half * 0.45), top - 0.12, r.z); s.rotation.x = -Math.PI / 2 + 0.5; G.add(s); CL.signs.push(s); }); });
    var CB = window.__PS_CAB2__, seats = CB && CB.seats && CB.seats.seats; if (seats && seats.length) {
      var rnd = 13; seats.forEach(function(st){ rnd = (rnd * 9301 + 49297) % 233280; if (rnd / 233280 > 0.10) return;
        var sp = new T.Sprite(new T.SpriteMaterial({ map: spotTex, transparent: true, depthWrite: false, blending: T.AdditiveBlending })); sp.scale.setScalar(0.18); var GE = window.__PS_GEO__, gp = GE && GE.P[ACK], ly = gp ? (gp.bins && Math.abs(st.x) > GE.binX(ACK, GE.H) ? GE.H - 0.62 : gp.mid && Math.abs(st.x) < 0.8 ? GE.H - 0.5 : GE.ceilingY(ACK, st.x) - 0.03) + floor : top - 0.05; sp.position.set(st.x, ly, st.z + 0.25);
        var cg = new T.ConeGeometry(0.28, 0.95, 16, 1, true); cg.translate(0, -0.475, 0);
        var cone = new T.Mesh(cg, new T.MeshBasicMaterial({ color: 0xfff0c8, transparent: true, opacity: 0.028, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide })); cone.position.copy(sp.position);
        var grp = new T.Group(); grp.add(sp); grp.add(cone); grp.visible = false; G.add(grp); CL.reads.push(grp); }); }
  }
  var _pc = placeCamera;
  placeCamera = function(){
    _pc.apply(this, arguments);
    try {
      if (typeof view === 'undefined' || view !== 'cab' || !CABIN.G.visible) return;
      var sig = (typeof ACK !== 'undefined' ? ACK : '') + ':' + CABIN.G.children.length + ':' + !!(window.__PS_CAB2__ && __PS_CAB2__.seats);
      if (sig !== CL.sig) { CL.sig = sig; build(); CL.sig = (typeof ACK !== 'undefined' ? ACK : '') + ':' + CABIN.G.children.length + ':' + !!(window.__PS_CAB2__ && __PS_CAB2__.seats); }
      var ph = phase(); CL.mode = ph.mode; CL.tint.setRGB(ph.c[0], ph.c[1], ph.c[2]); var tc = performance.now(), dc = Math.min(1, (tc - (CL.tc || tc)) / 1000); CL.tc = tc; cur.lerp(CL.tint, 1 - Math.exp(-dc / 1.1)); /* fondu réglé sur le temps, pas sur le nombre d'images */
      /* personnes, sièges et objets éclairés par la scène : le soleil ne traverse pas le toit, ils suivent la lumière de la cabine */ var lu = cur.r * 0.3 + cur.g * 0.5 + cur.b * 0.2; CL.lu = lu; sunL.intensity = 0.06 + 0.30 * lu; scene.children.forEach(function(q){ if (q.isHemisphereLight) q.intensity = 0.10 + 0.86 * lu; });
      CABIN.G.traverse(function(o0){ if (!o0.isMesh || !o0.material) return; (Array.isArray(o0.material) ? o0.material : [o0.material]).forEach(function(m){ var o = o0;
        if (CL.strips.indexOf(o) >= 0 || CL.signs.indexOf(o) >= 0) return;
        if (o.isSkinnedMesh || !m.color || m.blending === T.AdditiveBlending || o.parent && o.parent.isSprite) return;   // personnages : éclairés par la scène
        if (m.userData && m.userData.win || !m.isMeshBasicMaterial || o.name === 'ps-ecrans') return; var kz = m.userData && m.userData.clK || 1; if (CL.mode === 'nuit' && m.userData && m.userData.emis) kz = 3.2; /* voyants et bandes au sol : visibles dans le noir, sans éblouir */
        if (m.__clFrame === CL.frame) return; m.__clFrame = CL.frame;
        if (m.userData && m.userData.base) { if (m.__clLast && m.color.equals(m.__clLast)) m.color.copy(m.__clPre); m.__clPre = m.color.clone(); m.color.multiply(cur).multiplyScalar(kz); m.__clLast = m.color.clone(); }   // matières du moteur : teinte posée par-dessus la couleur de l'image ; si le moteur ne l'a pas recalculée, on repart de la valeur d'avant teinte (sinon la teinte s'accumulait : parois virées au jaune, 18/12/2026)
        else { if (!m.userData.__clBase) m.userData.__clBase = m.color.clone(); m.color.copy(m.userData.__clBase).multiply(cur).multiplyScalar(kz); m.color.r = Math.min(1, m.color.r); m.color.g = Math.min(1, m.color.g); m.color.b = Math.min(1, m.color.b); } }); });   // matières ajoutées (sièges, coffres…) : couleur d'origine mémorisée
      CL.frame = (CL.frame || 0) + 1;
      var stripOn = ph.mode === 'ambiance' || ph.mode === 'tamise' || ph.mode === 'nuit';
      CL.strips.forEach(function(s){ s.visible = true; s.material.color.copy(stripOn ? cur.clone().multiplyScalar(1.6) : new T.Color(0.95, 0.95, 0.92)); });
      var belts = SYS.belts === 'ON' || SYS.belts === true || SYS.belts === 'AUTO', smk = SYS.nosmk && SYS.nosmk !== 'OFF';
      CL.signs.forEach(function(s){ var t = (belts || smk) ? TEX_ON : TEX_OFF; if (s.material.map !== t) { s.material.map = t; s.material.needsUpdate = true; } });
      CL.belts = belts; var rd = ph.mode === 'nuit' || ph.mode === 'ambiance' && ph.night > 0.35; CL.reads.forEach(function(r){ r.visible = rd; });
    } catch (e) { if (!CL.err) CL.err = String(e && e.message || e); }
  };
})();`;
