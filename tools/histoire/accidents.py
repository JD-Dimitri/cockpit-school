"""Histoire : tous les accidents et incidents des bases publiques du NTSB (1962 à aujourd'hui) et de Wikidata (monde), en fichiers compacts par année.

Entrée (dossier passé en argument, non versionné) : tables events, aircraft, narratives, Events_Sequence, Occurrences, Country exportées en CSV par mdbtools (mdb-export) depuis les trois bases publiques du NTSB
(https://data.ntsb.gov/avdata : avall.mdb, Pre2008.mdb, PRE1982.MDB) et wd.json (requête Wikidata). Sortie : data/accidents-<année>.json, data/accidents-monde.json, data/accidents-index.json.
Règles : aucun nom de personne ; exploitant cité seulement pour le transport commercial ; immatriculation non reprise ; textes du NTSB laissés dans leur langue.
Types d'événement et phases : traduction des codes officiels du NTSB. python3 -I tools/histoire/accidents.py /tmp/acc
"""
import csv, json, re, sys, pathlib, collections, urllib.parse
csv.field_size_limit(10**9); D = pathlib.Path(sys.argv[1]); OUT = pathlib.Path(__file__).resolve().parents[2] / 'data'
def lire(f): return csv.DictReader(open(D / f, encoding='utf-8', errors='replace'))
# ---------- types d'événement (libellés français) ----------
LIB = []
def L(t):
    if t not in LIB: LIB.append(t)
    return LIB.index(t)
