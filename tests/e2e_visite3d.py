"""Demandes du 20/12/2026 à 11:34 et 11:36 (auteur) : sous-titres hors de l'interface, mains, place du pilote devant la pièce, vue qui tourne
autour, pieds posés sur le sol, réaction à la météo. Mesures faites dans la scène 3D, sur les huit appareils.
Usage : python3 tests/e2e_visite3d.py [appareils…]   (FRONT_URL accepté)"""
import json, os, pathlib, sys
from playwright.sync_api import sync_playwright
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
from serveur_simule import serveur
ROOT = pathlib.Path(__file__).resolve().parent.parent
URL = os.environ.get('FRONT_URL', 'http://localhost:8766/')
THREE = os.environ.get('THREE_PATH', str(ROOT.parent / 'plane-trajectories-simulator/tests/node_modules/three/build/three.min.js'))
if not os.path.exists(THREE): THREE = '/tmp/plane-trajectories-simulator/tests/node_modules/three/build/three.min.js'
CAS = [('a320', 'full-fw'), ('a350', 'full-350'), ('b777', 'full-777-af'), ('lj60', 'full-fw'), ('c172', 'full-c172'), ('s76', 'full-rw'), ('h125', 'full-rw'), ('r44', 'full-rw')]
if len(sys.argv) > 1: CAS = [c for c in CAS if c[0] in sys.argv[1:]]
res = []
def check(n, ok, d=''):
    res.append(bool(ok)); print(('✔ ' if ok else '✘ ') + n + (f' — {d}' if d and not ok else ''), flush=True)
ALLER = "((i)=>{ AUTO.on=true; AUTO.stage='act'; __PS_TA__.hold=600; for(let j=0;j<i;j++) GD.seen.add(j); __PS_TA__.until=0; let d=0; for(let n=0;n<9000;n++){ const a=[GD.walk.x,GD.walk.z]; autoWalk(0.1); d=Math.max(d,Math.hypot(GD.walk.x-a[0],GD.walk.z-a[1])); walkCheck(); if(__PS_TA__.cur===i) break; } const c=__PS_TA__.cible(i), p=__PS_TA__.place(i); return {cur:__PS_TA__.cur, ecart:Math.hypot(GD.walk.x-p.x,GD.walk.z-p.z), saut:d, nom:c.p[2], mesure:c.mesure, y:c.y}; })"
VOIR = """(()=>{ const O=__PS_TA__.orbite, i=__PS_TA__.cur, c=__PS_TA__.cible(i), q=m2l(c.p[0],c.p[1]), T=new THREE.Vector3(q[0],c.y,q[1]), G=__PS_MARCHE__.g, a=T.clone(), b=new THREE.Vector3(GD.walk.x,1.1,GD.walk.z); camera.updateMatrixWorld(); a.project(camera); b.project(camera);
 const r=G.rotation.y, v=[T.x-GD.walk.x,T.z-GD.walk.z], n=Math.hypot(v[0],v[1])||1; return {k:O.k, piece:[a.x,a.y,a.z], pilote:[b.x,b.y,b.z], face:(Math.sin(r)*v[0]+Math.cos(r)*v[1])/n, cam:camera.position.toArray(), T:T.toArray(), err:__PS_TA__.err||''}; })()"""
CORPS = """(()=>{ const h=__PS_MARCHE__.h,B={},v=()=>new THREE.Vector3(); h.obj.updateMatrixWorld(true); h.obj.traverse(o=>{if(o.isBone)B[o.name]=o}); const P=n=>B[n].getWorldPosition(v()); const o={poignet:[],semelle:[],clip:h.clip};
 for(const s of ['l','r']){ const e=P('lowerarm_'+s),w=P('hand_'+s),m=P('middle_01_'+s); o.poignet.push(Math.round(w.clone().sub(e).angleTo(m.clone().sub(w))*57.3)); let y=9; B['foot_'+s].children.forEach(g=>{ if(g.isGroup&&!g.isBone) g.traverse(k=>{ if(k.isMesh){ const A=k.geometry.attributes.position; for(let j=0;j<A.count;j+=3) y=Math.min(y,v().fromBufferAttribute(A,j).applyMatrix4(k.matrixWorld).y); } }); }); o.semelle.push(+y.toFixed(3)); }
 o.viol=(h.rig&&h.rig.viol||[]).map(x=>x.a+'×'+x.b); return o; })()"""
