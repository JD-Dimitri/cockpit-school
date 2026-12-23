/**
 * Relief des postes de pilotage à écrans (GO_COCKPIT_3D_REALISM_TOTAL, GO_COCKPIT_3D_GEOMETRY_CORRECTION, GO_REALISTIC_SHAPES, GEN), 23/12/2026.
 *
 * Constat (comparaison avec la photothèque, photo A320 EC-KNM Curimedia CC BY 2.0) : la planche était un plan unique peint, les écrans
 * des plans collés dessus, tout en matériaux NON éclairés (MeshBasicMaterial) : aucun volume, aucune ombre, teinte trop sombre.
 * Ce module ajoute, pour TOUS les postes à écrans (A320, A330, A350, 777, Learjet 60), des pièces en volume, éclairées :
 *  - un encadrement biseauté en relief autour de chaque écran (cadre extrudé, chanfrein) ;
 *  - quatre molettes de luminosité par écran ;
 *  - des vis de fixation des panneaux ;
 *  - les instruments de secours en boîtiers cylindriques avec vitre ;
 *  - deux boîtiers MCDU / CDU en volume sur le pédestal, clavier en touches réelles (instanciées).
 * Teinte de planche par famille, relevée sur les photos de référence : Airbus gris-bleu clair, Boeing gris-brun, Collins gris anthracite.
 * Ce n'est PAS la reconstruction complète demandée : géométrie de base de la planche, casquette, FCU, montants et consoles restent à refaire.
 */