MOD = {'000': 'Cause indéterminée', '010': 'Erreur de chargement', '020': 'Avitaillement ou service au sol', '030': 'Préparation du vol', '040': 'Entretien de l\'avion', '050': 'Inspection de l\'avion', '060': 'Tentative de rétablissement', '070': 'Événement d\'aéroport', '080': 'Manutention au sol', '081': 'Personne touchée par l\'avion, l\'hélice ou le rotor', '082': 'Souffle ou aspiration (hélice, réacteur, rotor)', '090': 'Contact anormal avec la piste', '091': 'Queue touchant la piste', '092': 'Atterrissage dur', '093': 'Aile, rotor ou flotteur traînant au sol', '094': 'Train d\'atterrissage affaissé', '095': 'Train non configuré', '096': 'Capotage', '097': 'Basculement', '100': 'Événement de circulation aérienne', '110': 'Sécurité cabine', '120': 'Impact sans perte de contrôle (CFIT)', '130': 'Descente d\'urgence', '140': 'Arrêt moteur', '150': 'Feu ou fumée', '160': 'Explosion', '170': 'Feu après l\'impact', '180': 'Explosion après l\'impact', '190': 'Problème de carburant', '191': 'Alimentation en carburant coupée', '192': 'Panne sèche', '193': 'Carburant contaminé', '194': 'Mauvais carburant', '200': 'Collision au sol', '210': 'Givrage de la cellule', '220': 'Vol à basse hauteur', '230': 'Perte de contrôle au sol', '231': 'Basculement dynamique', '232': 'Résonance sol', '240': 'Perte de contrôle en vol', '241': 'Décrochage ou vrille', '242': 'Perte d\'efficacité du rotor de queue', '244': 'Anneau tourbillonnaire', '245': 'Choc du mât rotor', '250': 'Collision en vol', '260': 'Quasi-collision, alerte TCAS', '270': 'Manœuvre brusque', '271': 'Assiette anormale en vol', '280': 'Erreur de navigation', '281': 'Écart de route', '282': 'Écart d\'altitude', '284': 'Mauvaise piste ou mauvais aéroport', '300': 'Sortie de piste', '310': 'Choc avec un animal', '320': 'Incursion sur piste', '330': 'Panne d\'un système', '331': 'Pressurisation ou climatisation', '332': 'Panne électrique', '333': 'Panne des commandes de vol', '334': 'Panne d\'instruments', '335': 'Panne de navigation', '336': 'Panne de communication', '337': 'Rupture de structure', '338': 'Pièce détachée en vol', '340': 'Panne du groupe motopropulseur', '341': 'Perte totale de puissance moteur', '342': 'Perte partielle de puissance moteur', '343': 'Éclatement moteur non contenu', '350': 'Sûreté ou acte criminel', '360': 'Turbulence', '361': 'Turbulence de sillage', '362': 'Turbulence en ciel clair', '370': 'Atterrissage trop court', '380': 'Dépassement de piste', '390': 'Cisaillement de vent ou orage', '400': 'Autre phénomène météo', '401': 'Vol à vue entré dans les nuages', '402': 'Perte des repères visuels', '410': 'Alerte de relief', '420': 'Alerte anticollision', '430': 'Alerte de décrochage', '440': 'Atterrissage forcé', '441': 'Amerrissage forcé', '450': 'Matières dangereuses', '460': 'Évacuation', '470': 'Choc avec le relief ou un obstacle', '480': 'Charge externe (hélicoptère)', '490': 'Collision au décollage ou à l\'atterrissage', '500': 'Perte de portance', '510': 'Remorquage de planeur', '600': 'Exercice ou simulation', '850': 'Événement médical', '900': 'Autre', '901': 'Choc avec des oiseaux', '990': 'Avion disparu'}
OCC = {'100': MOD['270'], '110': MOD['282'], '120': 'Glissement de la cargaison', '130': MOD['330'], '131': 'Panne d\'hélice', '132': 'Panne de rotor', '140': 'Dépressurisation', '150': MOD['441'], '160': MOD['093'], '170': 'Feu ou explosion', '171': 'Feu', '172': 'Explosion', '180': MOD['440'], '196': 'Train non sorti', '197': 'Train non rentré', '198': 'Train rentré au sol', '200': MOD['092'], '210': MOD['450'], '220': 'Collision en vol avec un obstacle', '230': 'Collision avec le relief ou l\'eau', '231': 'Amerrissage train sorti', '232': 'Atterrissage train rentré', '240': 'Phénomène météo en vol', '250': MOD['240'], '260': MOD['230'], '270': MOD['250'], '271': 'Collision entre avions au sol', '280': 'Quasi-collision', '290': 'Piqué au sol', '300': MOD['096'], '310': 'Collision au sol avec un obstacle', '320': 'Sol accidenté ou eau', '330': 'Phénomène météo au sol', '340': MOD['380'], '350': 'Perte de puissance moteur', '351': MOD['341'], '352': MOD['342'], '353': MOD['341'], '354': MOD['342'], '355': 'Moteur arraché', '360': MOD['082'], '370': MOD['081'], '380': MOD['097'], '390': MOD['370'], '400': MOD['000'], '410': MOD['361'], '420': MOD['990'], '430': MOD['900']}
for k in ('190', '191', '192', '193', '194', '195'): OCC[k] = MOD['094']
ANC = {'0': 'Dégâts de grêle', '1': 'Foudre', '2': 'Manœuvre d\'évitement', '3': MOD['282'], '4': MOD['441'], '5': MOD['990'], '6': MOD['900'], '7': MOD['000'], 'A': 'Cheval de bois (embardée au sol)', 'B': MOD['093'], 'C': 'Atterrissage train rentré', 'D': 'Amerrissage train sorti', 'E': MOD['094'], 'F': 'Train rentré au sol', 'G': MOD['092'], 'H': MOD['096'], 'I': MOD['097'], 'J': MOD['380'], 'K': MOD['370'], 'L': 'Collision entre avions', 'L0': MOD['250'], 'L1': 'Collision, un avion en vol', 'L2': 'Collision entre avions au sol', 'M': 'Collision avec le relief ou l\'eau', 'M0': MOD['120'], 'M1': 'Impact après perte de contrôle', 'N0': 'Choc avec des câbles ou poteaux', 'N1': 'Choc avec des arbres', 'N2': 'Choc avec une habitation', 'N3': 'Choc avec un bâtiment', 'N4': 'Choc avec une clôture', 'N5': 'Choc avec un pylône', 'N6': 'Choc avec les feux de piste ou d\'approche', 'N8': MOD['310'], 'ND': 'Choc avec un avion en stationnement', 'NE': 'Choc avec un véhicule', 'P': MOD['901'], 'Q': MOD['241'], 'R': 'Feu ou explosion', 'R0': 'Feu ou explosion en vol', 'R1': 'Feu ou explosion au sol', 'S': MOD['337'], 'T': 'Moteur arraché', 'U': 'Panne moteur', 'V': 'Panne d\'hélice ou de rotor', 'W': MOD['081'], 'X': 'Personne touchée par un réacteur', 'Y': MOD['082'], 'Z': MOD['360']}
def anc(c): return ANC.get(c) or ANC.get(c[:1]) or ('Choc avec un obstacle' if c[:1] == 'N' else None)
PH = ['Stationnement', 'Roulage', 'Décollage', 'Montée', 'Croisière', 'Descente', 'Approche', 'Atterrissage', 'Manœuvres', 'Vol stationnaire', 'Après l\'impact']
def ph_occ(c): return {'50': 0, '51': 1, '52': 2, '53': 3, '54': 4, '55': 5, '56': 6, '57': 7, '58': 8, '59': 9}.get(c[:2], -1)
def ph_anc(c): return {'A': 0, 'B': 1, 'C': 2, 'E': 7, 'D': 8}.get(c[:1], -1) if c not in ('D0', 'D1', 'D2', 'EB', 'EC', 'ED', 'EA') else {'D0': 3, 'D1': 4, 'D2': 5}.get(c, 6)
def ph_mod(t):
    for k, v in (('Standing', 0), ('Prior to flight', 0), ('Pushback', 1), ('Taxi', 1), ('Takeoff', 2), ('Initial climb', 2), ('Enroute-climb', 3), ('Enroute-descent', 5), ('Enroute', 4), ('Approach', 6), ('Landing', 7), ('Maneuvering-hover', 9), ('Maneuvering', 8), ('Emergency descent', 5), ('Uncontrolled descent', 5), ('Autorotation', 5), ('Post-impact', 10)):
        if t.startswith(k): return v
    return -1