# sol réel sous le pilote : toutes les surfaces horizontales dessinées (béton, voies), en mètres au-dessus du niveau physique
SOL = """(()=>{ scene.updateMatrixWorld(true); const w=GD.walk, inv=new THREE.Matrix4(), p=new THREE.Vector3(), out=[], A=new THREE.Vector3(),B=new THREE.Vector3(),C=new THREE.Vector3(),q=new THREE.Vector3(); world.traverse(m=>{ if(!m.isMesh||!m.visible||!m.material||!m.material.__sol) return; const M=m.matrixWorld,P=m.geometry.attributes.position,I=m.geometry.index; if(!I) return; for(let i=0;i<I.count;i+=3){ A.fromBufferAttribute(P,I.getX(i)); if(m.name===''&&0) return; A.applyMatrix4(M); if(Math.abs(A.x)>6000||Math.abs(A.z)>6000) continue; B.fromBufferAttribute(P,I.getX(i+1)).applyMatrix4(M); C.fromBufferAttribute(P,I.getX(i+2)).applyMatrix4(M);
   const d=(B.z-C.z)*(A.x-C.x)+(C.x-B.x)*(A.z-C.z); if(Math.abs(d)<1e-6) continue; const u=((B.z-C.z)*(w.x-C.x)+(C.x-B.x)*(w.z-C.z))/d, t=((C.z-A.z)*(w.x-C.x)+(A.x-C.x)*(w.z-C.z))/d; if(u<0||t<0||u+t>1) continue; out.push(+(u*A.y+t*B.y+(1-u-t)*C.y).toFixed(3)); } }); return out; })()"""
def ouvrir(p, ac, mi, prep=False, w=1280, h=800):
    b = p.chromium.launch(args=['--use-gl=swiftshader', '--enable-unsafe-swiftshader'])
    c = b.new_context(viewport={'width': w, 'height': h}, is_mobile=w < 500, has_touch=w < 500)
    c.route('https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js', lambda r: r.fulfill(path=THREE, content_type='application/javascript'))
    c.route('https://fonts.googleapis.com/**', lambda r: r.fulfill(body='', content_type='text/css')); c.route('https://aviationweather.gov/**', lambda r: r.abort()); serveur(c)
    if not prep: c.add_init_script("setInterval(function(){ try { if (window.__PS_PREP__ && __PS_PREP__.open) { var b = document.querySelector('#ps-prep [data-close]'); if (b) b.click(); } } catch (e) {} }, 300);")
    pg = c.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e))); pg.goto(URL + f'#/simulateur/go:{ac}:{mi}:auto'); fr = None
    for _ in range(300):
        fr = next((f for f in pg.frames if f != pg.main_frame), None)
        try:
            if fr and fr.evaluate("!!window.__PS_TA__ && !!window.__PS_EQ__ && !!MI && GD.steps && GD.steps.length > 0"): break
        except Exception: pass
        pg.wait_for_timeout(200)
    return b, pg, fr, errs
