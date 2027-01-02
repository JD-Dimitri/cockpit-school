"""Après un accident : la région, le pays, le monde, l'altitude de croisière, la ville, le point GPS ; en vol : l'aiguille GPS sous l'appareil (auteur, 28/12/2026 14:33).
Servir frontend/dist (FRONT_URL), puis : python3 tests/e2e_survol.py [appareil…]. Les réponses des services d'adresses sont simulées ici : aucune requête réelle."""
import json, os, sys
from playwright.sync_api import sync_playwright
U = os.environ.get('FRONT_URL', 'http://localhost:8766').rstrip('/'); ko = []
MI = {'a320': 'full-fw', 'a330': 'full-330', 'a350': 'full-350', 'b777': 'full-777-af', 'lj60': 'full-lj60-nce', 's76': 'full-rw', 'h125': 'full-rw', 'r44': 'full-rw', 'c172': 'full-c172', 'rafale': 'rafale-lfrj-lfrj'}
# lieu, pays attendu, ville la plus proche, continent ou océan
LIEUX = {'lyon': (45.62, 4.95, 'France', 'Lyon', 'Europe'), 'reunion': (-21.05, 55.40, 'La Réunion (France)', 'Saint-Denis', 'océan Indien'), 'atlantique': (48.0, -35.0, 'tlantique', None, ''), 'nevada': (38.5, -117.0, 'États-Unis', None, 'Amérique du Nord')}
def ok(c, m, d=''):
    print('OK   ' if c else 'ÉCHEC', m, '' if c else d, flush=True)
    if not c: ko.append(m)
