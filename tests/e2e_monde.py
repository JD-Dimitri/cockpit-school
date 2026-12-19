"""Monde géographique : relief réel partout, même monde pour toutes les vues, visée, vue du sol.
Les tuiles fines sont servies ici par un faux serveur (relief connu) : le vrai service n'est pas joignable depuis l'environnement de test.
Servir frontend/dist sur 8766, puis : python3 tests/e2e_monde.py"""
import base64, io, json, math, os, pathlib, sys
from PIL import Image
from playwright.sync_api import sync_playwright
THREE = os.environ.get('THREE_PATH', '/tmp/plane-trajectories-simulator/tests/node_modules/three/build/three.min.js'); OUT = pathlib.Path(__file__).parent / 'out'; N = [0, 0]; URL = os.environ.get('FRONT_URL', 'http://localhost:8766/'); PREF = os.environ.get('PREF', 'monde')
def ok(c, m, d=''): N[1 if c else 0] += 1; print('OK   ' if c else 'ÉCHEC', m, '' if c else d, flush=True)
IMG = "()=>{ placeWorld(); placeCamera(); renderer.autoClear=false; renderer.clear(); renderer.render(skyScene,camera); renderer.clearDepth(); renderer.render(scene,camera); return renderer.domElement.toDataURL('image/jpeg',.85); }"
def photo(f, nom): (OUT / nom).write_bytes(base64.b64decode(f.evaluate(IMG).split(',')[1]))
def ouvrir(b, tuiles=None, go='a320:full-fw'):
    c = b.new_context(viewport={'width': 1000, 'height': 560}); c.route('**/three.min.js', lambda r: r.fulfill(path=THREE, content_type='application/javascript')); c.route('https://aviationweather.gov/**', lambda r: r.abort())
    c.route('https://s3.amazonaws.com/**', tuiles or (lambda r: r.abort())); c.add_init_script("window.__PT_DEMO__=true;try{localStorage.setItem('sim-intro','1')}catch(e){}"); pg = c.new_page(); E = []; pg.on('pageerror', lambda e: E.append(str(e)[:200]))
    pg.goto(f'{URL}#/simulateur/go:{go}:guide'); pg.wait_for_timeout(12000); f = [x for x in pg.frames if x != pg.main_frame][0]; f.evaluate("document.getElementById('menu').hidden=true; (document.getElementById('ps-prep')||{style:{}}).style.visibility='hidden'; paused=true; __PS_WXMOD__.applySet(['jour','soleil'])"); return c, pg, f, E
def aller(f, la, lo, ft, cap, v='ck', yaw=0, pitch=0): f.evaluate("([la,lo,ft,cap,v,yaw,pitch])=>{ S.onGround=false; S.lat=la; S.lon=lo; S.alt=ft*FT; S.psi=cap*D2R; S.th=S.ph=0; const d=new Date(simMs); simMs=Date.UTC(2026,5,21,11)-lo/15*36e5; setView(v); PATCH.lat=999; patchUpdate(la,lo); LK.yaw=LK.ty=yaw; LK.pitch=LK.tp=pitch; }", [la, lo, ft, cap, v, yaw, pitch]); f.page.wait_for_timeout(1200)
ZONES = [('france', 48.86, 2.35, 12000, 90), ('alpes', 45.75, 5.9, 14000, 80), ('italie', 42.1, 12.3, 12000, 60), ('mediterranee', 40.5, 6.0, 35000, 120), ('sahara', 23.0, 4.8, 33000, 60), ('afrique_est', -3.3, 36.7, 24000, 70), ('ocean_indien', -15.0, 52.0, 35000, 150), ('reunion', -20.75, 55.45, 9000, 175)]
def faux(r):
    z, x, y = map(int, r.request.url.split('/')[-3:][0:2] + [r.request.url.split('/')[-1][:-4]]); im = Image.new('RGB', (256, 256)); v = 32768 + 1234; im.paste((v >> 8, v & 255, 0), (0, 0, 256, 256)); b = io.BytesIO(); im.save(b, 'PNG'); r.fulfill(body=b.getvalue(), content_type='image/png', headers={'Access-Control-Allow-Origin': '*'})
