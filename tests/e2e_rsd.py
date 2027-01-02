"""Rafale Solo Display et haute atmosphère (auteur, 28/12/2026 19:59). Servir frontend/dist (FRONT_URL), puis : python3 tests/e2e_rsd.py
Le vol automatique est joué en accéléré par le vrai moteur de vol (fwStep), sans affichage : décollage, quatre figures, atterrissage, arrêt."""
import os, sys
from playwright.sync_api import sync_playwright
U = os.environ.get('FRONT_URL', 'http://localhost:8766').rstrip('/'); N = [0, 0]
def ok(c, t, d=''): N[0] += bool(c); N[1] += 1; print(('OK   ' if c else 'ÉCHEC'), t, '' if c else d, flush=True)
def ouvre(b, ac, mi, mode):
    c = b.new_context(viewport={'width': 640, 'height': 400}); c.add_init_script("window.__PT_DEMO__=true;try{localStorage.setItem('sim-intro','1')}catch(e){}"); g = c.new_page(); g.set_default_timeout(150000); er = []; g.on('pageerror', lambda e: er.append(str(e)[:200])); g.goto(f'{U}/#/simulateur/go:{ac}:{mi}:{mode}'); f = None
    for _ in range(240):
        g.wait_for_timeout(500); f = next((x for x in g.frames if x != g.main_frame), None)
        try:
            if f and f.evaluate("()=>document.getElementById('menu').hidden&&!!MODEL&&GD.steps.length>3"): break
        except Exception: pass
    g.wait_for_timeout(3500); return c, f, er
CIEL = """alt=>{ paused=true; setView('ext'); const d=new Date(simMs); simMs=Date.UTC(d.getUTCFullYear(),5,21,Math.round(12-S.lon/15),0); S.alt=alt; S.onGround=false; S.th=S.ph=0; placeWorld(); const cam=new THREE.PerspectiveCamera(60,1,.1,1e8), sc=new THREE.Scene(), cv=[], p=SKY.mesh.parent, o=SKY.mesh.position.clone(), rt=new THREE.WebGLRenderTarget(8,64), px=new Uint8Array(4);
 sc.add(SKY.mesh); SKY.mesh.position.set(0,0,0); cam.lookAt(0,Math.tan(.35),-1); renderer.setRenderTarget(rt); renderer.clear(); renderer.render(sc,cam); for(let y=0;y<64;y++){ renderer.readRenderTargetPixels(rt,4,y,1,1,px); cv.push([px[0],px[1],px[2]]); } renderer.setRenderTarget(null); p.add(SKY.mesh); SKY.mesh.position.copy(o); return cv; }"""
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-gl=swiftshader', '--enable-unsafe-swiftshader'])
    c, f, er = ouvre(b, 'rafale', 'rafale-rsd', 'auto'); f.evaluate("()=>{ paused=true; }")
    ok(f.evaluate("()=>MODEL.userData.rsd===true"), 'livrée de démonstration posée sur le Rafale'); ok(f.evaluate("()=>GD.steps.length") == 9, 'neuf étapes')
    r = []
    for _ in range(300):
        r = f.evaluate("()=>{ for(let i=0;i<100;i++) fwStep(.04); const R=__PS_RAFALE__; return [R.ap.ph, crashed, R.rsd||{}, R.ap.t, GD.i, S.V, R.err]; }")
        if r[0] == 'done' or r[1]: break
    q = r[2]; ok(r[0] == 'done' and not r[1], 'vol automatique complet, sans accident', r); ok(300 < r[3] < 1200, f'durée {r[3]:.0f} s', r)
    for k, n in (('cabre', 'montée à plus de 30° de pente'), ('rapide', 'passage à plus de 430 kt'), ('vire', 'virage serré complet'), ('lent', 'passage lent train sorti')): ok(q.get(k), n, q)
    ok(r[4] == 8 and r[5] < 1, 'arrêté, dernière étape atteinte', r); ok(not er and not r[6], 'aucune erreur', [er, r[6]]); c.close()
    c, f, er = ouvre(b, 'rafale', 'rafale-lfrj-lfrj', 'guide'); ok(f.evaluate("()=>!MODEL.userData.rsd"), 'les autres vols gardent le Rafale gris')
    bas, haut = f.evaluate(CIEL, 300), f.evaluate(CIEL, 15240); L = lambda v: sum(v) / 3
    ok(max(map(L, haut)) > 170 and L(haut[-1]) < 85, 'à 50 000 ft : bande claire à l’horizon, ciel presque noir au-dessus', [max(map(L, haut)), haut[-1]]); ok(haut[-1][2] > haut[-1][0] * 1.8, 'ce ciel reste bleu, pas noir', haut[-1])
    ok(L(bas[-1]) > 110, 'à 300 m : ciel bleu clair inchangé', bas[-1]); ok(L(haut[-1]) < L(bas[-1]) * .7, 'plus sombre en altitude'); ok(not er, 'aucune erreur', er); c.close(); b.close()
print(f'{N[0]}/{N[1]}'); sys.exit(N[0] != N[1])
