"""Véhicules de secours (auteur, 27/12/2026 22:36 : « l'apparence de ces véhicules sont juste des rectangles, donc à modifier ») : modèles ORIGINAUX
construits dans Blender (module bpy), sans marque ni modèle réel copié. Cotes courantes [ESTIMÉ] :
  fourgon    : fourgon pompe-tonne de ville, 7,6 × 2,5 × 3,2 m, cabine double, rideaux, échelle, dévidoir
  mousse     : véhicule d'aérodrome à mousse, 11 × 3,0 × 3,6 m, trois essieux, canon sur le toit
  ambulance  : fourgon tôlé rehaussé, 5,9 × 2,05 × 2,6 m
  police     : berline break, 4,7 × 1,85 × 1,6 m
Repère : avant vers +Y (−Z dans le simulateur), sol en Z = 0. Objets nommés « gyro_* » : feux animés ; « porte_* » : portes qui s'ouvrent (pivot à la charnière).
Usage : python3 tools/blender/vehicules_secours.py [sortie]"""
import math, os, sys
import bpy, bmesh
from mathutils import Vector

OUT = sys.argv[1] if len(sys.argv) > 1 else os.path.join(os.path.dirname(__file__), '..', '..', 'frontend', 'assets', 'modeles')
os.makedirs(OUT, exist_ok=True)

def mat(nom, rgb, rough=0.35, metal=0.0, emis=0.0):
    m = bpy.data.materials.get(nom) or bpy.data.materials.new(nom); m.use_nodes = True; b = m.node_tree.nodes.get('Principled BSDF')
    b.inputs['Base Color'].default_value = (*rgb, 1); b.inputs['Roughness'].default_value = rough; b.inputs['Metallic'].default_value = metal
    if emis: b.inputs['Emission Color'].default_value = (*rgb, 1); b.inputs['Emission Strength'].default_value = emis
    return m
def M():
    return dict(rouge=mat('rouge', (0.52, 0.018, 0.012), 0.28), blanc=mat('blanc', (0.80, 0.81, 0.80), 0.3), jaune=mat('jaune_fluo', (0.72, 0.80, 0.03), 0.5), bleu=mat('bleu', (0.015, 0.07, 0.34), 0.35),
        verre=mat('verre', (0.012, 0.018, 0.024), 0.06, 0.2), noir=mat('noir', (0.012, 0.012, 0.013), 0.8), gris=mat('gris', (0.22, 0.23, 0.24), 0.5, 0.3), alu=mat('alu', (0.62, 0.64, 0.66), 0.35, 0.8), pneu=mat('pneu', (0.010, 0.010, 0.011), 0.92),
        phare=mat('phare', (0.95, 0.95, 0.88), 0.1, 0, 0.6), feu=mat('feu_arriere', (0.55, 0.01, 0.01), 0.2, 0, 0.3), gb=mat('gyro_bleu', (0.02, 0.16, 1.0), 0.2, 0, 3.0), orange=mat('orange', (0.9, 0.28, 0.01), 0.3, 0, 0.3), chrome=mat('chrome', (0.8, 0.8, 0.82), 0.1, 1.0))
def lier(nom, bm, m, bev=0.0, seg=3, lisse=True):
    me = bpy.data.meshes.new(nom); bm.normal_update(); bm.to_mesh(me); bm.free(); o = bpy.data.objects.new(nom, me); bpy.context.collection.objects.link(o)
    for x in (m if isinstance(m, (list, tuple)) else [m]): o.data.materials.append(x)
    if bev:
        d = o.modifiers.new('b', 'BEVEL'); d.width = bev; d.segments = seg; d.limit_method = 'ANGLE'; d.angle_limit = math.radians(35)
        for p in o.data.polygons: p.use_smooth = True
        o.modifiers.new('n', 'WEIGHTED_NORMAL')
    return o
