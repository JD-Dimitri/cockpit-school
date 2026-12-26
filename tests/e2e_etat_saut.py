"""État de l'appareil après un saut d'étape (auteur, 26/12/2026 16:11) : carburant, masse, moteurs, train, portes, sur chaque étape des 10 appareils.
   Usage : FRONT_URL=http://localhost:8766 python3 tests/e2e_etat_saut.py [appareils]   (THREE_JS = copie locale de three.min.js r128)"""
import os, sys
from playwright.sync_api import sync_playwright
URL = os.environ.get('FRONT_URL', 'http://localhost:8766'); TJS = os.environ.get('THREE_JS', '/tmp/plane-trajectories-simulator/tests/node_modules/three/build/three.min.js')
C = {'a320': 'full-fw', 'lj60': 'full-lj60-ele', 's76': 'full-rw', 'h125': 'full-rw', 'r44': 'full-rw', 'b777': 'full-777-af', 'a350': 'full-350', 'a330': 'full-330', 'c172': 'full-c172', 'rafale': 'rafale-lfrj-lfrj'}
# étape(s) de démarrage dans l'ordre, étape d'arrêt (None : arrêt à la dernière étape). Écrit à la main depuis les check-lists, pas lu dans le module testé.
ETAPES = {'a320': ([14, 15], 25), 'a330': ([14, 15], 25), 'a350': ([14, 15], 25), 'b777': ([14, 15], 25), 'lj60': ([11], 17), 's76': ([9], 13), 'h125': ([9], 13), 'r44': ([9], 14), 'c172': ([9], 21), 'rafale': ([], None)}
VOL = ('Après décollage', 'Circuit', 'Transit', 'Approche', 'Appontage', 'Atterrissage', 'Montée', 'Instruments', 'Couches', 'Stabilisation', 'Observation', 'Descente', 'Retour')
LIRE = """()=>{const w=WB[ACK];return {k:GD.i,t:GD.steps[GD.i].t,ph:GD.steps[GD.i].ph,fly:GD.steps[GD.i].fly||'',sol:S.onGround,f:S.fuel,m:S.mass,eng:[!!S.eng[0],!!S.eng[1]],n2:S.n2,gear:S.gear,V:S.V,need:LS.need,block:LS.block,trip:LS.trip,court:!!LS.short,taxi:w.taxi,res:w.res30,max:w.fuelMax,mtow:w.mtow,mlw:w.mlw,bi:!!(A.twin||AL()||ACK==='lj60'||ACK==='rafale'),rw:A.kind==='rw',err:window.__PS_SAUT__&&__PS_SAUT__.err}}"""
ko = 0; n = 0
def dire(ok, t):
    global ko, n
    n += 1; ko += not ok
    if not ok: print('  ÉCHEC', t, flush=True)
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-gl=swiftshader', '--enable-unsafe-swiftshader'])
    for arg in sys.argv[1:] or list(C) + ['rafale:' + x for x in ('rafale-montee', 'rafale-pa-pa', 'rafale-pa-lfrj', 'rafale-lfrj-pa')]:
        a, _, mi = arg.partition(':'); mi = mi or C[a]
        c = b.new_context(viewport={'width': 480, 'height': 320})
        if os.path.exists(TJS): c.route('https://cdnjs.cloudflare.com/**', lambda r: r.fulfill(path=TJS, content_type='application/javascript'))
        g = c.new_page(); g.add_init_script("window.__PT_DEMO__=true;try{localStorage.setItem('sim-intro','1')}catch(e){}"); g.goto(f'{URL}/#/simulateur/go:{a}:{mi}:guide'); f = None
        for _ in range(150):
            g.wait_for_timeout(700); f = next((x for x in g.frames if x != g.main_frame), None)
            try:
                if f.evaluate("([a,m])=>typeof GD!=='undefined'&&GD.on&&GD.steps.length>4&&ACK===a&&MI===MISSIONS[m]&&!!window.__PS_SAUT__", [a, mi]): break
            except Exception: pass
        g.wait_for_timeout(1200); N = f.evaluate("()=>{const b=document.getElementById('brief'); if(b) b.hidden=true; try{BR.close()}catch(e){} return GD.steps.length}")
        D, AR = ETAPES[a]; prec = None; ko0 = ko; dep = f.evaluate("()=>GD.steps.findIndex(s=>/takeoff/i.test(s.fly||'')||s.ph==='Décollage')")
        def controle(k, sens):
            global_e = f.evaluate(LIRE); e = global_e; q = f"{a} étape {k} « {e['t'][:36]} » ({sens})"
            dire(e['k'] == k, f"{q} : ouvre l'étape {e['k']}"); dire(not e['err'], f"{q} : {e['err']}")
            attendu = [False, False]
            if D:
                if k > D[-1]: attendu = [True, e['bi']]
                elif len(D) > 1 and k > D[0]: attendu = [False, True]
                if AR is not None and k > AR: attendu = [False, False]
                if a == 'r44' or not e['bi']: e['eng'][1] = False; attendu[1] = False
                dire(e['eng'] == attendu, f"{q} : moteurs {e['eng']}, attendu {attendu}")
            cap = e['need'] if e['court'] else e['max']
            dire(0 < e['f'] <= cap + 1, f"{q} : carburant {e['f']:.0f} kg, capacité {cap:.0f}")
            if k <= dep: dire(e['f'] >= e['block'] - e['taxi'] - 5, f"{q} : carburant {e['f']:.0f} kg avant le décollage, bilan {e['block']:.0f}")
            else: dire(e['f'] < (e['need'] if e['court'] else e['block']) - e['taxi'] + 5 and e['f'] >= max((e['need'] if e['court'] else e['block']) - e['taxi'] - e['trip'], e['res']) * .97 - 5 and (e['ph'] not in ('Après décollage', 'Circuit') or e['f'] > e['block'] - e['taxi'] - e['trip'] * .8), f"{q} : carburant {e['f']:.0f} kg après le décollage")
            if e['ph'] in ('Atterrissage', 'Parking', 'Arrêt'): dire(e['m'] <= e['mlw'] + 5, f"{q} : masse {e['m']:.0f} kg, maximum à l'atterrissage {e['mlw']}")
            if not e['court']: dire(e['m'] <= e['mtow'] + e['taxi'], f"{q} : masse {e['m']:.0f} kg, maximum {e['mtow']}")
            if e['fly'] in ('climb', 'cruise', 'descent', 'approach', 'land', 'hCruise', 'hLand', 'pattern') or (a == 'rafale' and e['ph'] in VOL): dire(not e['sol'], f"{q} : l'appareil est au sol")
            if e['sol'] and not e['rw']: dire(e['gear'], f"{q} : au sol, train rentré")
            return e
        if a != 'rafale':
            o = f.evaluate('()=>LS.ok'); mauvais = [x for x, v in o.items() if not v]; dire(mauvais == (['fuel'] if a == 'a320' else []), f'{a} : devis proposé hors limites {mauvais}')   # A320 New York → Paris : étape trop longue, dit à l\'élève
        for k in range(1, N):
            f.evaluate("(k)=>JUMP(k,'guide')", k); g.wait_for_timeout(900); e = controle(k, 'avance')
            if prec is not None: dire(e['f'] <= prec + 1, f"{a} étape {k} : le carburant remonte de {prec:.0f} à {e['f']:.0f} kg")
            prec = e['f']; print(f"  {a} {k:2d} {e['t'][:40]:40s} {e['f']:8.0f} kg  masse {e['m']:8.0f}  moteurs {''.join('01'[x] for x in e['eng'])}", flush=True)
        r = max(1, dep - 1); f.evaluate("(k)=>JUMP(k,'guide')", r)      # retour en arrière : depuis la fin jusqu'à l'étape d'avant le décollage
        for _ in range(40):
            g.wait_for_timeout(500)
            if f.evaluate("()=>GD.i") == r and not f.evaluate("()=>__PS_SAUT__.k!=null"): break
        g.wait_for_timeout(600); controle(r, 'retour')
        print(f"{'OK' if ko == ko0 else 'ÉCHEC'}  {a} {mi} : {N - 1} étapes, puis retour à l'étape {r}", flush=True); c.close()
    b.close()
print(f'{n - ko}/{n} contrôles'); sys.exit(bool(ko))
