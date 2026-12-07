"""Règle de l'auteur (07/12/2026 14:35) : « Si pilote = femme LE PERSONNAGE = FEMME. SINON HOMME. »
Vérifie, pour un commandant femme puis homme (et le copilote inverse), le personnage du poste (commandant et copilote),
du tour avion (marche.ts) et de la salle de préparation (salle3d.ts), ainsi que la liste d'équipage de la passerelle.
Servir frontend/dist sur le port 8766, puis : python3 tests/e2e_sexe_pilote.py
"""
import os, sys
from playwright.sync_api import sync_playwright
THREE = os.environ.get('THREE_PATH', '/tmp/plane-trajectories-simulator/tests/node_modules/three/build/three.min.js')
ok = ko = 0
def check(c, msg):
    global ok, ko
    if c: ok += 1; print('OK  ', msg)
    else: ko += 1; print('ÉCHEC', msg)
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
    for cdb, opl, sc, so in (('Claire MARTIN', 'Marc DUPONT', 'f', 'm'), ('Marc DUPONT', 'Claire MARTIN', 'm', 'f')):
        c = b.new_context(viewport={'width': 1000, 'height': 600})
        c.route('https://cdnjs.cloudflare.com/**', lambda r: r.fulfill(path=THREE, content_type='application/javascript'))
        c.route('https://aviationweather.gov/**', lambda r: r.abort())
        c.add_init_script("window.__PT_DEMO__=true;try{localStorage.setItem('sim-intro','1')}catch(e){}")
        pg = c.new_page(); errs = []
        pg.on('pageerror', lambda e: errs.append(str(e)))
        pg.goto('http://localhost:8766/#/simulateur/go:a320:full-fw:guide'); pg.wait_for_timeout(15000)
        fr = [f for f in pg.frames if f != pg.main_frame][0]
        fr.evaluate(f"""(()=>{{ const o=window.__PS_CREW__; window.__PS_CREW__=(k)=>Object.assign({{}}, o?o(k):{{}}, {{cdb:{cdb!r}, opl:{opl!r}}}); __PS_HUMAN__.load(); }})()""")
        pg.wait_for_timeout(4000)
        t = f'cdb {cdb} / opl {opl}'
        check(fr.evaluate(f"__PS_SEXE__({cdb!r})").endswith(sc) and fr.evaluate(f"__PS_SEXE__({opl!r})").endswith(so), f'{t} : sexe des prénoms')
        fr.evaluate("(()=>{ const R=document.getElementById('ps-prep'); if(R) R.style.display='block'; })()"); pg.wait_for_timeout(5000)
        s = fr.evaluate("(window.__PS_SALLE__||{}).pilot")
        check(bool(s) and s['sex'] == sc, f'{t} : salle de préparation, commandant {sc} ({s})')
        fr.evaluate("(()=>{ const R=document.getElementById('ps-prep'); if(R) R.style.display='none'; })()")
        pg.wait_for_timeout(2500); fr.evaluate("placeCamera()")
        pc = fr.evaluate("(window.__PS_POSTE_CREW__||{}).sex")
        check(bool(pc) and pc['cdb'] == sc and pc['opl'] == so, f'{t} : poste, commandant {sc} et copilote {so} ({pc})')
        fr.evaluate("goStep(3)"); pg.wait_for_timeout(4000)
        m = fr.evaluate("(window.__PS_MARCHE__||{}).sex")
        check(m == sc, f'{t} : tour avion, pilote {sc} ({m})')
        check(not errs, f'{t} : aucune erreur ({errs[:1]})')
        c.close()
    b.close()
print(f'{ok}/{ok + ko} vérifications')
sys.exit(1 if ko else 0)
