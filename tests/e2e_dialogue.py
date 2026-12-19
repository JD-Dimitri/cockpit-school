"""Dernier lot GO_3D_SUP (19/12/2026) : les personnages jouent les conversations existantes (dialogue.ts), sans second moteur.
Cabine A320 : deux voisins. Servir frontend/dist sur le port 8766 (FRONT_URL), puis : python3 tests/e2e_dialogue.py [dossier de captures]"""
import os, sys, base64
from playwright.sync_api import sync_playwright
THREE = os.environ.get('THREE_PATH', '/tmp/plane-trajectories-simulator/tests/node_modules/three/build/three.min.js'); FRONT = os.environ.get('FRONT_URL', 'http://localhost:8766').rstrip('/'); CAP = sys.argv[1] if len(sys.argv) > 1 else ''
ok = ko = 0
def check(c, m):
    global ok, ko
    if c: ok += 1; print('OK  ', m, flush=True)
    else: ko += 1; print('ÉCHEC', m, flush=True)
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']); c = b.new_context(viewport={'width': 480, 'height': 300})
    c.route('https://cdnjs.cloudflare.com/**', lambda r: r.fulfill(path=THREE, content_type='application/javascript')); c.route('https://aviationweather.gov/**', lambda r: r.abort())
    c.add_init_script("window.__PT_DEMO__=true;try{localStorage.setItem('sim-intro','1')}catch(e){}"); pg = c.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.goto(FRONT + '/#/simulateur/go:a320:full-fw:guide'); pg.wait_for_timeout(14000); fr = [f for f in pg.frames if f != pg.main_frame][0]; E = fr.evaluate
    E("""(()=>{ const b=document.querySelector('#ps-prep [data-close]'); if(b) b.click(); document.getElementById('menu').hidden=true; __PS_HUMAN__.load(); window.__PS_NAR_STOP__&&__PS_NAR_STOP__(); paused=false; setView('cab');
      /* voix muette mais cadencée : la parole dure le temps de la réplique */ speechSynthesis.speak=u=>{ window.__U=u; setTimeout(()=>{ if(window.__U===u&&u.onend) u.onend(); }, 3500); }; speechSynthesis.cancel=()=>{ window.__CANCEL=(window.__CANCEL||0)+1; window.__U=null; }; })()""")
    for _ in range(40):
        if E("__PS_HUMAN__.ready()&&Object.keys(__PS_CAB2__.art||{}).length>8"): break
        pg.wait_for_timeout(700)
    ids = E("""(()=>{ const A=__PS_CAB2__.art, L=__PS_CAB2__.list.filter(p=>A[p.id]); for(const a of L) for(const b of L){ if(a!==b&&!A[a.id].obj.userData.sleep&&!A[b.id].obj.userData.sleep&&Math.abs(a.s.z-b.s.z)<.1&&Math.abs(a.s.x-b.s.x)<.6&&b.s.x>a.s.x) return [a.id,b.id,a.n,b.n]; } return null; })()"""); check(ids, f'deux voisins assis {ids}')
    E("__PS_CONV__.set(true); __PS_CONV__.stop('test')")
    RUN = """(L=>{ const ids=%s; window.__S=[]; __PS_CONV__.run({where:'Essai',pair:[{id:ids[0],n:ids[2],sex:'f',lab:'A',vol:1},{id:ids[1],n:ids[3],sex:'m',lab:'B',vol:1}],lines:L}); clearInterval(window.__TI); window.__TI=setInterval(()=>{ const C=__PS_CONV__.cur, A=__PS_CAB2__.art, f=i=>{const h=A[i]; return h&&h.dial?[h.dial.role,+h.dial.yaw.toFixed(2),h.dial.emoNow,!!h.gest,h.clip,h.obj.userData.appearanceProfileId,h.rig.viol.length]:null}; __S.push([C&&C.id,C&&C.sp,f(ids[0]),f(ids[1]),C&&C.turn]); },120); })""" % ids
    LN = [[0, 'Regardez par le hublot, on voit toute la côte, c\'est magnifique !'], [1, 'Oui, merci ! Je déteste les turbulences, mais cette vue me rassure beaucoup.'], [0, 'Excusez-moi, vous pouvez m\'aider pour ma valise tout à l\'heure ?']]
    E(RUN, LN); pg.wait_for_timeout(3000)
    if CAP:
        d = E("""(()=>{ const A=__PS_CAB2__.art, a=A['%s'].obj.getObjectByName('Head').getWorldPosition(new THREE.Vector3()), q=A['%s'].obj.getObjectByName('Head').getWorldPosition(new THREE.Vector3()), m=a.clone().lerp(q,.5), g=__PS_CAB2__.seats.g, qg=g.getWorldQuaternion(new THREE.Quaternion()); placeCamera(0.016); camera.near=.04; camera.updateProjectionMatrix(); camera.position.copy(m).add(new THREE.Vector3(.1,.34,-.78).applyQuaternion(qg)); camera.up.set(0,1,0).applyQuaternion(qg); camera.lookAt(m.add(new THREE.Vector3(0,-.16,0).applyQuaternion(qg))); camera.up.set(0,1,0); camera.updateMatrixWorld(true); renderer.setSize(960,600,false); camera.aspect=1.6; camera.updateProjectionMatrix(); const am=new THREE.AmbientLight(0xffffff,.7); scene.add(am); renderer.render(scene,camera); scene.remove(am); return renderer.domElement.toDataURL('image/jpeg',.88); })()""" % (ids[0], ids[1])); open(os.path.join(CAP, 'dialogue_cabine.jpg'), 'wb').write(base64.b64decode(d.split(',')[1]))
    for _ in range(80):
        pg.wait_for_timeout(1000)
        if E("__PS_CONV__.events.slice(-1)[0].k") == 'fin': break
    H = E("__S"); ev = E("__PS_CONV__.events"); print('   événements', [e['k'] for e in ev][-8:], '; mesures', len(H)); T0 = [x for x in H if x[1] == 0 and x[2] and x[3]]; T1 = [x for x in H if x[1] == 1 and x[2] and x[3]]
    check(len(T0) > 3 and len(T1) > 2, f'deux tours de parole observés ({len(T0)}, {len(T1)} mesures)')
    late = lambda T: [x for k, x in enumerate(T) if k > len(T) // 4]
    check(all(x[2][0] == 'parle' and x[3][0] == 'ecoute' for x in late(T0)) and all(x[2][0] == 'ecoute' and x[3][0] == 'parle' for x in late(T1)), 'celui qui parle et celui qui écoute ne sont jamais confondus')
    y = lambda T, i: max((abs(x[i][1]), x[i][1]) for x in T)[1]; a, d = y(T1, 2), y(T1, 3); print('   regards (tour 2)', a, d); check(abs(a) > 0.3 and abs(d) > 0.3 and a * d < 0, f'les deux voisins se tournent l\'un vers l\'autre ({a} et {d} rad)')
    check(not any(x[3][3] for x in T0 if x[3][0] == 'ecoute') and not any(x[2][3] for x in T1 if x[2][0] == 'ecoute'), 'celui qui écoute ne gesticule pas')
    em = set(x[2][2] for x in T0) | set(x[3][2] for x in T1); check('contentement' in em, f'émotion tirée du propos ({sorted(em)})')
    check(len({x[2][5] for x in H if x[2]}) == 1 and len({x[0] for x in H if x[0]}) == 1, 'identité, morphologie et identifiant de conversation constants')
    check(all(x[2][4].startswith('Sitting') for x in H if x[2]), 'aucune animation de parole en boucle'); g = E("[__PS_DIAL__.log, __PS_DIAL__.stats]"); print('   gestes', g); kk = [z['k'] for z in g[0]]; check(all(kk[i] != kk[i + 1] or g[0][i]['qui'] != g[0][i + 1]['qui'] for i in range(len(kk) - 1)), 'jamais deux fois de suite le même geste')
    v = sum(x[2][6] + x[3][6] for x in H if x[2] and x[3]); check(v <= len(H) * 0.03, f'pas de pénétration pendant le dialogue ({v} anomalies sur {len(H)} mesures)')
    check(ev[-1]['k'] == 'fin' and E("__PS_CONV__.cur===null"), 'événement de fin émis, conversation close'); pg.wait_for_timeout(8000); z = E("['%s','%s'].map(i=>{const d=__PS_CAB2__.art[i].dial; return [+Math.abs(d.yaw).toFixed(2), +d.k.toFixed(2)]})" % (ids[0], ids[1])); check(max(sum(z, [])) < 0.12, f'retour progressif à la posture neutre ({z})')
    # continuité et arrêts
    E(RUN, LN); pg.wait_for_timeout(1200); i0 = E("__PS_CONV__.cur.id"); E("setView('ext')"); pg.wait_for_timeout(900); i1 = E("__PS_CONV__.cur&&__PS_CONV__.cur.id"); E("setView('cab')"); check(i0 == i1, 'changement de vue : la même conversation continue')
    E("paused=true"); pg.wait_for_timeout(5500); idp = E("__PS_CONV__.cur&&__PS_CONV__.cur.id"); n0 = E("__PS_CONV__.events.length"); pg.wait_for_timeout(5000); check(idp and E("__PS_CONV__.events.length") == n0, 'pause : la phrase commencée se termine, puis le dialogue attend (demande du 19/12 22:55 : plus de passage coupé)'); E("paused=false"); pg.wait_for_timeout(6000); check(E("__PS_CONV__.events.length") > n0 and E("!__PS_CONV__.cur||__PS_CONV__.cur.id==='%s'" % idp), 'reprise : le même dialogue continue'); E("__PS_CONV__.stop('test')")
    E(RUN, LN); pg.wait_for_timeout(900); E("__PS_CONV__.set(false)"); check(E("__PS_CONV__.cur===null"), 'conversations coupées : arrêt immédiat'); E("__PS_CONV__.set(true)")
    E(RUN, LN); pg.wait_for_timeout(900); E("crashed={vs:-900,onRw:false,why:'essai'}"); pg.wait_for_timeout(1800); check(E("__PS_CONV__.cur===null"), 'accident simulé : conversation annulée'); E("crashed=null")
    # base fournie par l'auteur
    r = E("""(()=>{ const f=__PS_DIAL__.blendExpression, m={morphTargetDictionary:{a:0,Appearance_X:1,b:2},morphTargetInfluences:[0,.7,1]}; const n=f(m,{a:1,Appearance_X:0},['a','a','Appearance_X','b','zz'],.1); return [n,m.morphTargetInfluences.map(x=>+x.toFixed(3)),f(null,{},[],.1),f(m,{a:1},['a'],NaN),Object.values(__PS_CAB2__.art).reduce((s,h)=>s+__PS_DIAL__.faceChannels(h),0)]; })()""")
    check(r[0] == 2 and r[1][1] == 0.7 and 0 < r[1][0] < 1 and 0 < r[1][2] < 1 and r[2] == 0 and r[3] == 0, f'blendExpression : canaux lissés, Appearance_ intact, entrées invalides refusées {r[:2]}'); print(f'   LIMITE : canaux d\'expression ou de bouche trouvés dans les modèles = {r[4]} (lèvres et mimique impossibles sans nouvelle cible)')
    check(not errs and not E("__PS_DIAL__.err+__PS_CONV__.err+__PS_CORPS__.err"), f'aucune erreur ({errs[:2]} {E("__PS_DIAL__.err+__PS_CONV__.err+__PS_CORPS__.err")[:200]})'); b.close()
print(f'\n{ok}/{ok + ko} vérifications réussies'); sys.exit(1 if ko else 0)
