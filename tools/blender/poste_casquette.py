"""Chaîne Blender → GLB (GO_CONTINUE_STRATEGIE_3D_HYBRIDE, 23/12/2026) : casquette de planche et panneau de pilote automatique.

Modèles ORIGINAUX, construits par programme dans Blender (module Python `bpy`, `pip install bpy`), avec chanfreins (modificateur
Bevel), normales pondérées et courbes : pas un assemblage de boîtes nues. Un fichier GLB par famille de poste :
  airbus  : casquette + FCU (fenêtres SPD, HDG, ALT, V/S ; 4 boutons rotatifs ; boutons-poussoirs) + 2 panneaux EFIS ;
  boeing  : casquette + MCP (IAS/MACH, HDG, ALT, V/S ; boutons de mode ; interrupteurs) + 2 panneaux EFIS ;
  collins : casquette + panneau de guidage (Learjet 60, Pro Line 4 : boutons de mode, molette de tangage).
Cotes [ESTIMÉ] d'après les photos de la photothèque (A320 EC-KNM, A330 EC-LYF, 777 Biman), sans plan constructeur : à affiner.
Repère d'export : glTF Y vers le haut, +Z vers le pilote (Blender : Z haut, −Y vers le pilote). Origine : centre du FCU, face avant.
Les fenêtres d'affichage sont des objets nommés « fen_spd », « fen_hdg », « fen_alt », « fen_vs » : le simulateur y applique une
texture vivante (valeurs réelles du pilote automatique). Les boutons sont nommés « btn_* » et « mol_* » (interaction future).

Usage : python3 tools/blender/poste_casquette.py [sortie]   (défaut : frontend/assets/modeles/)
"""
import math, os, sys
import bpy, bmesh

OUT = sys.argv[1] if len(sys.argv) > 1 and not sys.argv[1].startswith('-') else os.path.join(os.path.dirname(__file__), '..', '..', 'frontend', 'assets', 'modeles')
os.makedirs(OUT, exist_ok=True)


def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)


def mat(nom, rgb, rough=0.6, metal=0.1, emis=None):
    m = bpy.data.materials.get(nom) or bpy.data.materials.new(nom)
    m.use_nodes = True
    b = m.node_tree.nodes.get('Principled BSDF')
    b.inputs['Base Color'].default_value = (*rgb, 1)
    b.inputs['Roughness'].default_value = rough
    b.inputs['Metallic'].default_value = metal
    if emis is not None:
        b.inputs['Emission Color'].default_value = (*emis, 1)
        b.inputs['Emission Strength'].default_value = 1.0
    return m


def biseau(o, w=0.003, seg=3):
    md = o.modifiers.new('biseau', 'BEVEL'); md.width = w; md.segments = seg; md.limit_method = 'ANGLE'; md.angle_limit = math.radians(40)
    o.modifiers.new('normales', 'WEIGHTED_NORMAL')
    return o


def boite(nom, sx, sy, sz, loc, m, bev=0.003):
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc)
    o = bpy.context.object; o.name = nom; o.scale = (sx, sy, sz); bpy.ops.object.transform_apply(scale=True)
    o.data.materials.append(m)
    return biseau(o, bev) if bev else o


