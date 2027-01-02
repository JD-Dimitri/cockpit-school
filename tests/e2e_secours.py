"""Accident : épave posée sur le relief, secours cherchés autour du point GPS, délai de route réel, véhicules modélisés, équipes qui descendent et travaillent.
Servir frontend/dist (FRONT_URL), puis : python3 tests/e2e_secours.py [appareil…]   (la réponse d'OpenStreetMap est simulée)"""
import json, os, sys
from playwright.sync_api import sync_playwright
U = os.environ.get('FRONT_URL', 'http://localhost:8766').rstrip('/'); ko = []; MI = {'a320': 'full-fw', 'a330': 'full-330', 'a350': 'full-350', 'b777': 'full-777-af', 'lj60': 'full-lj60-nce', 's76': 'full-rw', 'h125': 'full-rw', 'r44': 'full-rw', 'c172': 'full-c172', 'rafale': 'rafale-lfrj-lfrj'}
OSM = {'elements': [{'type': 'node', 'lat': 48.80, 'lon': 2.13, 'tags': {'amenity': 'fire_station', 'name': 'Caserne A'}}, {'type': 'node', 'lat': 48.95, 'lon': 2.30, 'tags': {'amenity': 'fire_station', 'name': 'Caserne lointaine'}}, {'type': 'node', 'lat': 48.79, 'lon': 2.05, 'tags': {'amenity': 'police', 'name': 'Poste B'}}, {'type': 'way', 'center': {'lat': 48.83, 'lon': 2.12}, 'tags': {'amenity': 'hospital', 'emergency': 'yes', 'name': 'Hôpital C'}}]}
def ok(c, m, d=''):
    print('OK   ' if c else 'ÉCHEC', m, '' if c else d, flush=True)
    if not c: ko.append(m)
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-gl=swiftshader', '--enable-unsafe-swiftshader'])
    for ac in sys.argv[1:] or ['c172', 'a320']:
        c = b.new_context(viewport={'width': 1000, 'height': 640}); c.add_init_script("window.__PT_DEMO__=true; try{localStorage.setItem('ps-osm','1')}catch(e){}"); q = []; reseau = [True]
        def osm(r):
            q.append(r.request.url)
            if reseau[0]: r.fulfill(status=200, content_type='application/json', headers={'Access-Control-Allow-Origin': '*'}, body=json.dumps(OSM))
            else: r.abort()
        c.route('**/overpass-api.de/**', osm); g = c.new_page(); g.set_default_timeout(90000); er = []; g.on('pageerror', lambda e: er.append(str(e)[:200])); g.goto(f'{U}/#/simulateur/go:{ac}:{MI[ac]}:guide'); f = None
        for _ in range(240):
            g.wait_for_timeout(500); f = next((x for x in g.frames if x != g.main_frame), None)
            try:
                if f and f.evaluate("()=>document.getElementById('menu').hidden&&GD.on&&!!window.__PS_SEC__"): break
            except Exception: pass
        E = f.evaluate; g.wait_for_timeout(2500)
        ch = lambda la, lo: E(f"()=>{{ try{{__PS_NAR_STOP__()}}catch(e){{}} __PS_ENQ__.fermer(); CRASHFX.clear(); crashed=null; S.lat={la}; S.lon={lo}; S.alt=elevAt(S.lat,S.lon); S.V=60; S.ve=35; S.vn=25; S.vu=-8; S.onGround=false; S.gear=true; setView('ext'); patchUpdate(S.lat,S.lon); crash(-12,false); }}")
        ch(48.82, 2.02); g.wait_for_timeout(4000); E("()=>{ renderer.render=function(){}; }"); g.wait_for_timeout(9000)
        r = E("()=>__PS_SEC__.U.map(u=>({k:u.k,n:u.base&&u.base.n,km:u.base&&u.base.km,s:Math.round(u.s),st:u.st,v:u.g.visible,p:!!u.pret}))"); po = next((x for x in r if x['k'] == 'pompier'), {}); print('   ', r)
        ok(len(q) == 1 and '48.8200,2.0200' in q[0].replace('%2C', ','), f'{ac} : une seule requête, au point GPS de l\'accident', q); ok(po.get('n') == 'Caserne A' and 8 < po['km'] < 9, f'{ac} : la caserne la plus proche est retenue', po)
        ok(all(x['s'] >= 148 + x['km'] * 1.35 / 70 * 3600 - 1 for x in r) and all(x['st'] == 'route' and not x['v'] for x in r), f'{ac} : personne n\'arrive avant le temps de route', r); ok(all(x['p'] for x in r) and {'pompier', 'ambulance', 'police'} == {x['k'] for x in r}, f'{ac} : véhicules modélisés chargés', r)
        t = E("document.querySelector('#ps-enq [data-sec]').innerText"); ok('Caserne A' in t and 'dans' in t and 'OpenStreetMap' in t, f'{ac} : l\'écran nomme les lieux et le temps restant', t)
        E("document.querySelector('#ps-enq [data-f=\"60\"]').click()"); a = E("__PS_SEC__.t"); g.wait_for_timeout(1500); ok(40 < E("__PS_SEC__.t") - a < 200, f'{ac} : l\'attente peut être accélérée')
        for _ in range(170):
            g.wait_for_timeout(1000)
            if E("__PS_SEC__.U.every(u=>u.st==='place'&&u.eq&&u.eq.length&&u.eq.every(p=>p.st===2))"): break
            E("()=>{ if(__PS_SEC__.U.some(u=>u.st==='route')&&!__PS_SEC__.U.some(u=>u.st==='arrive')) __PS_SEC__.F=60; }")
        r = E("()=>__PS_SEC__.U.map(u=>({k:u.k,st:u.st,eq:(u.eq||[]).map(p=>[p.but,p.st,p.h.obj.visible,+(p.h.obj.position.y-__PS_SEC__.sol(p.h.obj.position.x,p.h.obj.position.z)).toFixed(2),+Math.hypot(p.h.obj.position.x-u.g.position.x,p.h.obj.position.z-u.g.position.z).toFixed(1)]),y:+(u.g.position.y-__PS_SEC__.sol(u.g.position.x,u.g.position.z)).toFixed(2)}))")
        P = [q2 for x in r for q2 in x['eq']]; ok(all(x['st'] == 'place' and abs(x['y']) < 0.4 for x in r), f'{ac} : tous les véhicules sont sur place, posés sur le sol', r); ok(len(P) >= 10 and all(x[1] == 2 and x[2] and abs(x[3]) < 0.05 and x[4] > 1.2 for x in P), f'{ac} : {len(P)} secouristes sont descendus et sont à leur poste', P); ok({'lance', 'soin', 'radio'} <= {x[0] for x in P}, f'{ac} : lances, poste médical, périmètre')
        d = E("()=>{ const F=CRASHFX.fx; return {big:F.parts.filter(p=>p.big&&!p.vide).map(p=>[p.z&&p.z.k,!!p.z,p.rest,+(p.o.position.y-__PS_SEC__.sol(p.o.position.x,p.o.position.z)).toFixed(1),+p.z.v.length().toFixed(1)]),n:F.parts.length,vol:F.parts.filter(p=>!p.rest).length,sol:!!F.sol,sc:F.scorch.visible,len:Math.max(A.ext.len,A.ext.span||0)} }")
        # avion : nez, milieu, arrière, queue, ailes ; hélicoptère : la cabine et la poutre de queue, exactement
        att = ({x[0] for x in d['big']} == {'cabine', 'queue'}) if ac in ('r44', 'h125', 's76') else len(d['big']) >= 3
        ok(att and all(x[1] and x[2] and 0 < x[3] < x[4] and x[4] < d['len'] * 1.3 for x in d['big']) and d['vol'] == 0, f'{ac} : {len(d["big"])} morceaux de l\'appareil, posés sur le sol', d); ok(d['sol'] and not d['sc'], f'{ac} : sol brûlé posé sur le relief, disque retiré')
        for _ in range(60):
            if E("(__PS_SEC__.eteints||0)>1"): break
            g.wait_for_timeout(1000)
        ok(E("(__PS_SEC__.eteints||0)>1"), f'{ac} : les lances éteignent les feux', E("[__PS_SEC__.eteints,CRASHFX.fx.fires.length]"))
        ch(48.82, 2.02); g.wait_for_timeout(1500); ok(len(q) == 1, f'{ac} : même lieu, réponse gardée sur l\'appareil'); reseau[0] = False; ch(48.60, 1.70); g.wait_for_timeout(3000); t = E("document.querySelector('#ps-enq [data-sec]').innerText"); ok('lieu inconnu' in t and 'aucun lieu n\'est inventé' in t, f'{ac} : sans Internet, aucun lieu inventé, délai estimé', t)
        reseau[0] = True; ch(48.7519, 2.1062); g.wait_for_timeout(2000); r = E("()=>__PS_SEC__.U.map(u=>[u.k,Math.round(u.s)])"); ok(r and r[0][0] == 'mousse' and r[0][1] <= 180, f'{ac} : sur l\'aérodrome, véhicule à mousse en 3 min au plus', r)
        E("()=>{ __PS_ENQ__.fermer(); }"); ok(not E("!!scene.getObjectByName('ps-secours')") and not E("__PS_HUMAN__.H.mix.some(h=>h.obj.userData.secours)"), f'{ac} : tout est retiré à la fermeture'); ok(not er and not E("__PS_SEC__.err") and not E("__PS_ENQ__.err"), f'{ac} : aucune erreur', (er[:3], E("__PS_SEC__.err"), E("__PS_ENQ__.err"))); c.close()
    b.close()
print('Tout passe.' if not ko else f'{len(ko)} échec(s)'); sys.exit(bool(ko))
