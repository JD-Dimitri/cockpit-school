/** Détails 3D extérieurs des avions (demande de l'auteur du 05/12/2026 22:16 : « ON AUGMENTE LES DETAILS 3D EXTÉRIEUR INTÉRIEUR
 *  DE L'AVION »). Ajoutés sur le modèle de chaque avion, posés sur sa surface par lancer de rayons (aucune cote inventée) :
 *  antennes VHF et balise en lame sur le dos et sous le ventre, sondes Pitot de part et d'autre du nez, carénages des rails de volets sous l'aile (A320, A350, B777),
 *  déperditeurs d'électricité statique au bord de fuite des ailes. Positions [ESTIMÉ] d'après la disposition générale de ces
 *  avions ; pas de marque réelle. Hélicoptères et Cessna : antennes seulement. */
export const EXT_EXT = String.raw`(function(){
if (window.__PS_EXTD__ || typeof setModel !== 'function') return;
var X = window.__PS_EXTD__ = { n: 0 };
var T = THREE, ray = new T.Raycaster();
function meshes(g){ var L = []; g.traverse(function(o){ if (o.isMesh && o.visible !== false && !(o.userData && o.userData.det)) L.push(o); }); return L; }
function hit(L, o, d){ ray.set(o, d); var h = ray.intersectObjects(L, false); return h.length ? h[0] : null; }
function add(g, obj){ obj.userData.det = 1; g.add(obj); X.n++; return obj; }
function decorate(M){
  if (!M || M.userData.detDone) return; M.userData.detDone = 1;
  M.updateMatrixWorld(true); var inv = new T.Matrix4().copy(M.matrixWorld).invert();
  var q0 = M.quaternion.clone(), p0 = M.position.clone(); M.quaternion.identity(); M.position.set(0, 0, 0); M.updateMatrixWorld(true);   // travail dans le repère du modèle
  try {
    var L = meshes(M), bb = new T.Box3().setFromObject(M), len = bb.max.z - bb.min.z, z0 = bb.min.z, D = new T.Group(); D.name = 'details-ext'; D.userData.det = 1;
    var fw = A.kind === 'fw', big = /a320|a350|a330|b777/.test(ACK), jet = big || ACK === 'lj60';
    var dark = new T.MeshLambertMaterial({ color: 0x2a2f35 }), metal = new T.MeshLambertMaterial({ color: 0xb9c0c7 }), white = new T.MeshLambertMaterial({ color: 0xe9edf1 });
    var line = new T.LineBasicMaterial({ color: 0x5d6670 });
    // dessus / dessous du fuselage à une abscisse donnée
    function top(z){ var h = hit(L, new T.Vector3(0, bb.max.y + 5, z), new T.Vector3(0, -1, 0)); return h ? h.point.y : null; }
    function bot(z){ var h = hit(L, new T.Vector3(0, bb.min.y - 5, z), new T.Vector3(0, 1, 0)); return h ? h.point.y : null; }
    function side(z, y, s){ var h = hit(L, new T.Vector3(s * (bb.max.x + 5), y, z), new T.Vector3(-s, 0, 0)); return h ? h.point.x : null; }
    var sc = fw ? Math.max(0.5, len / 38) : 0.5;
    // antennes en lame (dos et ventre)
    (fw ? [0.28, 0.45, 0.62] : [0.45]).forEach(function(f, i){ var z = z0 + f * len, y = top(z); if (y == null) return;
      var b = add(D, new T.Mesh(new T.BoxGeometry(0.04 * sc, 0.28 * sc, 0.32 * sc), i === 1 ? white : dark)); b.position.set(0, y + 0.13 * sc, z); b.rotation.x = 0.35; });
    [0.35, 0.55].forEach(function(f){ var z = z0 + f * len, y = bot(z); if (y == null || y > -0.2) return;
      var b = add(D, new T.Mesh(new T.BoxGeometry(0.04 * sc, 0.22 * sc, 0.26 * sc), dark)); b.position.set(0, y - 0.1 * sc, z); b.rotation.x = -0.35; });
    if (fw) {
      // sondes Pitot : de part et d'autre du nez, un peu sous l'axe
      var zp = z0 + (big ? 0.1 : 0.13) * len, ty = top(zp), by = bot(zp), yc = ty != null && by != null ? (ty + by) / 2 - (ty - by) * 0.12 : 0;
      [-1, 1].forEach(function(s){ var x = side(zp, yc, s); if (x == null) return;
        var p = add(D, new T.Mesh(new T.CylinderGeometry(0.012 * sc, 0.018 * sc, 0.32 * sc, 8), metal)); p.rotation.z = Math.PI / 2; p.rotation.y = s * 0.35; p.position.set(x + s * 0.13 * sc, yc, zp - 0.04); });
      // (les portes sont déjà dessinées par les modèles conformes : pas de contour ajouté)
      // carénages des rails de volets sous l'aile (avions de ligne) et déperditeurs d'électricité statique au bord de fuite
      if (big || ACK === 'lj60') { var half = (bb.max.x - bb.min.x) / 2;
        (big ? [0.22, 0.36, 0.5, 0.64] : []).concat([0.9, 0.96]).forEach(function(f){ [-1, 1].forEach(function(s){ var x = s * half * f, zte = null, yl = null;
          for (var z = bb.max.z; z > bb.min.z; z -= 0.25) { var h2 = hit(L, new T.Vector3(x, bb.min.y - 5, z), new T.Vector3(0, 1, 0)); if (h2 && Math.abs(h2.point.x - x) < 0.5 && h2.point.y > bb.min.y + 0.3) { zte = z; yl = h2.point.y; break; } }
          if (zte == null) return;
          if (f < 0.8) { var c = add(D, new T.Mesh(new T.SphereGeometry(0.5, 14, 8), white)); c.scale.set(0.32 * sc, 0.34 * sc, 2.6 * sc); c.position.set(x, yl - 0.1 * sc, zte - 0.2 * sc); }
          else { var w2 = add(D, new T.Mesh(new T.CylinderGeometry(0.008, 0.008, 0.45 * sc, 5), dark)); w2.rotation.x = Math.PI / 2; w2.position.set(x, yl + 0.04, zte + 0.2 * sc); } }); }); }
    }
    M.add(D); X.last = { n: D.children.length, len: len };
  } catch (e) { X.err = String(e); }
  M.quaternion.copy(q0); M.position.copy(p0); M.updateMatrixWorld(true);
}
var sm0 = setModel; setModel = function(){ var r = sm0.apply(this, arguments); try { decorate(MODEL); } catch (e) {} return r; };
try { if (typeof MODEL !== 'undefined' && MODEL) decorate(MODEL); } catch (e) {}
X.decorate = decorate;
})();`;