# ---------- mise en forme ----------
def propre(s, n=0): s = re.sub(r'\s+', ' ', re.sub(r'\([a-z0-9 ]{0,3}\)\s*$', '', s or '')).strip(); return s if not n or len(s) <= n else s[:n].rsplit(' ', 1)[0] + '…'
def titre(s): s = propre(s); return re.sub(r"[A-Za-zÀ-ÿ]+", lambda m: m.group(0).capitalize(), s.lower()) if s.isupper() or s.islower() else s
def avion(a, b): b = propre(b); a = titre(a); return propre((a + ' ' + b) if not b.lower().startswith(a.lower()) else b, 48)
def e(x):
    try: return int(float(x or 0))
    except ValueError: return 0
AN = collections.defaultdict(list); DEG = {'DEST': 3, 'SUBS': 2, 'MINR': 1, 'D': 3, 'S': 2, 'M': 1}
# pays : les deux bases n'emploient pas les mêmes codes (Pre2008 : codes FIPS) ; tout est ramené au code ISO, préfixé « = » (sans préfixe : État des États-Unis)
ISO = {r['COUNTRY_NAME'].lower(): r['COUNTRY_CODE'] for r in lire('a_pays.csv')}; ISO.update({'republic of korea': 'KR', 'taiwan': 'TW', 'macedonia': 'MK', 'turkey': 'TR', 'swaziland': 'SZ', 'zaire': 'CD', 'west indies': '', 'unknown': '', 'netherlands antilles': 'AN', 'russia': 'RU', 'burma': 'MM'})
NOMS = {r['COUNTRY_CODE']: r['COUNTRY_NAME'] for r in lire('a_pays.csv')}; FIPS = {r['COUNTRY_CODE']: r['COUNTRY_NAME'] for r in lire('b_pays.csv')}
def pays_iso(c, ancien):
    if ancien: n = FIPS.get(c, ''); c = ISO.get(n.lower(), '')
    else: n = NOMS.get(c, c)
    return '' if not c or c == 'UN' else '=' + c if re.match(r'[A-Z]{2}$', c) and c[0] not in 'QX' else '=' + n
def modernes(ev, ac, na, evs):
    A = collections.defaultdict(list); N = {}
    for r in lire(ac): A[r['ev_id']].append(r)
    for r in lire(na):
        t = propre(r['narr_cause'])
        if t and r['ev_id'] not in N: N[r['ev_id']] = t
    for r in lire(ev):
        an = r['ev_year']; d = r['ev_date']
        if not an.isdigit() or not d: continue
        L1 = A.get(r['ev_id'], []); com = any(a['far_part'] in ('121', '125', '129', '135', 'NUSC', '137C') for a in L1); pays = (r['ev_country'] or '').strip()
        op = '' if not com else ' / '.join(dict.fromkeys(titre(a['oper_name']) for a in L1 if a['far_part'] in ('121', '125', '129', '135', 'NUSC') and a['oper_name'] and not a['oper_individual_name']))
        q = evs.get(r['ev_id'], []); T = list(dict.fromkeys(L(x) for x, _ in q if x))[:4]; P = next((p for _, p in q if p >= 0), -1)
        AN[int(an)].append([1 if r['ev_type'] == 'INC' else 0, d[:2] + d[3:5], titre(r['ev_city']), (r['ev_state'] or '').strip() if pays in ('USA', 'US', '') else pays_iso(pays, ev[0] == 'b'), propre(' + '.join(dict.fromkeys(avion(a['acft_make'], a['acft_model']) for a in L1)), 100), propre(op, 70), e(r['inj_tot_f']), e(r['inj_tot_s']), e(r['inj_tot_m']), T, P, max([DEG.get(a['damage'], 0) for a in L1] or [0]), 1 if com else 2 if any(a['far_part'] in ('PUBU', 'PUBL', 'ARMF', 'PUB') for a in L1) else 0, propre(r['ntsb_no']), propre(N.get(r['ev_id'], ''), 420)])
