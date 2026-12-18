"""Vue aérienne schématique des aéroports (16/12/2026) : contours des bâtiments OpenStreetMap (tools/osm/data, © contributeurs
OpenStreetMap, ODbL) simplifiés pour la fiche « Aéroports et pistes » → data/aptmap.json (une entrée par code OACI)
Format : {ref:[lat,lon], b:[[k, [x0,y0,x1,y1,...]]]} — k : 0 bâtiment, 1 aérogare, 2 hangar, 3 tour, 4 passerelle ; mètres, x est, y nord."""
import json, os, glob
K = {'bat': 0, 'aerogare': 1, 'hangar': 2, 'tour': 3, 'passerelle': 4}
ALL = {}
def simp(pts, tol):
    if len(pts) < 4: return pts
    out = [pts[0]]
    for p in pts[1:]:
        if abs(p[0] - out[-1][0]) + abs(p[1] - out[-1][1]) >= tol: out.append(p)
    return out
for f in sorted(glob.glob('tools/osm/data/*.json')):
    d = json.load(open(f)); code = os.path.basename(f)[:-5]; B = []
    for b in d['b']:
        kind, pts = b[0], b[4]
        area = 0
        for i in range(len(pts)): x1, y1 = pts[i]; x2, y2 = pts[(i + 1) % len(pts)]; area += x1 * y2 - x2 * y1
        if abs(area) / 2 < 60 and kind == 'bat': continue   # petits abris
        p = simp(pts, 2.5); flat = []
        for x, y in p: flat += [round(x), round(y)]
        B.append([K.get(kind, 0), flat])
    ALL[code] = {'ref': d['ref'], 'b': B}
    print(code, len(B))
json.dump(ALL, open('data/aptmap.json', 'w'), separators=(',', ':'))
