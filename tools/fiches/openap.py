"""Données techniques des autres avions de ligne du registre, tirées d'OpenAP (TU Delft, LGPL v3). pip download openap --no-deps, puis : python3 tools/fiches/openap.py DOSSIER_openap/data/aircraft
Écrit data/fiches-openap.json : seulement des nombres relevés, aucun texte."""
import json, pathlib, sys, yaml
R = pathlib.Path(__file__).resolve().parents[2]; D = pathlib.Path(sys.argv[1])
M = {'a318': 'airbus-a318', 'a319': 'airbus-a319', 'a20n': 'airbus-a320neo', 'a321': 'airbus-a321', 'a21n': 'airbus-a321neo', 'a332': 'airbus-a330-200', 'a333': 'airbus-a330-300', 'a343': 'airbus-a340-300', 'a388': 'airbus-a380-800', 'b38m': 'boeing-737-max-8', 'b734': 'boeing-737-400-classic', 'b737': 'boeing-737-700', 'b738': 'boeing-737-800', 'b739': 'boeing-737-900', 'b744': 'boeing-747-400', 'b748': 'boeing-747-8i-747-8f', 'b752': 'boeing-757-200', 'b763': 'boeing-767-300', 'b772': 'boeing-777-200', 'b773': 'boeing-777-300', 'b788': 'boeing-787-8', 'b789': 'boeing-787-9', 'c550': 'cessna-citation-ii-550', 'e170': 'embraer-e170', 'e190': 'embraer-e190', 'e195': 'embraer-e195', 'e75l': 'embraer-e175'}
A = {a['id'] for a in json.loads((R / 'data/aeronefs-monde.json').read_text())['aeronefs']}; O = {}
for k, i in M.items():
    y = yaml.safe_load((D / f'{k}.yml').read_text()); assert i in A, i; w, f, c, e, p = (y.get(q) or {} for q in ('wing', 'fuselage', 'cruise', 'engine', 'pax'))
    O[i] = {q: v for q, v in {'mtow': y.get('mtow'), 'mlw': y.get('mlw'), 'oew': y.get('oew'), 'fuel': y.get('mfc'), 'vmo': y.get('vmo'), 'mmo': y.get('mmo'), 'plafond': y.get('ceiling'), 'pax': [p.get('low'), p.get('high'), p.get('max')], 'l': f.get('length'), 'larg': f.get('width'), 'e': w.get('span'), 's': w.get('area'), 'fl': w.get('sweep'), 'mach': c.get('mach'), 'dist': c.get('range'), 'nb': e.get('number'), 'mot': e.get('default')}.items() if v not in (None, [None] * 3)}
(R / 'data/fiches-openap.json').write_text(json.dumps(O, ensure_ascii=False, separators=(',', ':')) + '\n'); print(len(O))