E1 = collections.defaultdict(list)
for r in lire('a_seq.csv'):
    d = r['Occurrence_Description']; c = r['Occurrence_Code']; E1[r['ev_id']].append((e(r['Defining_ev']) != 1, e(r['Occurrence_No']), MOD.get(c[3:6].ljust(3, '0')) if len(c) >= 5 else None, ph_mod(d)))
E1 = {k: [(t, p) for _, _, t, p in sorted(v, key=lambda x: x[:2])] for k, v in E1.items()}
modernes('a_events.csv', 'a_aircraft.csv', 'a_narratives.csv', E1); E1 = None
E2 = collections.defaultdict(list)
for r in lire('b_occ.csv'): E2[r['ev_id']].append((e(r['Occurrence_No']), OCC.get(r['Occurrence_Code']), ph_occ(r['Phase_of_Flight'])))
E2 = {k: [(t, p) for _, t, p in sorted(v, key=lambda x: x[0])] for k, v in E2.items()}
modernes('b_events.csv', 'b_aircraft.csv', 'b_narratives.csv', E2); E2 = None
# ---------- 1962 à 1981 ----------
CT = collections.defaultdict(dict)
for r in csv.reader(open(D / 'c_ct.csv', encoding='utf-8', errors='replace')): CT[r[0]][r[1]] = r[2]
US = dict(zip('ALABAMA,ALASKA,ARIZONA,ARKANSAS,CALIFORNIA,COLORADO,CONNECTICUT,DELAWARE,FLORIDA,GEORGIA,HAWAII,IDAHO,ILLINOIS,INDIANA,IOWA,KANSAS,KENTUCKY,LOUISIANA,MAINE,MARYLAND,MASSACHUSETTS,MICHIGAN,MINNESOTA,MISSISSIPPI,MISSOURI,MONTANA,NEBRASKA,NEVADA,NEW HAMPSHIRE,NEW JERSEY,NEW MEXICO,NEW YORK,NORTH CAROLINA,NORTH DAKOTA,OHIO,OKLAHOMA,OREGON,PENNSYLVANIA,RHODE ISLAND,SOUTH CAROLINA,SOUTH DAKOTA,TENNESSEE,TEXAS,UTAH,VERMONT,VIRGINIA,WASHINGTON,WEST VIRGINIA,WISCONSIN,WYOMING,DISTRICT OF COLUMBIA,PUERTO RICO,VIRGIN ISLANDS,CANADA,MEXICO'.split(','), 'AL,AK,AZ,AR,CA,CO,CT,DE,FL,GA,HI,ID,IL,IN,IA,KS,KY,LA,ME,MD,MA,MI,MN,MS,MO,MT,NE,NV,NH,NJ,NM,NY,NC,ND,OH,OK,OR,PA,RI,SC,SD,TN,TX,UT,VT,VA,WA,WV,WI,WY,DC,PR,VI,=CA,=MX'.split(',')))
REM = {r['RecNum']: propre(r['REMARKS'], 200) for r in lire('c2.csv') if r['REMARKS']}; VU = {}
for r in lire('c1.csv'):
    d = r['DATE_OCCURRENCE']
    if len(d) < 8: continue
    an = 1900 + int(d[6:8]); cl = r['ACC_INC_CLASS']; T = [L(x) for x in dict.fromkeys(filter(None, (anc(r['ACCIDENT_TYPE1']), anc(r['ACCIDENT_TYPE2']))))]; com = bool(r['NAME_COMM_CARR'].strip() or r['OPERATION_TYPE'].strip()); ph = ph_anc(r['OPERATION_PHASE1'])
    tot = any(e(r['GRAND_TOTAL_' + k]) for k in ('FATAL', 'SERIOUS', 'MINOR', 'NONE')); f = lambda k: e(r['GRAND_TOTAL_' + k]) if tot else e(r['TOTAL_ABRD_' + k]) + e(r['OTHER_GRND_' + k]); lieu = re.sub(r',[^,]*$', '', r['LOCATION'])
    k = (r['DOCKET_NO'].strip(), d); row = [1 if cl in 'CDEHIJ' and cl else 0, d[:2] + d[3:5], titre(lieu), US.get(CT['LOCAT_STATE_TERR'].get(r['LOCAT_STATE_TERR'], ''), '').lstrip('=') or titre(CT['LOCAT_STATE_TERR'].get(r['LOCAT_STATE_TERR'], '')), avion(r['ACFT_MAKE'], r['ACFT_MODEL']), propre(titre(CT['NAME_COMM_CARR'].get(r['NAME_COMM_CARR'].strip(), '')), 70) if com else '', f('FATAL'), f('SERIOUS'), f('MINOR'), T, ph, DEG.get(r['ACFT_ADAMG'], 0), 1 if com else 0, propre(r['DOCKET_NO']), REM.get(r['RecNum'], '')]
    if US.get(CT['LOCAT_STATE_TERR'].get(r['LOCAT_STATE_TERR'], ''), '')[:1] == '=': row[3] = '=' + row[3]
    if k[0] and k in VU: # même dossier : collision entre deux avions, une seule ligne
        o = VU[k]; o[4] = propre(o[4] + ' + ' + row[4], 100) if row[4] not in o[4] else o[4]
        for i in (6, 7, 8): o[i] = max(o[i], row[i]) if tot else o[i] + row[i]   # total général : déjà commun aux deux avions
        continue
    VU[k] = row; AN[an].append(row)
