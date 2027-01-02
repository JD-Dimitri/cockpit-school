"""Aiguille temporelle (25/12/2026 12:03 → 12:07) : toucher un point dehors, vu du cockpit, donne le temps restant depuis le nez.
Vérifié pour les 10 aéronefs : vrai clic, point au sol, temps = distance / vitesse sol, couloir de 250 km de chaque côté, passage du point, retrait, refus sur une paroi.
Usage : python3 tests/e2e_aiguille.py [aéronefs]"""
import os, sys, math
from playwright.sync_api import sync_playwright
URL = os.environ.get('FRONT_URL', 'http://localhost:8766/'); THREE = os.environ.get('THREE_JS', '/tmp/plane-trajectories-simulator/tests/node_modules/three/build/three.min.js')
M = {'a320': 'full-fw', 'a330': 'full-330', 'a350': 'full-350', 'b777': 'full-777-af', 'lj60': 'full-lj60-nce', 's76': 'full-rw', 'h125': 'full-rw', 'r44': 'full-rw', 'c172': 'full-c172', 'rafale': 'rafale-lfrj-lfrj'}
L = sys.argv[1].split(',') if len(sys.argv) > 1 else list(M); n = [0, 0]
def ok(c, m, d=''):
    n[0 if c else 1] += 1; print(('OK    ' if c else 'ÉCHEC ') + m + ('' if c else f' {d}'), flush=True)