def caisse(nom, P, w, m, bev=0.05, wt=None, z0=None, z1=None, passages=()):
    """profil de côté P [(y, z)…] étiré sur la largeur w ; wt : largeur en haut (parois inclinées entre z0 et z1) ; passages de roue découpés"""
    bm = bmesh.new(); L = []
    for s in (-1, 1):
        r = []
        for y, z in P:
            k = 0 if wt is None else max(0, min(1, (z - z0) / (z1 - z0))); r.append(bm.verts.new((s * (w + ((wt or w) - w) * k) / 2, y, z)))
        L.append(r)
    n = len(P); bm.faces.new(L[0]); bm.faces.new(list(reversed(L[1])))
    for i in range(n): j = (i + 1) % n; bm.faces.new((L[0][j], L[0][i], L[1][i], L[1][j]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces); o = lier(nom, bm, m)
    for (y, z, r) in passages:
        for s in (-1, 1):
            bpy.ops.mesh.primitive_cylinder_add(vertices=40, radius=r, depth=0.72, location=(s * w / 2, y, z), rotation=(0, math.pi / 2, 0)); c = bpy.context.object
            d = o.modifiers.new('p', 'BOOLEAN'); d.operation = 'DIFFERENCE'; d.object = c; d.solver = 'EXACT'; bpy.context.view_layer.objects.active = o; bpy.ops.object.modifier_apply(modifier='p'); bpy.data.objects.remove(c)
    d = o.modifiers.new('b', 'BEVEL'); d.width = bev; d.segments = 3; d.limit_method = 'ANGLE'; d.angle_limit = math.radians(35)
    for p in o.data.polygons: p.use_smooth = True
    o.modifiers.new('n', 'WEIGHTED_NORMAL'); return o
def boite(nom, sx, sy, sz, loc, m, bev=0.012, rot=(0, 0, 0)):
    bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1)
    for v in bm.verts: v.co = Vector((v.co.x * sx, v.co.y * sy, v.co.z * sz))
    o = lier(nom, bm, m, min(bev, 0.45 * min(sx, sy, sz)), 2); o.location = loc; o.rotation_euler = rot; return o
def cyl(nom, r, h, loc, m, rot=(0, 0, 0), v=24, r2=None):
    bpy.ops.mesh.primitive_cone_add(vertices=v, radius1=r, radius2=r if r2 is None else r2, depth=h, location=loc, rotation=rot); o = bpy.context.object; o.name = nom; o.data.materials.append(m)
    for p in o.data.polygons: p.use_smooth = len(p.vertices) == 4
    return o
