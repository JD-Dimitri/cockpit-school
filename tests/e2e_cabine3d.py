"""R3DI — la cabine 3D correspond exactement au plan de cabine (07/12/2026 08:46) : chaque passager du manifeste est assis à son
siège avec le sexe du plan (nom de femme → femme 3D) ; personnages articulés aux sièges proches de la caméra, silhouettes ailleurs ;
aucun siège occupé en double. Option SHOT=dossier : capture de la cabine.

Usage : python3 tests/e2e_cabine3d.py   (sert frontend/dist sur le port 8766, ou FRONT_URL)
"""
import os, pathlib, sys
from playwright.sync_api import sync_playwright
THREE = os.environ.get('THREE_PATH', str(pathlib.Path(__file__).resolve().parents[2] / 'plane-trajectories-simulator/tests/node_modules/three/build/three.min.js'))
URL = os.environ.get('FRONT_URL', 'http://localhost:8766/')
SHOT = os.environ.get('SHOT')
ok = ko = 0
def check(n, c, d=''):
    global ok, ko
    if c: ok += 1; print('  ✔', n)
    else: ko += 1; print('  ✘', n, '—', d)
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-gl=swiftshader', '--enable-unsafe-swiftshader'])
    for ac, mi in (('a320', 'full-fw'), ('b777', 'full-777-af')):
        c = b.new_context(viewport={'width': 1100, 'height': 700})
        c.route('https://cdnjs.cloudflare.com/**', lambda r: r.fulfill(path=THREE, content_type='application/javascript'))
        c.route('https://fonts.googleapis.com/**', lambda r: r.fulfill(body='', content_type='text/css'))
        c.route('https://aviationweather.gov/**', lambda r: r.abort())
        c.add_init_script("window.__PT_DEMO__=true;try{localStorage.setItem('sim-intro','1')}catch(e){}")
        pg = c.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
        pg.goto(URL + f'#/simulateur/go:{ac}:{mi}:free')
        fr = None
        for _ in range(60):
            pg.wait_for_timeout(500); fr = next((f for f in pg.frames if f != pg.main_frame), None)
            try:
                if fr and fr.evaluate("!!MI && !!window.__PS_CAB2__ && !!window.__PS_HUMAN__"): break
            except Exception: pass
        print(f'— {ac}')
        fr.evaluate("setView('cab')")
        for _ in range(30):
            pg.wait_for_timeout(1000)
            if fr.evaluate("Object.keys(__PS_CAB2__.art||{}).length > 0"): break
        pg.wait_for_timeout(2500)
        r = fr.evaluate("""(()=>{ const CB=__PS_CAB2__, L=(window.PAXOF?PAXOF(ACK):'').split('\\n').filter(Boolean).map(l=>{ const q=l.split(' · '); return {n:q[0], s:(q[1]||'').trim()}; });
          const seats={}; let dup=0; CB.list.forEach(p=>{ if(seats[p.id]) dup++; seats[p.id]=p; });
          const art=Object.keys(CB.art).map(id=>{ const h=CB.art[id], p=seats[id]; const want=/f$/.test(__PS_SEXE__(p.n))?'f':'m'; const got=h.obj.userData.psHuman? null : null;
            let tpl=null; h.obj.traverse(q=>{ if(q.isSkinnedMesh&&q.userData.body) tpl=q.material.name; }); return {id, n:p.n, want, got:/Female/i.test(tpl||'')?'f':'m', dx:Math.abs(h.obj.position.x-p.s.x), dz:Math.abs(h.obj.position.z-p.s.z)}; });
          const miss=L.filter(x=>x.s && !seats[x.s]).length;
          return {nlist:CB.list.length, nman:L.length, dup, miss, art, sil:CB.list.length-Object.keys(CB.skip).length}; })()""")
        bad = [a for a in r['art'] if a['want'] != a['got']]
        check(f'tous les passagers du manifeste assis à leur siège ({r["nlist"]} / {r["nman"]}), sans doublon', r['nlist'] == r['nman'] and r['dup'] == 0 and r['miss'] == 0, (r['nlist'], r['nman'], r['dup'], r['miss']))
        check(f'personnages articulés près de la caméra ({len(r["art"])}), même sexe que le plan', len(r['art']) >= 8 and not bad, bad[:3])
        check('personnages articulés placés exactement sur leur siège', all(a['dx'] < 0.01 and a['dz'] < 0.5 for a in r['art']), [a for a in r['art'] if a['dx'] >= 0.01][:2])
        check('les autres passagers en silhouette (pas de double personnage)', r['sil'] == r['nlist'] - len(r['art']), (r['sil'], r['nlist'], len(r['art'])))
        if SHOT: pg.screenshot(path=f'{SHOT}/cabine3d_{ac}.png')
        check('aucune erreur JavaScript', not errs, errs[:2])
        c.close()
    b.close()
print(f'{ok}/{ok + ko} vérifications')
sys.exit(1 if ko else 0)
