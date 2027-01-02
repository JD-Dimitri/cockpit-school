"""« Dans l'ordre réel » : pour chaque parcours, les documents du cours sont ceux du dossier de ce parcours. python3 tests/e2e_ordre_parcours.py [filtre]"""
import json, os, sys
from playwright.sync_api import sync_playwright
THREE = os.environ.get('THREE_PATH', '/tmp/plane-trajectories-simulator/tests/node_modules/three/build/three.min.js'); U = os.environ.get('FRONT_URL', 'http://localhost:8766').rstrip('/'); CAP = os.environ.get('CAPTURES'); ok = ko = 0
def t(c, m):
    global ok, ko
    ok, ko = ok + bool(c), ko + (not c); print('OK  ' if c else 'ÉCHEC', m, flush=True)
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-gl=swiftshader', '--enable-unsafe-swiftshader']); c = b.new_context(viewport={'width': 900, 'height': 900})
    c.route('https://cdnjs.cloudflare.com/**', lambda r: r.fulfill(path=THREE, content_type='application/javascript')); c.add_init_script("window.__PT_DEMO__=true;try{localStorage.setItem('sim-intro','1')}catch(e){}")
    def ouvrir(a, m):
        g = c.new_page(); g.set_default_timeout(90000); g.goto(f'{U}/#/simulateur/go:{a}:{m}:guide'); g.wait_for_selector('iframe')
        for _ in range(50):
            g.wait_for_timeout(500); f = next((x for x in g.frames if x != g.main_frame), None)
            try:
                if f and f.evaluate("([a,m])=>!!window.__PS_ORDRE__&&!!MI&&!!window.DOCS&&!!DOCS.D.maj&&MI===MISSIONS[m]&&ACK===a", [a, m]): return g, f
            except Exception: pass
        return g, None   # couple impossible (avion sur un parcours d'hélicoptère, ou l'inverse)
    # couple réel seulement : un scénario d'avion ouvert sur un hélicoptère revient à l'avion d'origine, il ne compterait pour rien
    g, f = ouvrir('a320', 'full-fw'); L = f.evaluate("()=>Object.entries(MISSIONS).map(([k,m])=>[k,m.ac||null,!!m.fw,!!m.rw])"); g.close()
    vols = [(a, k) for k, ac, fw, rw in L for a in ([ac] if isinstance(ac, str) else ac if ac else ['a320'] if fw else ['h125', 'r44', 's76'])]
    if len(sys.argv) > 1: vols = [v for v in vols if sys.argv[1] in ' '.join(v)]
    print(len(vols), 'couples aéronef-parcours'); fait = {}
    for a, k in vols:
        g, f = ouvrir(a, k)
        if not f: print('      ', a, k, ': couple non proposé par le simulateur'); g.close(); continue
        r = f.evaluate("()=>{ const x=DOCS.ctx(), v=__PS_ORDRE__(); return {v, ack:ACK, dep:x.dep, dest:x.dest, n:MI.n, d0:MI.dep||null, a0:MI.dest||null, zfw:x.L.zfw, block:x.L.block, v1:x.L.v1}; }"); v = r['v'] or {}
        if r['ack'] != a: print('      ', a, k, ': parcours de', r['ack'], 'non compté'); g.close(); continue
        h = g.new_page() if hasattr(g, 'new_page') else c.new_page(); h.goto(f"{U}/#/cours/aeronef/{r['ack']}/ordre:0:dossier"); h.wait_for_selector('.ae-vol'); titre = h.inner_text('.ae-vol')
        txt = '' ; n = h.locator('.ae-ph-n button').count(); vus = {}
        for i in range(n):
            h.locator('.ae-ph-n button').nth(i).click(); et = h.locator('.ae-liste button')
            for j in range(et.count()):
                if not et.nth(j).locator('i').count(): continue
                et.nth(j).click(); d = h.locator('.ae-doc').first
                if d.count() and d.locator('header b').inner_text() not in vus: vus[d.locator('header b').inner_text()] = d.inner_text()
        o = vus.get('Plan de vol exploitation (OFP)', ''); w = vus.get('Devis de masse et centrage', ''); tout = '\n'.join(vus.values())
        juste = (not r['d0'] or v.get('de') == r['d0']) and (not r['a0'] or v.get('a') == r['a0']) and r['n'] in titre and v.get('de') == r['dep'] and v.get('a') == r['dest'] and 'Dossier de ton parcours' in titre and (not o or f"{r['dep']} / {r['dest']}" in o) and (not w or not r['zfw'] or v['zfw'] in w) and 'undefined' not in tout and 'NaN' not in tout and h.evaluate('document.documentElement.scrollWidth<=innerWidth+1')
        t(juste, f"{a} {k} : {v.get('de')} → {v.get('a')}, piste {v.get('pdep', 'voir ATIS')}/{v.get('parr', 'voir ATIS')}, ZFW {v.get('zfw')}, bloc {v.get('bloc')}, V1 {v.get('v1')}, QNH {v.get('qnhd')} ; {len(vus)} documents" + ('' if juste else ' | ' + titre + ' | ' + o[:200] + ' | ' + str(r)[:300]))
        if CAP and a not in fait: fait[a] = 1; h.screenshot(path=f'{CAP}/ordre_{a}.png')
        h.close(); g.close()
    b.close()
print(f'\n{ok}/{ok + ko} vérifications'); sys.exit(1 if ko else 0)
