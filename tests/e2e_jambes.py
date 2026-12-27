"""Passagers assis : aucune jambe à travers l'assise, dans tous les appareils (auteur, 26/12/2026 19:23). python3 tests/e2e_jambes.py [appareils] ; CAPTURES=dossier"""
import base64, os, sys
from playwright.sync_api import sync_playwright
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); T3 = open(R + '/frontend/node_modules/three/build/three.min.js').read(); URL = os.environ.get('URL', 'http://localhost:8766'); CAP = os.environ.get('CAPTURES'); ok = n = 0
L = [a.split(':') for a in ('a320:full-fw', 'a330:full-fw', 'a350:full-fw', 'b777:full-fw', 'lj60:full-fw', 'c172:c172-local', 's76:full-rw', 'h125:full-rw', 'r44:full-rw')]   # Rafale : pas de cabine
MES = """()=>{const S2=__PS_CAB2__.seats,A2=__PS_CAB2__.art,V=new THREE.Vector3(),out=[];S2.g.updateMatrixWorld(true);Object.keys(A2).forEach(id=>{const h=A2[id],s=S2.seats.find(q=>q.id===id);if(!s)return;const P={};h.obj.updateMatrixWorld(true);h.obj.traverse(o=>{if(o.isBone&&/^(calf|foot)_[lr]$/.test(o.name)){o.getWorldPosition(V);S2.g.worldToLocal(V);P[o.name]=V.clone()}});const av=s.z-0.25,drop=window.__PS_GEO__?__PS_GEO__.drop(S2.k):0,ht=S2.floor+0.5-drop,r=0.045*Math.min(1.1,h.obj.scale.y);let pire=-9;['l','r'].forEach(k=>{const a=P['calf_'+k],b=P['foot_'+k];if(!a||!b)return;for(let i=0;i<=12;i++){const t=i/12,y=a.y+(b.y-a.y)*t,z=a.z+(b.z-a.z)*t;if(y<ht-0.02&&y>ht-0.10)pire=Math.max(pire,z+r-av)}});out.push([id,Math.round(pire*1000),+h.obj.scale.y.toFixed(2),s.cls])});return out}"""
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-gl=swiftshader', '--enable-unsafe-swiftshader'])
    for ac, mi in L:
        if len(sys.argv) > 1 and ac not in sys.argv[1:]: continue
        E = []; c = b.new_context(viewport={'width': 900, 'height': 640}); c.add_init_script("window.__PT_DEMO__=true;try{localStorage.setItem('sim-intro','1')}catch(e){}"); c.route('**/cdnjs.cloudflare.com/**/three.min.js', lambda r: r.fulfill(body=T3, content_type='text/javascript')); g = c.new_page(); g.set_default_timeout(120000); g.on('pageerror', lambda e: E.append(str(e)[:200])); g.goto(f'{URL}/#/simulateur/go:{ac}:{mi}:guide:@croisiere'); g.wait_for_timeout(15000); f = [x for x in g.frames if x != g.main_frame][0]
        f.evaluate("()=>{try{document.querySelector('#ps-prep [data-close]').click()}catch(e){} setView('cab')}"); M = []
        for _ in range(150):   # serveur de CI lent : on attend les passagers, le critère ne change pas
            g.wait_for_timeout(1000); f.evaluate("()=>{if(view!=='cab')setView('cab')}")   # sur une machine lente, le vol démarre après notre premier choix de vue et la remet au poste : on la redemande (27/12/2026)
            M = f.evaluate("()=>window.__PS_CAB2__&&__PS_CAB2__.seats&&Object.keys(__PS_CAB2__.art).length") or 0
            if M: break
        g.wait_for_timeout(4000); M = f.evaluate(MES) if M else []
        for _ in range(20):
            if M: break
            g.wait_for_timeout(2000); M = f.evaluate(MES) if f.evaluate("()=>!!(window.__PS_CAB2__&&__PS_CAB2__.seats)") else []
        bad = [m for m in M if m[1] > 10]; n += 1; bon = bool(M) and not bad and not E; ok += bon; print('OK   ' if bon else 'ÉCHEC', f'{ac} : {len(M)} passagers proches, aucune jambe à travers l\'assise', '' if bon else str([bad[:6], E[:2]]), flush=True)
        if ac in ('a320', 'a330', 'a350', 'b777') and M:
            # plaid : posé sur chaque passager proche, aucun point de la jambe ne doit dépasser du tissu
            q = f.evaluate("""()=>{const C=__PS_CAB2__,S2=C.seats,out=[];for(const id in C.art){const h=C.art[id],s=S2.seats.find(q=>q.id===id);if(!h.blanket||!s)continue;h.blanket.visible=true;if(!C.draper(h,{s},S2)){out.push([id,'non posé']);continue}const L=C.jambes(h,S2.g),G=h.blanket.geometry,P=G.attributes.position,N=31;let pire=-9;for(const v of L){let y=-9;for(let j=0;j<24;j++){const z0=P.getZ(j*N),z1=P.getZ((j+1)*N);if(v.z>z0||v.z<z1)continue;for(let i=0;i<30;i++){const a=j*N+i,x0=P.getX(a),x1=P.getX(a+1);if(v.x<x0||v.x>x1)continue;const t=(v.x-x0)/(x1-x0),w=(v.z-z0)/((z1-z0)||1);y=(P.getY(a)*(1-t)+P.getY(a+1)*t)*(1-w)+(P.getY(a+N)*(1-t)+P.getY(a+N+1)*t)*w}}if(y>-5)pire=Math.max(pire,v.y-y)}out.push([id,Math.round(pire*1000)])}return out}"""); n += 1; mal = [x for x in q if not isinstance(x[1], int) or x[1] > -8]; ok += bool(q) and not mal; print('OK   ' if q and not mal else 'ÉCHEC', f'{ac} : {len(q)} plaids posés, le tissu passe au moins 8 mm au-dessus des jambes', '' if q and not mal else str(mal[:6]), flush=True); g.wait_for_timeout(300)
        if CAP:
            os.makedirs(CAP, exist_ok=True); d = f.evaluate("""()=>{const S2=__PS_CAB2__.seats,id=Object.keys(__PS_CAB2__.art).find(i=>__PS_CAB2__.art[i].blanket&&__PS_CAB2__.art[i].blanket.visible&&__PS_CAB2__.art[i].obj.scale.y>0.8)||Object.keys(__PS_CAB2__.art)[0],s=S2.seats.find(q=>q.id===id);if(!s)return null;const w=(x,y,z)=>S2.g.localToWorld(new THREE.Vector3(x,y,z)),c=new THREE.PerspectiveCamera(50,1.3,.03,500),q=s.x>0?-1:1;c.position.copy(w(s.x+q*.95,S2.floor+1.15,s.z-1.0));c.up.copy(w(0,1,0).sub(w(0,0,0)));c.lookAt(w(s.x,S2.floor+.62,s.z-.05));c.updateMatrixWorld();renderer.clear();renderer.render(scene,c);return renderer.domElement.toDataURL('image/png')}""")
            if d: open(f'{CAP}/{ac}.png', 'wb').write(base64.b64decode(d.split(',')[1]))
        c.close()
    b.close()
print(f'{ok}/{n} vérifications'); sys.exit(ok != n)