export const POSTERELIEF_EXT = String.raw`(function(){ if (window.__PS_RELIEF__ || typeof THREE === 'undefined') return;
var T = THREE, R = window.__PS_RELIEF__ = { n: 0, err: '' };
/* teintes relevées sur les photothèques (moyenne de zones de panneau non éclairées) [OBSERVÉ] */
var COL = { airbus: '#8b99a7', boeing: '#4d4843', collins: '#3d4146' };
function teintes(){ try { var D = window.P3D && P3D.DATA; if (!D) return false; var ch = false; Object.keys(D).forEach(function(k){ var c = COL[D[k].fam]; if (c && !D[k].colOrig) { D[k].colOrig = D[k].col; D[k].col = c; ch = true; } });
  /* planche déjà construite avec l'ancienne teinte : reconstruction (une seule fois) */ if (ch && P3D.P && P3D.P.children.length && typeof ACK !== 'undefined') P3D.build(ACK); return true; } catch (e) { return false; } }
var lam = {}; function L(c, opt){ var k = c + (opt ? JSON.stringify(opt) : ''); return lam[k] || (lam[k] = new T.MeshStandardMaterial(Object.assign({ color: c, roughness: 0.62, metalness: 0.15 }, opt || {}))); }
/* cadre biseauté : anneau rectangulaire arrondi, extrudé */
function cadre(w, h, b, r, d){ var s = new T.Shape(), x0 = -w / 2 - b, y0 = -h / 2 - b, W = w + 2 * b, H = h + 2 * b;
  s.moveTo(x0 + r, y0); s.lineTo(x0 + W - r, y0); s.quadraticCurveTo(x0 + W, y0, x0 + W, y0 + r); s.lineTo(x0 + W, y0 + H - r); s.quadraticCurveTo(x0 + W, y0 + H, x0 + W - r, y0 + H);
  s.lineTo(x0 + r, y0 + H); s.quadraticCurveTo(x0, y0 + H, x0, y0 + H - r); s.lineTo(x0, y0 + r); s.quadraticCurveTo(x0, y0, x0 + r, y0);
  var hole = new T.Path(); hole.moveTo(-w / 2, -h / 2); hole.lineTo(w / 2, -h / 2); hole.lineTo(w / 2, h / 2); hole.lineTo(-w / 2, h / 2); hole.lineTo(-w / 2, -h / 2); s.holes.push(hole);
  return new T.ExtrudeGeometry(s, { depth: d, bevelEnabled: true, bevelThickness: 0.004, bevelSize: 0.004, bevelSegments: 2, curveSegments: 6 }); }
function molette(r, l, col){ var m = new T.Mesh(new T.CylinderGeometry(r, r * 1.08, l, 20), L(col || 0x2a2c2f, { roughness: 0.5 })); m.rotation.x = Math.PI / 2; return m; }
function vis(g, x, y, z){ var v = new T.Mesh(new T.CylinderGeometry(0.0045, 0.0045, 0.003, 10), L(0xb9c0c7, { metalness: 0.6, roughness: 0.35 })); v.rotation.x = Math.PI / 2; v.position.set(x, y, z); g.add(v); }
function ajouter(){ var D = P3D.DATA[ACK]; if (!D || !D.scr || !P3D.P.children.length) return; var g0 = P3D.P.children[0]; if (g0.userData.relief === ACK) return; g0.userData.relief = ACK;
  var e = A.eye, cx = -e[0], z = D.z, fw = D.face[0], yt = D.face[1], yb = D.face[2], famc = D.fam === 'boeing' ? 0x2b2724 : 0x24262a, g = new T.Group(); g.name = 'relief'; g0.add(g);
  /* écrans : cadre en relief, molettes */
  D.scr.forEach(function(s){ var dx = s[1], yy = s[2] == null ? D.y : s[2], w = D.w || D.s, h = D.h || D.s, zz = z + 0.008 - (yy - (yt + yb) / 2) * Math.tan(0.1);
    var sg = new T.Group(); sg.position.set(cx + dx, yy, zz); sg.rotation.x = -0.1; g.add(sg);
    var f = new T.Mesh(cadre(w, h, 0.018, 0.012, 0.018), L(famc, { roughness: 0.7 })); f.position.z = -0.006; sg.add(f);
    for (var i = 0; i < 4; i++) { var m = molette(0.007, 0.012); m.position.set(-w / 2 + 0.03 + i * (w - 0.06) / 3, -h / 2 - 0.03, 0.012); sg.add(m); }
    vis(sg, -w / 2 - 0.03, h / 2 + 0.03, 0.002); vis(sg, w / 2 + 0.03, h / 2 + 0.03, 0.002); vis(sg, -w / 2 - 0.03, -h / 2 - 0.05, 0.002); vis(sg, w / 2 + 0.03, -h / 2 - 0.05, 0.002); R.n++; });
  /* instruments de secours : boîtiers cylindriques en retrait, vitre */
  if (D.stby != null) { var sb = new T.Group(); sb.position.set(cx + D.stby, -0.66, z + 0.012); sb.rotation.x = -0.1; g.add(sb);
    [[0, 0.04], [-0.12, 0.034]].forEach(function(p){ var c = new T.Mesh(new T.CylinderGeometry(p[1] + 0.008, p[1] + 0.008, 0.03, 28, 1, true), L(0x18191b)); c.rotation.x = Math.PI / 2; c.position.set(p[0], 0, 0.0); sb.add(c);
      var v = new T.Mesh(new T.CircleGeometry(p[1], 28), new T.MeshStandardMaterial({ color: 0xffffff, transparent: true, opacity: 0.12, roughness: 0.05, metalness: 0.4 })); v.position.set(p[0], 0, 0.016); sb.add(v); R.n++; }); }
  /* boîtiers MCDU / CDU en volume sur le pédestal */
  if (D.fam === 'airbus' || D.fam === 'boeing') [-1, 1].forEach(function(sd){ var b = new T.Group(); b.position.set(cx + sd * 0.115, -0.655, z + 0.33); b.rotation.x = -Math.PI / 2 + 0.35; g.add(b);
    var corps = new T.Mesh(new T.BoxGeometry(0.2, 0.25, 0.04), L(D.fam === 'boeing' ? 0x3a3631 : 0x5b6672)); b.add(corps);
    var ecr = new T.Mesh(new T.PlaneGeometry(0.15, 0.095), new T.MeshBasicMaterial({ color: 0x0c1a0f })); ecr.position.set(0, 0.06, 0.0205); b.add(ecr);
    var cad = new T.Mesh(cadre(0.15, 0.095, 0.008, 0.005, 0.008), L(0x1d1f22)); cad.position.set(0, 0.06, 0.016); b.add(cad);
    var key = new T.BoxGeometry(0.016, 0.011, 0.006), n = 0, inst = new T.InstancedMesh(key, L(0x2f3236, { roughness: 0.55 }), 60), mtx = new T.Matrix4();
    for (var r = 0; r < 5; r++) for (var c = 0; c < 6; c++) { mtx.makeTranslation(-0.065 + c * 0.026, -0.015 - r * 0.02, 0.023); inst.setMatrixAt(n++, mtx); }
    for (var j = 0; j < 6; j++) { mtx.makeTranslation(-0.088, 0.093 - j * 0.0125, 0.023); inst.setMatrixAt(n++, mtx); mtx.makeTranslation(0.088, 0.093 - j * 0.0125, 0.023); inst.setMatrixAt(n++, mtx); }   // touches de sélection de ligne (LSK) 1 à 6
    inst.count = n; b.add(inst); R.n++; });
  /* vis des panneaux de la planche */
  var pv = new T.Group(); pv.position.set(cx, (yt + yb) / 2, z + 0.004); pv.rotation.x = -0.1; g.add(pv); [-0.5, -0.25, 0, 0.25, 0.5].forEach(function(f){ vis(pv, f * fw * 0.96, (yt - yb) / 2 - 0.012, 0); vis(pv, f * fw * 0.96, -(yt - yb) / 2 + 0.012, 0); });
}
setInterval(function(){ try { if (!teintes()) return; if (typeof ACK === 'undefined' || !window.P3D || !P3D.P || !P3D.P.visible) return; ajouter(); } catch (er) { R.err = String(er && er.stack || er); } }, 400);
})();`;
