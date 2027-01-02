"""Paysage réel en 3D (25/12/2026 12:58) : tuiles aériennes posées sur le relief. Les serveurs sont simulés : chaque tuile factice porte, à sa vraie position,
le tracé des pistes de l'aérodrome (magenta, 150 m de large) et un damier. On vérifie le bon serveur selon le lieu, l'alignement avec les pistes 3D, le repli hors ligne, l'absence d'erreur.
Ce test ne prouve PAS que les serveurs réels répondent. Usage : python3 tests/e2e_photo3d.py"""
import json, io, math, os, re, sys
from PIL import Image, ImageDraw
from playwright.sync_api import sync_playwright
URL = os.environ.get('FRONT_URL', 'http://localhost:8766/'); THREE = os.environ.get('THREE_JS', '/tmp/plane-trajectories-simulator/tests/node_modules/three/build/three.min.js'); n = [0, 0]; RW = {}; VU = {'ign': 0, 'eox': 0, 'us': 0}
def ok(c, m, d=''):
    n[0 if c else 1] += 1; print(('OK    ' if c else 'ÉCHEC ') + m + ('' if c else f' {d}'), flush=True)
def px(la, lo, z): return ((lo + 180) / 360 * 2 ** z * 256, (1 - math.log(math.tan(math.pi / 4 + math.radians(la) / 2)) / math.pi) / 2 * 2 ** z * 256)
def tuile(z, x, y):
    im = Image.new('RGB', (256, 256), (70, 150, 70) if (x + y) % 2 else (150, 130, 80)); d = ImageDraw.Draw(im)
    for a, b, c, e in RW.get('l', []):
        p, q = px(a, b, z), px(c, e, z); w = 150 / (40075016 * math.cos(math.radians(a)) / 2 ** z / 256); d.line([(p[0] - x * 256, p[1] - y * 256), (q[0] - x * 256, q[1] - y * 256)], fill=(255, 0, 255), width=max(2, int(w)))
    o = io.BytesIO(); im.save(o, 'PNG'); return o.getvalue()
def wfs(r):   # bâtiment factice de 40 m × 40 m, 30 m de haut, au centre de chaque case ; la première page est pleine (4 000), pour vérifier la lecture des pages suivantes
    u = r.request.url; lo, la = [float(v) for v in re.search(r'BBOX=([-\d.]+),([-\d.]+)', u).groups()]; st = int(re.search(r'STARTINDEX=(\d+)', u).group(1)); VU['wfs'] = max(VU.get('wfs', 0), st); a, o = la + 0.01, lo + 0.01; d = 0.00018
    f = {'type': 'Feature', 'properties': {'hauteur': 30}, 'geometry': {'type': 'Polygon', 'coordinates': [[[o - d, a - d], [o + d, a - d], [o + d, a + d], [o - d, a + d], [o - d, a - d]]]}}; vide = {'type': 'Feature', 'properties': {}, 'geometry': None}
    r.fulfill(body=json.dumps({'features': [] if la > 47 and lo > 8 else [vide] * 4000 if st == 0 else [f]}), content_type='application/json', headers={'Access-Control-Allow-Origin': '*'})
def ign(r):
    if '/wfs/' in r.request.url: return wfs(r)
    VU['ign'] += 1; u = r.request.url; z, y, x = [int(re.search(k + r'=(\d+)', u).group(1)) for k in ('TILEMATRIX', 'TILEROW', 'TILECOL')]; r.fulfill(body=tuile(z, x, y), content_type='image/png', headers={'Access-Control-Allow-Origin': '*'})
def eox(r):
    VU['eox'] += 1; z, y, x = [int(v) for v in re.search(r'/g/(\d+)/(\d+)/(\d+)', r.request.url).groups()]; r.fulfill(body=tuile(z, x, y), content_type='image/png', headers={'Access-Control-Allow-Origin': '*'})
