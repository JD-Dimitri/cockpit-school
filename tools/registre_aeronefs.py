"""Registre mondial des aéronefs (directive GO_GLOBAL_AVIATION_UNIVERSE, 27/12/2026) : tools/registre/aeronefs.txt → data/aeronefs-monde.json.
Recensé, modélisé et validé sont trois états séparés : seul l'état « recensé » vient de ce fichier ; les autres viennent des appareils du simulateur (data/aircraft.json, Rafale) et des validations de l'auteur.
Usage : python3 tools/registre_aeronefs.py [--verifier]"""
import json, pathlib, re, sys, unicodedata
R = pathlib.Path(__file__).resolve().parents[1]; SORTIE = R / 'data/aeronefs-monde.json'
CAT = [('commercial', 'Aviation commerciale'), ('affaires', "Aviation d'affaires"), ('leger', 'Aviation légère'), ('voltige', 'Voltige'), ('ulm', 'ULM'), ('autogire', 'Autogires'), ('planeur', 'Planeurs'), ('ballon', 'Ballons'), ('dirigeable', 'Dirigeables'), ('evtol', 'eVTOL'),
       ('helico', 'Hélicoptères'), ('helicomil', 'Hélicoptères militaires et convertibles'), ('militaire', 'Aviation militaire'), ('pionnier', 'Pionniers'), ('guerre1', 'Première Guerre mondiale'), ('entredeux', 'Entre-deux-guerres'), ('guerre2', 'Seconde Guerre mondiale'), ('civilhist', 'Aviation civile historique'),
       ('lourd', 'Transport lourd'), ('amphibie', 'Hydravions et amphibies'), ('experimental', 'Aéronefs expérimentaux et spatiaux'), ('lanceur', 'Fusées et lanceurs'), ('spatial', 'Satellites, stations et vaisseaux spatiaux'), ('drone', 'Drones')]
J = '02/01/2027'
SRC = {'S': ['MSFS 2024, édition Standard', 'https://fselite.net/content/all-aircraft-featured-in-microsoft-flight-simulator-2024/', 'presse'], 'D': ['MSFS 2024, édition Deluxe', 'https://fselite.net/content/all-aircraft-featured-in-microsoft-flight-simulator-2024/', 'presse'],
       'P': ['MSFS 2024, édition Premium Deluxe', 'https://fselite.net/content/all-aircraft-featured-in-microsoft-flight-simulator-2024/', 'presse'], 'A': ['MSFS 2024, édition Aviator', 'https://fselite.net/content/all-aircraft-featured-in-microsoft-flight-simulator-2024/', 'presse'],
       '0': ['MSFS 2020', 'https://forums.flightsimulator.com/t/a-history-of-msfs-aircraft/573417', "forum de l'éditeur"], 'F': ['Flight Simulator X', 'https://forums.flightsimulator.com/t/a-history-of-msfs-aircraft/573417', "forum de l'éditeur ; éditions Deluxe et Acceleration non relevées"],
       '4': ['Flight Simulator 2004', 'https://flyawaysimulation.com/ask/answers/fs2004-included-aircraft-list/', 'presse'], 'X': ['X-Plane 12', 'https://flyawaysimulation.com/ask/answers/default-aircraft-x-plane-12/', 'presse'],
       'C': ['DCS World', 'https://www.digitalcombatsimulator.com/en/products/planes/?SHOWALL_1=1', 'catalogue officiel'], 'I': ['IL-2 — Flying Circus', 'https://store.steampowered.com/bundle/62284', "boutique de l'éditeur ; modules de la Seconde Guerre mondiale non relevés"],
       'G': ['FlightGear', 'https://wiki.flightgear.org/Tom', 'table des modèles du wiki officiel ; relevé partiel'], 'L': ["Directive de l'auteur", '', 'liste du 27/12/2026'], 'B': ["Demande de l'auteur", '', 'fusées, satellites et drones, 02/01/2027']}
MOT = {'p': 'à pistons', 't': 'turbopropulseur', 'j': 'à réaction', 'r': 'turbine de rotor', 'e': 'électrique', 'f': 'fusée'}
# (nom complet) → appareil du simulateur, validation visuelle humaine
NOTRE = {'Airbus A320-200': 'a320', 'Airbus A350-900': 'a350', 'Airbus A330-900neo': 'a330', 'Boeing 777-300ER': 'b777', 'Bombardier Learjet Learjet 60': 'lj60', 'Cessna 172P Skyhawk': 'c172', 'Dassault Rafale B': 'rafale', 'Robinson R44 Raven II': 'r44', 'Airbus Helicopters H125 (AS350)': 'h125', 'Sikorsky S-76': 's76'}
VALIDE = {'b777': "validation visuelle de l'auteur, 27/12/2026"}
SUITE = {'Aérospatiale et BAC Concorde': 1, 'Lockheed et Lockheed Martin U-2S Dragon Lady': 1}
ident = lambda s: re.sub(r'[^a-z0-9]+', '-', unicodedata.normalize('NFD', s.lower()).encode('ascii', 'ignore').decode()).strip('-')
def moteurs(s):
    if s == '0': return [0, 'sans moteur']
    if s == '-': return [None, 'non relevée']
    n, L = 0, []
    for m in re.finditer(r'(\d*)([ptjref])', s): n += int(m[1] or 0); L.append(MOT[m[2]])
    assert L, s; return [n or None, ' et '.join(L)]
def construire():
    K = json.loads((R / 'tools/registre/caracteristiques.json').read_text())
    A, vus, c = [], set(), None
    for i, l in enumerate((R / 'tools/registre/aeronefs.txt').read_text().splitlines(), 1):
        if not l.strip() or l[0] == '#': continue
        if l[0] == '@': c = l[1:].split('|'); assert c[0] in dict(CAT) and len(c) == 3, (i, l); continue
        n, an, m, src = l.split(';'); assert set(src) <= set(SRC) and src, (i, l); plein = n if n.startswith(c[2]) or c[2] in ('Autres', 'Divers') else c[2] + ' ' + n; k = ident(c[2] + ' ' + n); assert k not in vus, (i, 'doublon', k); vus.add(k)
        assert not an or 1700 < int(an) < 2027, (i, l); notre = NOTRE.get(c[2] + ' ' + n)
        A.append({'id': k, 'n': plein, 'f': c[2], 'v': n, 'p': c[1], 'c': c[0], 'a': int(an) if an else None, 'm': moteurs(m), 's': src, **({'k': K[k]} if k in K else {}), **({'ac': notre, 'val': VALIDE.get(notre)} if notre else {}), **({'suite': 1} if SUITE.get(c[2] + ' ' + n) else {})})
    assert {a.get('ac') for a in A if a.get('ac')} == set(NOTRE.values()), set(NOTRE.values()) - {a.get('ac') for a in A}
    assert not set(K) - vus, set(K) - vus; assert all(x['c'] and all(u[1].startswith('https://') for u in x['u']) and x['u'] for x in K.values())
    return json.dumps({'releve': J, 'categories': CAT, 'sources': SRC, 'aeronefs': A}, ensure_ascii=False, separators=(',', ':')) + '\n'
if __name__ == '__main__':
    t = construire(); d = json.loads(t)
    if '--verifier' in sys.argv: assert SORTIE.read_text() == t, 'data/aeronefs-monde.json à refaire : python3 tools/registre_aeronefs.py'; print('registre à jour')
    else: SORTIE.write_text(t)
    print(len(d['aeronefs']), 'aéronefs ;', ', '.join(f"{b} {sum(a['c'] == k for a in d['aeronefs'])}" for k, b in CAT))
