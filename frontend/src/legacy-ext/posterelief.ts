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
import GLTF from '../vendor/GLTFLoader.r128.txt';
import PA from '../../assets/modeles/poste_airbus.glb';
import PB from '../../assets/modeles/poste_boeing.glb';
import PC from '../../assets/modeles/poste_collins.glb';
/** Modèles GLB des postes, construits par tools/blender/poste_casquette.py (originaux, chanfreinés) ; lus par le moteur via window.parent. */
export const POSTE_DATA_OBJ = { gltf: GLTF, glb: { airbus: PA, boeing: PB, collins: PC } };

export const POSTERELIEF_EXT = String.raw`(function(){ if (window.__PS_RELIEF__ || typeof THREE === 'undefined') return;
var T = THREE, R = window.__PS_RELIEF__ = { n: 0, err: '' };
/* teintes relevées sur les photothèques (moyenne de zones de panneau non éclairées) [OBSERVÉ] */
var COL = { airbus: '#8b99a7', boeing: '#6a6157', collins: '#3d4146' };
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
/* ---------- casquette et panneau de pilote automatique en GLB (tools/blender/poste_casquette.py) ----------
   Remplace la casquette en boîte et le bandeau FCU / MCP peint aux valeurs FIGÉES (250 · 270 · 35000 · −1000, décoratif) par un modèle
   en volume dont les fenêtres affichent les valeurs RÉELLES du pilote automatique (AP.spd, AP.hdg, AP.alt, AP.vs), 4 fois par seconde. */
var GL = { st: 0, tpl: {} }, FEN = [];
function b64(s){ var bin = atob(s), u = new Uint8Array(bin.length); for (var i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i); return u.buffer; }
/* bibliothèque livrée avec le site (GLTFLoader, SkeletonUtils) : balise script ordinaire, sans eval */ function SCR(t){ var e = document.createElement('script'); e.textContent = t; document.head.appendChild(e); e.remove(); }
/* modèle 3D : adresse d'un fichier (site découpé) ou contenu en base64 (version autonome) */ function OCT(s){ return /\.glb$/.test(s) ? fetch(s).then(function(r){ if (!r.ok) throw new Error('modèle 3D ' + r.status); return r.arrayBuffer(); }) : Promise.resolve(b64(s)); }
function charger(fam, cb){ if (GL.tpl[fam]) return cb(GL.tpl[fam]); var DD = null; try { DD = window.__PS_POSTE_DATA__ || (window.parent && window.parent.__PS_POSTE_DATA__); } catch (e) {} if (!DD || !DD.glb[fam]) return;
  if (!T.GLTFLoader) SCR(DD.gltf); var ko = function(e){ R.err = 'GLB ' + fam + ' ' + e; }; OCT(DD.glb[fam]).then(function(b){ new T.GLTFLoader().parse(b, '', function(g){ GL.tpl[fam] = g.scene; cb(g.scene); }, ko); }, ko); }
var LARG = { airbus: 2.4, boeing: 2.6, collins: 1.6 };
function afficheur(mesh, cle){ var c = document.createElement('canvas'); c.width = 256; c.height = 80; var t = new T.CanvasTexture(c); t.anisotropy = 8; t.flipY = false; /* coordonnées glTF : sans cela les chiffres étaient à l'envers */ mesh.material = new T.MeshBasicMaterial({ map: t }); FEN.push({ c: c, t: t, k: cle, v: null }); }
function valeur(k){ try { if (k === 'spd') return SYS && SYS.spdMach ? (S.mach || 0).toFixed(2).replace(/^0/, '') : String(Math.round(AP.spd || 0)); if (k === 'hdg') return String(Math.round(((AP.hdg || 0) % 360 + 360) % 360)).padStart(3, '0'); if (k === 'alt') return String(Math.round(AP.alt || 0)).padStart(5, '0'); if (k === 'vs') { var v = Math.round((AP.vs || 0) / 100) * 100; return (v > 0 ? '+' : v < 0 ? '−' : ' ') + String(Math.abs(v)).padStart(4, '0'); } } catch (e) {} return '----'; }
function majFen(){ var on = typeof hasPower !== 'function' || hasPower(); FEN.forEach(function(f){ var v = on ? valeur(f.k) : ''; if (v === f.v) return; f.v = v; var g = f.c.getContext('2d'); g.fillStyle = '#060606'; g.fillRect(0, 0, 256, 80); if (v) { g.fillStyle = '#ffb02e'; g.font = 'bold 56px "DejaVu Sans Mono", monospace'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(v, 128, 42); } f.t.needsUpdate = true; }); }
setInterval(function(){ try { if (FEN.length) majFen(); } catch (e) {} }, 250);
function casquetteGLB(){ var D = P3D.DATA[ACK]; if (!D || !window.CK3D || !CK3D.G || !CK3D.G.children.length) return; var g0 = CK3D.G.children[0]; if (g0.userData.glb === ACK) return; var fam = ACK === 's76' ? 'collins' : D.fam; if (!LARG[fam]) return;
  g0.userData.glb = ACK; charger(fam, function(tpl){ try { if (g0.userData.glbFait === ACK) return; g0.userData.glbFait = ACK;
    var air = /^(a320|a330|a350|b777)$/.test(ACK), W = ACK === 'b777' ? 1.45 : ACK === 'a350' || ACK === 'a330' ? 1.4 : ACK === 'a320' ? 1.3 : ACK === 's76' ? 0.95 : 0.85, gz = ACK === 'lj60' ? -0.78 : -0.95, cx = -A.eye[0];
    /* l'ancienne casquette (boîte 2W × 0,10) et le bandeau FCU peint (0,09 × 0,02) sont masqués, pas supprimés */
    g0.traverse(function(o){ var p = o.geometry && o.geometry.parameters; if (!o.isMesh || !p) return; if ((Math.abs(p.width - 2 * W) < 1e-3 && Math.abs(p.height - 0.10) < 1e-3) || (Math.abs(p.height - 0.09) < 1e-3 && Math.abs(p.depth - 0.02) < 1e-3)) { o.visible = false; o.userData.remplaceGLB = 1; } });
    /* fond entre la casquette et la planche : sans lui, on voyait le paysage par la fente, et entre la planche et la paroi (25/12/2026) */
    var fd = new T.Mesh(new T.BoxGeometry(2 * W + 0.1, 1.15, 0.02), new T.MeshBasicMaterial({ color: 0x141414 })); fd.position.set(cx, -0.815, D.z - 0.09); fd.name = 'fond_casquette'; g0.add(fd);
    var m = tpl.clone(true); m.position.set(cx, -0.268, gz + 0.031); m.name = 'poste_glb_' + fam;
    m.traverse(function(o){ if (o.name === 'casquette') o.scale.x = 2 * W / LARG[fam]; if (/^fen_(spd|hdg|alt|vs)$/.test(o.name)) afficheur(o, o.name.slice(4)); if (o.isMesh && o.material && o.material.isMeshStandardMaterial) { o.material = o.material.clone(); o.material.envMapIntensity = 0.6; var hs = {}; o.material.color.getHSL(hs); if (hs.l < 0.2 && hs.s < 0.35) o.material.color.offsetHSL(0, 0, 0.055); } });
    FEN = FEN.filter(function(f){ return f.t; }); g0.add(m); R.glb = (R.glb || 0) + 1; majFen(); } catch (e) { R.err = String(e && e.stack || e); } }); }
/* désactivé le 23/12/2026 (boutons, molettes et fenêtres absents) : la cause était sup3d.ts › occlusionFix, qui masquait ces pièces ; corrigé le 25/12/2026 */
R.glbOn = true;
setInterval(function(){ try { if (R.glbOn && typeof ACK !== 'undefined' && window.P3D && P3D.DATA && typeof view   /* aussi avec les écrans 2D : le bandeau peint « 250 · 270 · 35000 · −1000 » ne doit plus jamais apparaître (auteur, 25/12/2026 12:57) */ !== 'undefined' && view === 'ck') { casquetteGLB(); } } catch (e) { R.err = String(e && e.stack || e); } }, 500);
setInterval(function(){ try { if (!teintes()) return; if (typeof ACK === 'undefined' || !window.P3D || !P3D.P || !P3D.P.visible) return; ajouter(); } catch (er) { R.err = String(er && er.stack || er); } }, 400);
})();`;