def vint(v):
    o = b''
    while True:
        o += bytes([v & 127 | (128 if v > 127 else 0)]); v >>= 7
        if not v: return o
def ch(k, d): return vint(k << 3 | 2) + vint(len(d)) + d
def zz(v): return vint(v * 2 if v >= 0 else -v * 2 - 1)
def anneau(P, o):
    g = b''; x, y = o
    for i, (a, b) in enumerate(P): g += (vint(9) if i == 0 else vint((len(P) - 1) << 3 | 2) if i == 1 else b'') + zz(a - x) + zz(b - y); x, y = a, b
    return g + vint(15), (x, y)
def ofm(r):
    if r.request.url.endswith('/planet'): return r.fulfill(body=json.dumps({'tiles': ['https://tiles.openfreemap.org/planet/essai/{z}/{x}/{y}.pbf']}), content_type='application/json', headers={'Access-Control-Allow-Origin': '*'})
    VU['ofm'] = VU.get('ofm', 0) + 1; a, o = anneau([(2000, 2000), (2100, 2000), (2100, 2100), (2000, 2100)], (0, 0)); t, _ = anneau([(2030, 2030), (2030, 2060), (2060, 2060), (2060, 2030)], o); v, _ = anneau([(4100, 100), (4150, 100), (4150, 150), (4100, 150)], (0, 0))
    f = lambda g: ch(2, ch(2, vint(0) + vint(0)) + vint(3 << 3) + vint(3) + ch(4, g)); c = ch(1, b'building') + f(a + t) + f(v) + ch(3, b'render_height') + ch(4, vint(5 << 3) + vint(30)) + vint(5 << 3) + vint(4096) + vint(15 << 3) + vint(2)
    r.fulfill(body=ch(3, c), content_type='application/x-protobuf', headers={'Access-Control-Allow-Origin': '*'})
