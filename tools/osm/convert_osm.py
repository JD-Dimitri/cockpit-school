"""Convertit les réponses Overpass (fetch_osm.py) en données compactes : frontend/assets/osm/aeroports.json.

Par aéroport : o = origine [lat, lon] ; r = rayon couvert (m) ; d = date des données OpenStreetMap ;
 b = bâtiments [type, hauteur dm, bas dm, hauteur estimée 0/1, contour [x, y, …] en dm, trous…] (type 0 autre, 1 aérogare, 2 hangar, 3 tour) ;
 j = passerelles fixes [x, y, …] en dm ; s = postes [nom, x dm, y dm, cap °].  x = est, y = nord.
Hauteur : « height », sinon « building:levels » × 3,2 m, sinon valeur par défaut selon le type [ESTIMÉ].
Aucune donnée n'est inventée : un aéroport sans réponse Overpass est absent du fichier (décor générique conservé).
Usage : python3 tools/osm/convert_osm.py   (variable OSM_DIR, défaut /tmp/osm ; option --out FICHIER)
"""
import json, math, os, pathlib, re, sys
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
from fetch_osm import APT, DIR
OUT = pathlib.Path(sys.argv[sys.argv.index('--out') + 1]) if '--out' in sys.argv else pathlib.Path(__file__).resolve().parents[2] / 'frontend/assets/osm/aeroports.json'
DEF = {0: 8.0, 1: 16.0, 2: 14.0, 3: 35.0}   # [ESTIMÉ]
RE = 6371000.0

def num(v):
    """« 12 », « 12.5 m », « 40' » → mètres"""
    m = re.match(r"\s*([0-9]+(?:[.,][0-9]+)?)\s*(m|ft|')?", str(v or ''))
    return float(m[1].replace(',', '.')) * (0.3048 if m[2] in ('ft', "'") else 1) if m else None

def area(p): return sum(p[i][0] * p[(i + 1) % len(p)][1] - p[(i + 1) % len(p)][0] * p[i][1] for i in range(len(p))) / 2

def dp(p, e):
    if len(p) < 3: return p
    (x1, y1), (x2, y2) = p[0], p[-1]; L = math.hypot(x2 - x1, y2 - y1); k, m = 0, 0
    for i in range(1, len(p) - 1):
        x, y = p[i]; d = abs((x - x1) * (y2 - y1) - (y - y1) * (x2 - x1)) / L if L else math.hypot(x - x1, y - y1)
        if d > m: k, m = i, d
    return dp(p[:k + 1], e)[:-1] + dp(p[k:], e) if m > e else [p[0], p[-1]]

def ring(p, e=0.4):
    if len(p) > 1 and p[0] == p[-1]: p = p[:-1]
    if len(p) < 3: return None
    k = max(range(len(p)), key=lambda i: math.dist(p[0], p[i]))
    q = dp(p[:k + 1], e)[:-1] + dp(p[k:] + [p[0]], e)[:-1]
    return q if len(q) >= 3 and abs(area(q)) >= 20 else None

def join(ways):
    """membres d'une relation multipolygone → anneaux fermés"""
    ways = [w[:] for w in ways if len(w) > 1]; out = []
    while ways:
        c = ways.pop()
        while c[0] != c[-1]:
            for i, w in enumerate(ways):
                if w[0] == c[-1]: c += w[1:]
                elif w[-1] == c[-1]: c += w[::-1][1:]
                else: continue
                ways.pop(i); break
            else: break
        if c[0] == c[-1]: out.append(c)
    return out

def inside(x, y, p):
    r = False
    for i in range(len(p)):
        (x1, y1), (x2, y2) = p[i - 1], p[i]
        if (y1 > y) != (y2 > y) and x < (x2 - x1) * (y - y1) / (y2 - y1) + x1: r = not r
    return r

def cen(p): return sum(q[0] for q in p) / len(p), sum(q[1] for q in p) / len(p)
def flat(p): return [round(v * 10) for q in p for v in q]
def edge(x, y, p):
    best = 1e9
    for i in range(len(p)):
        (x1, y1), (x2, y2) = p[i - 1], p[i]; dx, dy = x2 - x1, y2 - y1; L = dx * dx + dy * dy
        t = max(0, min(1, ((x - x1) * dx + (y - y1) * dy) / L)) if L else 0; best = min(best, math.hypot(x - x1 - t * dx, y - y1 - t * dy))
    return best

