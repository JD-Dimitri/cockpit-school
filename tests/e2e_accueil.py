"""Entrée de l'avion et accueil (auteur, 26/12/2026 23:17) : porte ouverte sur la passerelle, arrivée à pied, steward et deux hôtesses, siège annoncé, réponse par le nom.
Usage : python3 tests/e2e_accueil.py [appareils]"""
import os, sys
from playwright.sync_api import sync_playwright
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); T3 = open(R + '/frontend/node_modules/three/build/three.min.js').read(); URL = os.environ.get('URL', 'http://localhost:8766'); ko = []
def ok(c, t, d=''):
    print('OK   ' if c else 'ÉCHEC', t, '' if c else d, flush=True)
    if not c: ko.append(t)
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-gl=swiftshader', '--enable-unsafe-swiftshader'])
    for ac in (sys.argv[1:] or ['a320', 'a330', 'a350', 'b777']):
        c = b.new_context(viewport={'width': 640, 'height': 420}); c.add_init_script("window.__PT_DEMO__=true;try{localStorage.setItem('sim-intro','1')}catch(e){}"); c.route('**/cdnjs.cloudflare.com/**/three.min.js', lambda r: r.fulfill(body=T3, content_type='text/javascript')); g = c.new_page(); E = []; g.set_default_timeout(150000); g.on('pageerror', lambda e: E.append(str(e)[:200])); g.goto(f'{URL}/#/simulateur/go:{ac}:full-fw:guide'); g.wait_for_timeout(15000); f = [x for x in g.frames if x != g.main_frame][0]
        f.evaluate("()=>{try{document.querySelector('#ps-prep [data-close]').click()}catch(e){} __PS_HUMAN__.load();goStep(GD.steps.findIndex(s=>s.t.startsWith('Embarquement des passagers')))}"); g.wait_for_timeout(3000); f.evaluate("()=>{try{__PS_EMB__.open('pax')}catch(e){} setView('cab');if(window.__PS_MOI__)__PS_MOI__.mode='libre'}"); X = []
        for _ in range(50):
            g.wait_for_timeout(1500); f.evaluate("()=>{if(view!=='cab')setView('cab')}"); X += f.evaluate("()=>__PS_BOARDING__.W.filter(w=>w.kind==='pax').map(w=>[w.id,w.x-(__PS_ACCUEIL__.X||0)])"); n = f.evaluate("()=>__PS_ACCUEIL__.dits.length")
            if n >= 4: break
        r = f.evaluate("()=>{const a=__PS_AMEN__,A=__PS_ACCUEIL__;return {o:A.o,err:A.err,tun:A.tunnel.visible,porte:A.porte.position.z,br:__PS_BRIDGE__.B.g&&__PS_BRIDGE__.B.g.visible,pnc:A.pnc.map(p=>[p.q.r,p.h.obj.position.x,p.h.obj.position.z]),dits:A.dits,noms:__PS_CAB2__.list.reduce((m,p)=>(m[p.id]=p.n,m),{})}}")
        ok(r['o'] == 1 and r['tun'] and r['porte'] < -0.9 and not r['br'], f'{ac} : porte ouverte, bout de passerelle visible', r)
        ok(sorted(q[0] for q in r['pnc']) == ['hôtesse', 'hôtesse', 'steward'], f'{ac} : un steward et deux hôtesses à la porte', r['pnc'])
        P = r['pnc']; ok(all(((P[i][1] - P[j][1]) ** 2 + (P[i][2] - P[j][2]) ** 2) ** .5 > .5 for i in range(len(P)) for j in range(i)), f'{ac} : chacun à sa place, sans se toucher', P)
        ok(any(x < -0.8 for _, x in X), f'{ac} : les passagers arrivent à pied depuis la passerelle', X[:5])
        D = r['dits']; ok(len(D) >= 4 and all(d[0] in d[2] and str(int(''.join(ch for ch in d[0] if ch.isdigit()))) in d[3] for d in D), f'{ac} : {len(D)} passagers ont annoncé leur siège et ont été guidés vers le bon rang', D[:3])
        ok(all(d[1].split()[0].lower().replace('-', ' ').split()[0] in d[3].lower() or d[1].split()[-1].lower() in d[3].lower() for d in D), f'{ac} : réponse par le nom', D[:3])
        f.evaluate("()=>{__PS_BOARDING__.W.length=0;paused=true;setInterval(()=>{S.onGround=false;S.alt=elevAt(S.lat,S.lon)+3000;S.V=200},50)}"); g.wait_for_timeout(6000); f.evaluate("()=>setView('cab')"); g.wait_for_timeout(4000); q = f.evaluate("()=>[S.onGround,__PS_ACCUEIL__.o,__PS_ACCUEIL__.tunnel.visible,__PS_ACCUEIL__.pnc.length,__PS_ACCUEIL__.porte.position.z]"); ok(q[0] is False and q[1] == 0 and not q[2] and q[3] == 0 and abs(q[4]) < .01, f'{ac} : en vol, porte fermée', q)
        ok(not r['err'] and not E, f'{ac} : aucune erreur', (r['err'], E[:2])); c.close()
    b.close()
print('Tout passe.' if not ko else f'{len(ko)} échecs'); sys.exit(bool(ko))
