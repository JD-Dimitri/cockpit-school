"""Audit visuel des intérieurs (gel GO_3D_SUP du 19/12/2026) : captures reproductibles de chaque aéronef du registre, indexées.
Vues : poste (avant, gauche, droite, plafonnier, piédestal), cabine (vers l'arrière, vers l'avant, paroi et hublots, plafond), avec et sans occupants, jour et nuit.
Sortie : un JPEG par vue, index.json (appareil, scène, caméra, phase, heure simulée, commit) et une planche par appareil.
Servir frontend/dist sur le port 8766 (FRONT_URL), puis : python3 tests/capture_interieurs.py DOSSIER [appareils séparés par des virgules]"""
import os, sys, json, base64, subprocess
from playwright.sync_api import sync_playwright
THREE = os.environ.get('THREE_PATH', '/tmp/plane-trajectories-simulator/tests/node_modules/three/build/three.min.js'); FRONT = os.environ.get('FRONT_URL', 'http://localhost:8766').rstrip('/'); OUT = sys.argv[1]; os.makedirs(OUT, exist_ok=True)
KS = (sys.argv[2] if len(sys.argv) > 2 else 'a320,a350,b777,lj60,c172,s76,h125,r44,rafale').split(','); commit = subprocess.run(['git', 'rev-parse', '--short', 'HEAD'], capture_output=True, text=True, cwd=os.path.dirname(os.path.abspath(__file__))).stdout.strip()
SHOT = """(o=>{ setView(o.v); LK.yaw=o.yaw||0; LK.pitch=o.pit||0; if(LK.ty!=null){LK.ty=LK.yaw;LK.tp=LK.pitch;} if(o.v==='cab'&&o.z!=null&&CABIN.setPos){ const C=CABIN.cam(); CABIN.setPos(C.zmin+(C.zmax-C.zmin)*o.z); } const CB=window.__PS_CAB2__, hid=[]; placeCamera(0.016); placeCamera(0.016);
  if(o.vide&&CB){ if(CB.people&&CB.people.visible){CB.people.visible=false;hid.push(CB.people);} Object.values(CB.art||{}).forEach(h=>{ if(h.obj.visible){h.obj.visible=false;hid.push(h.obj);} }); }
  renderer.render(scene,camera); const u=renderer.domElement.toDataURL('image/jpeg',.82); hid.forEach(x=>x.visible=true); return [u, new Date(simMs).toISOString().slice(0,16)+'Z', SKY.u.night.value]; })"""
index = []
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
    for k in KS:
        c = b.new_context(viewport={'width': 960, 'height': 600}); c.route('https://cdnjs.cloudflare.com/**', lambda r: r.fulfill(path=THREE, content_type='application/javascript')); c.route('https://aviationweather.gov/**', lambda r: r.abort()); c.add_init_script("window.__PT_DEMO__=true;try{localStorage.setItem('sim-intro','1')}catch(e){}")
        pg = c.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e))); pg.goto(FRONT + '/#/simulateur'); pg.wait_for_timeout(12000); fr = [f for f in pg.frames if f != pg.main_frame][0]; E = fr.evaluate
        E("""k=>{ selAC=k; selMI=k==='rafale'?'rafale-lfrj-lfrj':Object.keys(MISSIONS).find(x=>x.includes(k)&&typeof MISSIONS[x].start==='function')||Object.keys(MISSIONS).find(x=>typeof MISSIONS[x].start==='function'&&(MISSIONS[x].ac===k||MISSIONS[x].kind===AC[k].kind))||'jfk-cdg'; startMission(); document.getElementById('menu').hidden=true; const q=document.querySelector('#ps-prep [data-close]'); if(q) q.click(); __PS_HUMAN__.load(); try{CABIN.build(k)}catch(e){} }""", k); pg.wait_for_timeout(5000); files = []
        cab = E("k=>{ setView('cab'); try{ placeCamera(0.016); }catch(e){} return k!=='rafale'&&!!CABIN.cam(); }", k)
        for moment in ('jour', 'nuit'):
            E("m=>{ /* heure solaire locale : midi ou minuit */ const d=new Date(simMs); d.setUTCHours(0,0,0,0); simMs=+d+(((m==='jour'?12:24)-S.lon/15)%24)*3600e3; }", moment); pg.wait_for_timeout(5000)
            V = [('poste_avant', dict(v='ck')), ('poste_gauche', dict(v='ck', yaw=1.25)), ('poste_droite', dict(v='ck', yaw=-1.25)), ('poste_plafonnier', dict(v='ck', pit=0.9)), ('poste_piedestal', dict(v='ck', pit=-0.75))] if moment == 'jour' else [('poste_avant', dict(v='ck'))]
            if cab: V += [('cabine_vers_arriere', dict(v='cab', z=0.05)), ('cabine_vers_avant', dict(v='cab', z=0.9, yaw=3.1416)), ('cabine_paroi', dict(v='cab', z=0.4, yaw=1.35)), ('cabine_plafond', dict(v='cab', z=0.4, pit=0.55)), ('cabine_vide', dict(v='cab', z=0.3, vide=1))] if moment == 'jour' else [('cabine_vers_arriere', dict(v='cab', z=0.05))]
            for nom, o in V:
                try: E("v=>setView(v)", o['v']); pg.wait_for_timeout(2500 if o['v'] == 'cab' else 900); u, h, n = E(SHOT, o)
                except Exception as e: index.append(dict(appareil=k, vue=nom, erreur=str(e)[:200])); continue
                f = f'{k}_{moment}_{nom}.jpg'; open(os.path.join(OUT, f), 'wb').write(base64.b64decode(u.split(',')[1])); files.append(f); index.append(dict(fichier=f, appareil=k, scene='cabine' if o['v'] == 'cab' else 'poste', camera=nom, reglage=o, phase='au sol, poste de stationnement', moment=moment, heure_simulee=h, nuit=round(n, 2), occupants=not o.get('vide'), commit=commit))
        print(k, len(files), errs[:2], flush=True); c.close()
        try:
            from PIL import Image, ImageDraw
            W = Image.new('RGB', (4 * 480, ((len(files) + 3) // 4) * 300)); d = ImageDraw.Draw(W)
            for i, f in enumerate(files): x, y = (i % 4) * 480, (i // 4) * 300; W.paste(Image.open(os.path.join(OUT, f)).resize((480, 300)), (x, y)); d.rectangle((x, y, x + 300, y + 14), fill=(0, 0, 0)); d.text((x + 3, y + 2), f, fill=(255, 255, 255))
            W.save(os.path.join(OUT, f'planche_{k}.jpg'), quality=85)
        except ImportError: pass
    b.close()
json.dump(index, open(os.path.join(OUT, 'index.json'), 'w'), ensure_ascii=False, indent=1)
