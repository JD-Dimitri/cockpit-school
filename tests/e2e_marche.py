"""MARCHE-PILOTE (07/12/2026) : pendant le tour avion, le commandant de bord marche réellement (personnage articulé).
Servir frontend/dist sur le port 8766, puis : python3 tests/e2e_marche.py
"""
import os, sys, json
from playwright.sync_api import sync_playwright
THREE = os.environ.get('THREE_PATH', '/tmp/plane-trajectories-simulator/tests/node_modules/three/build/three.min.js')
ok = 0; tot = 0; errs = []
def chk(c, m):
    global ok, tot; tot += 1; ok += bool(c); print(('  ✔ ' if c else '  ✘ ') + m)
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-gl=swiftshader', '--enable-unsafe-swiftshader'])
    for ac, mi in (('a320', 'full-fw'), ('b777', 'full-777-af')):
        c = b.new_context(viewport={'width': 1280, 'height': 720})
        c.route('https://cdnjs.cloudflare.com/**', lambda r: r.fulfill(path=THREE, content_type='application/javascript'))
        c.route('https://aviationweather.gov/**', lambda r: r.abort())
        c.add_init_script("window.__PT_DEMO__=true;try{localStorage.setItem('sim-intro','1')}catch(e){}")
        pg = c.new_page(); pg.on('pageerror', lambda e: errs.append(str(e)))
        pg.goto(f'http://localhost:8766/#/simulateur/go:{ac}:{mi}:guide'); pg.wait_for_timeout(15000)
        fr = [f for f in pg.frames if f != pg.main_frame][0]
        i = fr.evaluate("GD.steps.findIndex(s=>s.walk)")
        go = f'goStep({i})' if i >= 0 else 'enterWalk()'
        print(f'  · {ac} : tour avion ouvert par {go}')
        fr.evaluate(f"(()=>{{ const R=document.getElementById('ps-prep'); if(R) R.style.display='none'; {go}; const m=document.getElementById('menu'); if(m) m.hidden=true; }})()"); pg.wait_for_timeout(9000)
        s = json.loads(fr.evaluate("JSON.stringify({view, has:!!(__PS_MARCHE__.g&&__PS_MARCHE__.g.parent), act:__PS_MARCHE__.act, sex:__PS_MARCHE__.sex, name:__PS_MARCHE__.name||'', vis:!!(__PS_MARCHE__.g&&__PS_MARCHE__.g.visible), btn:!!document.getElementById('ps-marche-vue')&&!document.getElementById('ps-marche-vue').hidden, err:__PS_MARCHE__.err})"))
        chk(s['view'] == 'walk', f'{ac} : vue « tour avion » active')
        chk(s['has'] and s['vis'], f'{ac} : le pilote est visible dans la scène (3e personne)')
        sexe = fr.evaluate(f"(window.__PS_SEXE__&&{json.dumps(s['name'])})?(/f$/.test(__PS_SEXE__({json.dumps(s['name'])}))?'f':'m'):'m'")
        chk(s['sex'] == sexe, f'{ac} : sexe du pilote conforme au prénom du commandant ({s["name"]} → {s["sex"]})')
        chk(s['act'] in ('Idle_Loop', 'Idle_LookAround_Loop', 'Interact'), f'{ac} : immobile à l\'arrêt ({s["act"]})')
        chk(s['btn'], f'{ac} : bouton « 👁 Vue » affiché pendant le tour')
        w0 = fr.evaluate("JSON.stringify(GD.walk)"); fr.evaluate("IN.kb.arrowup=true"); pg.wait_for_timeout(2500)
        m = json.loads(fr.evaluate("JSON.stringify({act:__PS_MARCHE__.act, moving:__PS_MARCHE__.moving, x:__PS_MARCHE__.g.position.x, z:__PS_MARCHE__.g.position.z, wx:GD.walk.x, wz:GD.walk.z})"))
        chk(m['moving'] and m['act'] == 'Walk_Formal_Loop', f'{ac} : animation de marche quand il avance ({m["act"]})')
        chk(abs(m['x'] - m['wx']) < 0.01 and abs(m['z'] - m['wz']) < 0.01, f'{ac} : le personnage est à la position de marche')
        fr.evaluate("IN.kb.arrowup=false"); pg.wait_for_timeout(1500)
        chk(fr.evaluate("__PS_MARCHE__.act") != 'Walk_Formal_Loop', f'{ac} : s\'arrête quand on relâche')
        fr.evaluate("document.getElementById('ps-marche-vue').click()"); pg.wait_for_timeout(1000)
        chk(fr.evaluate("__PS_MARCHE__.tp===false && __PS_MARCHE__.g.visible===false && Math.abs(camera.position.y-1.7)<0.01"), f'{ac} : vue subjective restaurée (caméra à 1,70 m, corps masqué)')
        fr.evaluate("document.getElementById('ps-marche-vue').click()"); pg.wait_for_timeout(600)
        fr.evaluate("setView('ext')"); pg.wait_for_timeout(1200)
        # 16/12/2026 : le pilote reste visible en vue Extérieur pendant les étapes à pied (demande de l'auteur), et quitte la scène ensuite
        chk(fr.evaluate("!!(__PS_MARCHE__.g&&__PS_MARCHE__.g.parent&&__PS_MARCHE__.g.visible)"), f'{ac} : vue Extérieur pendant le tour avion : le pilote reste visible')
        fr.evaluate("goStep(GD.steps.findIndex((s,i)=>i>GD.i&&!s.walk))"); pg.wait_for_timeout(1500)
        chk(fr.evaluate("!(__PS_MARCHE__.g&&__PS_MARCHE__.g.parent)"), f'{ac} : le pilote quitte la scène hors du tour avion')
        c.close()
    b.close()
chk(not errs, 'aucune erreur JavaScript' + (' : ' + errs[0] if errs else ''))
print(f'{ok}/{tot} vérifications'); sys.exit(0 if ok == tot else 1)
