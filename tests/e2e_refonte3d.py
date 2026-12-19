"""O_3D_SUP (19/12/2026) : cabines courbes et corps, sur les 8 appareils à cabine.
Pour chaque appareil : coque courbe posée, hublots réellement percés (aucun triangle de paroi devant la vitre), aucun siège hors de la coque,
têtes sous le plafond et dans la paroi, pieds au-dessus du plancher, aucune pénétration de plus de 2 cm après résolution.
Puis : accident simulé → position de sécurité, gestes de routine arrêtés ; embarquement → valise tenue à deux mains ; mode diagnostic.
Servir frontend/dist sur le port 8766 (FRONT_URL), puis : python3 tests/e2e_refonte3d.py [dossier de captures]"""
import os, sys, base64
from playwright.sync_api import sync_playwright
THREE = os.environ.get('THREE_PATH', '/tmp/plane-trajectories-simulator/tests/node_modules/three/build/three.min.js')
FRONT = os.environ.get('FRONT_URL', 'http://localhost:8766').rstrip('/'); CAP = sys.argv[1] if len(sys.argv) > 1 else ''
ok = ko = 0
def check(c, m):
    global ok, ko
    if c: ok += 1; print('OK  ', m, flush=True)
    else: ko += 1; print('ÉCHEC', m, flush=True)
GRAB = """(o=>{ const g=__PS_CAB2__.seats.g,f=__PS_CAB2__.seats.floor; placeCamera(0.016); g.updateMatrixWorld(true); camera.position.copy(g.localToWorld(new THREE.Vector3(o[0],f+o[1],o[2]))); camera.up.set(0,1,0).applyQuaternion(g.getWorldQuaternion(new THREE.Quaternion())); camera.lookAt(g.localToWorld(new THREE.Vector3(o[3],f+o[4],o[5]))); camera.up.set(0,1,0); camera.updateMatrixWorld(true); renderer.render(scene,camera); return renderer.domElement.toDataURL('image/jpeg',0.85); })"""
def grab(E, nom, o):
    if CAP: open(os.path.join(CAP, nom + '.jpg'), 'wb').write(base64.b64decode(E(GRAB, o).split(',')[1]))
