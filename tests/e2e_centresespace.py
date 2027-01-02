"""Centres spatiaux vus du ciel (auteur, 02/01/2027 13:01) : le repère tombe sur le vrai point GPS, dans le poste et dehors ; caché au sol, derrière l'horizon ou légendes éteintes.
Usage : python3 tests/e2e_centresespace.py [dossier de captures]"""
import os, sys
from playwright.sync_api import sync_playwright
U = os.environ.get('FRONT_URL', 'http://localhost:8766').rstrip('/'); CAP = sys.argv[1] if len(sys.argv) > 1 else ''; N = [0, 0]
def ok(c, t, d=''): N[bool(c)] += 1; print('OK   ' if c else 'ÉCHEC', t, '' if c else d, flush=True)
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-gl=swiftshader', '--enable-unsafe-swiftshader'])
    for w, h, mob in ((1200, 700, False), (390, 844, True)):
        c = b.new_context(viewport={'width': w, 'height': h}, is_mobile=mob, has_touch=mob); c.add_init_script("window.__PT_DEMO__=true;try{localStorage.setItem('sim-intro','1')}catch(e){}"); g = c.new_page(); g.set_default_timeout(120000); er = []; g.on('pageerror', lambda e: er.append(str(e)[:200])); g.goto(f'{U}/#/simulateur/go:lj60:full-lj60-teb:free'); f = None
        for _ in range(200):
            g.wait_for_timeout(500); f = next((x for x in g.frames if x != g.main_frame), None)
            try:
                if f and f.evaluate("()=>document.getElementById('menu').hidden&&!!MI&&!!window.__PS_CENTRES__&&!!window.__PS_AIG__"): break
            except Exception: pass
        E = f.evaluate; g.wait_for_timeout(1500); ok(not E('()=>__PS_CENTRES__.vus.length'), f'{w} px : au sol, aucun repère')
        if not mob: print('     route :', E("()=>{const t=window.TRAJET&&TRAJET(),P=t&&t.pts?t.pts.map(q=>[q[1],q[2]]):(MI.wps||[]).map(q=>[q[1],q[2]]),o={};for(let i=1;i<P.length;i++)for(let k=0;k<=40;k++){const a=P[i-1][0]+(P[i][0]-P[i-1][0])*k/40,l=P[i-1][1]+(P[i][1]-P[i-1][1])*k/40;__PS_CENTRES__.L.forEach(c=>{const d=gcKm(a,l,c[4],c[5]);if(d<300&&!(o[c[0]]<d))o[c[0]]=Math.round(d)})}return [MI.n,P.length,o]}"))
        # à 90 km au nord du centre Kennedy, cap sur lui, en croisière, de jour
        POSE = "([la,lo,alt])=>{GD.on=false;const i=document.getElementById('ps-prep');if(i)i.style.display='none';if(window.__PS_PREP__)__PS_PREP__.open=false;const d=new Date(simMs);simMs=Date.UTC(d.getUTCFullYear(),5,21,17,0);S.eng[0]=S.eng[1]=true;const h=brg(la,lo,28.57,-80.65)*Math.PI/180;clearInterval(window.__iv);window.__iv=setInterval(()=>{S.onGround=false;S.lat=la;S.lon=lo;S.alt=alt;S.V=210;S.ph=0;S.th=-.1;S.psi=h;LK.tp=LK.pitch=view==='ck'?-.05:.1;LK.ty=LK.yaw=0},20);paused=false}"
        E(POSE, [29.37, -80.75, 11000])
        for v in ('ck', 'ext'):
            E('v=>setView(v)', v); g.wait_for_timeout(6000)
            r = E("""()=>{const X=__PS_CENTRES__,k=X.proches()[0],i=X.vus.find(q=>q.id==='kennedy');const o={proche:k[0][0],km:k[1],vus:X.vus,err:X.err,dit:X.dit};if(i){const q=__PS_AIG__.viser(i.x,i.y);o.ecart=gcKm(q.lat,q.lon,28.57,-80.65);o.txt=document.getElementById('ps-ces').innerText}return o}""")
            if v == 'ck': ok(r['proche'] == 'kennedy' and 'droit devant' in (r.get('dit') or '') and r.get('dit') and 'Kennedy' in r['dit'], f'{w} px, poste : annonce « {r.get("dit")} »', r)
            ok(any(q['id'] == 'kennedy' for q in r['vus']) and r['ecart'] < 4 and 'Centre spatial Kennedy' in r['txt'] and ' km' in r['txt'], f'{w} px, vue {v} : repère sur le vrai point (écart {r.get("ecart", -1):.1f} km)', r)
            if CAP: g.screenshot(path=f'{CAP}/centre_{w}_{v}.png')
        E("()=>document.body.classList.add('ps-leg-off')"); ok(E("()=>getComputedStyle(document.getElementById('ps-ces')).display") == 'none', f'{w} px : légendes éteintes, repère caché'); E("()=>document.body.classList.remove('ps-leg-off')")
        E(POSE, [29.37, -80.75, 150]); g.wait_for_timeout(4000); z = E('()=>[S.alt,S.onGround,camera.position.y,view,__PS_CENTRES__.vus]'); ok(not z[4], f'{w} px : à 150 m de haut, le centre est derrière l\'horizon', z); ok(not er and not E('()=>__PS_CENTRES__.err'), f'{w} px : aucune erreur', (er[:2], E('()=>__PS_CENTRES__.err'))); c.close()
    b.close()
print(f'{N[1]}/{sum(N)} vérifications réussies'); sys.exit(N[0] > 0)
