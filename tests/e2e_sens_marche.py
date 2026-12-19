"""Sens de marche (auteur, 19/12/2026 : « les personnages doivent avancer, reculer et aller à droite ou à gauche dans le bon sens de
déplacement ») et non-interpénétration à l'embarquement (« un personnage ne traverse aucun objet »).
1. Aérogare : le commandant avance face à son déplacement ; en reculant, il garde le regard devant et son pas est joué à l'envers ;
   les passants marchent face à leur déplacement.
2. Les passants sont mesurés sur leur direction de marche (cap n.yaw).
2. Cabine A350 : douze passagers embarquent à la file ; deux personnes debout ne sont jamais à moins de 0,36 m l'une de l'autre.
Servir frontend/dist sur le port 8766 (FRONT_URL), puis : python3 tests/e2e_sens_marche.py"""
import os
from playwright.sync_api import sync_playwright
THREE = os.environ.get('THREE_PATH', '/tmp/plane-trajectories-simulator/tests/node_modules/three/build/three.min.js')
FRONT = os.environ.get('FRONT_URL', 'http://localhost:8766').rstrip('/')
ok = ko = 0
def check(c, m):
    global ok, ko
    if c: ok += 1; print('OK  ', m, flush=True)
    else: ko += 1; print('ÉCHEC', m, flush=True)
# regard du mannequin (perpendiculaire à l'axe des hanches), exprimé dans le plan de l'aérogare (x, y) : le repère de la scène se déplace avec l'avion
FWD = """(o=>{ const G=__PS_INT__.built.G, l=G.worldToLocal(o.getObjectByName('thigh_l').getWorldPosition(new THREE.Vector3())), r=G.worldToLocal(o.getObjectByName('thigh_r').getWorldPosition(new THREE.Vector3())); const Lx=l.x-r.x, Lz=l.z-r.z; /* gauche du mannequin ; il regarde vers (−Lz, Lx) dans la scène */ return new THREE.Vector2(-Lz, -Lx).normalize(); })"""
def ctx(b):
    c = b.new_context(viewport={'width': 1100, 'height': 700})
    c.route('https://cdnjs.cloudflare.com/**', lambda r: r.fulfill(path=THREE, content_type='application/javascript'))
    c.route('https://aviationweather.gov/**', lambda r: r.abort())
    c.add_init_script("window.__PT_DEMO__=true;try{localStorage.setItem('sim-intro','1')}catch(e){}")
    return c
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
    # 1. aérogare
    pg = ctx(b).new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.goto(FRONT + '/#/simulateur/go:a320:full-fw:guide'); pg.wait_for_timeout(15000)
    fr = [f for f in pg.frames if f != pg.main_frame][0]; E = fr.evaluate
    E("setInterval(()=>{ try{ const b=document.querySelector('#ps-prep [data-close]'); if(b) b.click(); }catch(e){} },300); __PS_HUMAN__.load()"); pg.wait_for_timeout(3000)
    E("(()=>{ const b=document.getElementById('b-bat'); if(b) b.click(); })()")
    for _ in range(30):
        if E("__PS_INT__.on && !!__PS_INT__.h"): break
        pg.wait_for_timeout(1000)
    check(E("__PS_INT__.on && !!__PS_INT__.h"), 'dans l\'aérogare, commandant présent')
    def walk(key, ms):
        E("(k=>{ const I=__PS_INT__; I.p.yaw=0.5; window.__P0=[I.p.x,I.p.y]; I.key[k]=1; })('" + key + "')")
        pg.wait_for_timeout(ms)
        return E("(k=>{ const I=__PS_INT__, F=" + FWD + "(I.h.obj), d=new THREE.Vector2(I.p.x-__P0[0], I.p.y-__P0[1]); const L=d.length(); const ts=(I.h.mixer._actions.find(a=>a.isRunning()&&a.getClip().name==='Walk_Loop')||{}).timeScale; I.key[k]=0; return [L, L>0? F.dot(d.clone().normalize()):0, ts, [F.x,F.y].map(v=>+v.toFixed(2)), [d.x,d.y].map(v=>+v.toFixed(2)), +I.p.yaw.toFixed(2)]; })('" + key + "')")
    r = walk('f', 5000); print('   avance', r)
    check(r[0] > 0.3 and r[1] > 0.8, f'en avançant, le commandant regarde vers où il va (déplacement {r[0]:.2f} m, alignement {r[1]:.2f})')
    pg.wait_for_timeout(800)
    r = walk('b', 5000); print('   recule', r)
    check(r[0] > 0.15 and r[1] < -0.8, f'en reculant, il se déplace dos en avant (alignement {r[1]:.2f})')
    check(r[2] is not None and r[2] < 0, f'en reculant, le pas est joué à l\'envers (vitesse d\'animation {r[2]})')
    pg.wait_for_timeout(3000)
    npc = E("(()=>{ const I=__PS_INT__; return I.npc.filter(n=>n.h.obj.visible!==false).map(n=>{ const F=" + FWD + "(n.h.obj); return +F.dot(new THREE.Vector2(Math.sin(n.yaw), Math.cos(n.yaw))).toFixed(2); }); })()")
    print('   passants', npc)
    check(len(npc) > 0 and min(npc) > 0.8, f'les passants marchent face à leur déplacement ({npc})')
    check(not errs, f'aucune erreur ({errs[:2]})')
    pg.context.close()
    # 2. cabine
    pg = ctx(b).new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.goto(FRONT + '/#/simulateur/go:a350:full-350:guide'); pg.wait_for_timeout(15000)
    fr = [f for f in pg.frames if f != pg.main_frame][0]; E = fr.evaluate
    E("(()=>{ const b=document.querySelector('#ps-prep [data-close]'); if(b) b.click(); document.getElementById('menu').hidden=true; __PS_HUMAN__.load(); setView('cab'); })()")
    for _ in range(40):
        if E("__PS_HUMAN__.ready() && (__PS_CAB2__.list||[]).length>20"): break
        pg.wait_for_timeout(1000)
    E("""(()=>{ const L=__PS_CAB2__.list.filter((p,i)=>i%3===0).slice(0,12).map(p=>({n:p.n,s:p.id,bag:true})); __PS_BRIDGE__.board('pax',L,1.5,2);
      window.__MIN=9; window.__IN=0; setInterval(()=>{ const A=__PS_BOARDING__.W.filter(o=>o.g&&!['assis','assoit','rassoit','leve'].includes(o.ph)); window.__IN=Math.max(__IN,__PS_BOARDING__.W.length); for(let a=0;a<A.length;a++) for(let c=a+1;c<A.length;c++) __MIN=Math.min(__MIN,Math.hypot(A[a].x-A[c].x,A[a].z-A[c].z)); },150); })()""")
    for i in range(60):
        pg.wait_for_timeout(2000)
        n = E("__IN")
        if n >= 4 and i > 20: break
    r = E("[__IN, +__MIN.toFixed(3), __PS_BOARDING__.err.slice(0,120)]"); print('   cabine', r)
    check(r[0] >= 3, f'{r[0]} passagers entrés en cabine')
    check(r[1] >= 0.36, f'personne ne traverse personne (plus courte distance entre deux personnes debout : {r[1]} m)')
    check(not r[2] and not errs, f'aucune erreur ({r[2]} {errs[:2]})')
    b.close()
print(f'\n{ok}/{ok + ko} vérifications réussies')