# ---------- monde : Wikidata ----------
W = {}
for r in json.load(open(D / 'wd.json'))['results']['bindings']:
    v = {k: x['value'] for k, x in r.items()}; q = v['e'].rsplit('/', 1)[1]; o = W.setdefault(q, {'d': '', 'cl': [], 'ol': [], 'al': [], 'tl': []})
    if v.get('d') and (not o['d'] or v['d'] < o['d']) and re.match(r'\d{4}-', v['d']): o['d'] = v['d'][:10]
    for k in ('cl', 'ol', 'al', 'tl'):
        if v.get(k) and v[k] not in o[k] and not re.match(r'Q\d+$', v[k]): o[k].append(v[k])
    for k in ('l', 'lf', 'w', 'wf', 'dead', 'inj', 'surv'):
        if v.get(k) and k not in o: o[k] = v[k]
def wp(u): return urllib.parse.unquote(u.rsplit('/wiki/', 1)[1]) if u else ''
M = [[q, o['d'], (o.get('lf') or '')[:1].upper() + (o.get('lf') or '')[1:], o.get('l', ''), o['cl'][0] if o['cl'] else '', ' / '.join(o['ol'][:2]), ' / '.join(o['al'][:2]), e(o['dead']) if 'dead' in o else -1, e(o['inj']) if 'inj' in o else -1, e(o['surv']) if 'surv' in o else -1, wp(o.get('wf')), wp(o.get('w')), ' / '.join(o['tl'][:2])] for q, o in W.items() if o['d'] and (o.get('l') or o.get('lf'))]
M.sort(key=lambda x: x[1])
def ecrire(n, o): (OUT / (n + '.json')).write_text(json.dumps(o, ensure_ascii=False, separators=(',', ':')), encoding='utf-8')
idx = []
for an in sorted(AN):
    R = sorted(AN[an], key=lambda x: x[1]); ecrire(f'accidents-{an}', R); idx.append([an, len(R), sum(r[0] for r in R), sum(1 for r in R if r[6] > 0), sum(r[6] for r in R), sum(1 for r in R if r[12] == 1)])
ecrire('accidents-monde', M)
ecrire('accidents-index', {'sources': {'ntsb': 'NTSB, bases publiques avall.mdb, Pre2008.mdb et PRE1982.MDB (domaine public, États-Unis)', 'wikidata': 'Wikidata (CC0)'}, 'extrait': '2026-12-26', 'champs': ['incident', 'mmjj', 'lieu', 'etat_ou_pays', 'aeronef', 'exploitant', 'morts', 'blesses_graves', 'blesses_legers', 'types', 'phase', 'degats', 'usage', 'dossier', 'texte_ntsb'], 'types': LIB, 'phases': PH, 'annees': idx, 'monde': len(M)})
print(len(idx), 'années', sum(i[1] for i in idx), 'événements NTSB', sum(i[2] for i in idx), 'incidents ;', len(M), 'événements Wikidata')
