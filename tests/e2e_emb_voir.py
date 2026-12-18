"""Écran « Montée à bord / Embarquement » : × et « Terminer » ferment vraiment la boîte ; bouton « 👁 Voir » (demande de l'auteur
du 13/12/2026 11:00 : « Terminer et X doivent fermer la boîte. Ajout d'un bouton Voir pour voir les personnages entrer dans l'avion.
Idem sur la fiche passagers »). Vue extérieure sur la porte avant, personnages 3D dans le champ, barre « ↩ Revenir » ; boutons sur
la fiche passagers (manifeste). Avec passerelle (A320 PC, 777 téléphone) et sans (H125 téléphone).

Usage : FRONT_URL=http://localhost:8767/ THREE_PATH=… python3 tests/e2e_emb_voir.py   (SHOT=dossier pour les captures)
"""
import os, pathlib, sys
from playwright.sync_api import sync_playwright
THREE = os.environ.get('THREE_PATH', str(pathlib.Path(__file__).resolve().parents[2] / 'plane-trajectories-simulator/tests/node_modules/three/build/three.min.js'))
URL = os.environ.get('FRONT_URL', 'http://localhost:8766/')
SHOT = os.environ.get('SHOT')
PREP_EXIT = "setInterval(function(){ try { if (window.__PS_PREP__ && __PS_PREP__.open) { var b = document.querySelector('#ps-prep [data-close]'); if (b) b.click(); } var x = document.querySelector('#rtprop .x'); if (x) x.click(); } catch (e) {} }, 300);"   # + proposition « trajet temps réel » fermée par sa croix
ok = ko = 0
def check(n, c, d=''):
    global ok, ko
    if c: ok += 1; print('  ✔', n, flush=True)
    else: ko += 1; print('  ✘', n, '—', d, flush=True)
SEEN = """()=>{ const out=[]; const B=__PS_BRIDGE__; const L=(B.B.walkers||[]).map(w=>w.g).concat((B.ground()||[]).map(w=>w.g)).filter(g=>g&&g.visible);
  camera.updateMatrixWorld(); for (const g of L) { const v=new THREE.Vector3(); g.getWorldPosition(v); v.project(camera); if (Math.abs(v.x)<1 && Math.abs(v.y)<1 && v.z<1) out.push(1); } return {vis:L.length, inView:out.length}; }"""
