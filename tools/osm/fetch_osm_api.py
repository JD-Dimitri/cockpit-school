#!/usr/bin/env python3
"""Bâtiments réels des aéroports (OpenStreetMap, © contributeurs OpenStreetMap, ODbL) via l'API OSM 0.6 (/map par tuiles).
Sortie : tools/osm/data/<OACI>.json = {ref:[lat,lon], b:[[type, hauteur, h_min, nom, [[x,y]...]]...]} en mètres locaux (x est, y nord)."""
import urllib.request, xml.etree.ElementTree as ET, json, math, time, os, sys, io
UA = "CockpitSchool/1.0 (https://github.com/JD-Dimitri/cockpit-school; educational)"
BOX = {'LFPG': (48.990, 49.022, 2.505, 2.605), 'KJFK': (40.635, 40.655, -73.800, -73.770), 'KJRB': (40.698, 40.708, -74.016, -74.004),
       'FMEE': (-20.895, -20.882, 55.505, 55.525), 'LFPO': (48.718, 48.735, 2.345, 2.380), 'LFPN': (48.745, 48.758, 2.095, 2.118), 'LFRJ': (48.523, 48.540, -4.165, -4.135)}
DLAT, DLON = 0.011, 0.016
OUT = os.path.join(os.path.dirname(__file__), 'data'); os.makedirs(OUT, exist_ok=True)
def height(t):
    for k in ('height', 'building:height'):
        if k in t:
            try: return float(t[k].split()[0].replace(',', '.'))
            except: pass
    if 'building:levels' in t:
        try: return float(t['building:levels'].split(';')[0]) * 3.2
        except: pass
    a = t.get('aeroway', ''); b = t.get('building', '')
    if a == 'control_tower' or t.get('man_made') == 'tower': return 40.0
    if a == 'terminal' or b == 'terminal': return 18.0
    if a == 'hangar' or b == 'hangar': return 20.0
    if a == 'jet_bridge': return 6.0
    if b in ('house', 'detached', 'residential'): return 7.0
    if b in ('roof', 'carport'): return 5.0
    return 9.0   # [ESTIMÉ] valeur par défaut
def kind(t):
    a = t.get('aeroway', ''); b = t.get('building', '')
    if a == 'control_tower' or t.get('man_made') == 'tower': return 'tour'
    if a == 'terminal' or b == 'terminal': return 'aerogare'
    if a == 'hangar' or b == 'hangar': return 'hangar'
    if a == 'jet_bridge': return 'passerelle'
    return 'bat'
def tiles(b):
    la = b[0]
    while la < b[1] - 1e-9:
        lo = b[2]
        while lo < b[3] - 1e-9:
            yield (lo, la, min(lo + DLON, b[3]), min(la + DLAT, b[1])); lo += DLON
        la += DLAT
for code, b in BOX.items():
    fn = os.path.join(OUT, code + '.json')
    if os.path.exists(fn) and '--force' not in sys.argv: print('déjà', code); continue
    ref = ((b[0] + b[1]) / 2, (b[2] + b[3]) / 2); kx = 111320 * math.cos(math.radians(ref[0])); ky = 110574
    nodes, ways, rels = {}, {}, []
    for t in tiles(b):
        url = 'https://api.openstreetmap.org/api/0.6/map?bbox=%.4f,%.4f,%.4f,%.4f' % t
        for att in range(5):
            try:
                raw = urllib.request.urlopen(urllib.request.Request(url, headers={'User-Agent': UA}), timeout=180).read(); break
            except Exception as e:
                print('err', code, t, str(e)[:60], flush=True); raw = None; time.sleep(20 * (att + 1))
        if not raw: continue
        root = ET.fromstring(raw)
        for n in root.iter('node'): nodes[n.get('id')] = (float(n.get('lat')), float(n.get('lon')))
        for w in root.iter('way'):
            tg = {x.get('k'): x.get('v') for x in w.iter('tag')}
            ways[w.get('id')] = ([nd.get('ref') for nd in w.iter('nd')], tg)
        for r in root.iter('relation'):
            tg = {x.get('k'): x.get('v') for x in r.iter('tag')}
            if 'building' in tg or tg.get('aeroway') in ('terminal', 'hangar'): rels.append(([m.get('ref') for m in r.iter('member') if m.get('type') == 'way' and m.get('role') in ('outer', '')], tg))
        print('tuile', code, t, len(raw) // 1024, 'Ko', flush=True); time.sleep(3)
    def ring(refs):
        pts = [nodes[r] for r in refs if r in nodes]
        if len(pts) < 4: return None
        return [[round((lo - ref[1]) * kx, 1), round((la - ref[0]) * ky, 1)] for la, lo in pts[:-1]]
    out, seen = [], set()
    for wid, (refs, tg) in ways.items():
        if not ('building' in tg or 'building:part' in tg or tg.get('aeroway') in ('terminal', 'hangar', 'control_tower', 'jet_bridge') or tg.get('man_made') == 'tower'): continue
        if tg.get('building') == 'no': continue
        r = ring(refs)
        if not r: continue
        mh = float(tg.get('min_height', '0').split()[0]) if tg.get('min_height', '0').replace('.', '', 1).isdigit() else 0.0
        out.append([kind(tg), round(height(tg), 1), mh, tg.get('name', '')[:40], r]); seen.add(wid)
    for refs, tg in rels:
        for wid in refs:
            if wid in seen or wid not in ways: continue
            r = ring(ways[wid][0])
            if r: out.append([kind(tg), round(height(tg), 1), 0.0, tg.get('name', '')[:40], r]); seen.add(wid)
    pp = [[round((nodes[n][1] - ref[1]) * kx, 1), round((nodes[n][0] - ref[0]) * ky, 1)] for n in []]
    json.dump({'ref': [round(ref[0], 6), round(ref[1], 6)], 'src': '© contributeurs OpenStreetMap (ODbL)', 'b': out}, open(fn, 'w'), separators=(',', ':'), ensure_ascii=False)
    print('ok', code, len(out), 'bâtiments', os.path.getsize(fn) // 1024, 'Ko', flush=True)
