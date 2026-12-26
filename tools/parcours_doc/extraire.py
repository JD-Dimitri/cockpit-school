"""Parcours documentaire : relève dans le simulateur les documents de vol de chaque couple aéronef-parcours (demande de l'auteur du 26/12/2026 16:55).
   python3 tools/parcours_doc/extraire.py brut.json [i/n]   (n processus : chacun prend un couple sur n) ; frontend/dist servi sur FRONT_URL"""
import json, os, sys
from playwright.sync_api import sync_playwright
THREE = os.environ.get('THREE_PATH', '/tmp/plane-trajectories-simulator/tests/node_modules/three/build/three.min.js'); U = os.environ.get('FRONT_URL', 'http://localhost:8766').rstrip('/')
IDS = ['ofp', 'fpl', 'metar', 'atis', 'notam', 'route', 'gps', 'vents', 'temsi', 'wintem', 'sid', 'app', 'apt', 'loadsheet', 'fuel', 'perf', 'notoc', 'manifest', 'techlog', 'checklist', 'nogo', 'plan', 'carnet']
sortie = sys.argv[1]; i, n = map(int, (sys.argv[2] if len(sys.argv) > 2 else '0/1').split('/')); R = json.load(open(sortie)) if os.path.exists(sortie) else {}
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-gl=swiftshader', '--enable-unsafe-swiftshader']); c = b.new_context(viewport={'width': 480, 'height': 320}, timezone_id='UTC')
    c.route('https://cdnjs.cloudflare.com/**', lambda r: r.fulfill(path=THREE, content_type='application/javascript')); c.add_init_script("window.__PT_DEMO__=true;try{localStorage.setItem('sim-intro','1')}catch(e){}")
    def ouvrir(a, m):
        g = c.new_page(); g.set_default_timeout(90000); g.goto(f'{U}/#/simulateur/go:{a}:{m}:guide'); g.wait_for_selector('iframe')
        for _ in range(70):
            g.wait_for_timeout(500); f = next((x for x in g.frames if x != g.main_frame), None)
            try:
                if f and f.evaluate("([a,m])=>!!window.__PS_ORDRE__&&!!MI&&!!window.DOCS&&!!DOCS.D.maj&&MI===MISSIONS[m]&&ACK===a", [a, m]): g.wait_for_timeout(1200); return g, f
            except Exception: pass
        return g, None
    g, f = ouvrir('a320', 'full-fw'); L = f.evaluate("()=>Object.entries(MISSIONS).map(([k,m])=>[k,m.ac||(m.acs&&m.acs[0])||(typeof MI_AC!=='undefined'&&MI_AC[k])||null,!!m.fw,m.dest||null])"); g.close()
    V = [(a, k) for k, ac, fw, dest in L if dest for a in ([ac] if ac else ['a320'] if fw else ['h125', 'r44', 's76'])]
    print(len(V), 'couples ; sans destination (scénarios) :', [k for k, _, _, d in L if not d], flush=True)
    for j, (a, k) in enumerate(V):
        if j % n != i or f'{a}:{k}' in R: continue
        g, f = ouvrir(a, k)
        if not f: print('non proposé', a, k, flush=True); g.close(); continue
        R[f'{a}:{k}'] = f.evaluate("""(ids)=>{ const c=DOCS.ctx(), o={}; ids.forEach(k=>{ const d=DOCS.D[k]; if(!d||(d.fw&&!c.fw)) return; try{ const g=d.gen(c); o[k]={t:d.t,txt:g.txt||'',svg:g.svg||'',html:(k==='nogo'||k==='vents'||k==='gps')?(g.html||''):''}; }catch(e){ o[k]={err:String(e)}; } });
          const L=c.L||{}; return {n:MI.n,d:MI.d||'',ac:ACK,dep:c.dep,dest:c.dest,altn:c.altn,full:!!MI.full,steps:GD.on?GD.steps.map(s=>[s.ph,s.t,DOCS.forStep(s)]):[],docs:o}; }""", IDS)
        json.dump(R, open(sortie, 'w'), ensure_ascii=False); print(len(R), a, k, flush=True); g.close()
    b.close()
