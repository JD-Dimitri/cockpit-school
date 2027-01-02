"""Porte-avions (auteur, 01/01/2027 19:52) : à la fin de la mission, les deux pilotes descendent, restent sur le pont qui avance à 15 nœuds
et marchent jusqu'à la porte de l'îlot ; personne de l'équipe n'est au-dessus de la mer ; pas de message de sillage après l'arrêt.
Servir frontend/dist sur le port 8766 (ou FRONT_URL), puis : python3 tests/e2e_pont_rafale.py [dossier de captures]"""
import os, sys
from playwright.sync_api import sync_playwright
URL = os.environ.get('FRONT_URL', 'http://localhost:8766/'); CAP = sys.argv[1] if len(sys.argv) > 1 else ''
n = ok = 0
def v(t, c, d=''):
    global n, ok
    n += 1; ok += bool(c); print('OK   ' if c else 'ÉCHEC', t, d)
GENS = """()=>{const R=__PS_RAFALE__,i=R.PA.mesh.matrixWorld.clone();scene.updateMatrixWorld(true);i.copy(R.PA.mesh.matrixWorld).invert();return __PS_BRIDGE__.ground().filter(w=>w.g&&w.g.visible).map(w=>{const q=new THREE.Vector3();w.g.getWorldPosition(q);q.applyMatrix4(i);return [q.x,q.y,q.z,/Commandant/.test(w.p.s)?'cdb':'opl']})}"""
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-gl=swiftshader', '--enable-unsafe-swiftshader']); c = b.new_context(viewport={'width': 1280, 'height': 620})
    c.add_init_script("window.__PT_DEMO__=true;try{localStorage.setItem('sim-intro','1')}catch(e){}"); g = c.new_page(); g.set_default_timeout(300000); E = []; g.on('pageerror', lambda e: E.append(str(e)[:200]))
    g.goto(URL.split('#')[0] + '#/simulateur/go:rafale:rafale-pa-app:guide'); f = None
    for _ in range(400):
        g.wait_for_timeout(500); f = next((x for x in g.frames if x != g.main_frame), None)
        try:
            if f and f.evaluate("()=>document.getElementById('menu').hidden&&!!MODEL&&!!__PS_RAFALE__.PA.mesh&&!!__PS_PA3D__.g&&__PS_HUMAN__.ready()"): break
        except Exception: pass
    v("équipe de pont : personne au-dessus de la mer, des deux bords", f.evaluate("()=>__PS_PA3D__.surPont()") == 0)
    f.evaluate("""()=>{const R=__PS_RAFALE__,q=R.fromLoc(-10,40);S.lat=q[0];S.lon=q[1];S.alt=R.PA.deck;S.psi=(R.PA.hdg-8.3)*Math.PI/180;S.V=0;S.gam=S.th=S.ph=0;S.onGround=true;S.thr=0;S.eng=[true,true];S.pbrake=true;S.gear=true;R.done=true;GD.i=GD.steps.length-1;setView('ext')}""")
    T, vus, p0 = [], set(), f.evaluate("()=>__PS_RAFALE__.PA.lat")
    for i in range(150):   # la marche suit le temps calculé : plus lente sur une machine sans carte graphique
        g.wait_for_timeout(3000); r = f.evaluate(GENS); T += r; vus |= {x[3] for x in r}
        if CAP and i % 8 == 5: g.screenshot(path=f'{CAP}/pont_{i:02d}.png')
        if len(vus) == 2 and not r: break
    fin = [x for x in T if x[3] == 'cdb'] or [[0, 0, 0]]
    v('les deux pilotes descendent', vus == {'cdb', 'opl'}, str(vus)); v('le navire avance pendant la marche', abs(f.evaluate("()=>__PS_RAFALE__.PA.lat") - p0) > 1e-5)
    hors = f.evaluate("L=>L.filter(x=>x[0]>__PS_PA3D__.bordD(x[2])-0.5||x[0]<__PS_PA3D__.bordG(x[2])+0.5||x[1]<16.2).length", T)
    v('jamais hors du pont', T and hors == 0, f'{hors} position(s) sur {len(T)}'); v("arrivés à la porte de l'îlot, puis entrés", any(abs(x[0] - 23.7) < 1.2 and x[2] < -3 for x in T) and not r, str([round(k, 1) for k in T[-1][:3]] if T else ''))
    v('moteurs coupés avant la descente', f.evaluate("()=>!S.eng.some(Boolean)")); v('aucun message de sillage', f.evaluate("()=>{const e=document.getElementById('ps-wake');return !e||e.hidden}"))
    v('aucune erreur', not E and not f.evaluate("()=>__PS_ACCES__.err||__PS_PA3D__.err"), str(E[:3])); b.close()
print(f'{ok}/{n} vérifications'); sys.exit(ok != n)
