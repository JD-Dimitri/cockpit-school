import json
from playwright.sync_api import sync_playwright
THREE='/tmp/plane-trajectories-simulator/tests/node_modules/three/build/three.min.js'
ok=[];bad=[]
def chk(c,m):
    (ok if c else bad).append(m); print(('OK ' if c else 'KO ')+m, flush=True)
PREP_EXIT = "setInterval(function(){ try { if (window.__PS_PREP__ && __PS_PREP__.open) { var b = document.querySelector('#ps-prep [data-close]'); if (b) b.click(); } } catch (e) {} }, 300);"
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    c=b.new_context(viewport={'width':1280,'height':800}); c.route('https://cdnjs.cloudflare.com/**', lambda r: r.fulfill(path=THREE, content_type='application/javascript')); c.route('https://aviationweather.gov/**', lambda r: r.abort())
    c.add_init_script("window.__PT_DEMO__=true;try{localStorage.setItem('sim-intro','1')}catch(e){}")
    pg=c.new_page(); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto('http://localhost:8766/#/simulateur/go:a320:full-fw:guide'); pg.wait_for_timeout(16000)
    fr=[f for f in pg.frames if f!=pg.main_frame][0]; E=fr.evaluate
    E(PREP_EXIT); pg.wait_for_timeout(1000)
    # VIT : cabine, stores
    E("setView('cab')"); pg.wait_for_timeout(3000)
    V=json.loads(E("JSON.stringify({n:__PS_VITRES__.shades.length, rule:__PS_VITRES__.rule, err:__PS_VITRES__.err})")); print(V)
    chk(V['n']>20,'un store par hublot de cabine : %d'%V['n'])
    chk(V['rule'] in ('libre','ouverts'),'règle des stores active : '+V['rule'])
    E("__PS_VITRES__.lockOpen(); ['G3','G4','D5'].forEach(k=>__PS_VITRES__.set(k,1)); __PS_VITRES__.set('G6',0.5)"); pg.wait_for_timeout(5000)
    f=json.loads(E("JSON.stringify(__PS_VITRES__.shades.filter(s=>['G3','G4','D5','G6','G1'].includes(s.key)).map(s=>[s.key,+s.f.toFixed(2)]))")); print(f)
    d=dict(f); chk(d.get('G3',0)>0.95 and d.get('D5',0)>0.95,'stores baissés dans la cabine (G3, D5)')
    chk(0.4<d.get('G6',0)<0.6,'store à moitié baissé (G6)')
    chk(d.get('G1',1)<0.05,'les autres restent levés')
    CAMS=E("(()=>{ const H=__PS_HUB__; const w=H.CAB.wins.find(o=>o.position.x<0 && Math.abs(o.position.z-H.CAB.wins.filter(q=>q.position.x<0).sort((a,b)=>a.position.z-b.position.z)[3].position.z)<0.01); return !!w; })()")
    pg.screenshot(path='/tmp/outputs/vit-cabine-stores.png')
    # extérieur : même état
    E("setView('ext')"); E("__PS_HUB__.focus('hub')"); pg.wait_for_timeout(4000)
    sy=json.loads(E("JSON.stringify(__PS_VITRES__.sync())")); print(E("camera.position.length()"), sy[:12], 'ext', E("__PS_VITRES__.ext"))
    chk(len(sy)>10,'hublots extérieurs reliés aux stores : %d'%len(sy))
    chk(all(abs(a[1]-a[2])<0.05 for a in sy if a[0]),'même position du store dedans et dehors pour chaque hublot')
    chk(any(a[2]>0.9 for a in sy),'au moins un store fermé visible de dehors')
    pg.screenshot(path='/tmp/outputs/vit-exterieur-stores.png')
    # pluie sur les hublots
    E("setView('cab')"); E("(()=>{ var _w=SND.wxHere.bind(SND); SND.wxHere=function(){ var o=Object.assign({}, _w()||{}); o.rain=0.8; return o; }; window.__W0=_w; return 1; })()"); pg.wait_for_timeout(2500); pg.screenshot(path='/tmp/outputs/vit-cabine-pluie.png')
    chk(E("__PS_VITRES__.rain")>0.5,'pluie sur les hublots de la cabine (intensité %s)'%E("__PS_VITRES__.rain"))
    E("(()=>{ SND.wxHere=__W0; return 1; })()")
    # poste : vitres par famille (même page, appareil changé comme dans les tests existants : selAC1)
    E("(()=>{ window.selAC1=(ac,mi)=>{ ACK=ac; A=AC[ac]; MI=MISSIONS[mi]||MISSIONS[A.kind==='fw'?'full-fw':'full-rw']; resetState(); crashed=null; paused=true; }; return 1; })()")
    want={'a320':'ligne','b777':'ligne','lj60':'ligne','c172':'c172','h125':'helico','r44':'helico'}
    for ac,k in want.items():
        E(f"selAC1('{ac}'); document.getElementById('menu').hidden=true; S.onGround=false; S.alt=elevAt(S.lat,S.lon)+900; paused=true; setView('ck')"); pg.wait_for_timeout(2500)
        P=json.loads(E("JSON.stringify({n:__PS_VITRES__.panes, k:__PS_VITRES__.paneKind, vis:!!(window.CK3D&&CK3D.G.visible), ack:ACK, err:__PS_VITRES__.err})")); print(ac,P)
        chk(P['vis'] and P['k']==k and P['n']>=4,f'{ac} : vitres du poste posées entre les montants ({P["n"]} vitres, {P["k"]})')
        if ac in ('a320','c172','h125'): pg.screenshot(path=f'/tmp/outputs/vit-poste-{ac}.png')
    E("SKY.u.night.value=1"); E("selAC1('a320'); setView('ck')"); pg.wait_for_timeout(2000)
    chk(E("(()=>{ const g=CK3D.G.children[0]; let d=0,n=0; g.children.forEach(m=>{ if(m.userData.vit&&m.material.map){ if(m.material.opacity>0.4) n++; else d++; } }); return n>0; })()"),'nuit : reflets des écrans et voyants sur les vitres du poste')
    chk(not errs,'aucune erreur '+str(errs[:2]))
    print('BILAN',len(ok),'/',len(ok)+len(bad)); b.close()