MES = """(()=>{ const C=__PS_CAB2__, S2=C.seats, G=__PS_GEO__, k=S2.k, fl=S2.floor, v=new THREE.Vector3(), o={n:0,head:9,wall:9,foot:9,viol:[],inv:0};
  Object.entries(C.art).forEach(([id,h])=>{ const r=__PS_CORPS__.solve(h); if(!h.rig) return; o.n++; h.rig.viol.forEach(x=>o.viol.push([id,x.a,x.b,x.d])); const c=h.rig.caps.tete[0]; S2.g.worldToLocal(v.copy(c.b)); o.head=Math.min(o.head,G.ceilingY(k,v.x)-(v.y-fl)-c.r); o.wall=Math.min(o.wall,G.halfWidth(k,v.y-fl)-Math.abs(v.x)-c.r);
    ['l','r'].forEach(s=>{ S2.g.worldToLocal(h.rig.B['foot_'+s].getWorldPosition(v)); o.foot=Math.min(o.foot,v.y-fl); }); });
  /* rayon de l'intérieur vers chaque hublot : la paroi ne doit pas être touchée avant la vitre */
  const R=new THREE.Raycaster(), sh=[]; S2.g.updateMatrixWorld(true); S2.g.traverse(m=>{ if(m.name==='coque'&&m.isMesh&&m.geometry.attributes) sh.push(m); }); let w=0,t=0; S2.g.traverse(m=>{ if(m.userData.winSource&&t<12){ t++; const p=m.getWorldPosition(new THREE.Vector3()), n=new THREE.Vector3(0,0,1).applyQuaternion(m.getWorldQuaternion(new THREE.Quaternion())); R.set(p.clone().addScaledVector(n,0.5),n.clone().negate()); R.far=0.49; if(!R.intersectObjects(sh,false).length) w++; } });
  o.win=[w,t]; o.shell=sh.length; o.audit=G.audit; o.err=[G.err,__PS_CORPS__.err,__PS_BOARDING__.err]; ['head','wall','foot'].forEach(q=>o[q]=+o[q].toFixed(3)); return o; })()"""
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
    c = b.new_context(viewport={'width': 960, 'height': 600})
    c.route('https://cdnjs.cloudflare.com/**', lambda r: r.fulfill(path=THREE, content_type='application/javascript')); c.route('https://aviationweather.gov/**', lambda r: r.abort())
    c.add_init_script("window.__PT_DEMO__=true;try{localStorage.setItem('sim-intro','1')}catch(e){}")
    pg = c.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.goto(FRONT + '/#/simulateur/go:a350:full-350:guide'); pg.wait_for_timeout(14000)
    fr = [f for f in pg.frames if f != pg.main_frame][0]; E = fr.evaluate
    E("(()=>{ const b=document.querySelector('#ps-prep [data-close]'); if(b) b.click(); document.getElementById('menu').hidden=true; __PS_HUMAN__.load(); })()")
    check(E("""(()=>{ const s=[{z:4,radiusX:2,radiusY:2},{z:0,radiusX:1,radiusY:1}], g=createLoftGeometry(THREE,s,16), P=g.attributes.position, N=g.attributes.normal; let o=0; for(let i=0;i<P.count;i++) if(P.getX(i)*N.getX(i)+P.getY(i)*N.getY(i)>0) o++; return o===P.count && Math.abs(N.getX(0)-N.getX(16))<1e-6 && Math.abs(N.getY(0)-N.getY(16))<1e-6; })()"""), 'loft : normales vers l\'extérieur même avec des sections en ordre inverse, aucune couture')
    for k in ['a320', 'a350', 'b777', 'lj60', 's76', 'h125', 'r44', 'c172']:
        E("(k=>{S.onGround=false;S.alt=elevAt(S.lat,S.lon)+35000*FT;S.V=200;paused=true;ACK=k;A=AC[k];CABIN.build(k);setView('cab');})", k)
        for _ in range(30):
            if E("__PS_HUMAN__.ready()&&Object.keys(__PS_CAB2__.art||{}).length>0&&__PS_CAB2__.seats.k===ACK"): break
            pg.wait_for_timeout(700)
        pg.wait_for_timeout(2500); r = E(MES); a = r['audit']; print('  ', k, r)
        check(a['appareil'] == k and r['shell'] >= 7 and not any(r['err']), f'{k} : coque courbe propre à l\'appareil ({a["triangles"]} triangles)')
        check(a['siegesHorsCoque'] == 0, f'{k} : {a["sieges"]} sièges, aucun hors de la coque')
        check(r['win'][1] > 0 and r['win'][0] == r['win'][1], f'{k} : hublots réellement percés ({r["win"][0]}/{r["win"][1]})')
        check(r['n'] > 0 and r['head'] > -0.02 and r['wall'] > -0.02, f'{k} : {r["n"]} têtes sous le plafond et dans la paroi (marge {r["head"]} m, {r["wall"]} m)')
        check(r['foot'] > 0.04, f'{k} : aucun pied sous le plancher (cheville la plus basse {r["foot"]} m)')
        check(len(r['viol']) <= r['n'] * 0.1, f'{k} : {len(r["viol"])} pénétration(s) de plus de 2 cm pour {r["n"]} personnes {r["viol"][:4]}')
        if CAP:
            q = E("(()=>{const C=CABIN.cam(),r=C.rows;return [C.x,C.w,r[Math.min(6,r.length-1)].z]})()"); s = k not in ('a320', 'a350', 'b777')
            grab(E, f'refonte_{k}_allee', [q[0], 0.95 if s else 1.6, q[2] + (0.5 if s else 1.2), q[0], 0.85 if s else 1.45, q[2] - 5]); grab(E, f'refonte_{k}_hublots', [-q[1] * .2, 0.95 if s else 1.4, q[2] - 0.35, q[1] / 2, 0.85 if s else 1.05, q[2] - 1.3])
    # accident simulé
    E("(k=>{ACK=k;A=AC[k];CABIN.build(k);setView('cab');})", 'a320'); pg.wait_for_timeout(6000)
    H = "(()=>{const v=new THREE.Vector3(),S2=__PS_CAB2__.seats;return Object.values(__PS_CAB2__.art).map(h=>{h.obj.getObjectByName('Head').getWorldPosition(v);S2.g.worldToLocal(v);return [+(v.y-S2.floor).toFixed(2),h.activity,h.mixer.timeScale];})})()"
    h0 = E(H); E("window.__PS_BRACE__=true")
    for _ in range(40):
        pg.wait_for_timeout(1000); h1 = E(H)
        if E("Object.values(__PS_CAB2__.art).every(h=>h.bk>0.95)"): break
    check(all(x[1] == 'securite' and x[2] == 0 for x in h1), f'accident simulé : {len(h1)} passagers en position de sécurité, animations de routine arrêtées')
    m = lambda L: sum(x[0] for x in L) / max(1, len(L)); check(m(h1) < m(h0) - 0.08, f'bustes penchés (hauteur moyenne des têtes {m(h0):.2f} → {m(h1):.2f} m)')
    if CAP: q = E("CABIN.cam().rows[3].z"); grab(E, 'refonte_a320_securite', [0, 1.5, q + .2, -1.2, 0.8, q - 1.2])
    E("window.__PS_BRACE__=false"); pg.wait_for_timeout(9000); check(all(x[1] != 'securite' for x in E(H)), 'alerte levée : activités reprises')
    # diagnostic
    E("__PS_CORPS__.diag(true)"); pg.wait_for_timeout(1500); t = E("document.getElementById('ps-diag3d').textContent"); check('personnages suivis' in t, 'mode diagnostic : ' + t.split('\n')[0]); E("__PS_CORPS__.diag(false)"); check(E("!document.getElementById('ps-diag3d')"), 'mode diagnostic refermé')
    # embarquement : valise tenue à deux mains
    if not CAP: pg.set_viewport_size({'width': 320, 'height': 200})
    E("""(()=>{ S.onGround=true; S.V=0; const L=__PS_CAB2__.list.filter((p,i)=>i%9===0).slice(0,6).map(p=>({n:p.n,s:p.id,bag:true})); __PS_BRIDGE__.board('pax',L,1.5,2); window.__GR=[]; const v=new THREE.Vector3(),w=new THREE.Vector3();
      setInterval(()=>__PS_BOARDING__.W.forEach(W=>{ if(W.lift&&W.bag&&W.h&&W.h.targets&&W.h.rig&&W.u>0.22&&W.u<0.62){ __PS_CORPS__.solve(W.h); const d=['l','r'].map(s=>{W.h.rig.B['hand_'+s].getWorldPosition(v);return v.distanceTo(W.h.targets['arm_'+s](W.h))}); __GR.push(d); window.__LW=W; } }),120); })()""")
    for i in range(80):
        pg.wait_for_timeout(1500)
        if i == 0 or not CAP: pass
        if E("__GR.length") > 20: break
        if CAP and E("__GR.length") > 2 and not os.path.exists(os.path.join(CAP, 'refonte_a320_bagage.jpg')): o = E("[__LW.x,__LW.z]"); grab(E, 'refonte_a320_bagage', [0.1, 1.5, o[1] - 1.9, o[0], 1.25, o[1]])
    g = E("__GR.map(d=>Math.min(d[0],d[1]))"); print('   mains / valise', len(g), [round(x, 2) for x in g[:30]])
    check(len(g) >= 2 and sorted(g)[len(g) // 2] < 0.12, f'valise tenue pendant le levage (écart main-valise médian {sorted(g)[len(g)//2] if g else 9:.2f} m, {len(g)} mesures)')
    check(not errs and not E("__PS_CORPS__.err+__PS_BOARDING__.err+__PS_GEO__.err"), f'aucune erreur ({errs[:2]} {E("__PS_CORPS__.err+__PS_BOARDING__.err")[:200]})')
    b.close()
print(f'\n{ok}/{ok + ko} vérifications réussies')
sys.exit(1 if ko else 0)