def bouton_rotatif(nom, r, h, loc, m, crans=24):
    """bouton à jupe et chapeau crénelé (moletage) : cylindre à crans alternés, chanfreiné"""
    bm = bmesh.new()
    n = crans * 2
    ring_lo, ring_hi = [], []
    for i in range(n):
        a = 2 * math.pi * i / n; rr = r if i % 2 == 0 else r * 0.93
        ring_lo.append(bm.verts.new((rr * math.cos(a), 0, rr * math.sin(a))))
        ring_hi.append(bm.verts.new((rr * 0.96 * math.cos(a), -h, rr * 0.96 * math.sin(a))))
    for i in range(n):
        j = (i + 1) % n
        bm.faces.new((ring_lo[i], ring_lo[j], ring_hi[j], ring_hi[i]))
    bm.faces.new(list(reversed(ring_hi)))
    bm.faces.new(ring_lo)
    me = bpy.data.meshes.new(nom); bm.to_mesh(me); bm.free()
    o = bpy.data.objects.new(nom, me); bpy.context.collection.objects.link(o); o.location = loc; o.data.materials.append(m)
    # jupe (bague de base)
    bpy.ops.mesh.primitive_cylinder_add(vertices=32, radius=r * 1.25, depth=0.004, location=(loc[0], loc[1] + 0.001, loc[2]), rotation=(math.pi / 2, 0, 0))
    j = bpy.context.object; j.name = nom + '_jupe'; j.data.materials.append(m)
    return biseau(o, 0.0012, 2)


def poussoir(nom, w, h, loc, m, voyant):
    b = boite(nom, w, 0.008, h, loc, m, 0.0015)
    boite(nom + '_voyant', w * 0.55, 0.002, h * 0.16, (loc[0], loc[1] - 0.0045, loc[2] - h * 0.22), voyant, 0)
    return b


def fenetre(nom, w, h, loc, m_cadre, m_ecran):
    boite(nom + '_cadre', w + 0.008, 0.004, h + 0.008, (loc[0], loc[1] - 0.001, loc[2]), m_cadre, 0.0012)
    bpy.ops.mesh.primitive_plane_add(size=1, location=(loc[0], loc[1] - 0.0032, loc[2]), rotation=(math.pi / 2, 0, 0))
    p = bpy.context.object; p.name = nom; p.scale = (w, h, 1); bpy.ops.object.transform_apply(scale=True); p.data.materials.append(m_ecran)
    return p


def casquette(largeur, prof, m):
    """coque de casquette : profil arrondi (nez qui surplombe la planche) extrudé sur la largeur, extrémités arrondies"""
    prof_pts = [(0.0, 0.035), (-0.012, 0.03), (-0.02, 0.015), (-0.022, -0.005), (-0.018, -0.03), (-0.008, -0.045), (0.03, -0.055),
                (prof, -0.05), (prof, 0.0), (prof * 0.6, 0.03), (prof * 0.25, 0.038)]
    bm = bmesh.new()
    seg = 24
    rings = []
    for k in range(seg + 1):
        t = k / seg; x = (t - 0.5) * largeur
        # extrémités : profil réduit (coin arrondi vers les montants)
        e = min(1.0, (0.5 - abs(t - 0.5)) / 0.06) if largeur > 0.5 else 1.0
        s = 0.55 + 0.45 * math.sin(e * math.pi / 2)
        rings.append([bm.verts.new((x, y * s, z * s)) for (y, z) in prof_pts])
    n = len(prof_pts)
    for k in range(seg):
        for i in range(n):
            j = (i + 1) % n
            bm.faces.new((rings[k][i], rings[k][j], rings[k + 1][j], rings[k + 1][i]))
    bm.faces.new(list(reversed(rings[0]))); bm.faces.new(rings[-1])
    me = bpy.data.meshes.new('casquette'); bm.to_mesh(me); bm.free()
    o = bpy.data.objects.new('casquette', me); bpy.context.collection.objects.link(o); o.data.materials.append(m)
    for f in o.data.polygons: f.use_smooth = True
    o.modifiers.new('normales', 'WEIGHTED_NORMAL')
    return o


def exporter(nom):
    for o in bpy.context.scene.objects:
        o.select_set(True)
    bpy.ops.export_scene.gltf(filepath=os.path.join(OUT, nom + '.glb'), export_format='GLB', export_apply=True, export_yup=True)
    print('écrit', os.path.join(OUT, nom + '.glb'), os.path.getsize(os.path.join(OUT, nom + '.glb')), 'octets')


