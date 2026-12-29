"""Lot RC03 (vieabord.ts) : toilettes avec file d'attente et retour au siège sans traversée, service à la place (chariot, deux PNC,
plateaux), interruption par la consigne ceinture puis reprise. A320, vue « Cabine », croisière simulée (pause, rythme ×8 pour la cabine).
Servir frontend/dist sur le port 8766 (FRONT_URL pour un autre), puis : python3 tests/e2e_vie_abord.py
"""
import os, json
from playwright.sync_api import sync_playwright
THREE = os.environ.get('THREE_PATH', '/tmp/plane-trajectories-simulator/tests/node_modules/three/build/three.min.js')
FRONT = os.environ.get('FRONT_URL', 'http://localhost:8766').rstrip('/')
OUT = os.environ.get('CAP', '/tmp/cs/vie'); os.makedirs(OUT, exist_ok=True)
ok = ko = 0
def check(c, msg):
    global ok, ko
    if c: ok += 1; print('OK  ', msg)
    else: ko += 1; print('ÉCHEC', msg)
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
    c = b.new_context(viewport={'width': 1100, 'height': 700})
    c.route('https://cdnjs.cloudflare.com/**', lambda r: r.fulfill(path=THREE, content_type='application/javascript'))
    c.route('https://aviationweather.gov/**', lambda r: r.abort())
    c.add_init_script("window.__PT_DEMO__=true;try{localStorage.setItem('sim-intro','1')}catch(e){}")
    pg = c.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.goto(FRONT + '/#/simulateur/go:a320:full-fw:guide'); pg.wait_for_timeout(15000)
    fr = [f for f in pg.frames if f != pg.main_frame][0]; E = fr.evaluate
    E("(()=>{ const b=document.querySelector('#ps-prep [data-close]'); if(b) b.click(); document.getElementById('menu').hidden=true; })()")
    # croisière simulée, consigne ceinture éteinte, cabine
    E("(()=>{ __PS_HUMAN__.load(); S.onGround=false; S.alt=elevAt(S.lat,S.lon)+35000*FT; S.V=240; SYS.belts=false; paused=true; rate=8; __PS_VIE__.rateTrip=0; setView('cab'); })()")
    for _ in range(40):
        if E("__PS_HUMAN__.ready() && __PS_VIE__.lav.length>0"): break
        pg.wait_for_timeout(500)
    check(E("!!window.__PS_VIE__ && __PS_VIE__.lav.length") == 3, f"toilettes : une à l'avant, deux à l'arrière (amenagements.ts, 25/12/2026), posées dans la cabine A320 ({E('__PS_VIE__.lav.length')})")
    ids = json.loads(E("""JSON.stringify((()=>{ const L=__PS_CAB2__.list; const a=L.filter(p=>__PS_VIE__.onAisle(p.id)).sort((x,y)=>y.s.z-x.s.z); const w=L.find(p=>!__PS_VIE__.onAisle(p.id));
      return {a1:a[0].id, a2:a[1].id, win:w&&w.id, nAisle:a.length, n:L.length}; })())"""))
    print('   ', ids)
    check(ids['nAisle'] > 0 and ids['win'], 'sièges côté allée et sièges hublot/milieu distingués')
    check(E(f"__PS_VIE__.spawn('{ids['win']}')") is False, 'passager côté hublot : ne part pas (pas d\'enjambement des voisins)')
    check(E(f"__PS_VIE__.spawn('{ids['a1']}')") is True, f"passager côté allée {ids['a1']} : se lève pour les toilettes")
    check(E(f"__PS_BOARDING__.hidden('{ids['a1']}')") is True, 'son siège apparaît libre pendant son absence')
    pg.wait_for_timeout(1500)
    check(E(f"__PS_VIE__.spawn('{ids['a2']}')") is True, f"deuxième passager {ids['a2']} vers les mêmes toilettes")
    busy = queue = red = False; snap = None
    for _ in range(80):
        st = json.loads(E("JSON.stringify(__PS_VIE__.W.map(W=>({id:W.id, ph:W.ph, L:W.L.name, busy:!!W.L.busy, q:W.L.q.length, red:W.L.sign.material.color.getHex()===0xcc2222})))"))
        if any(w['ph'] == 'dedans' for w in st): busy = True; red = red or any(w['red'] for w in st)
        if any(w['ph'] == 'file' for w in st) and busy: queue = True; snap = st
        if busy and queue: break
        pg.wait_for_timeout(500)
    print('   ', snap)
    check(busy and red, 'un passager dans le cabinet, voyant « occupé » rouge')
    check(queue, 'le second attend dans l\'allée devant la porte (file d\'attente)')
    if queue: pg.screenshot(path=f'{OUT}/vie_file_toilettes.png')
    back = False
    for _ in range(160):
        if not E(f"!!__PS_VIE__.away['{ids['a1']}']"): back = True; break
        pg.wait_for_timeout(500)
    check(back, 'le premier ressort et regagne SON siège (siège de nouveau occupé)')
    # consigne ceinture : tout le monde regagne sa place
    E("SYS.belts=true")
    gone = False
    for _ in range(160):
        if E("Object.keys(__PS_VIE__.away).length===0 && __PS_VIE__.W.length===0"): gone = True; break
        pg.wait_for_timeout(500)
    check(gone, 'consigne ceinture allumée : retour de tous les passagers à leur siège')
    # service à la place
    E("SYS.belts=false; __PS_VIE__.startService('dîner')")
    for _ in range(40):   # rendu logiciel lent : la page traite la boucle de cabine quelques fois par seconde au plus
        if E("__PS_VIE__.svc && __PS_VIE__.svc.carts[0].pnc.length===2"): break
        pg.wait_for_timeout(500)
    sv = json.loads(E("JSON.stringify({c:__PS_VIE__.svc.carts.length, pnc:__PS_VIE__.svc.carts[0].pnc.length, z:__PS_VIE__.svc.carts[0].z, k:__PS_VIE__.svc.kind})"))
    check(sv['c'] == 1 and sv['pnc'] == 2, f'un chariot dans l\'allée, poussé par deux PNC ({sv})')
    s0 = 0
    for _ in range(80):
        s0 = E("__PS_VIE__.svc ? __PS_VIE__.svc.served : -1")
        if s0 >= 6: break
        pg.wait_for_timeout(500)
    trays = E("(()=>{ const m=__PS_CAB2__.seats.g.getObjectByName('plateaux'); return m?m.count:0; })()")
    check(s0 >= 6 and trays >= 6, f'rangs servis l\'un après l\'autre : {s0} passagers servis, {trays} plateaux posés')
    pg.screenshot(path=f'{OUT}/vie_service.png')
    z1 = E("__PS_VIE__.svc.carts[0].z"); E("SYS.belts=true"); z2 = z1
    for _ in range(60):
        z2 = E("__PS_VIE__.svc.carts[0].z")
        if E("__PS_VIE__.svc.paused") and z2 < z1 - 0.5: break
        pg.wait_for_timeout(500)
    s2 = E("__PS_VIE__.svc.served")
    check(E("__PS_VIE__.svc.paused") and z2 < z1, f'consigne ceinture : service interrompu, chariot ramené vers l\'office ({z1:.1f} → {z2:.1f} m)')
    E("SYS.belts=false"); s3 = s2
    for _ in range(80):
        s3 = E("__PS_VIE__.svc ? __PS_VIE__.svc.served : 999")
        if s3 > s2: break
        pg.wait_for_timeout(500)
    check(s3 > s2, f'consigne éteinte : le service reprend ({s2} → {s3} servis)')
    mk = E("[[7,false],[12,false],[20,false],[3,false],[12,true]].map(a=>__PS_VIE__.mealKind(a[0],a[1]))")
    check(mk == ['petit-déjeuner', 'déjeuner', 'dîner', 'collation', 'boissons'], f'nature du service selon l\'heure locale et la durée ({mk})')
    check(not errs and not E("__PS_VIE__.err"), f"aucune erreur ({errs[:2]} {E('__PS_VIE__.err')})")
    b.close()
print(f'\n{ok}/{ok + ko} vérifications réussies')