def km(a, b, c, d):
    r = math.radians; h = math.sin(r(c - a) / 2) ** 2 + math.cos(r(a)) * math.cos(r(c)) * math.sin(r(d - b) / 2) ** 2; return 2 * 6371 * math.asin(math.sqrt(h))
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
    for ac in L:
        c = b.new_context(viewport={'width': 1280, 'height': 760}); c.route('https://cdnjs.cloudflare.com/**', lambda r: r.fulfill(path=THREE, content_type='application/javascript')); c.route('https://aviationweather.gov/**', lambda r: r.abort()); c.add_init_script("window.__PT_DEMO__=true;try{localStorage.setItem('sim-intro','1')}catch(e){}")
        g = c.new_page(); er = []; g.on('pageerror', lambda e: er.append(str(e))); g.goto(f'{URL}#/simulateur/go:{ac}:{M[ac]}:guide'); g.wait_for_timeout(5000)
        f = [x for x in g.frames if x != g.main_frame][0]; f.wait_for_function("window.__PS_AIG__&&window.__PS_HUMAN__&&typeof GD!=='undefined'&&GD.steps.length", timeout=120000); g.wait_for_timeout(2500); E = f.evaluate
        # en vol droit, à 3 000 m (600 m pour les hélicoptères et le Cessna), moteur physique arrêté pour des mesures nettes
        E("""()=>{ const q=document.querySelector('#ps-prep [data-close]'); if(q) q.click(); __PS_NAR_STOP__(); paused=true; const st=document.createElement('style'); st.textContent='body *{visibility:hidden!important}canvas:not(#ckc),#ps-aig,#ps-aig *{visibility:visible!important}'; document.head.appendChild(st);
          const D=APTS[MI.dest]||APTS.LFPG, h=A.kind==='rw'||ACK==='c172'?600:3000; S.lat=D.lat+0.35; S.lon=D.lon; S.alt=elevAt(S.lat,S.lon)+h; S.onGround=false; S.psi=Math.PI; S.th=S.ph=0; S.gam=0; S.V=A.kind==='rw'||ACK==='c172'?50:140; S.ve=0; S.vn=-S.V; S.vu=0; AP.on=false; setView('ck'); LK.ty=LK.yaw=LK.tp=LK.pitch=0; if(window.CK3D) 0; }""")
        g.wait_for_timeout(2500); E("()=>{ ['ovh','ped'].forEach(i=>{const o=document.getElementById(i); if(o) o.hidden=true;}); LK.ty=LK.yaw=LK.tp=LK.pitch=0; }"); g.wait_for_timeout(1500)
        # premier point du sol visible à travers la vitre
        xy = E("()=>{ for(let y=.2;y<.75;y+=.02) for(const x of [.5,.4,.6,.3,.7,.2,.12,.05,.85]){ const X=innerWidth*x,Y=innerHeight*y; if(document.elementFromPoint(X,Y)===renderer.domElement&&!__PS_AIG__.paroi(X,Y)&&__PS_AIG__.viser(X,Y).type==='sol') return [X,Y]; } return null; }")
        ok(xy, f'{ac} : le sol se vise à travers la vitre')
        if not xy: c.close(); continue
        bx = g.query_selector('iframe').bounding_box(); g.mouse.click(bx['x'] + xy[0], bx['y'] + xy[1]); g.wait_for_timeout(700)
        r = E("()=>__PS_AIG__.p&&({p:__PS_AIG__.p,i:__PS_AIG__.calcul(__PS_AIG__.p),t:__PS_AIG__.txt,lat:S.lat,lon:S.lon,nez:(A.ext.len||12)/2000,gs:airdata().gs*KT,dom:document.querySelector('#ps-aig b')&&document.querySelector('#ps-aig b').textContent,cad:document.querySelectorAll('#ps-aig .c svg').length,e:elevAt(__PS_AIG__.p.lat,__PS_AIG__.p.lon)})")
        ok(r and r['dom'] and r['cad'] == 2, f"{ac} : un clic pose l'aiguille, son cadran et la vue de dessus : {r and r['t']}", r)
        if r:
            i = r['i']; d = km(r['lat'], r['lon'], r['p']['lat'], r['p']['lon']); al = (r['lat'] - r['p']['lat']) * math.pi * 6371 / 180   # cap au sud : chemin = écart de latitude
            ok(abs(i['km'] + r['nez'] - d) < 0.01 * d + .01 and abs(i['al'] + r['nez'] - al) < 0.01 * al + .02 and abs(i['s'] - i['al'] * 1000 / r['gs']) < .5, f"{ac} : temps exact ({i['s']:.0f} s pour {i['al']:.2f} km à {r['gs']:.0f} m/s)", (i, d, al))
        # couloir : 240 km admis, 260 km refusés, des deux côtés
        z = E("()=>[-260,-240,240,260].map(k=>{ const q=__PS_AIG__.calcul({lat:S.lat-0.5,lon:S.lon-k/(111.195*Math.cos((S.lat-0.5)*D2R)),h:0,type:'sol'}); return [Math.round(q.cr),q.hors]; })")
        ok([v[1] for v in z] == [True, False, False, True] and z[0][0] * z[3][0] < 0, f'{ac} : couloir de 250 km de chaque côté', z)
        # on avance vers le point : le temps diminue, puis « Dépassé »
        a = E("()=>{ const q=__PS_AIG__.p, t0=__PS_AIG__.calcul(q).s, k=S.V*Math.min(20,t0/2); S.lat-=k/6371000/D2R; const t1=__PS_AIG__.calcul(q).s, d=k/S.V; S.lat-=1.2; const t=__PS_AIG__.phrase(q,__PS_AIG__.calcul(q)); return [t0,t1,d,t[0]]; }")
        ok(abs(a[0] - a[1] - a[2]) < .5 and a[3] == 'Dépassé', f'{ac} : le temps diminue en avançant, puis « Dépassé »', a)
        ok(E("()=>{ __PS_AIG__.oter(); let mur=0; for(let y=.55;y<.98;y+=.03) for(const x of [.3,.5,.7]) if(__PS_AIG__.paroi(innerWidth*x,innerHeight*y)&&!__PS_AIG__.poser(innerWidth*x,innerHeight*y)) mur++; return mur>3&&!__PS_AIG__.p&&!document.getElementById('ps-aig'); }"), f'{ac} : rien sur la planche ni les montants ; l\'aiguille se retire')
        ok(not er and not E("__PS_AIG__.err"), f'{ac} : aucune erreur', (er[:2], E("__PS_AIG__.err"))); c.close()
    b.close()
print(f'BILAN aiguille : {n[0]}/{sum(n)}'); sys.exit(1 if n[1] else 0)
