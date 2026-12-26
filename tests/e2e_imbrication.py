"""Personnes et objets imbriqués (auteur, 26/12/2026 22:47) : pendant l'embarquement, vu de la cabine, aucun corps dans un autre, aucune main ni avant-bras dans un dossier.
Usage : python3 tests/e2e_imbrication.py [appareils] ; DUREE=secondes ; CAPTURES=dossier"""
import base64, os, sys, json
from playwright.sync_api import sync_playwright
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); T3 = open(R + '/frontend/node_modules/three/build/three.min.js').read(); URL = os.environ.get('URL', 'http://localhost:8766'); CAP = os.environ.get('CAPTURES'); DUR = int(os.environ.get('DUREE', '60')); HORS = int(os.environ.get('HORS', '30'))   # d'abord regardé de l'extérieur, en temps accéléré, puis depuis la cabine
PAR = {'a320': 'full-fw', 'a330': 'full-fw', 'a350': 'full-fw', 'b777': 'full-fw', 'lj60': 'full-fw', 's76': 'full-rw'}; ko = []
def ok(c, t, d=''):
    print('OK   ' if c else 'ÉCHEC', t, '' if c else d, flush=True)
    if not c: ko.append(t)
# deux corps debout : distance entre axes ; bras : points du coude au bout des doigts contre la boîte de chaque dossier voisin
MES = """()=>{const B=__PS_BOARDING__,C=__PS_CAB2__,S2=C.seats;if(!S2)return null;const g=S2.g,V=()=>new THREE.Vector3(),deb=[];g.updateMatrixWorld(true);
 const br=(window.__PS_BRIDGE__&&__PS_BRIDGE__.B&&__PS_BRIDGE__.B.walkers)||[];const vu=o=>{for(;o;o=o.parent)if(o.visible===false)return false;return true};
 B.W.forEach(w=>{if(w.g&&!/^(assis|assoit|rassoit|leve)$/.test(w.ph))deb.push([w.name||w.id,w.g,w.ph,w.h])});br.forEach(w=>{if(w.g&&vu(w.g))deb.push([(w.p&&w.p.n)||'?',w.g,'passerelle',w.g.userData.h])});
 const P=deb.map(d=>{const p=d[1].getWorldPosition(V());g.worldToLocal(p);return [d[0],p.x+0,p.z,d[2],p.y]}),pr=[];for(let i=0;i<P.length;i++)for(let j=i+1;j<P.length;j++){const d=Math.hypot(P[i][1]-P[j][1],P[i][2]-P[j][2]);if(d<0.40&&Math.abs(P[i][4]-P[j][4])<1)pr.push([P[i][0],P[j][0],+d.toFixed(2),P[i][3],P[j][3]])}
 const drop=window.__PS_GEO__?__PS_GEO__.drop(S2.k):0,bras=[];const seats=S2.seats.filter(s=>s.cls!=='CREW');const teste=(id,h,moi)=>{if(!h||!h.rig||!h.rig.B||h.lift)return;const B2=h.rig.B;h.obj.updateMatrixWorld(true);['l','r'].forEach(s=>{const L=['lowerarm_','hand_','middle_03_'].map(n=>B2[n+s]).filter(Boolean).map(b=>g.worldToLocal(b.getWorldPosition(V())));for(let i=1;i<L.length;i++)for(let k=0;k<=6;k++){const q=L[i-1].clone().lerp(L[i],k/6);for(const st of seats){const w=(st.sw||0.46)*0.46;if(st===moi||Math.abs(q.x-st.x)>w)continue;const y=q.y-S2.floor+drop;if(y<0.5||y>1.1)continue;const zb=st.z+0.29;if(q.z>zb-0.035&&q.z<zb+0.055){bras.push([id,s,h.clip||h.anim||'',+(q.z-zb).toFixed(3),h.gest?'geste':'']);return}}}})};
 Object.keys(C.art).forEach(id=>teste(id,C.art[id],S2.seats.find(q=>q.id===id)));B.W.forEach(w=>{if(w.h)teste(w.id+' '+w.ph,w.h,w.seat)});
 return {n:P.length,pr,bras,art:Object.keys(C.art).length,W:B.W.map(w=>w.ph)}}"""
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-gl=swiftshader', '--enable-unsafe-swiftshader'])
    for ac in (sys.argv[1:] or list(PAR)):
        c = b.new_context(viewport={'width': 640, 'height': 420}); c.add_init_script("window.__PT_DEMO__=true;try{localStorage.setItem('sim-intro','1')}catch(e){}"); c.route('**/cdnjs.cloudflare.com/**/three.min.js', lambda r: r.fulfill(body=T3, content_type='text/javascript')); g = c.new_page(); E = []; g.set_default_timeout(150000); g.on('pageerror', lambda e: E.append(str(e)[:200])); g.goto(f'{URL}/#/simulateur/go:{ac}:{PAR[ac]}:guide'); g.wait_for_timeout(15000); f = [x for x in g.frames if x != g.main_frame][0]
        i = f.evaluate("()=>{try{document.querySelector('#ps-prep [data-close]').click()}catch(e){} __PS_HUMAN__.load(); const i=GD.steps.findIndex(s=>s.t.startsWith('Embarquement des passagers')); if(i>=0) goStep(i); return i}")
        g.wait_for_timeout(3000); f.evaluate("()=>{try{window.RSEL=6;__PS_EMB__.open('pax')}catch(e){} setView('emb')}"); g.wait_for_timeout(HORS * 1000); serre, mains, mx, pire = {}, {}, 0, 9
        for t in range(DUR // 2):
            g.wait_for_timeout(2000); f.evaluate("()=>{if(view!=='cab')setView('cab')}"); m = f.evaluate(MES)
            if not m: continue
            mx = max(mx, m['n'])
            for q in m['pr']: k = tuple(sorted(q[:2])); serre[k] = serre.get(k, []) + [q[2:]]; pire = min(pire, q[2])
            for q in m['bras']: mains.setdefault((q[0], q[1]), []).append(q[2:])
        durs = {k: v for k, v in serre.items() if len(v) > 1 or v[0][0] < 0.3}
        ok(mx > 0 and not durs, f'{ac} : {mx} personnes debout au plus, jamais à moins de 40 cm l\'une de l\'autre', f'{len(durs)} couples, pire {pire} m : {list(durs.items())[:4]}')
        # arrivée par la porte réelle de la passerelle : huit personnes au même instant (défaut du 26/12/2026 : toutes posées au même point, la porte étant à 1,3 à 4 m du seuil en cabine)
        q = f.evaluate("""()=>{const B=__PS_BRIDGE__.B,S2=__PS_CAB2__.seats,HU=__PS_HUMAN__,BD=__PS_BOARDING__;if(!S2||!B.g||!B.geo||!B.g.parent)return null;const g=S2.g,z=new THREE.Vector3(-B.geo.R+.6,B.geo.yf,B.geo.zd);g.updateMatrixWorld(true);B.g.updateMatrixWorld(true);B.g.localToWorld(z);BD.W.length=0;let n=0;S2.seats.filter(s=>s.cls!=='CREW').slice(-8).forEach((s,i)=>{const h=HU.make({sex:'m',seed:.1*i}),k=new THREE.Group();k.add(h.obj);k.userData.h=h;scene.add(k);k.position.copy(z);if(__PS_CABIN_IN__({g:k,p:{n:'T'+i,s:s.id}},k)===true)n++;else scene.remove(k)});const N=BD.W;let d=9;for(let i=0;i<N.length;i++)for(let j=i+1;j<N.length;j++)d=Math.min(d,Math.hypot(N[i].x-N[j].x,N[i].z-N[j].z));return [n,+d.toFixed(2)]}""")
        if q: ok(q[0] >= 1 and q[1] >= 0.4, f'{ac} : huit arrivées au même instant, {q[0]} entrée(s), les autres attendent dehors', f'{q[0]} personnes au même endroit, écart {q[1]} m')
        ok(not mains, f'{ac} : aucune main ni avant-bras dans un dossier', f'{len(mains)} : {list(mains.items())[:5]}'); ok(not E, f'{ac} : aucune erreur', str(E[:2]))
        if CAP:
            os.makedirs(CAP, exist_ok=True); u = f.evaluate("()=>{const C=CABIN.cam();CABIN.setPos&&CABIN.setPos(C.rows[0].z+1.4);LK.yaw=LK.ty=Math.PI;LK.pitch=LK.tp=-.1;placeCamera(.016);placeCamera(.016);renderer.render(scene,camera);return renderer.domElement.toDataURL('image/png')}"); open(f'{CAP}/{ac}.png', 'wb').write(base64.b64decode(u.split(',')[1]))
        c.close()
    b.close()
print('Tout passe.' if not ko else f'{len(ko)} échecs'); sys.exit(bool(ko))