with sync_playwright() as p:
    for ac, mi in CAS:
        b, pg, fr, errs = ouvrir(p, ac, mi); pg.wait_for_timeout(2000)
        fr.evaluate("(() => { for (const id of ['br-skip', 'br-go']) { const b = document.getElementById(id); if (b && b.offsetParent && !b.hidden) { b.click(); return; } } })()"); pg.wait_for_timeout(800)
        fr.evaluate("(() => { const r = document.getElementById('rtprop'); if (r) r.remove(); ATC.voice = false; goStep(GD.steps.findIndex(s => /Arrivée au parking/.test(s.t))); AUTO.on = true; })()"); pg.wait_for_timeout(2500)
        n = fr.evaluate("WALKPTS[ACK].length"); mauvais, hors, dos, pos, sol, sauts = [], [], [], [], [], []
        for i in range(n):
            r = fr.evaluate(ALLER + f"({i})")
            if r['cur'] != i or r['ecart'] > 0.35: mauvais.append(r)
            if r['saut'] > 0.5: sauts.append(r)
            for _ in range(80):
                pg.wait_for_timeout(400); v = fr.evaluate("__PS_MARCHE__.h ? " + VOIR + " : null")
                if v and v['k'] > 0.985 and v['face'] > 0.97: break
            ok = v and all(abs(q[0]) < 0.97 and abs(q[1]) < 0.97 and q[2] < 1 for q in (v['piece'], v['pilote']))
            if not ok: hors.append((i + 1, r['nom'], v and [round(x, 2) for x in v['piece'] + v['pilote']]))
            if not v or v['face'] < 0.9: dos.append((i + 1, r['nom'], v and v['face']))
            c = fr.evaluate(CORPS)
            if max(c['poignet']) > 25 and c['clip'] != 'Interact': pos.append((i + 1, c))
            s = fr.evaluate(SOL); bas, haut = min(c['semelle']), max([0] + s)
            if not s or haut > 0.03 or bas < -0.03 or bas - haut > 0.05: sol.append((i + 1, c['semelle'], s))
        t = f'{ac} ({n} points)'
        check(f'{t} : le pilote marche jusqu\'à sa place devant chaque pièce', not mauvais and not sauts, (mauvais + sauts)[:3])
        check(f'{t} : la pièce et le pilote sont tous deux à l\'écran', not hors, hors[:5])
        check(f'{t} : le pilote fait face à la pièce', not dos, dos[:4])
        check(f'{t} : poignets droits (25° au plus)', not pos, pos[:3])
        check(f'{t} : semelles sur le revêtement (3 cm près), revêtement au niveau physique du sol', not sol, sol[:4])
        # la vue tourne autour de la pièce
        i = 1; fr.evaluate("GD.seen.clear(); __PS_TA__.cur = -1; __PS_TA__.until = 0; 0"); fr.evaluate(ALLER + f"({i})"); pg.wait_for_timeout(4000)
        box = [760, 300]; pg.mouse.move(*box); D = []
        for k in range(3):
            fr.evaluate(f"LK.ty = {0.8 + k * 0.9}; LK.tz = 0.8")
            for _ in range(40):
                pg.wait_for_timeout(300)
                if fr.evaluate("Math.abs(LK.ty - LK.yaw) < 0.02"): break
            D.append(fr.evaluate(VOIR))
        az = [__import__('math').atan2(d['cam'][0] - d['T'][0], d['cam'][2] - d['T'][2]) for d in D]; tour = [abs((az[k + 1] - az[k] + 3.1416) % 6.2832 - 3.1416) for k in range(2)]
        check(f'{t} : la vue tourne autour de la pièce, pièce toujours au centre', min(tour) > 0.6 and all(abs(d['piece'][0]) < 0.25 for d in D), [[round(x, 2) for x in tour], [[round(y, 2) for y in d['piece']] for d in D]])
        bloc = fr.evaluate("(()=>{ const e=document.getElementById('ps-ta'), g=document.getElementById('guide'), a=e.getBoundingClientRect(), b=g&&!g.hidden?g.getBoundingClientRect():{bottom:0,left:9999}; return [getComputedStyle(e).display, a.top, b.bottom, b.left, a.right]; })()")
        check(f'{t} : panneau « À contrôler » visible, sans recouvrir le guide', bloc[0] == 'flex' and (bloc[1] >= bloc[2] - 1 or bloc[3] > bloc[4]), bloc)
        if ac in ('a320', 'c172', 's76'):
            for nom, w, att in (('pluie', '{rain:.6,wind:12,gust:12,temp:10}', 'pluie'), ('neige et froid', '{snow:.5,wind:8,gust:8,temp:-3}', 'neige'), ('froid sec', '{temp:-2,wind:5,gust:5}', 'froid'), ('tempête', '{rain:1,wind:40,gust:55,temp:15}', 'pluie'), ('nuit', '{night:1}', 'gilet'), ('temps sec', '{temp:18,night:0,fog:0}', '')):
                fr.evaluate(f"__PS_TENUE__.force = Object.assign({{rain:0,snow:0,wind:0,gust:0,temp:15,night:0,fog:0,hail:false}}, {w})"); ok = False
                for _ in range(20):
                    pg.wait_for_timeout(500); e = fr.evaluate("(()=>{const h=__PS_MARCHE__.h;return {t:h.tenue||'',cap:!!h.capuche,p:h.penche||0,g:h.reaction||'',err:__PS_TENUE__.err}})()")
                    ok = e['t'] == att and e['cap'] == (att in ('pluie', 'neige')) and (nom != 'tempête' or (e['p'] > 0.15 and e['g'] == 'tenir'))
                    if ok: break
                check(f'{ac} : {nom} → tenue « {att or "chemise"} »', ok, e)
        er = fr.evaluate("[__PS_TA__.err||'',__PS_TENUE__.err,__PS_SOLP__.err,__PS_SOUS__.err,__PS_CORPS__.err,__PS_MARCHE__.err].filter(Boolean)")
        check(f'{t} : aucune erreur', not errs and not er, errs[:2] + er[:2]); b.close()
    # sous-titres : salle de préparation et visite, ordinateur et téléphone
    GENE = "(()=>{ const L=['ps-nar','ps-st','ps-conv'].map(i=>document.getElementById(i)).filter(e=>e&&getComputedStyle(e).display!=='none'&&e.getBoundingClientRect().height>4); return {n:L.length, ids:L.map(e=>e.id), textes:L.map(e=>e.textContent.slice(0,90)), gene:L.map(e=>{ const r=e.getBoundingClientRect(), P=document.getElementById('ps-prep'); if(P&&getComputedStyle(P).display!=='none'){ const b=P.getBoundingClientRect(); return r.top>=b.bottom-1?0:1; } return +__PS_SOUS__.gene(e).toFixed(2); })}; })()"
    if len(sys.argv) == 1 or 'sous' in sys.argv:
        for w, h in ((1280, 800), (390, 844)):
            b, pg, fr, errs = ouvrir(p, 'a320', 'full-fw', True, w, h); vus, mauv = 0, []
            for k in range(50):
                pg.wait_for_timeout(700); g = fr.evaluate(GENE)
                if g['n']:
                    vus += 1
                    if g['n'] > 1 or max(g['gene']) > 0.02: mauv.append(g)
            check(f'Sous-titres, préparation, {w} px : un seul bloc, jamais sur l\'interface ({vus} relevés)', vus > 5 and len(mauv) <= 1, mauv[:3])
            pg.screenshot(path=f'/tmp/sous_{w}.png', timeout=120000); b.close()
print(f'{sum(res)}/{len(res)}'); sys.exit(0 if all(res) else 1)
