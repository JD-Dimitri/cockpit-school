"""Pays, mers et villes du monde pour le survol et le point GPS (frontend/assets/monde/pays.json).
Source : Natural Earth 1:10m (pays, villes) et 1:50m (mers), domaine public (https://www.naturalearthdata.com). Noms français de Natural Earth.
Fichiers GeoJSON à placer dans un dossier : ne_10m_admin_0_countries, ne_50m_geography_marine_polys, ne_10m_populated_places.
Usage : python3 tools/monde_pays.py <dossier> frontend/assets/monde/pays.json
Coordonnées en centièmes de degré, écrites en différences (chaque point par rapport au précédent)."""
import json, sys, os
src, out = sys.argv[1], sys.argv[2]
def lire(n): return json.load(open(os.path.join(src, n + '.geojson'), encoding='utf-8'))['features']
def simple(P, tol):
    """Douglas-Peucker, sans récursion."""
    if len(P) < 4: return P
    g = [False] * len(P); g[0] = g[-1] = True; pile = [(0, len(P) - 1)]
    m = max(range(len(P)), key=lambda i: (P[i][0] - P[0][0]) ** 2 + (P[i][1] - P[0][1]) ** 2)
    if P[0] == P[-1]: g[m] = True; pile = [(0, m), (m, len(P) - 1)]
    while pile:
        a, b = pile.pop(); (x1, y1), (x2, y2) = P[a], P[b]; dx, dy = x2 - x1, y2 - y1; L = dx * dx + dy * dy; best = 0; k = -1
        for i in range(a + 1, b):
            x, y = P[i]; t = 0 if not L else max(0, min(1, ((x - x1) * dx + (y - y1) * dy) / L)); d = (x - x1 - t * dx) ** 2 + (y - y1 - t * dy) ** 2
            if d > best: best, k = d, i
        if best > tol * tol: g[k] = True; pile += [(a, k), (k, b)]
    return [p for p, q in zip(P, g) if q]
def anneaux(g, tol, mini):
    R = []
    for poly in (g['coordinates'] if g['type'] == 'MultiPolygon' else [g['coordinates']]):
        for a in poly:
            e = max(max(p[0] for p in a) - min(p[0] for p in a), max(p[1] for p in a) - min(p[1] for p in a)); P = simple([(p[0], p[1]) for p in a], min(tol, max(0.004, e * 0.012)))   # une petite île garde sa forme
            xs = [p[0] for p in P]; ys = [p[1] for p in P]
            if len(P) < 4 or max(max(xs) - min(xs), max(ys) - min(ys)) < mini: continue
            o, px, py = [], 0, 0
            for x, y in P[:-1]:
                x, y = round(x * 100), round(y * 100); o += [x - px, y - py]; px, py = x, y
            R.append(o)
    return R
CONT = {'Europe': 'Europe', 'Africa': 'Afrique', 'Asia': 'Asie', 'North America': 'Amérique du Nord', 'South America': 'Amérique du Sud', 'Oceania': 'Océanie', 'Antarctica': 'Antarctique', 'Seven seas (open ocean)': 'Îles de haute mer'}
pays = []
for f in lire('ne_10m_admin_0_countries'):
    p = f['properties']; r = anneaux(f['geometry'], 0.045, 0.06)
    r = r or anneaux(f['geometry'], 0.02, 0)
    if r: pays.append({'c': p['ISO_A2_EH'], 'n': p['NAME_FR'] or p['NAME'], 'k': CONT.get(p['CONTINENT'], ''), 'r': p['LABELRANK'], 'p': [round(p['LABEL_Y'], 2), round(p['LABEL_X'], 2)], 'a': r})
mers = []
for f in lire('ne_50m_geography_marine_polys'):
    p = f['properties']; r = anneaux(f['geometry'], 0.15, 0.5)
    if r: mers.append({'n': (p.get('name_fr') or p['name']), 'r': p['scalerank'], 'a': r})
villes = []
for f in lire('ne_10m_populated_places'):
    p = f['properties']; x, y = f['geometry']['coordinates'][:2]; villes.append([p['NAME_FR'] or p['NAME'], round(y, 3), round(x, 3), round(p['POP_MAX'] / 1000), p['ISO_A2'], 1 if p['ADM0CAP'] else 0])
villes.sort(key=lambda v: -v[3])
os.makedirs(os.path.dirname(out), exist_ok=True)
open(out, 'w', encoding='utf-8').write(json.dumps({'pays': pays, 'mers': mers, 'villes': villes}, ensure_ascii=False, separators=(',', ':')))
print(len(pays), 'pays', len(mers), 'mers', len(villes), 'villes', os.path.getsize(out) // 1024, 'Ko')
