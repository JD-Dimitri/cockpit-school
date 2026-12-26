"""Parcours documentaire : images d'un seul parcours (A350-900, Paris-Orly → La Réunion). Une image par étape et par document, en WebP dans data/parcours-doc-images.json.
   python3 tools/parcours_doc/captures.py [dossier de travail] ; frontend/dist servi sur FRONT_URL"""
import base64, io, json, os, pathlib, sys
from PIL import Image
from playwright.sync_api import sync_playwright
ROOT = pathlib.Path(__file__).resolve().parents[2]; sys.path.insert(0, str(pathlib.Path(__file__).parent)); from contenu import ETAPES, FICHES
THREE = os.environ.get('THREE_PATH', '/tmp/plane-trajectories-simulator/tests/node_modules/three/build/three.min.js'); U = os.environ.get('FRONT_URL', 'http://localhost:8766').rstrip('/'); T = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else '/tmp/docimg'); T.mkdir(exist_ok=True, parents=True)
# étape du simulateur, vue, légende
SC = {'avion': (4, 'ext', "L'A350 au parking d'Orly, avant le départ"), 'cockpit': (11, 'ck', 'Le poste de pilotage pendant la préparation'), 'embarquement': (13, 'cab', "La cabine après l'embarquement"), 'miseenroute': (15, 'ext', 'Mise en route : un moteur tourne, le second va suivre'), 'roulage': (16, 'ext', "L'A350 à l'aérogare d'Orly, au moment de rouler"), 'decollage': (17, 'ck', 'Aligné sur la piste, vu du poste'), 'montee': (19, 'ext', 'En montée'), 'croisiere': (20, 'ext', 'En croisière, à 35 000 pieds'), 'arrivee': (21, 'ck', "Le poste, au moment de préparer l'arrivée"), 'atterrissage': (23, 'ext', 'En finale vers La Réunion'), 'parking': (25, 'ext', 'Posé à La Réunion'), 'apres': (26, 'ck', 'Le poste, moteurs arrêtés')}
DOC_E = {'dossier': 'ofp', 'meteo': 'temsi', 'avis': 'notam', 'route': 'route', 'masse': 'loadsheet', 'carburant': 'fuel'}
seul = sys.argv[2:]; R = {}; F = ROOT / 'data/parcours-doc-images.json'
if seul and F.exists(): R = json.loads(F.read_text(encoding='utf-8'))
def webp(png, larg=960, q=72):
    im = Image.open(io.BytesIO(png)).convert('RGB'); y = im.height
    while y > 200 and max(im.getpixel((x, y - 1))[0] for x in range(0, im.width, 40)) < 60: y -= 1      # bas noir sous la feuille
    im = im.crop((0, 0, im.width, y))
    if im.width > larg: im = im.resize((larg, round(im.height * larg / im.width)), Image.LANCZOS)
    o = io.BytesIO(); im.save(o, 'WEBP', quality=q, method=6); return o.getvalue()