with sync_playwright() as p:
    for ac in sys.argv[1:] or list(MI):
        b = p.chromium.launch(args=['--use-gl=swiftshader', '--enable-unsafe-swiftshader']); c = b.new_context(viewport={'width': 900, 'height': 600}); c.add_init_script("window.__PT_DEMO__=true;try{localStorage.setItem('ps-survol','1');localStorage.setItem('ps-osm','1');localStorage.setItem('sim-intro','1')}catch(e){}"); g = c.new_page(); g.set_default_timeout(120000); er = []; g.on('pageerror', lambda e: er.append(str(e)[:200])); dem = []
        c.route('**/overpass-api.de/**', lambda r: r.abort())
        c.route('**/geocodage/reverse**', lambda r: (dem.append(r.request.url), r.fulfill(content_type='application/json', headers={'access-control-allow-origin': '*'}, body=json.dumps({'features': [{'properties': {'type': 'housenumber', 'name': '12 Rue des Essais', 'housenumber': '12', 'street': 'Rue des Essais', 'city': 'Ville-Test', 'context': '69, Rhône, Auvergne-Rhône-Alpes'}}]}))))
        c.route('**/nominatim.openstreetmap.org/**', lambda r: (dem.append(r.request.url), r.fulfill(content_type='application/json', headers={'access-control-allow-origin': '*'}, body=json.dumps({'address': {'house_number': '7', 'road': '<b>Test Road</b>', 'town': 'Testville', 'state': 'Nevada'}}))))
        g.goto(f'{U}/#/simulateur/go:{ac}:{MI[ac]}:guide'); f = None
        for _ in range(240):
            g.wait_for_timeout(500); f = next((x for x in g.frames if x != g.main_frame), None)
            try:
                if f and f.evaluate("()=>document.getElementById('menu').hidden&&GD.on&&!!window.__PS_SURV__&&!!window.__PS_ENQ__"): break
            except Exception: pass
        E = f.evaluate; E("()=>{ const i=document.getElementById('ps-prep'); if(i) i.style.display='none'; }")
        # guide coupé : son étape 0, au sol, y replacerait l'appareil (voir e2e_corps_poste.py)
        # 1. l'aiguille : verticale, pointe sur le sol, coordonnées exactes
        E("()=>{ GD.on=false; S.lat=45.62;S.lon=4.95;S.onGround=false;S.V=A.kind==='rw'||ACK==='c172'?50:140;S.alt=elevAt(S.lat,S.lon)+700; setView('ext'); paused=true; }"); g.wait_for_timeout(1800)
        # 29/12/2026 (auteur) : la ligne n'est pas affichée en permanence ; cachée à l'ouverture, montrée par le bouton
        ok(not E("()=>scene.children.some(o=>o.name==='ps-aiguille-gps'&&o.visible)"), f'{ac} : ligne GPS cachée à l\'ouverture')
        f.wait_for_function("()=>document.getElementById('b-aigps')"); E("()=>document.getElementById('b-aigps').click()"); g.wait_for_timeout(600)
        for _ in range(20):   # le relief peut encore arriver du réseau entre deux images : l'aiguille le suit à l'image suivante
            r = E("()=>{ const m=[]; scene.children.forEach(o=>{ if(o.name==='ps-aiguille-gps') m.push(o); }); const t=m[0]&&m[0].children[1].position, i=__PS_SURV__.info; return {v:m[0]&&m[0].visible,x:t&&t.x,z:t&&t.z,sol:t&&S.alt+t.y-Math.max(0,elevAt(S.lat,S.lon)),i,la:S.lat,lo:S.lon,txt:(document.getElementById('ps-gpsa')||{}).innerText,b:!!document.getElementById('b-aigps')} }")
            if abs(r['sol'] or 0) < 0.01: break
            g.wait_for_timeout(500)
        ok(r['v'] and r['x'] == 0 and r['z'] == 0 and abs(r['sol']) < 0.01 and r['i'] and r['i']['la'] == r['la'] and '45°' in r['txt'] and '′ N' in r['txt'].replace('\u00a0', ' ') and 'Lyon' in r['txt'] and r['b'], f'{ac} : l\'aiguille descend droit sous l\'appareil, sa pointe touche le sol et donne le point GPS', r)
        E("()=>{ S.onGround=true; }"); g.wait_for_timeout(500); ok(not E("()=>scene.children.some(o=>o.name==='ps-aiguille-gps'&&o.visible)"), f'{ac} : au sol, pas d\'aiguille')
        # 2. le lieu : pays, mer, île
        for n, (la, lo, pays, ville, k) in LIEUX.items():
            x = E("([a,o])=>{ const l=__PS_SURV__.lieu(a,o), T=__PS_SURV__; T.l=l; T.elev=0; T.adr=null; return [T.textes('pays')[0],l.v&&l.v.n,l.cont,T.textes('monde')[0],waterAt(a,o)] }", [la, lo]); ok(pays in x[0] and (ville is None or x[1] == ville) and x[2] == k and (n == 'atlantique') == x[4], f'{ac} : {n}, {x[0]}, {x[3]}', x)
        # 3. le survol après un accident, étape par étape
        E("()=>{ S.lat=45.62;S.lon=4.95;S.onGround=false; S.alt=elevAt(S.lat,S.lon)+2; paused=false; crash(-20,false); }"); f.wait_for_function("()=>__PS_SURV__.on"); g.wait_for_timeout(1500); H = {}
        for t, e in ((8, 'region'), (15, 'pays'), (23, 'monde'), (34, 'croisiere'), (41, 'ville'), (50, 'point')):
            E("t=>{ __PS_SURV__.t=t; __PS_SURV__.stop=true }", t); g.wait_for_timeout(900); H[e] = E("()=>{ const X=__PS_SURV__, p=new THREE.Vector3(0,X.sol,0).project(camera); return {h:X.h,e:X.q.e,t:document.querySelector('#ps-survol h2').textContent,p:document.querySelector('#ps-survol p').textContent,x:p.x,y:p.y,far:camera.far>camera.position.length(),view} }")
        ok(all(H[k]['e'] == k and abs(H[k]['x']) < 0.02 and abs(H[k]['y']) < 0.02 and H[k]['far'] for k in H), f'{ac} : six vues, le lieu toujours au centre', H)
        ok(H['region']['h'] < H['pays']['h'] < H['monde']['h'] and H['monde']['h'] > 1e7 and H['croisiere']['h'] > H['ville']['h'] > H['point']['h'], f"{ac} : on monte jusqu'à {round(H['monde']['h'] / 1000)} km, puis on redescend à {round(H['croisiere']['h'])} m, puis au point", {k: H[k]['h'] for k in H})
        ok('France' in H['pays']['t'] and 'Europe' in H['monde']['t'] and 'Auvergne-Rhône-Alpes' in H['croisiere']['p'] and 'Ville-Test' in H['ville']['t'] and '45°' in H['point']['t'] and 'Rue des Essais' in H['point']['p'] and '12' not in H['point']['p'].split('.')[0], f'{ac} : pays, continent, région, commune, rue sans numéro, point GPS', {k: (H[k]['t'], H[k]['p']) for k in H})
        ok(len(dem) == 1, f'{ac} : une seule demande d\'adresse', dem)
        E("()=>document.querySelector('#ps-survol [data-v=fin]').click()"); g.wait_for_timeout(600); x = E("()=>[!document.getElementById('ps-survol'),!document.body.classList.contains('ps-survol'),!!document.querySelector('#ps-enq [data-e=loc]'),camera.far<=3.1e7,PATCH.mesh.visible]"); ok(all(x), f'{ac} : « Passer » rend l\'écran de l\'accident', x)
        E("()=>document.querySelector('#ps-enq [data-e=loc]').click()"); g.wait_for_timeout(500); ok(E("__PS_SURV__.on"), f'{ac} : on peut revoir le lieu'); g.keyboard.press('Escape'); g.wait_for_timeout(300); f.focus('body') if False else None; ok(not E("__PS_SURV__.on"), f'{ac} : Échap ferme la vue')
        if ac in ('a320', 'c172'):
            x = E("()=>{ const l=__PS_SURV__.lieu(38.5,-117); return __PS_SURV__.adresse(l).then(a=>{ __PS_SURV__.l=l; __PS_SURV__.adr=a; const t=__PS_SURV__.textes('point'); return [a.rue,t[1]] }) }"); ok(x[0] == '<b>Test Road</b>' and 'Testville' in x[1] and '7' not in x[1].split('Altitude')[0], f'{ac} : hors de France, OpenStreetMap, sans numéro', x)
        ok(not er and not E("__PS_SURV__.err"), f'{ac} : aucune erreur', (er[:3], E("__PS_SURV__.err"))); b.close()
print('Tout passe.' if not ko else f'{len(ko)} échec(s)'); sys.exit(bool(ko))