def vitre(nom, Q, m, e=0.006):
    """plaque quadrilatère légèrement en relief, coins arrondis"""
    bm = bmesh.new(); V = [Vector(q) for q in Q]; n = (V[1] - V[0]).cross(V[2] - V[0]).normalized(); a = [bm.verts.new(v + n * e) for v in V]; b = [bm.verts.new(v - n * 0.02) for v in V]; bm.faces.new(a); bm.faces.new(list(reversed(b)))
    for i in range(4): j = (i + 1) % 4; bm.faces.new((a[j], a[i], b[i], b[j]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces); return lier(nom, bm, m, 0.0)
def flanc(w, y0, y1, z0, z1, m, nom='v', wt=None, zb=None, zt=None, dy0=0, dy1=0, e=0.008):
    for s in (-1, 1):
        x = lambda z: s * ((w + ((wt or w) - w) * (0 if wt is None else (z - zb) / (zt - zb))) / 2)
        Q = [(x(z0), y0, z0), (x(z0), y1, z0), (x(z1), y1 + dy1, z1), (x(z1), y0 + dy0, z1)]; vitre(nom, Q if s > 0 else list(reversed(Q)), m, e)
def roue(x, y, r, l, K, jante='alu', n=10):
    s = 1 if x > 0 else -1; bpy.ops.mesh.primitive_torus_add(major_radius=r - l * 0.33, minor_radius=l * 0.33, major_segments=36, minor_segments=12, location=(x, y, r), rotation=(0, math.pi / 2, 0)); t = bpy.context.object; t.name = 'pneu'; t.scale = (1, 1, 1.45); t.data.materials.append(K['pneu'])
    for p in t.data.polygons: p.use_smooth = True
    cyl('jante', r * 0.60, l * 0.62, (x + s * l * 0.10, y, r), K[jante], (0, math.pi / 2, 0), 28); cyl('moyeu', r * 0.40, l * 0.10, (x + s * l * 0.44, y, r), K['noir'], (0, math.pi / 2, 0), 24); cyl('chapeau', r * 0.17, l * 0.16, (x + s * l * 0.48, y, r), K['chrome'], (0, math.pi / 2, 0), 16)
    for i in range(n): a = 2 * math.pi * i / n; cyl('ecrou', r * 0.035, l * 0.10, (x + s * l * 0.46, y + math.cos(a) * r * 0.48, r + math.sin(a) * r * 0.48), K['chrome'], (0, math.pi / 2, 0), 6)
def texte(t, taille, loc, m, cote, ecart=0.004):
    c = bpy.data.curves.new('t', 'FONT'); c.body = t; c.size = taille; c.align_x = 'CENTER'; c.align_y = 'CENTER'; c.resolution_u = 2; o = bpy.data.objects.new('texte', c); bpy.context.collection.objects.link(o)
    o.rotation_euler = {'d': (math.pi / 2, 0, math.pi / 2), 'g': (math.pi / 2, 0, -math.pi / 2), 'av': (math.pi / 2, 0, math.pi), 'ar': (math.pi / 2, 0, 0)}[cote]; o.location = loc; o.data.materials.append(m)
    bpy.context.view_layer.objects.active = o; o.select_set(True); bpy.ops.object.convert(target='MESH'); o.select_set(False); return o
def rampe(w, y, z, K, n=6):
    boite('rampe_base', w, 0.24, 0.05, (0, y, z), K['noir'], 0.02)
    for i in range(n): x = (i - (n - 1) / 2) * w / n; boite('gyro_%d' % (i % 2), w / n * 0.90, 0.20, 0.09, (x, y, z + 0.065), K['gb'], 0.03)
def retros(w, y, z, K, h=0.34):
    for s in (-1, 1): boite('retro_bras', 0.22, 0.03, 0.03, (s * (w / 2 + 0.09), y, z + h * 0.35), K['noir'], 0.008); boite('retro', 0.05, 0.12, h, (s * (w / 2 + 0.20), y + 0.01, z), K['noir'], 0.02); boite('retro_glace', 0.13, 0.006, h * 0.82, (s * (w / 2 + 0.20), y - 0.055, z), K['chrome'], 0.0)
def raz(): bpy.ops.wm.read_factory_settings(use_empty=True); return M()
def sortie(nom):
    """un seul maillage par matière (peu d'appels de dessin) ; gyrophares et portes restent séparés"""
    dg = bpy.context.evaluated_depsgraph_get(); G = {}
    for o in list(bpy.context.scene.objects):
        if o.type != 'MESH': continue
        if o.name.startswith('gyro_'): cle = o.name[:6]
        elif o.name.startswith('porte_'): cle = o.name.split('.')[0]
        else: cle = 'm_' + (o.data.materials[0].name if o.data.materials else 'x')
        e = o.evaluated_get(dg); me = bpy.data.meshes.new_from_object(e, depsgraph=dg); me.transform(o.matrix_world); G.setdefault(cle, []).append((me, o.data.materials[0], o))
    faits = []
    for cle, L in G.items():
        bm = bmesh.new()
        for me, m, o in L: bm.from_mesh(me)
        mt = L[0][1]; me = bpy.data.meshes.new(cle); bm.to_mesh(me); bm.free(); me.materials.append(mt); n = bpy.data.objects.new('F_' + cle, me); faits.append((n, cle))
        for p in me.polygons: p.material_index = 0
    for o in list(bpy.context.scene.objects): bpy.data.objects.remove(o)
    tri = 0
    for n, cle in faits: n.name = cle; bpy.context.collection.objects.link(n); n.data.calc_loop_triangles(); tri += len(n.data.loop_triangles)
    f = os.path.join(OUT, 'secours_%s.glb' % nom); bpy.ops.export_scene.gltf(filepath=f, export_format='GLB', export_apply=True, export_yup=True, export_texcoords=False, export_animations=False); print(nom, tri, 'triangles', os.path.getsize(f) // 1024, 'Ko', flush=True)

def fourgon():
    K = raz(); w = 2.45; passes = [(2.35, 0.50, 0.62), (-1.75, 0.50, 0.62)]
    caisse('cabine', [(3.80, 0.55), (3.82, 1.45), (3.62, 2.55), (3.35, 2.86), (1.15, 2.86), (1.15, 0.55)], w, K['rouge'], 0.07, passages=passes[:1]); caisse('corps', [(1.10, 0.62), (1.10, 3.02), (-3.72, 3.02), (-3.72, 0.62)], w, K['rouge'], 0.04, passages=passes[1:])
    boite('chassis', 1.1, 7.2, 0.22, (0, 0, 0.55), K['noir']); boite('pare_choc', w + 0.02, 0.34, 0.42, (0, 3.78, 0.60), K['blanc'], 0.06); boite('calandre', 1.5, 0.04, 0.34, (0, 3.83, 1.10), K['noir'], 0.01)
    vitre('pb', [(1.10, 3.795, 1.62), (-1.10, 3.795, 1.62), (-1.05, 3.635, 2.50), (1.05, 3.635, 2.50)], K['verre'], 0.012)
    for a, b in ((2.75, 3.52), (1.35, 2.35)): flanc(w, a, b, 1.62, 2.48, K['verre'], dy1=-0.10 if a > 2 else 0)
    for y in (2.60, 1.25): flanc(w, y - 0.012, y + 0.012, 0.78, 2.62, K['noir'], e=0.003)
    for y in (2.72, 2.28): flanc(w, y - 0.07, y + 0.07, 1.36, 1.41, K['chrome'], e=0.02)
    for i, (a, b) in enumerate(((0.02, 0.98), (-1.02, -0.06), (-3.55, -2.55), (-2.45, -1.10))):   # rideaux des coffres, à lames
        z0 = 1.22 if i == 3 else 0.80; flanc(w, a, b, z0, 2.58, K['alu'], e=0.010); k = 0
        while z0 + 0.09 * (k + 1) < 2.55: flanc(w, a, b, z0 + 0.09 * (k + 1) - 0.005, z0 + 0.09 * (k + 1) + 0.005, K['gris'], e=0.014); k += 1
        flanc(w, (a + b) / 2 - 0.16, (a + b) / 2 + 0.16, z0 + 0.03, z0 + 0.06, K['noir'], e=0.03)
    flanc(w, -3.70, 3.55, 2.68, 2.92, K['jaune'], e=0.006)
    for s, c in ((1, 'd'), (-1, 'g')): texte('SAPEURS-POMPIERS', 0.26, (s * (w / 2 + 0.013), -1.30, 2.80), K['rouge'], c); texte('112', 0.34, (s * (w / 2 + 0.008), 1.90, 1.08), K['blanc'], c)
    texte('POMPIERS', 0.20, (0, 3.80, 1.46), K['blanc'], 'av')
    vitre('ar', [(-0.95, -3.72, 0.95), (0.95, -3.72, 0.95), (0.95, -3.72, 2.60), (-0.95, -3.72, 2.60)], K['alu'], 0.012)
    for i in range(8): boite('bande_ar', 0.13, 0.012, 0.42, (-1.05 + i * 0.30, -3.735, 0.76), K['jaune' if i % 2 else 'rouge'], 0, (0, math.radians(35), 0))
    for s in (-1, 1):
        cyl('phare', 0.12, 0.06, (s * 0.92, 3.83, 1.10), K['phare'], (math.pi / 2, 0, 0)); cyl('phare2', 0.085, 0.06, (s * 0.66, 3.83, 1.10), K['phare'], (math.pi / 2, 0, 0)); boite('cligno', 0.10, 0.05, 0.13, (s * 1.12, 3.82, 1.10), K['orange']); boite('feu', 0.13, 0.03, 0.36, (s * 1.10, -3.74, 1.10), K['feu']); boite('garde_boue', 0.35, 0.03, 0.4, (s * 1.0, -2.45, 0.42), K['noir'])
        for y in (2.35, -1.75): roue(s * 1.03, y, 0.50, 0.30, K, 'rouge')
        roue(s * 0.76, -1.75, 0.50, 0.28, K, 'rouge')
        for z in (0.36, 0.62): boite('marche', 0.16, 0.65, 0.04, (s * (w / 2 - 0.05), 1.62 if z < 0.5 else 1.62, z), K['alu'])
    retros(w, 3.60, 2.0, K); rampe(1.9, 3.05, 2.90, K, 6); boite('gyro_0', 0.18, 0.18, 0.14, (-0.95, -3.45, 3.10), K['gb'], 0.05); boite('gyro_1', 0.18, 0.18, 0.14, (0.95, -3.45, 3.10), K['gb'], 0.05)
    for s in (-1, 1): boite('longeron', 0.05, 4.3, 0.09, (0.45 + s * 0.24, -1.3, 3.20), K['alu'], 0.01)   # échelle à coulisse sur le toit
    for i in range(14): boite('barreau', 0.46, 0.035, 0.035, (0.45, -3.3 + i * 0.31, 3.20), K['alu'], 0.006)
    boite('coffre_toit', 0.8, 2.6, 0.30, (-0.65, -1.6, 3.17), K['alu'], 0.03); cyl('devidoir', 0.36, 0.75, (0, -3.92, 1.35), K['rouge'], (0, math.pi / 2, 0)); cyl('devidoir_j1', 0.46, 0.04, (-0.40, -3.92, 1.35), K['alu'], (0, math.pi / 2, 0)); cyl('devidoir_j2', 0.46, 0.04, (0.40, -3.92, 1.35), K['alu'], (0, math.pi / 2, 0)); sortie('fourgon')

def mousse():
    K = raz(); w = 3.0; Y = (3.35, -1.55, -3.35); ps = [(y, 0.70, 0.86) for y in Y]
    caisse('cabine', [(5.35, 0.85), (5.50, 1.55), (5.05, 3.05), (4.70, 3.30), (2.35, 3.30), (2.35, 0.85)], w, K['jaune'], 0.10, 2.75, 1.6, 3.3, ps[:1]); caisse('corps', [(2.28, 0.95), (2.28, 3.05), (1.2, 3.25), (-4.4, 3.25), (-5.30, 2.75), (-5.30, 0.95)], w, K['jaune'], 0.07, passages=ps[1:])
    boite('chassis', 1.3, 10.4, 0.28, (0, 0, 0.78), K['noir']); boite('pare_choc', w, 0.30, 0.34, (0, 5.42, 0.88), K['noir'], 0.05)
    vitre('pb', [(1.34, 5.43, 1.75), (-1.34, 5.43, 1.75), (-1.24, 5.08, 2.95), (1.24, 5.08, 2.95)], K['verre'], 0.02); flanc(w, 2.65, 3.80, 1.70, 2.95, K['verre'], wt=2.75, zb=1.6, zt=3.3, e=0.02); flanc(w, 3.95, 5.20, 1.70, 2.95, K['verre'], wt=2.75, zb=1.6, zt=3.3, dy1=-0.33, e=0.02)
    for a, b in ((1.15, 2.10), (0.05, 1.00), (-0.55, -0.05), (-5.10, -4.35)):
        flanc(w, a, b, 1.15, 2.80, K['alu'], e=0.012); z = 1.25
        while z < 2.76: flanc(w, a, b, z - 0.006, z + 0.006, K['gris'], e=0.016); z += 0.11
    flanc(w, -4.25, -0.70, 1.95, 2.35, K['rouge'], e=0.010); flanc(w, 2.40, 5.30, 1.28, 1.48, K['rouge'], e=0.010)
    for s, c in ((1, 'd'), (-1, 'g')): texte('POMPIERS', 0.46, (s * (w / 2 + 0.008), -2.45, 2.75), K['rouge'], c); texte('AÉRODROME', 0.24, (s * (w / 2 + 0.015), -2.45, 2.15), K['blanc'], c)
    for s in (-1, 1):
        for y in Y: roue(s * 1.22, y, 0.70, 0.46, K, 'gris')
        cyl('phare', 0.13, 0.08, (s * 1.12, 5.50, 1.32), K['phare'], (math.pi / 2, 0, 0)); cyl('phare2', 0.10, 0.08, (s * 0.82, 5.50, 1.32), K['phare'], (math.pi / 2, 0, 0)); boite('feu', 0.16, 0.04, 0.40, (s * 1.30, -5.32, 1.35), K['feu'])
        for z in (0.45, 0.72): boite('marche', 0.18, 0.75, 0.05, (s * 1.42, 2.55 - 0.45, z), K['alu'])
    retros(2.9, 5.0, 2.45, K, 0.46); rampe(2.2, 4.35, 3.34, K, 6); boite('gyro_0', 0.2, 0.2, 0.16, (-1.2, -4.4, 3.36), K['gb'], 0.05); boite('gyro_1', 0.2, 0.2, 0.16, (1.2, -4.4, 3.36), K['gb'], 0.05)
    cyl('tourelle', 0.28, 0.24, (0, 3.55, 3.42), K['gris']); cyl('canon', 0.085, 1.5, (0, 4.15, 3.66), K['alu'], (math.radians(-82), 0, 0), 20, 0.06); cyl('buse', 0.13, 0.30, (0, 4.92, 3.76), K['rouge'], (math.radians(-82), 0, 0), 20, 0.15)
    boite('capot_toit', 1.9, 3.4, 0.16, (0, -1.6, 3.32), K['gris'], 0.05); cyl('trappe1', 0.32, 0.08, (0, 0.6, 3.29), K['alu']); cyl('canon_pc', 0.07, 0.5, (0, 5.70, 1.05), K['alu'], (math.pi / 2, 0, 0)); sortie('mousse')

def ambulance():
    K = raz(); w = 2.02; ps = [(1.95, 0.35, 0.44), (-1.75, 0.35, 0.44)]
    caisse('corps', [(2.92, 0.34), (2.95, 0.80), (2.62, 1.18), (2.05, 1.36), (1.30, 2.32), (0.95, 2.58), (-2.75, 2.62), (-2.92, 2.45), (-2.95, 0.34)], w, K['blanc'], 0.09, 1.84, 1.2, 2.6, ps)
    vitre('pb', [(0.88, 2.02, 1.42), (-0.88, 2.02, 1.42), (-0.80, 1.35, 2.26), (0.80, 1.35, 2.26)], K['verre'], 0.03); F = dict(wt=1.84, zb=1.2, zt=2.6)
    flanc(w, 0.75, 1.86, 1.34, 2.02, K['verre'], dy1=-0.55, e=0.012, **F); flanc(w, -1.10, 0.10, 1.40, 2.02, K['verre'], e=0.012, **F)
    for y in (0.62, 0.35, -1.25): flanc(w, y - 0.008, y + 0.008, 0.45, 2.10, K['gris'], e=0.004, **F)
    flanc(w, -2.90, 2.55, 0.92, 1.10, K['bleu'], e=0.007); flanc(w, -2.90, 2.80, 0.78, 0.88, K['jaune'], e=0.007)
    for i in range(3):   # croix à six branches dessinée par trois barres (étoile de vie)
        for s in (-1, 1): boite('etoile', 0.012, 0.10, 0.44, (s * (w / 2 - 0.055), -2.05, 1.75), K['bleu'], 0, (i * math.pi / 3, 0, 0))
    for s, c in ((1, 'd'), (-1, 'g')): texte('AMBULANCE', 0.24, (s * 0.952, -0.50, 2.26), K['bleu'], c); texte('15', 0.26, (s * (w / 2 + 0.006), 0.95, 0.66), K['bleu'], c)
    texte('AMBULANCE', 0.17, (0, 2.80, 1.02), K['bleu'], 'av'); boite('pare_choc', w - 0.02, 0.22, 0.34, (0, 2.90, 0.48), K['gris'], 0.08); boite('calandre', 1.0, 0.05, 0.16, (0, 2.95, 0.80), K['noir'], 0.02)
    for s in (-1, 1):
        boite('phare', 0.34, 0.16, 0.20, (s * 0.80, 2.78, 0.90), K['phare'], 0.05); boite('feu', 0.10, 0.04, 0.55, (s * 0.90, -2.95, 1.30), K['feu'], 0.02); vitre('v_ar', [(s * 0.42 - 0.34, -2.945, 1.45), (s * 0.42 + 0.34, -2.945, 1.45), (s * 0.40 + 0.32, -2.945, 2.10), (s * 0.40 - 0.32, -2.945, 2.10)], K['verre'], 0.014)
        for y in (1.95, -1.75): roue(s * 0.88, y, 0.35, 0.24, K, 'alu', 5)
    boite('joint_ar', 0.02, 0.012, 1.7, (0, -2.956, 1.3), K['gris'], 0); boite('marche_ar', 1.6, 0.24, 0.06, (0, -3.02, 0.40), K['noir']); retros(w - 0.06, 1.72, 1.48, K, 0.28); rampe(1.55, 0.85, 2.60, K, 6); boite('gyro_0', 0.16, 0.16, 0.12, (-0.72, -2.6, 2.70), K['gb'], 0.04); boite('gyro_1', 0.16, 0.16, 0.12, (0.72, -2.6, 2.70), K['gb'], 0.04); sortie('ambulance')

def police():
    K = raz(); w = 1.84; ps = [(1.42, 0.33, 0.40), (-1.35, 0.33, 0.40)]
    caisse('bas', [(2.32, 0.24), (2.36, 0.62), (2.10, 0.86), (0.95, 0.98), (-2.05, 1.02), (-2.33, 0.92), (-2.36, 0.30), (-2.2, 0.22), (2.1, 0.20)], w, K['blanc'], 0.075, passages=ps)
    caisse('haut', [(1.02, 0.95), (0.22, 1.46), (-0.2, 1.51), (-1.75, 1.47), (-2.18, 0.98)], w - 0.10, K['blanc'], 0.06, 1.28, 0.95, 1.51); H = dict(wt=1.28, zb=0.95, zt=1.51)
    vitre('pb', [(0.79, 0.93, 1.025), (-0.79, 0.93, 1.025), (-0.62, 0.27, 1.445), (0.62, 0.27, 1.445)], K['verre'], 0.012); vitre('la', [(-0.72, -2.11, 1.06), (0.72, -2.11, 1.06), (0.62, -1.82, 1.41), (-0.62, -1.82, 1.41)], K['verre'], 0.012)
    flanc(w - 0.10, -0.18, 0.78, 1.02, 1.41, K['verre'], dy1=-0.52, e=0.012, **H); flanc(w - 0.10, -1.05, -0.26, 1.02, 1.42, K['verre'], e=0.012, **H); flanc(w - 0.10, -1.98, -1.13, 1.03, 1.40, K['verre'], dy0=0.24, e=0.012, **H)
    flanc(w, -2.05, 2.05, 0.66, 0.80, K['bleu'], e=0.006); flanc(w, -2.05, 2.05, 0.60, 0.64, K['feu'], e=0.006)
    for y in (0.86, -0.22, -1.08): flanc(w, y - 0.006, y + 0.006, 0.34, 0.95, K['gris'], e=0.003)
    for y in (0.02, -0.90): flanc(w, y - 0.08, y + 0.08, 0.865, 0.89, K['chrome'], e=0.018)
    for s, c in ((1, 'd'), (-1, 'g')): texte('POLICE', 0.24, (s * (w / 2 + 0.006), 0.30, 0.475), K['bleu'], c)
    o = texte('POLICE', 0.26, (0, 1.55, 0.928), K['bleu'], 'av'); o.rotation_euler = (math.radians(6), 0, math.pi); texte('POLICE', 0.13, (0, -2.352, 0.80), K['bleu'], 'ar')
    boite('calandre', 0.9, 0.05, 0.16, (0, 2.33, 0.58), K['noir'], 0.02); boite('prise_air', 1.2, 0.05, 0.10, (0, 2.32, 0.34), K['noir'], 0.02); boite('plaque_av', 0.5, 0.02, 0.10, (0, 2.36, 0.45), K['blanc'], 0.005); boite('plaque_ar', 0.5, 0.02, 0.10, (0, -2.36, 0.58), K['blanc'], 0.005)
    for s in (-1, 1):
        boite('phare', 0.36, 0.14, 0.13, (s * 0.68, 2.25, 0.70), K['phare'], 0.04); boite('feu', 0.34, 0.06, 0.13, (s * 0.70, -2.32, 0.86), K['feu'], 0.03)
        for y in (1.42, -1.35): roue(s * 0.80, y, 0.33, 0.22, K, 'alu', 5)
        boite('retro', 0.17, 0.10, 0.12, (s * 0.99, 0.66, 1.04), K['blanc'], 0.035)
    rampe(1.12, -0.25, 1.545, K, 6); sortie('police')
for f in (fourgon, mousse, ambulance, police): f()