AMBRE = (1.0, 0.62, 0.15); NOIR = (0.03, 0.03, 0.035); VERT = (0.25, 0.95, 0.45)


def airbus():
    reset()
    gris = mat('gris_airbus', (0.31, 0.35, 0.40), 0.55); fonce = mat('gris_fonce', (0.09, 0.10, 0.11), 0.5)
    bout = mat('bouton', (0.07, 0.075, 0.08), 0.42, 0.2); ecr = mat('ecran', NOIR, 0.25, 0.0, (0.0, 0.0, 0.0))
    voy = mat('voyant_vert', (0.05, 0.2, 0.08), 0.3, 0.0, (0.05, 0.35, 0.12)); blanc = mat('marquage', (0.85, 0.87, 0.9), 0.5)
    c = casquette(2.4, 0.42, mat('casquette', (0.06, 0.065, 0.07), 0.85)); c.location = (0, 0.0, 0.065)
    # FCU : boîtier incliné vers le pilote
    boite('fcu', 0.62, 0.05, 0.088, (0, -0.01, 0), gris, 0.004)
    for nom, x in (('spd', -0.23), ('hdg', -0.08), ('alt', 0.1), ('vs', 0.24)):
        fenetre('fen_' + nom, 0.075 if nom != 'alt' else 0.095, 0.024, (x, -0.036, 0.018), fonce, ecr)
        bouton_rotatif('mol_' + nom, 0.0155, 0.022, (x, -0.036, -0.022), bout)
    # disposition d'après la photo A320 EC-KNM : AP1 / AP2 / A/THR au centre, LOC entre SPD et HDG, EXPED et APPR de part et d'autre de V/S
    for nom, x, z in (('ap1', -0.01, 0.02), ('ap2', 0.017, 0.02), ('athr', 0.003, -0.005), ('loc', -0.155, -0.03), ('exped', 0.17, -0.03), ('appr', 0.30, -0.03)):
        poussoir('btn_' + nom, 0.024, 0.016, (x, -0.039, z), fonce, voy)
    poussoir('btn_spdmach', 0.02, 0.012, (-0.29, -0.039, 0.018), fonce, voy); poussoir('btn_trkfpa', 0.02, 0.012, (0.03, -0.039, 0.028), fonce, voy)
    # panneaux EFIS (de part et d'autre)
    for s in (-1, 1):
        x0 = s * 0.43
        boite('efis_' + ('g' if s < 0 else 'd'), 0.2, 0.045, 0.088, (x0, -0.008, 0), gris, 0.004)
        bouton_rotatif('mol_baro_' + ('g' if s < 0 else 'd'), 0.014, 0.02, (x0 - 0.055, -0.032, 0.012), bout)
        bouton_rotatif('mol_ndmode_' + ('g' if s < 0 else 'd'), 0.012, 0.018, (x0 + 0.01, -0.032, -0.02), bout, 12)
        bouton_rotatif('mol_ndrange_' + ('g' if s < 0 else 'd'), 0.012, 0.018, (x0 + 0.06, -0.032, -0.02), bout, 12)
        for i in range(5):
            poussoir('btn_efis%d_%s' % (i, 'g' if s < 0 else 'd'), 0.018, 0.011, (x0 - 0.02 + i * 0.022, -0.034, 0.028), fonce, voy)
    # marquages (réglettes blanches sous les fenêtres)
    for x in (-0.23, -0.08, 0.1, 0.24):
        boite('trait_%d' % int(x * 100), 0.05, 0.001, 0.0018, (x, -0.0363, 0.004), blanc, 0)
    exporter('poste_airbus')