if __name__ == '__main__':
  with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']); c, pg, f, E = ouvrir(b); J = lambda s: json.loads(f.evaluate('JSON.stringify(' + s + ')'))
    if PREF == 'monde':
        ok(f.evaluate("!!__PS_MONDE__&&__PS_MONDE__.pret"), 'grille mondiale chargée', f.evaluate("window.__PS_MONDE__&&__PS_MONDE__.err"))
        # altitudes publiées (IGN, NOAA, encyclopédies) ; la grille de 18 km lisse : tolérance annoncée
        for n, la, lo, h, t in (('Mont Blanc', 45.8326, 6.8652, 4808, 30), ('Piton des Neiges', -21.0989, 55.4781, 3070, 30), ('Kilimandjaro', -3.0674, 37.3556, 5895, 30), ('mont Kenya', -.1521, 37.3084, 5199, 30), ('Addis-Abeba', 9.0, 38.75, 2355, 350), ('Madrid', 40.42, -3.70, 650, 120), ('Nairobi', -1.29, 36.82, 1700, 150), ('Mexico', 19.43, -99.13, 2240, 150), ('Lhassa', 29.65, 91.1, 3650, 900), ('Milan', 45.46, 9.19, 120, 60)): v = f.evaluate(f'elevAt({la},{lo})'); ok(abs(v - h) <= t, f'{n} : {v:.0f} m (publié {h} m, tolérance {t} m)')
        for n, la, lo in (('Méditerranée', 40, 6), ('océan Indien', -15, 52), ('Atlantique', 45, -30), ('Pacifique', 0, -150)): ok(f.evaluate(f'elevAt({la},{lo})') == 0, f'{n} : mer à 0 m')
        ok(f.evaluate("Math.abs(elevAt(49.0097,2.5479)-APTS.LFPG.elev)<1 && Math.abs(elevAt(-20.8871,55.5103)-APTS.FMEE.elev)<3"), 'aérodromes à leur altitude publiée')
        ok(abs(f.evaluate("elevAt(10,179.999)-elevAt(10,-179.999)")) < 5 and abs(f.evaluate("elevAt(66.5,179.999)-elevAt(66.5,-179.999)")) < 40, 'antiméridien : pas de marche')
        s = f.evaluate("(()=>{ let m=0; for(let i=0;i<4000;i++){ const a=44+i*0.001; m=Math.max(m,Math.abs(elevAt(a+.001,7)-elevAt(a,7))); } return m; })()"); ok(s < 150, f'continuité : au plus {s:.0f} m de différence tous les 111 m dans les Alpes')
        n = {z[0]: f.evaluate(f"__PS_MONDE__.nature({z[1]},{z[2]})") for z in ZONES}; pg.wait_for_timeout(1500); ok('mer' in n['mediterranee'] and 'désert' in n['sahara'] and 'mer' in n['ocean_indien'] and f.evaluate("__PS_MONDE__.nature(45.9,7.0)") == 'montagne' and n['france'] == 'plaine', 'nature du paysage ' + str(n), n)
        ok(f.evaluate("__PS_MONDE__.obstacle([45.83,5.8,1500],[45.83,7.9,1500])") is not None and f.evaluate("__PS_MONDE__.obstacle([45.83,5.8,9000],[45.83,7.9,9000])") is None, 'ligne de visée : arrêtée par le Mont-Blanc à 1 500 m, libre à 9 000 m'); ok(f.evaluate("__PS_MONDE__.obstacle([40,5,2],[40,6.5,2])") is not None, 'ligne de visée : la courbure de la Terre cache un bateau à 128 km')
    for n, la, lo, ft, cap in ZONES:
        aller(f, la, lo, ft, cap); st0 = J('[S.lat,S.lon,S.alt,S.V,S.psi]') + f.evaluate('[simMs,S.fuel||0]'); photo(f, f'{PREF}_{n}_cockpit.jpg'); H = {}
        for nom, v, yaw in (('hublot_gauche', 'cab', 1.45), ('hublot_droit', 'cab', -1.45), ('exterieur', 'ext', .5), ('sol', 'sol', 0)): f.evaluate(f"setView('{v}'); LK.yaw=LK.ty={yaw}"); pg.wait_for_timeout(700); photo(f, f'{PREF}_{n}_{nom}.jpg'); H[nom] = f.evaluate("renderer.domElement.toDataURL('image/png').length")
        if PREF == 'monde': e = J('(()=>{ const e=__PS_MONDE__.etat(); return [e.lat,e.lon,e.altitudeM,e.vitesseMs]; })()'); st1 = J('[S.lat,S.lon,S.alt,S.V,S.psi]') + f.evaluate('[simMs,S.fuel||0]'); ok(st0 == st1 and e[:3] == st0[:3], f'{n} : cinq vues, appareil, heure et carburant inchangés', (st0, st1))
    ok(not E, 'aucune erreur JavaScript', E); c.close()
    if PREF == 'monde':
        c, pg, f, E = ouvrir(b, faux); aller(f, 46.5, 3.0, 12000, 90); pg.wait_for_timeout(3500); v = f.evaluate("[__PS_MONDE__.tuiles,elevAt(46.5,3.0),S.alt/FT,PATCH.mesh.geometry.attributes.position.count]"); ok(v[0] >= 9 and abs(v[1] - 1234) < 1 and abs(v[2] - 12000) < 1, f'tuiles fines : {v[0]} reçues, altitude lue {v[1]:.0f} m (attendu 1 234), altitude de vol inchangée', v)
        s = f.evaluate("(()=>{ let m=0,p=elevAt(46.5,-2); for(let o=-2;o<8;o+=.005){ const e=elevAt(46.5,o); m=Math.max(m,Math.abs(e-p)); p=e; } return m; })()"); ok(s < 120, f'raccord entre tuiles et grille : au plus {s:.0f} m tous les 380 m, même avec un relief artificiel', s); ok(not E, 'tuiles : aucune erreur', E); c.close()
    b.close()
  print(f'{N[1]}/{sum(N)} vérifications'); sys.exit(1 if N[0] else 0)
