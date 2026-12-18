"""Télécharge les bâtiments et postes de stationnement OpenStreetMap des aéroports du simulateur (API Overpass).

Usage : python3 tools/osm/fetch_osm.py [LFPG KJFK ...]     (sans argument : tous)
Variables : OSM_DIR (dossier des réponses brutes, défaut /tmp/osm), OVERPASS_URL (serveur, défaut overpass-api.de).
Autre source : fetch_osm_api.py (API OpenStreetMap par tuiles, sans les postes de stationnement), résultats dans tools/osm/data/.
Ensuite : python3 tools/osm/convert_osm.py
Données © contributeurs OpenStreetMap, licence ODbL.
"""
import json, os, sys, time, urllib.parse, urllib.request
UA = 'CockpitSchool/1.0 (https://github.com/JD-Dimitri/cockpit-school; educational)'
URL = os.environ.get('OVERPASS_URL') or os.environ.get('OVERPASS', 'https://overpass-api.de/api/interpreter')
DIR = os.environ.get('OSM_DIR', '/tmp/osm')
APT = {'LFPG': (49.0097, 2.5479, 4200), 'KJFK': (40.6413, -73.7781, 3500), 'FMEE': (-20.8871, 55.5103, 2200), 'LFPO': (48.7262, 2.3652, 3000),
       'LFPN': (48.7519, 2.1062, 1500), 'LFRJ': (48.5303, -4.1515, 2200), 'KJRB': (40.7012, -74.0090, 1000)}

def query(lat, lon, r):
    a = f'(around:{r},{lat},{lon})'
    # postes (parking_position) : le plus souvent tracés en LIGNE dans OpenStreetMap, parfois en point → « nwr »
    return (f'[out:json][timeout:180];(way["building"]{a};relation["building"]{a};way["building:part"]{a};relation["building:part"]{a};'
            f'nwr["aeroway"~"^(terminal|hangar|control_tower|tower|jet_bridge|parking_position|gate)$"]{a};way["man_made"="tower"]{a};);out geom;')

def main():
    os.makedirs(DIR, exist_ok=True)
    missing = []
    for k in (sys.argv[1:] or APT):
        la, lo, r = APT[k]; fn = os.path.join(DIR, k + '.json')
        if os.path.exists(fn) and os.path.getsize(fn) > 1000: print('déjà', k, flush=True); continue
        wait, ok = 30, False
        for att in range(int(os.environ.get('OSM_TRIES', '6'))):
            try:
                data = urllib.parse.urlencode({'data': query(la, lo, r)}).encode()
                raw = urllib.request.urlopen(urllib.request.Request(URL, data=data, headers={'User-Agent': UA}), timeout=240).read()
                j = json.loads(raw)
                if j.get('remark') or not j.get('elements'): raise RuntimeError('réponse incomplète : ' + str(j.get('remark')))
                with open(fn, 'wb') as f: f.write(raw)
                print('ok', k, len(j['elements']), 'éléments', len(raw) // 1024, 'Ko', flush=True); ok = True; break
            except Exception as e:
                print('err', k, att, str(e)[:120], flush=True); time.sleep(wait); wait = min(300, wait * 2)
        if not ok: missing.append(k)
        time.sleep(10)
    if missing: sys.exit('Aéroports non récupérés : ' + ' '.join(missing))

if __name__ == '__main__': main()
