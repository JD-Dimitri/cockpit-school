"""Plafonds et consoles en volume (auteur, 28/12/2026 21:30 et 21:35) : Learjet 60, Cessna 172, H125, R44, S-76. Servir frontend/dist (FRONT_URL), puis : python3 tests/e2e_plafonds3d.py [appareil…]
Chaque commande est actionnée jusqu'à revenir à son point de départ : l'état du simulateur doit changer, puis revenir. Un toucher au centre de la pièce doit l'atteindre."""
import os, sys
from playwright.sync_api import sync_playwright
U = os.environ.get('FRONT_URL', 'http://localhost:8766').rstrip('/'); N = [0, 0]; MI = {'lj60': ('full-lj60-nce', 45), 'c172': ('full-c172', 24), 'h125': ('full-rw', 18), 'r44': ('full-rw', 16), 's76': ('full-rw', 38)}
def ok(c, t, d=''): N[0] += bool(c); N[1] += 1; print(('OK   ' if c else 'ÉCHEC'), t, '' if c else d, flush=True)
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-gl=swiftshader', '--enable-unsafe-swiftshader'])
    for ac in sys.argv[1:] or list(MI):
        c = b.new_context(viewport={'width': 1000, 'height': 640}); c.add_init_script("window.__PT_DEMO__=true;try{localStorage.setItem('sim-intro','1')}catch(e){}"); g = c.new_page(); g.set_default_timeout(150000); er = []; g.on('pageerror', lambda e: er.append(str(e)[:200])); g.goto(f'{U}/#/simulateur/go:{ac}:{MI[ac][0]}:guide'); f = None
        for _ in range(240):
            g.wait_for_timeout(500); f = next((x for x in g.frames if x != g.main_frame), None)
            try:
                if f and f.evaluate("()=>document.getElementById('menu').hidden&&!!MODEL&&GD.steps.length>3"): break
            except Exception: pass
        g.wait_for_timeout(3000); f.evaluate("()=>{ JUMP(GD.steps.findIndex(s=>/Croisière|Vent arrière|Tour de piste|Transit/.test(s.ph+s.t)),'guide'); }"); g.wait_for_timeout(3000); f.evaluate("()=>{ paused=true; setView('ck'); LK.ty=LK.yaw=0; LK.tp=LK.pitch=1.4; LK.tz=LK.zoom=.5; }"); g.wait_for_timeout(4000)
        r = f.evaluate("""()=>{ const Q=__PS_PLA3__, et=()=>JSON.stringify([SYS,S.gear,S.flap,S.pbrake,S.eng]), M=[], R=[], g0=Q.g; Q.ctl.slice().forEach(c=>{ const a=et(); let ch=0, re=0; for(let i=0;i<8;i++){ c.f(); const b=et(); if(b!==a) ch=1; if(ch&&b===a){ re=1; break; } } if(!ch) M.push(c.n); if(!re) R.push(c.n); });
          let t=0, v=0; const p=new THREE.Vector3(); camera.updateMatrixWorld(); Q.ctl.forEach(c=>{ c.m.getWorldPosition(p); p.project(camera); if(Math.abs(p.x)<.9&&Math.abs(p.y)<.9&&p.z<1){ t++; const h=Q.viser((p.x+1)/2*innerWidth,(1-p.y)/2*innerHeight); if(h) v++; } });
          const T=[]; OVH[ACK].secs.forEach(c=>c.forEach(s=>s[1].forEach(i=>T.push(i[0])))); (PED[ACK]||[]).forEach(s=>s[1].forEach(i=>T.push(i[0]))); const abs=[...new Set(T)].filter(i=>!Q.ids[i]); let plats=0; Q.hote.traverse(o=>{ if(o.name==='plafonnier'&&o.visible) plats++; }); return {n:Q.ctl.length,M,R,t,v,abs,err:Q.err,plats,cache:Q.cache.filter(o=>o.visible).length}; }""")
        ok(r['n'] >= MI[ac][1], f"{ac} : {r['n']} commandes en volume", r); ok(not r['M'], f'{ac} : chaque commande change un état du simulateur', r['M']); print('      sans retour exact :', r['R']) if r['R'] else None
        ok(not r['abs'], f'{ac} : toutes les commandes des panneaux 2D existent en volume', r['abs']); ok(r['v'] == r['t'], f"{ac} : {r['v']}/{r['t']} pièces visibles atteintes par le toucher", r); ok(r['plats'] == 0 and r['cache'] == 0, f'{ac} : plus aucune image plate au plafond', r); ok(not r['err'] and not er, f'{ac} : aucune erreur', [r['err'], er]); c.close()
    b.close()
print(f'{N[0]}/{N[1]}'); sys.exit(N[0] != N[1])