VISIBLE = "(s)=>{ const e=document.querySelector(s); if(!e) return false; const r=e.getBoundingClientRect(); return r.width>0 && r.height>0 && getComputedStyle(e).display!=='none'; }"
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required'])
    for ac, W, H, mi in (('a320', 1366, 768, 'full-fw'), ('b777', 390, 844, 'full-777-af'), ('h125', 390, 844, 'full-rw')):
        c = b.new_context(viewport={'width': W, 'height': H})
        c.route('https://cdnjs.cloudflare.com/**', lambda r: r.fulfill(path=THREE, content_type='application/javascript'))
        c.route('https://fonts.googleapis.com/**', lambda r: r.fulfill(body='', content_type='text/css'))
        c.route('https://aviationweather.gov/**', lambda r: r.abort())
        c.add_init_script(PREP_EXIT)
        c.add_init_script("window.__PT_DEMO__=true;try{localStorage.setItem('sim-intro','1');Object.keys(localStorage).filter(k=>k.startsWith('ps-emb-')).forEach(k=>localStorage.removeItem(k))}catch(e){}")
        pg = c.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
        pg.goto(URL + f'#/simulateur/go:{ac}:{mi}:guide')
        fr = None
        for _ in range(80):
            pg.wait_for_timeout(500); fr = next((f for f in pg.frames if f != pg.main_frame), None)
            try:
                if fr and fr.evaluate("!!MI && GD.steps && GD.steps.length>5 && !!window.__PS_EMB__ && !!__PS_EMB__.watch"): break
            except Exception: pass
        print(f'— {ac} {W}×{H}', flush=True)
        ic = fr.evaluate("GD.steps.findIndex(s=>s.emb==='crew')")
        fr.evaluate("window.RSEL=6"); fr.evaluate(f"goStep({ic})"); pg.wait_for_timeout(1500)
        fr.evaluate("window.RSEL=6")
        check('étape équipage : vue automatique sur la porte', fr.evaluate("view==='emb'"))
        fr.evaluate("__PS_EMB__.open('crew')"); pg.wait_for_timeout(300)
        check('étape équipage : boîte affichée', fr.evaluate(VISIBLE, '#ps-emb'), fr.evaluate("(()=>{const e=document.querySelector('#ps-emb'); return [GD.i, !!e, e&&e.hidden, e&&e.getBoundingClientRect().height, !!__PS_EMB__.E.run, view, (window.__PS_PREP__||{}).open]})()"))
        fr.locator('#ps-emb [data-a=x]').click(); pg.wait_for_timeout(400)
        check('× : la boîte disparaît vraiment de l\'écran', not fr.evaluate(VISIBLE, '#ps-emb'), fr.evaluate("document.querySelector('#ps-emb').getBoundingClientRect().height"))
        for _ in range(40):   # montée à bord en cours : on attend sa fin (la boîte se ferme seule 3 s après, comme prévu)
            if fr.evaluate("!__PS_EMB__.E.run"): break
            pg.wait_for_timeout(1000)
        pg.wait_for_timeout(3500)
        fr.evaluate("__PS_EMB__.open('crew')"); pg.wait_for_timeout(400)
        check('boîte rouverte (bouton de l\'étape)', fr.evaluate(VISIBLE, '#ps-emb'))
        fr.locator('#ps-emb [data-a=end]').click(); pg.wait_for_timeout(500)
        check('✔ Terminer : valide (équipage à bord, enregistré) et ferme la boîte', not fr.evaluate(VISIBLE, '#ps-emb') and fr.evaluate("__PS_EMB__.E.done.crew && !!__PS_EMB__.rec().crew"), fr.evaluate("[__PS_EMB__.E.done.crew, __PS_EMB__.rec()]"))
        fr.evaluate("__PS_EMB__.open('crew')"); pg.wait_for_timeout(400)
        check('bouton « 👁 Voir » dans la boîte', fr.locator('#ps-emb [data-a=voir]').count() == 1, fr.evaluate("(()=>{const b=document.querySelector('#ps-emb [data-a=voir]'); const r=b.getBoundingClientRect(); const f=b.parentNode.getBoundingClientRect(); return [r.x,r.y,r.width,r.height,f.width,f.height,getComputedStyle(b).display,getComputedStyle(b.parentNode).overflow, innerWidth]})()"))
        fr.locator('#ps-emb [data-a=voir]').click(); pg.wait_for_timeout(800)
        r = fr.evaluate("({view, box:!!document.querySelector('#ps-emb:not([hidden])'), bar:(document.querySelector('#ps-embv')||{}).innerText||''})")
        check('Voir : vue extérieure sur la porte, boîte masquée, barre « ↩ Revenir »', r['view'] == 'emb' and not fr.evaluate(VISIBLE, '#ps-emb') and 'revenir' in r['bar'].lower() and 'équipage' in r['bar'].lower(), r)
        best = {'vis': 0, 'inView': 0}
        for _ in range(26):
            pg.wait_for_timeout(1000); s = fr.evaluate(SEEN)
            if s['inView'] > best['inView']: best = s
            if best['inView'] >= 2: break
        check('Voir (équipage déjà validé) : montée à bord rejouée, personnages 3D dans le champ de la caméra', best['inView'] >= 1, best)
        check('rejouer ne change pas la validation', fr.evaluate("__PS_EMB__.E.done.crew && !!__PS_EMB__.rec().crew"))
        d0 = fr.evaluate("camera.position.distanceTo(new THREE.Vector3())")
        p0 = fr.evaluate("camera.position.toArray()")
        fr.locator('#ps-embv [data-z=glass]').click()
        import math
        for _ in range(20):   # la caméra glisse image par image ; rendu logiciel ≈ 1 image/s : jusqu'à 10 s
            pg.wait_for_timeout(500); p1 = fr.evaluate("camera.position.toArray()")
            if math.dist(p0, p1) > 3: break
        check('🪟 Vitres : la caméra s\'approche de la passerelle (zoom)', math.dist(p0, p1) > 3, (p0, p1))
        fr.locator('#ps-embv [data-z=out]').click(); pg.wait_for_timeout(1500)
        if SHOT: pathlib.Path(SHOT).mkdir(parents=True, exist_ok=True); pg.screenshot(path=f'{SHOT}/voir_{ac}.png')
        fr.locator('#ps-embv [data-v=back]').click(); pg.wait_for_timeout(500)
        check('↩ Revenir : vue d\'avant, barre retirée', fr.evaluate("view!=='emb' && !document.querySelector('#ps-embv')"), fr.evaluate("view"))
        # fiche passagers (manifeste)
        fr.evaluate("DOCS.open('manifest')"); n = 0
        for _ in range(12):
            pg.wait_for_timeout(500); n = fr.locator('#docv .ps-embvoir button').count()
            if n == 2: break
        check('fiche passagers : boutons « 👁 Voir » (passagers, équipage)', n == 2, n)
        fr.locator('#docv .ps-embvoir button[data-k=pax]').click(); pg.wait_for_timeout(1500)
        r = fr.evaluate("({view, doc:!document.getElementById('docv').hidden && document.getElementById('docv').offsetParent!==null, bar:(document.querySelector('#ps-embv')||{}).innerText||''})")
        check('fiche passagers → Voir : document fermé, vue sur la porte, barre « Embarquement des passagers »', r['view'] == 'emb' and not r['doc'] and 'passagers' in r['bar'].lower(), r)
        best = {'vis': 0, 'inView': 0}
        for _ in range(26):
            pg.wait_for_timeout(1000); s = fr.evaluate(SEEN)
            if s['inView'] > best['inView']: best = s
            if best['inView'] >= 2: break
        check('passagers 3D dans le champ de la caméra', best['inView'] >= 1, best)
        if SHOT: pg.screenshot(path=f'{SHOT}/voir_pax_{ac}.png')
        fr.locator('#ps-embv [data-v=list]').click(); pg.wait_for_timeout(600)
        check('📋 Liste : retour à la boîte des passagers', fr.evaluate(VISIBLE, '#ps-emb') and fr.evaluate("document.querySelector('#ps-emb').dataset.k") == 'pax' and fr.evaluate("view") != 'emb')
        check('aucune erreur JavaScript', not errs, errs[:3])
        c.close()
    b.close()
print(f'\n{ok}/{ok + ko} vérifications')
sys.exit(0 if ko == 0 else 1)