def boeing():
    reset()
    brun = mat('brun_boeing', (0.18, 0.165, 0.15), 0.6); fonce = mat('gris_fonce', (0.07, 0.065, 0.06), 0.5)
    bout = mat('bouton', (0.06, 0.06, 0.062), 0.45, 0.2); ecr = mat('ecran', NOIR, 0.25, 0.0, (0, 0, 0)); voy = mat('voyant_vert', (0.05, 0.2, 0.08), 0.3, 0.0, (0.05, 0.35, 0.12))
    metal = mat('interrupteur', (0.75, 0.76, 0.78), 0.3, 0.8)
    c = casquette(2.6, 0.45, mat('casquette', (0.07, 0.065, 0.06), 0.85)); c.location = (0, 0.0, 0.07)
    boite('mcp', 0.86, 0.05, 0.095, (0, -0.01, 0), brun, 0.004)
    for nom, x in (('spd', -0.30), ('hdg', -0.08), ('alt', 0.12), ('vs', 0.30)):
        fenetre('fen_' + nom, 0.08 if nom != 'alt' else 0.1, 0.024, (x, -0.036, 0.022), fonce, ecr)
        bouton_rotatif('mol_' + nom, 0.017, 0.022, (x, -0.036, -0.022), bout, 20)
    for i, nom in enumerate(('n1', 'spd_b', 'lnav', 'vnav', 'flch', 'hold', 'loc', 'app')):
        poussoir('btn_' + nom, 0.028, 0.017, (-0.20 + i * 0.05 if i < 4 else 0.02 + (i - 4) * 0.05, -0.039, -0.012 if i < 4 else -0.035), fonce, voy)
    for i in range(3):
        bpy.ops.mesh.primitive_cylinder_add(vertices=16, radius=0.003, depth=0.02, location=(-0.40 + i * 0.03, -0.045, 0.0), rotation=(math.pi / 2 - 0.4, 0, 0))
        o = bpy.context.object; o.name = 'int_atarm_%d' % i; o.data.materials.append(metal)
    for s in (-1, 1):
        x0 = s * 0.56
        boite('efis_' + ('g' if s < 0 else 'd'), 0.2, 0.045, 0.095, (x0, -0.008, 0), brun, 0.004)
        bouton_rotatif('mol_baro_' + ('g' if s < 0 else 'd'), 0.015, 0.02, (x0 - 0.05, -0.032, 0.01), bout)
        bouton_rotatif('mol_mins_' + ('g' if s < 0 else 'd'), 0.013, 0.018, (x0 + 0.05, -0.032, 0.01), bout)
    exporter('poste_boeing')


def collins():
    reset()
    gris = mat('gris_collins', (0.14, 0.15, 0.16), 0.55); fonce = mat('gris_fonce', (0.06, 0.06, 0.065), 0.5)
    bout = mat('bouton', (0.06, 0.06, 0.062), 0.45, 0.2); voy = mat('voyant_vert', (0.05, 0.2, 0.08), 0.3, 0.0, (0.05, 0.35, 0.12)); blanc = mat('marquage', (0.85, 0.87, 0.9), 0.5)
    c = casquette(1.6, 0.36, mat('casquette', (0.05, 0.05, 0.055), 0.85)); c.location = (0, 0.0, 0.06)
    boite('fgp', 0.46, 0.045, 0.075, (0, -0.008, 0), gris, 0.004)
    for i, nom in enumerate(('hdg', 'nav', 'apr', 'bc', 'alt', 'vs', 'spd', 'bank', 'ap', 'yd')):
        poussoir('btn_' + nom, 0.026, 0.016, (-0.16 + (i % 5) * 0.045 + (0.07 if i >= 5 else 0), -0.034, 0.016 if i < 5 else -0.016), fonce, voy)
    # molette de tangage (roue verticale)
    bpy.ops.mesh.primitive_cylinder_add(vertices=36, radius=0.02, depth=0.012, location=(0.19, -0.03, 0), rotation=(0, math.pi / 2, 0))
    w = bpy.context.object; w.name = 'mol_tangage'; w.data.materials.append(bout); biseau(w, 0.001, 2)
    exporter('poste_collins')


if __name__ == '__main__':
    airbus(); boeing(); collins()