def convert(code, j):
    la0, lo0, rad = APT[code]; kx = math.cos(math.radians(la0)) * RE * math.pi / 180; ky = RE * math.pi / 180
    XY = lambda g: [((q['lon'] - lo0) * kx, (q['lat'] - la0) * ky) for q in g if q]
    blds, parts, jets, stands, seen = [], [], [], [], set()
    for e in j['elements']:
        if (e['type'], e['id']) in seen: continue
        seen.add((e['type'], e['id'])); t = e.get('tags', {}); aw = t.get('aeroway', '')
        if aw == 'parking_position':
            if e['type'] == 'node': stands.append((t.get('ref') or t.get('name') or '', XY([e]), t.get('direction')))
            elif e.get('geometry'): stands.append((t.get('ref') or t.get('name') or '', XY(e['geometry']), None))
            continue
        if aw == 'jet_bridge':
            if e.get('geometry'): jets.append(dp(XY(e['geometry']), 0.3))
            continue
        if aw == 'gate' or e['type'] == 'node' or t.get('location') == 'underground' or t.get('building') in ('no', 'roof_only'): continue
        if e['type'] == 'way': outs, ins = [XY(e.get('geometry') or [])], []
        else:
            g = lambda role: join([XY(m.get('geometry') or []) for m in e.get('members', []) if m['type'] == 'way' and (m.get('role') or 'outer') in role])
            outs, ins = g(('outer', 'outline')), g(('inner',))
        b = t.get('building', '') + ' ' + t.get('building:part', '')
        ty = 3 if aw in ('control_tower', 'tower') or t.get('man_made') == 'tower' or 'control_tower' in b or t.get('tower:type') == 'airport_control' else 1 if aw == 'terminal' or 'terminal' in b else 2 if aw == 'hangar' or 'hangar' in b else 0
        h, lv = num(t.get('height') or t.get('building:height')), num(t.get('building:levels')); est = h is None
        if h is None: h = lv * 3.2 + (num(t.get('roof:levels')) or 0) * 3 if lv else DEF[ty]
        lo = num(t.get('min_height')); lo = lo if lo is not None else (num(t.get('building:min_level')) or 0) * 3.2
        if not 2 <= h <= 600 or lo >= h: continue
        for o in outs:
            q = ring(o)
            if not q: continue
            hs = [r for r in (ring(i) for i in ins) if r and inside(*r[0], q)]
            (parts if t.get('building:part', 'no') != 'no' and 'building' not in t else blds).append([ty, h, lo, est, q, hs])
    # parties de bâtiment (hauteurs différentes) : elles remplacent le contour global si elles en couvrent l'essentiel
    keep = []
    for b in blds:
        mine = [p for p in parts if inside(*cen(p[4]), b[4])]
        if sum(abs(area(p[4])) for p in mine) >= 0.6 * abs(area(b[4])):
            for p in mine: p[0] = p[0] or b[0]
        else: keep.append(b)
    allb = keep + parts; terms = [b for b in allb if b[0] == 1]
    S = []
    for name, g, di in stands:
        if len(g) == 1:
            if num(di) is None: continue          # point sans orientation : inutilisable pour garer l'avion
            S.append([name, round(g[0][0] * 10), round(g[0][1] * 10), round(num(di)) % 360]); continue
        near = lambda p: min((edge(*p, b[4]) for b in terms), default=0)
        if near(g[0]) < near(g[-1]): g = g[::-1]  # le nez de l'avion est du côté de l'aérogare
        (x1, y1), (x2, y2) = g[-2], g[-1]
        if math.hypot(x2 - x1, y2 - y1) > 1: S.append([name, round(x2 * 10), round(y2 * 10), round(math.degrees(math.atan2(x2 - x1, y2 - y1))) % 360])
    return {'o': [la0, lo0], 'r': rad, 'd': j.get('osm3s', {}).get('timestamp_osm_base', '')[:10],
            'b': [[ty, round(h * 10), round(lo * 10), int(est), flat(q)] + [flat(i) for i in hs] for ty, h, lo, est, q, hs in allb], 'j': [flat(p) for p in jets], 's': S}

def main():
    res = json.loads(OUT.read_text(encoding='utf-8')) if OUT.exists() else {}
    for k in APT:
        f = pathlib.Path(DIR) / (k + '.json')
        if not f.exists(): print(k, ': pas de réponse Overpass,', 'données précédentes conservées' if k in res else 'absent'); continue
        res[k] = a = convert(k, json.loads(f.read_text(encoding='utf-8')))
        print(f"{k} : {len(a['b'])} bâtiments ({sum(b[0] == 1 for b in a['b'])} aérogares, {sum(b[3] for b in a['b'])} hauteurs estimées), {len(a['j'])} passerelles, {len(a['s'])} postes, données du {a['d']}")
    OUT.write_text(json.dumps(res, separators=(',', ':'), ensure_ascii=False), encoding='utf-8'); print(OUT, OUT.stat().st_size // 1024, 'Ko')

if __name__ == '__main__': main()
