"""Série de captures d'un appareil (777 par défaut) : poste, cabine, espaces de vie, extérieur sous toutes les faces. Rendu brut du simulateur, sans retouche ; seule la légende est ajoutée sous l'image.
Servir frontend/dist sur 8766, puis : python3 tests/capture_flotte.py DOSSIER [b777|a320|a350|a330]"""
import base64, os, sys
from playwright.sync_api import sync_playwright
from PIL import Image, ImageDraw, ImageFont
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); T3 = open(R + '/frontend/node_modules/three/build/three.min.js').read(); O = sys.argv[1]; os.makedirs(O, exist_ok=True); W, H = (int(x) for x in os.environ.get('TAILLE', '1920x1080').split('x'))   # 1920 × 1080 : demande de l'auteur, 27/12/2026 11:51
HEURE = "h=>{const d=new Date(simMs);d.setUTCHours(0,0,0,0);simMs=+d+(((h-S.lon/15)%24+24)%24)*36e5;for(const k in WXS.met)WXS.met[k].clouds=[];try{document.querySelector('#ps-prep [data-close]').click()}catch(e){}}"
EXT = """([q,c,f])=>{const w=renderer.domElement.width,h=renderer.domElement.height,k=new THREE.PerspectiveCamera(f||38,%d/%d,.5,3e7),v=a=>new THREE.Vector3(...a).applyQuaternion(qAtt).add(MODEL.position);k.position.copy(v(q));k.up.copy(Math.abs(q[1])>Math.abs(q[0])+Math.abs(q[2])?new THREE.Vector3(0,0,-1).applyQuaternion(qAtt):new THREE.Vector3(0,1,0));k.lookAt(v(c));k.updateMatrixWorld();const G=GD&&GD.markers,gv=G&&G.visible;if(G)G.visible=false;const SP=[];scene.traverse(o=>{if(o.isSprite&&o.visible&&o.material.blending!==2&&o.position.length()<90){SP.push(o);o.visible=false}});MODEL.visible=true;try{__PS_OMBRE__.net()}catch(e){}const ac=renderer.autoClear,pr=renderer.getPixelRatio();renderer.setPixelRatio(1);renderer.setSize(%d,%d,false);renderer.autoClear=false;renderer.clear();SKY.mesh.position.copy(k.position);renderer.render(skyScene,k);renderer.clearDepth();renderer.render(scene,k);const u=renderer.domElement.toDataURL('image/png');renderer.autoClear=ac;renderer.setPixelRatio(pr);if(G)G.visible=gv;SP.forEach(o=>o.visible=true);resize();return u}""" % (W, H, W, H)
VUE = "()=>{placeCamera(.016);placeCamera(.016);const ac=renderer.autoClear;renderer.autoClear=false;renderer.clear();SKY.mesh.position.copy(camera.position);renderer.render(skyScene,camera);renderer.clearDepth();renderer.render(scene,camera);const u=renderer.domElement.toDataURL('image/png');renderer.autoClear=ac;return u}"
AC = sys.argv[2] if len(sys.argv) > 2 else 'b777'; NOM = {'b777': '777', 'a320': 'A320', 'a350': 'A350', 'a330': 'A330neo'}[AC]; EK = {'b777': 1, 'a320': 0.52, 'a350': 0.92, 'a330': 0.88}[AC]
L = []
def garde(n, t, u):
    open(f'{O}/{n}.png', 'wb').write(base64.b64decode(u.split(',')[1])); L.append((n, t)); print(n, flush=True)
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-gl=swiftshader', '--enable-unsafe-swiftshader'])
    def ouvre(rep):
        c = b.new_context(viewport={'width': W, 'height': H}); c.add_init_script("window.__PT_DEMO__=true;try{localStorage.setItem('sim-intro','1')}catch(e){}"); c.route('**/cdnjs.cloudflare.com/**/three.min.js', lambda r: r.fulfill(body=T3, content_type='text/javascript'))
        g = c.new_page(); g.set_default_timeout(200000); g.on('pageerror', lambda e: print('ERREUR', str(e)[:200])); g.goto(f'http://localhost:8766/#/simulateur/go:{AC}:full-fw:guide:@{rep}'); f = None
        for _ in range(240):   # 27/12/2026 : sur une machine lente, le vol démarrait après le réglage de l'heure et la moitié des vues étaient de nuit. On attend qu'il ait vraiment commencé.
            g.wait_for_timeout(500); f = next((x for x in g.frames if x != g.main_frame), None)
            try:
                if f.evaluate("typeof MI!=='undefined'&&!!MI&&!!MODEL&&GD.steps.length>0&&document.getElementById('menu').hidden"): break
            except Exception: pass
        g.wait_for_timeout(5000); return c, g, f
    c, g, f = ouvre('croisiere'); f.evaluate(HEURE, 11); f.evaluate("()=>{S.gear=false;setView('ext')}"); g.wait_for_timeout(6000)
    for n, t, q, d, a in (('ext_face', 'Extérieur, de face', [0, 1, -95], [0, 1, 0], 44), ('ext_avant', 'Extérieur, avant et poste', [-13, 5, -49], [0, 1.2, -31], 36), ('ext_nez', 'Extérieur, pare-brise', [2.5, 3.6, -47], [0, 1, -33], 34), ('ext_gauche', 'Extérieur, côté gauche', [-105, 4, 0], [0, 2, 0], 42), ('ext_droite', 'Extérieur, côté droit', [105, 4, 0], [0, 2, 0], 42), ('ext_dessus', 'Extérieur, dessus', [0, 105, 1], [0, 0, 1], 44), ('ext_dessous', 'Extérieur, dessous', [0, -105, 1], [0, 0, 1], 44), ('ext_arriere', 'Extérieur, arrière', [34, 16, 78], [0, 2, 0], 42), ('ext_troisquarts', 'Extérieur, trois quarts avant', [-52, 16, -68], [0, 1, 0], 42)):
        garde(n, t, f.evaluate(EXT, [[v * EK for v in q], [v * EK for v in d], a]))
    f.evaluate(HEURE, 11); f.evaluate("()=>{setView('ck');P3D.on=true;P3D.sync()}"); f.wait_for_function('()=>(window.__PS_POSTES7__||{})[ACK]&&__PS_POSTES7__[ACK].g'); g.wait_for_timeout(5000)
    for i, nm in enumerate(f.evaluate("()=>__PS_POSTES7__[ACK].vues.map(v=>v[0])")):
        f.evaluate("i=>__PS_POSTES7__[ACK].voir(i)", i); g.wait_for_timeout(2200); garde(f'poste_{i}', 'Poste : ' + nm, f.evaluate(VUE))
    f.evaluate("()=>{__PS_POSTES7__[ACK].voir(0);__PS_HUMAN__&&__PS_HUMAN__.load&&__PS_HUMAN__.load();setView('cab')}"); f.evaluate(HEURE, 11); g.wait_for_timeout(9000)
    print(f.evaluate("()=>{const c=CABIN.cam(),m={};c.rows.forEach(r=>{(m[r.cls]=m[r.cls]||[]).push(+r.z.toFixed(1))});return JSON.stringify([c.zmin,c.zmax,c.aisles,Object.keys(m).map(k=>[k,m[k][0],m[k][m[k].length-1]]),__PS_AMEN__.lav.map(l=>[l.name,l.x,l.xi,l.z,l.sd]),__PS_AMEN__.off])}")[:900])
    CAB = [('cab_affaires', 'Cabine affaires', "J", .15, 0, -.12), ('cab_premium', 'Cabine premium', "W", .1, 0, -.12), ('cab_eco', 'Cabine économique', "Y", .1, 0, -.1), ('cab_eco_avant', 'Cabine économique, vers l\'avant', "Y", .8, 3.1416, -.1), ('cab_hublots', 'Cabine, sièges et hublots', "Y", .4, 1.3, -.15), ('cab_plafond', 'Cabine, coffres et plafond', "Y", .4, .25, .45)]
    if AC == 'a320': CAB = [('cab_avant', 'Cabine, vers l\'arrière', '', .06, 0, -.12), ('cab_milieu', 'Cabine, au centre', '', .5, 0, -.1), ('cab_vers_avant', 'Cabine, vers l\'avant', '', .85, 3.1416, -.1), ('cab_hublots', 'Cabine, sièges et hublots', '', .4, 1.3, -.15), ('cab_plafond', 'Cabine, coffres et plafond', '', .4, .25, .45)]
    for n, t, k, u, yaw, pit in CAB:
        f.evaluate("([k,u,yaw,pit])=>{const c=CABIN.cam(),r=c.rows.filter(r=>r.cls===k),R=r.length?r:c.rows,z=R[0].z+(R[R.length-1].z-R[0].z)*u;CABIN.setPos(z-.4);__PS_AMEN__.x=__PS_AMEN__.alleesA(z)[0];LK.yaw=LK.ty=yaw;LK.pitch=LK.tp=pit}", [k, u, yaw, pit]); g.wait_for_timeout(3500); garde(n, t, f.evaluate(VUE))
    for n, t, js in (('vie_office_avant', 'Espace de vie : cloison avant et toilettes', "const c=CABIN.cam();CABIN.setPos(c.rows[0].z-1.6);LK.yaw=LK.ty=2.6;LK.pitch=LK.tp=-.2"), ('vie_office_arriere', 'Espace de vie : office arrière', "const c=CABIN.cam();CABIN.setPos(c.rows[c.rows.length-1].z+1.2);LK.yaw=LK.ty=0;LK.pitch=LK.tp=-.15"), ('vie_toilettes', 'Espace de vie : toilettes', "const l=__PS_AMEN__.lav[0];l.busy=0;l.target=1;l.ang=1;__PS_AMEN__.lv=l;CABIN.setPos(l.z);__PS_AMEN__.x=l.x+l.sd*-.12;const s=l.xi-l.x;LK.yaw=LK.ty=(s>0?1.5708:-1.5708);LK.pitch=LK.tp=-.35")):
        f.evaluate("()=>{" + js + "}"); g.wait_for_timeout(3500); garde(n, t, f.evaluate(VUE))
    c.close(); c, g, f = ouvre('poste'); f.evaluate(HEURE, 10); f.evaluate("()=>setView('ext')"); g.wait_for_timeout(9000)
    for n, t, q, d, a in (('sol_avant', 'Au sol, au poste de stationnement', [-46, 9, -12], [0, 0, -4], 62), ('sol_dessous', 'Au sol, dessous et trains', [-20, -3.2, -18], [0, -1.5, 6], 50), ('sol_dessus', 'Au sol, ombre portée', [-45, 60, 45], [0, 0, 0], 46)): garde(n, t, f.evaluate(EXT, [[v * EK for v in q], [v * EK for v in d], a]))
    b.close()
F = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 26)
for nom, P in ((NOM + '_EXTERIEUR', ('ext_', 'sol_')), (NOM + '_POSTE', ('poste_',)), (NOM + '_CABINE', ('cab_', 'vie_'))):
    Q = [x for x in L if x[0].startswith(P)]; w, h, n = 960, 960 * H // W, 2; I = Image.new('RGB', (n * w + 12, -(-len(Q) // n) * (h + 52)), (18, 22, 28)); d = ImageDraw.Draw(I)
    for i, (k, t) in enumerate(Q): x, y = i % n * (w + 12), i // n * (h + 52); I.paste(Image.open(f'{O}/{k}.png').convert('RGB').resize((w, h), 1), (x, y)); d.text((x + 12, y + h + 9), t, font=F, fill=(238, 242, 245))
    I.save(f'{O}/{nom}.jpg', quality=90); I.resize((I.width // 2, I.height // 2), 1).save(f'{O}/{nom}_p.jpg')
