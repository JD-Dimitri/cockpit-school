"""Postes en vraie 3D de la flotte (GO_REALISTIC_FLEET, 26/12/2026 22:19) : construction, neuf vues distinctes, commandes reliées, planche 2D identique, regard de l'élève sans son propre cou.
Usage : python3 tests/e2e_postes.py [a320 …]"""
import os, sys
from playwright.sync_api import sync_playwright
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); T3 = open(R + '/frontend/node_modules/three/build/three.min.js').read(); URL = os.environ.get('URL', 'http://localhost:8766'); ko = []
MIN = {'a320': (330, 170), 'a330': (330, 170), 'a350': (330, 170), 'b777': (200, 80)}
def ok(c, t, d=''):
    print('OK   ' if c else 'ÉCHEC', t, '' if c else d, flush=True)
    if not c: ko.append(t)
ETAT = "()=>JSON.stringify([SYS,S.flap,S.spoil,S.pbrake,S.thr,S.gear,S.rev,AP,S320.page,S320.chrono])"
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-gl=swiftshader', '--enable-unsafe-swiftshader'])
    for ac in (sys.argv[1:] or ['a320']):
        c = b.new_context(viewport={'width': 640, 'height': 420}); c.add_init_script("window.__PT_DEMO__=true;try{localStorage.setItem('sim-intro','1')}catch(e){}"); c.route('**/cdnjs.cloudflare.com/**/three.min.js', lambda r: r.fulfill(body=T3, content_type='text/javascript')); g = c.new_page(); E = []; g.set_default_timeout(150000); g.on('pageerror', lambda e: E.append(str(e)[:200])); g.goto(f'{URL}/#/simulateur/go:{ac}:full-fw:guide:@croisiere'); g.wait_for_timeout(15000); f = [x for x in g.frames if x != g.main_frame][0]
        f.evaluate("()=>{try{document.querySelector('#ps-prep [data-close]').click()}catch(e){} __PS_HUMAN__.load();setView('ck');P3D.on=true;P3D.sync();}"); f.wait_for_function('()=>(window.__PS_POSTES7__||{})[ACK]&&__PS_POSTES7__[ACK].g'); g.wait_for_timeout(6000)
        r = f.evaluate("()=>{const Q=__PS_POSTES7__[ACK];return {err:Q.err,n:Q.ctl.length,f:Q.ctl.filter(c=>c.niv==='f').length,sans:Q.ctl.filter(c=>c.niv==='f'&&!c.f).map(c=>c.n),v:Q.vues.length,scr:Q.dalles||P3D.screens().filter(s=>{for(let o=s.m;o;o=o.parent)if(o.visible===false)return false;return true}).length}}")
        ok(not r['err'] and r['n'] >= MIN[ac][0] and r['f'] >= MIN[ac][1] and not r['sans'] and r['v'] == 9 and r['scr'] == 6, f"{ac} : {r['n']} commandes en volume, dont {r['f']} actives ; {r['scr']} écrans, {r['v']} vues", r)
        r = f.evaluate("async()=>{const Q=__PS_POSTES7__[ACK],o=[];for(let i=0;i<9;i++){Q.voir(i);await new Promise(r=>setTimeout(r,700));o.push(camera.position.toArray().map(v=>v.toFixed(2)).join()+LK.pitch.toFixed(1)+LK.yaw.toFixed(1))}Q.voir(0);return new Set(o).size}"); ok(r == 9, f'{ac} : neuf vues distinctes', r)
        r = f.evaluate("""()=>{const Q=__PS_POSTES7__[ACK],et=%s,m=[];let n=0;Q.ctl.filter(c=>c.niv==='f'&&!c.lie&&!/clavier|touches de ligne|ouvre|aide|LUMI|Rétro|MASTER (WARN|CAUT)|A\\/P DIS|débrancher|Extincteur|Baro|TO CONFIG|T.O CONFIG|CLR|RCL|STS/i.test(c.n)).forEach(c=>{const a=et();try{c.f()}catch(e){m.push(c.n+' '+e)}const z=et();n++;if(a===z)m.push(c.n)});return [n,m]}""" % ETAT); ok(r[0] > MIN[ac][1] * .7 and len(r[1]) <= r[0] * .06, f'{ac} : {r[0] - len(r[1])}/{r[0]} commandes actives changent vraiment un état du simulateur', r[1][:14]); print('      sans effet dans cette situation :', r[1][:10])
        f.evaluate("()=>{__PS_POSTES7__[ACK].voir(0);LK.ty=0;LK.tp=-1.5}"); g.wait_for_timeout(3500)
        r = f.evaluate("()=>{const C=__PS_POSTE_CREW__,h=C.art[__PS_PLACE__.yeux()],s=__PS_PLACE__.sansCou(h);return [LK.pitch,s.L.length,s.L.map(q=>q[1].index.count-q[2].index.count),__PS_PLACE__.err]}"); ok(r[0] >= -1.13 and r[1] >= 1 and sum(r[2]) > 900 and not r[3], f'{ac} : ni tête ni cou dans son propre regard, regard borné', r)
        f.evaluate("()=>document.getElementById('b-p3d').click()"); f.wait_for_function("()=>__PS_POSTES7__[ACK].plat&&__PS_POSTES7__[ACK].aplats>2"); r = f.evaluate("()=>[P3D.on,__PS_POSTES7__[ACK].ctl.length]"); ok(r[0] is False and r[1] >= MIN[ac][0], f'{ac} : planche 2D, mêmes commandes', r)
        ok(not f.evaluate("()=>__PS_POSTES7__[ACK].err") and not E, f'{ac} : aucune erreur', (f.evaluate("()=>__PS_POSTES7__[ACK].err"), E[:2])); c.close()
    b.close()
print('Tout passe.' if not ko else f'{len(ko)} échecs'); sys.exit(bool(ko))