def garder(k, png, alt):
    w = webp(png); (T / (k + '.webp')).write_bytes(w); R[k] = [{'src': 'data:image/webp;base64,' + base64.b64encode(w).decode(), 'alt': alt}]; print(k, len(w) // 1024, 'ko', flush=True)
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-gl=swiftshader', '--enable-unsafe-swiftshader']); c = b.new_context(viewport={'width': 1200, 'height': 750}, timezone_id='UTC'); c.route('https://cdnjs.cloudflare.com/**', lambda r: r.fulfill(path=THREE, content_type='application/javascript')); c.add_init_script("window.__PT_DEMO__=true;try{localStorage.setItem('sim-intro','1')}catch(e){}")
    g = c.new_page(); g.set_default_timeout(240000); g.goto(f'{U}/#/simulateur/go:a350:full-350:guide'); f = None
    for _ in range(120):
        g.wait_for_timeout(700); f = next((x for x in g.frames if x != g.main_frame), None)
        try:
            if f.evaluate("()=>typeof GD!=='undefined'&&GD.on&&GD.steps.length>20&&ACK==='a350'&&!!window.DOCS&&!!DOCS.D.maj"): break
        except Exception: pass
    g.wait_for_timeout(3000); f.evaluate("()=>{const q=document.querySelector('#ps-prep [data-close]'); if(q) q.click(); const b=document.getElementById('brief'); if(b) b.hidden=true;}")
    JOUR = "()=>{ const d=new Date(simMs); simMs=Date.UTC(d.getUTCFullYear(),d.getUTCMonth(),d.getUTCDate())+(11-S.lon/15)*3600e3; }"      # toujours de jour, pour voir quelque chose
    for d in FICHES:
        k = 'd-' + d['id']
        if seul and k not in seul: continue
        f.evaluate("""(k)=>{ DOCS.open(k); if(!document.getElementById('x-cap')){ const s=document.createElement('style'); s.id='x-cap'; s.textContent='body>*:not(#docv){opacity:0!important}'; document.head.appendChild(s); } }""", d['id']); g.wait_for_timeout(700); e = f.query_selector('#docv .paper') or f.query_selector('#docv')
        bx = e.bounding_box(); z = (f.query_selector('#docv .pg') or e).bounding_box(); fin = min(bx['y'] + bx['height'], z['y'] + z['height'], 750); bx['height'] = fin - bx['y']; garder(k, g.screenshot(clip={'x': max(0, bx['x']), 'y': max(0, bx['y']), 'width': min(bx['width'], 1200 - bx['x']), 'height': min(750 - max(0, bx['y']), bx['height'])}), f"{d['n']} : le document tel qu'il est sur la tablette du pilote")
    f.evaluate("()=>{ try{DOCS.close()}catch(e){} document.getElementById('x-cap')?.remove(); }")
    for k, d in DOC_E.items():
        if 'd-' + d in R: R['e-' + k] = [dict(R['d-' + d][0])]
    PRISE = """(o)=>{ const hid=[]; scene.traverse(q=>{ if(q.isSprite&&q.visible){ q.visible=false; hid.push(q); } }); let cam=camera;
      if(o.cx!=null){ const t=new THREE.Vector3(), v=new THREE.Vector3(); MODEL.updateMatrixWorld(true); MODEL.localToWorld(t.set(0,o.ty||0,0)); MODEL.localToWorld(v.set(o.cx,o.cy,o.cz)); cam=camera.clone(); cam.fov=o.fov||42; cam.aspect=innerWidth/innerHeight; cam.near=0.3; cam.far=3e5; cam.updateProjectionMatrix(); cam.position.copy(v); cam.up.set(0,1,0); cam.lookAt(t); }
      renderer.setRenderTarget(null); renderer.clear(); renderer.render(skyScene,cam); renderer.clearDepth(); renderer.render(scene,cam); const u=renderer.domElement.toDataURL('image/png'); hid.forEach(q=>q.visible=true); return u; }"""
    L = 66.8
    VUE = {'avion': (-L * .8, 11, L * .85), 'miseenroute': (L * .85, 10, L * .75), 'roulage': (-L * .55, 14, L * 1.05), 'montee': (-L, -6, L * .5), 'croisiere': (-L * 1.1, 14, L * .7), 'atterrissage': (-L * .8, 2, L * .95), 'parking': (L * .8, 11, L * .85)}
    for k, (i, v, alt) in SC.items():
        if seul and 'e-' + k not in seul: continue
        f.evaluate("([i])=>{ if(i!==GD.i) JUMP(i,'guide'); }", [i]); g.wait_for_timeout(2500); f.evaluate("(v)=>{ paused=false; try{closePanels()}catch(e){} try{setView(v)}catch(e){} try{__PS_HUMAN__&&__PS_HUMAN__.load()}catch(e){} }", v); f.evaluate(JOUR); g.wait_for_timeout(45000 if v == 'cab' else 16000); f.evaluate(JOUR); g.wait_for_timeout(2500)
        o = VUE.get(k); u = f.evaluate(PRISE, {'cx': o[0], 'cy': o[1], 'cz': o[2], 'ty': 3} if o else {}); png = base64.b64decode(u.split(',')[1]); (T / ('e-' + k + '.png')).write_bytes(png); garder('e-' + k, png, alt); print('   ', f.evaluate("()=>[GD.i,view]"), flush=True)
    b.close()
if 'e-croisiere' in R: R['accueil'] = [dict(R['e-croisiere'][0], alt="Le vol d'exemple : un A350-900 entre Paris et La Réunion")]
F.write_text(json.dumps(R, separators=(',', ':'), ensure_ascii=False) + '\n', encoding='utf-8'); print(F.name, round(F.stat().st_size / 1e6, 2), 'Mo')