def usgs(r):   # comme le vrai serveur : rien au-delà du niveau 16 ; une tuile sur sept est noire (hors du pays) et doit être remplacée par le satellite
    VU['us'] += 1; z, y, x = [int(v) for v in re.search(r'/tile/(\d+)/(\d+)/(\d+)', r.request.url).groups()]; VU['zus'] = max(VU.get('zus', 0), z)
    if z > 16: return r.fulfill(status=404, body='')
    if (x + y) % 7 == 0:
        o = io.BytesIO(); Image.new('RGB', (256, 256)).save(o, 'PNG'); return r.fulfill(body=o.getvalue(), content_type='image/png', headers={'Access-Control-Allow-Origin': '*'})
    r.fulfill(body=tuile(z, x, y), content_type='image/png', headers={'Access-Control-Allow-Origin': '*'})
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
    for cas in ('en ligne', 'refus'):
        c = b.new_context(viewport={'width': 1000, 'height': 640}); c.route('https://cdnjs.cloudflare.com/**', lambda r: r.fulfill(path=THREE, content_type='application/javascript')); c.route(re.compile('aviationweather|elevation-tiles'), lambda r: r.abort())
        c.route('https://data.geopf.fr/**', ign if cas == 'en ligne' else lambda r: r.abort()); c.route(re.compile('wmts.geo.admin.ch'), lambda r: r.abort()); c.route('https://tiles.maps.eox.at/**', eox if cas == 'en ligne' else lambda r: r.abort()); c.route('https://tiles.openfreemap.org/**', ofm if cas == 'en ligne' else lambda r: r.abort()); c.route('https://basemap.nationalmap.gov/**', usgs if cas == 'en ligne' else lambda r: r.abort()); c.add_init_script("window.__PT_DEMO__=true;try{localStorage.setItem('sim-intro','1')}catch(e){}")
        g = c.new_page(); g.set_default_timeout(90000); er = []; g.on('pageerror', lambda e: er.append(str(e))); g.goto(f'{URL}#/simulateur/go:b777:full-777-af:guide'); g.wait_for_timeout(5000)
        f = [x for x in g.frames if x != g.main_frame][0]; f.wait_for_function("window.__PS_PHOTO__&&typeof GD!=='undefined'&&GD.steps.length", timeout=120000); E = f.evaluate; RW['l'] = E("[].concat(...['FMEE','KJFK'].filter(k=>APTS[k]).map(k=>APTS[k].rw.map(r=>[r[2],r[3],r[4],r[5]])))")
        E("()=>{ const q=document.querySelector('#ps-prep [data-close]'); if(q) q.click(); __PS_NAR_STOP__(); const st=document.createElement('style'); st.textContent='body *{visibility:hidden!important}canvas:not(#ckc),#ps-photo-c{visibility:visible!important}'; document.head.appendChild(st); }")
        if cas == 'en ligne':
            so = E("()=>({par:__PS_PHOTO__.sources(48.85,2.35),reu:__PS_PHOTO__.sources(-20.9,55.5),ny:__PS_PHOTO__.sources(40.7,-74),mad:__PS_PHOTO__.sources(40.4,-3.7),can:__PS_PHOTO__.sources(28.1,-15.4),zur:__PS_PHOTO__.sources(47.38,8.54),vie:__PS_PHOTO__.sources(48.2,16.37),ams:__PS_PHOTO__.sources(52.37,4.9),tok:__PS_PHOTO__.sources(35.68,139.76),dak:__PS_PHOTO__.sources(14.7,-17.4)})")
            ok(so['par'] == ['ign'] and so['reu'] == ['ign'] and so['ny'] == ['us'] and 'es' in so['mad'] and so['can'] == ['es'] and 'ch' in so['zur'] and so['vie'] == ['at'] and so['ams'] == ['nl'] and so['tok'] == ['jp'] and so['dak'] == [], 'photo nationale choisie selon le pays, satellite ailleurs', so)
        for lieu, att in (('FMEE', 'ign'), ('KJFK', 'us')):
            VU['ign'] = VU['eox'] = VU['us'] = 0
            E("""(k)=>{ const a=APTS[k], r=a.rw[0]; paused=true; S.lat=(r[2]+r[4])/2; S.lon=(r[3]+r[5])/2; S.alt=a.elev+1500; S.onGround=false; S.psi=0; S.th=S.ph=0; S.V=0; GEO=window.__PS_RELIEF__||0; PATCH.lat=999; patchUpdate(S.lat,S.lon); const d=new Date(simMs); d.setUTCHours(12); simMs=d.getTime()-S.lon/15*3600e3; setView('ext'); LK.ty=LK.yaw=0; LK.tp=LK.pitch=1.2; LK.tz=LK.zoom=1; }""", lieu)
            E("()=>{ const A=__PS_PHOTO__.AN; if(A) A.forEach(a=>{ a.x=null; a.fait={}; a.essai=0; }); }")   # sinon la boucle ci-dessous se contentait des tuiles du lieu précédent
            for _ in range(80):   # machine chargée : jusqu'à 2 min
                g.wait_for_timeout(1500)
                if cas == 'refus' or E("()=>{ const A=__PS_PHOTO__.AN; return !!A&&A.every(a=>a.fait&&Object.keys(a.fait).length>=(a.c.width/256)**2); }"): break
            g.wait_for_timeout(2500)
            v = E("()=>({n:__PS_PHOTO__.n,ko:__PS_PHOTO__.ko,k:__PS_PHOTO__.U.phK.value,err:__PS_PHOTO__.err,men:(document.getElementById('ps-photo-c')||{}).textContent||'',gl:renderer.getContext().getError()})")
            if cas == 'refus': ok(v['k'] == 0 and not v['men'] and not v['err'], f'{cas} · {lieu} : décor dessiné conservé, aucune mention', v); continue
            g.screenshot(path=f'/tmp/photo_{lieu}.png'); ok(v['k'] == 1 and VU[att] > 20 and v['ko'] == 0 and (att == 'ign' or VU['ign'] == 0), f"{lieu} : photos demandées au bon serveur ({att} : {VU[att]})", (v, VU)); w = E("()=>{ const m=world.children.find(o=>o.name==='ps-batiments-ign'); if(!m) return null; const p=m.geometry.attributes.position, L=[]; for(let i=0;i<p.count;i++) L.push(Math.hypot(p.getX(i)+m.position.x,p.getY(i)+m.position.y,p.getZ(i)+m.position.z)); return [__PS_BAT__.n,Math.max(...L)-Math.min(...L),__PS_BAT__.err]; }"); ok(bool(w) and w[0] > 0 and 30 < w[1] < 33 and VU['wfs'] == 4000 if att == 'ign' else not w, f"{lieu} : bâtiments IGN " + ('en volume, à la bonne hauteur, toutes les pages lues' if att == 'ign' else 'absents hors de France'), w); o = att == 'us' and E("()=>{ const L=world.children.filter(o=>o.name==='ps-batiments-osm'); if(!L.length) return null; const m=L[0], p=m.geometry.attributes.position, d=[]; for(let i=0;i<p.count;i++) d.push(Math.hypot(p.getX(i)+m.position.x,p.getY(i)+m.position.y,p.getZ(i)+m.position.z)); return [L.map(m=>m.userData.nb), Math.max(...d)-Math.min(...d), p.count, __PS_BAT__.err, __PS_BAT__.inventes, OBS.some(q=>q.boxes.length>20), (document.getElementById('ps-bat-c')||{}).textContent]; }"); (att != 'us') or ok(bool(o) and set(o[0]) == {1} and 30 < o[1] < 33 and o[2] == 20 and not o[3] and o[4] is False and not o[5] and 'OpenStreetMap' in (o[6] or ''), 'KJFK : bâtiments OpenStreetMap lus dans les tuiles vectorielles (cour et voisin écartés, hauteur juste), immeubles inventés effacés avec leurs obstacles', o); ok(('IGN' in v['men']) == (att == 'ign') and 'EOX' in v['men'], f'{lieu} : mention des sources', v['men'])
            # alignement : à 400 m de l'axe de la piste 3D, plus de magenta ; sur l'axe hors marquage, magenta (piste cachée le temps de la mesure)
            r = E("""(k)=>{ const a=APTS[k], r=a.rw[0]; const cv=renderer.domElement, gl=renderer.getContext(); world.children.forEach(o=>{ if(o!==PATCH.mesh&&o.name!=='ps-aire') { o.userData._v=o.visible; o.visible=false; } }); MODEL.visible=false; if(MODEL.userData) 0;
              const w2s=(la,lo)=>{ const B=enuBasis(S.lat,S.lon),P0=ecef(S.lat,S.lon,S.alt),q=ecef(la,lo,Math.max(0,elevAt(la,lo))),d=[0,1,2].map(i=>q[i]-P0[i]),s=b=>d[0]*b[0]+d[1]*b[1]+d[2]*b[2]; const v=new THREE.Vector3(s(B.E),s(B.U),-s(B.N)).project(camera); return [(v.x+1)/2*gl.drawingBufferWidth,(v.y+1)/2*gl.drawingBufferHeight,v.z]; };
              placeWorld(); placeCamera(); MODEL.visible=false; world.updateMatrixWorld(true); camera.updateMatrixWorld(); const RT=new THREE.WebGLRenderTarget(gl.drawingBufferWidth,gl.drawingBufferHeight); renderer.setRenderTarget(RT); renderer.clear(); renderer.render(scene,camera); const lire=(la,lo)=>{ const p=w2s(la,lo), b=new Uint8Array(4); if(p[2]>1||p[0]<0||p[1]<0||p[0]>=RT.width||p[1]>=RT.height) return null; renderer.readRenderTargetPixels(RT,Math.round(p[0]),Math.round(p[1]),1,1,b); return b[1]<Math.min(b[0],b[2])*.75; };
              const L=[]; const dx=(r[5]-r[3])*Math.cos(r[2]*D2R),dy=r[4]-r[2],l=Math.hypot(dx,dy),nx=-dy/l/Math.cos(r[2]*D2R),ny=dx/l; for(let t=.2;t<=.8;t+=.1){ const la=r[2]+(r[4]-r[2])*t, lo=r[3]+(r[5]-r[3])*t, o=400/111195; L.push([lire(la,lo),lire(la+ny*o,lo+nx*o),lire(la-ny*o,lo-nx*o)]); } renderer.setRenderTarget(null); world.children.forEach(o=>{ if('_v' in o.userData) o.visible=o.userData._v; }); return L; }""", lieu)
            m = [q for q in r if q[0] is not None]; ok(len(m) >= 3 and all(q[0] for q in m) and sum(1 for q in m if q[1] or q[2]) <= len(m) / 3, f'{lieu} : la photo est alignée sur les pistes 3D ({len(m)} points)', r)
        if cas == 'en ligne':
            E("()=>{ S.lat=47.37; S.lon=8.54; S.alt=900; PATCH.lat=999; patchUpdate(S.lat,S.lon); }")
            for _ in range(20):
                g.wait_for_timeout(1500); z = E("()=>[world.children.filter(o=>o.name==='ps-batiments-osm').length, __PS_BAT__.err]")
                if z[0] > 3: break
            ok(z[0] > 3 and not z[1], 'Zurich : dans le cadre France mais sans donnée IGN, OpenStreetMap prend la suite', z)
        ok(not er, f'{cas} : aucune erreur', er[:2]); c.close()
    # serveur muet : huit images sans réponse ne doivent plus bloquer les suivantes (sol vert du 25/12/2026)
    c = b.new_context(viewport={'width': 800, 'height': 500}); c.route('https://cdnjs.cloudflare.com/**', lambda r: r.fulfill(path=THREE, content_type='application/javascript')); c.route(re.compile('aviationweather|elevation-tiles'), lambda r: r.abort()); MU = [0]
    def muet(r):
        MU[0] += 1
        if MU[0] > 12: (usgs if 'nationalmap' in r.request.url else eox)(r)
    c.route('https://data.geopf.fr/**', ign); c.route('https://tiles.maps.eox.at/**', muet); c.route('https://basemap.nationalmap.gov/**', muet); c.add_init_script("window.__PT_DEMO__=true;try{localStorage.setItem('sim-intro','1')}catch(e){}"); g = c.new_page(); g.set_default_timeout(90000); g.goto(f'{URL}#/simulateur/go:b777:full-777-af:guide'); g.wait_for_timeout(5000); f = [x for x in g.frames if x != g.main_frame][0]; f.wait_for_function("window.__PS_PHOTO__&&typeof GD!=='undefined'&&GD.steps.length", timeout=120000)
    f.evaluate("()=>{ const a=APTS.KJFK; paused=true; S.lat=a.lat; S.lon=a.lon; S.alt=1500; S.onGround=false; S.V=0; }")
    for _ in range(40):
        g.wait_for_timeout(1500); v = f.evaluate("()=>[__PS_PHOTO__.lent||0,(__PS_PHOTO__.AN||[]).map(a=>Object.keys(a.fait||{}).length/(a.c.width/256)**2),__PS_PHOTO__.err]")
        if v[1] and min(v[1]) >= 0.95: break
    ok(v[0] >= 8 and min(v[1]) >= 0.95 and not v[2], f'images sans réponse : abandonnées après 12 s, le paysage se complète ({v[1]})', v); c.close()
    b.close()
print(f'BILAN paysage : {n[0]}/{sum(n)}'); sys.exit(1 if n[1] else 0)
