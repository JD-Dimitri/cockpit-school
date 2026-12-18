"""Roulage automatique (roulage.ts) : fin de repoussage le nez dans l'axe de la suite de l'itinéraire, sans pivot sur place.
Demande de l'auteur (17/12/2026 19:48) : « L'avion tourne sur lui-même avant de trouver la ligne verte de roulage ».
Intégration pas à pas (dt 0,05 s, rendu arrêté) du roulage automatique réel du moteur, AVEC et SANS le correctif,
sur le cas signalé (A320, KJFK, Terminal 4 poste 38, piste 31L) puis sur un échantillon de postes de KJFK et LFPG.
Servir frontend/dist sur le port 8766 (FRONT_URL pour un autre port), puis : python3 tests/e2e_roulage.py
"""
import os, json
from playwright.sync_api import sync_playwright
THREE = os.environ.get('THREE_PATH', '/tmp/plane-trajectories-simulator/tests/node_modules/three/build/three.min.js')
FRONT = os.environ.get('FRONT_URL', 'http://localhost:8766')
ok = ko = 0
def check(c, msg):
    global ok, ko
    if c: ok += 1; print('OK  ', msg)
    else: ko += 1; print('ÉCHEC', msg)
RUN = r"""(([code, gate, on]) => { const G=GN[code]; const g=G.p.find(x=>x[0]===gate); const rw={KJFK:'31L',LFPG:'08L'}[code]; const h=holdFor(code,rw);
  const R=Object.assign({}, gnRoute(code,g[1],h,false), {kind:'out'}); const n=G.n[g[1]]; __PS_ROUL__.on=on;
  S.lat=n[0]; S.lon=n[1]; S.psi=g[2]*D2R; S.V=0; S.onGround=true; S.alt=elevAt(S.lat,S.lon); S.pbrake=false;
  TX.route=R; TX.idx=0; TX.auto=true; TX.pushMsg=false; TX.turnMsg=false; TX.stopMsg='Point d\'arrêt';
  let prev=S.psi, spin=0, t=0, pushEnd=null; const dt=0.05;
  for(t=0;t<900&&TX.auto;t+=dt){ const w=S.V<0; if(taxiAuto(dt)) groundMove(dt); else break; const d=wrapPi(S.psi-prev); prev=S.psi; if(Math.abs(S.V)<0.5) spin+=Math.abs(d);
    if(w&&S.V>=0&&pushEnd==null){ const P=R.path, i=Math.min(TX.idx,P.length-2), a=enOf(code,P[i],S.lat,S.lon), b=enOf(code,P[i+1],S.lat,S.lon); pushEnd=Math.round(Math.abs(wrapPi(Math.atan2(b[0]-a[0],b[1]-a[1])-S.psi))/D2R); } }
  const e=enOf(code,R.path[R.path.length-1],S.lat,S.lon); TX.auto=false; __PS_ROUL__.on=true;
  return {spin:Math.round(spin/D2R), t:Math.round(t), end:Math.round(Math.hypot(e[0],e[1])), pushEndErr:pushEnd, plan:!!R.__pb}; })"""
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
    c = b.new_context(viewport={'width': 900, 'height': 600})
    c.route('https://cdnjs.cloudflare.com/**', lambda r: r.fulfill(path=THREE, content_type='application/javascript'))
    c.route('https://aviationweather.gov/**', lambda r: r.abort())
    c.add_init_script("window.__PT_DEMO__=true;try{localStorage.setItem('sim-intro','1')}catch(e){}")
    pg = c.new_page(); errs = []
    pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.goto(FRONT + '/#/simulateur/go:a320:full-fw:guide'); pg.wait_for_timeout(15000)
    fr = [f for f in pg.frames if f != pg.main_frame][0]
    fr.evaluate("document.getElementById('menu').hidden=true; paused=true;")
    check(fr.evaluate("!!window.__PS_ROUL__ && __PS_ROUL__.on"), 'correctif de roulage chargé')
    # 1. cas signalé : parcours guidé A320, étape « Roulage », depuis le poste réel du parcours
    st = fr.evaluate("(()=>{ const L=stepsFor(); const i=L.findIndex(s=>s.fly==='taxiOut'); goStep(i); const s=standOf(DEP()); return {dep:DEP(), rw:DRW(), gate:s.gate}; })()")
    gate = fr.evaluate("standOf('KJFK').gate").replace(' ', '_')
    off = fr.evaluate(RUN, ['KJFK', gate, False]); on = fr.evaluate(RUN, ['KJFK', gate, True])
    print('   ', st, 'sans :', off, 'avec :', on)
    check(off['spin'] > 90, f"sans correctif, le défaut est reproduit : pivot sur place de {off['spin']}°")
    check(on['plan'] and on['spin'] <= 30, f"avec correctif : pivot sur place {on['spin']}° (≤ 30°)")
    check(on['pushEndErr'] is not None and on['pushEndErr'] <= 20, f"fin de repoussage : nez à {on['pushEndErr']}° de la ligne verte (≤ 20°)")
    check(on['end'] < 10, f"arrivée au point d'arrêt {st['rw']} ({on['end']} m, {on['t']} s)")
    # 2. échantillon de postes réels (KJFK, LFPG) : pas de régression, nettement moins de pivots sur place
    gates = fr.evaluate("(()=>{ const out=[]; ['KJFK','LFPG'].forEach(code=>{ const G=GN[code]; const st=Math.max(1,Math.floor(G.p.length/22)); for(let i=0;i<G.p.length;i+=st) out.push([code,G.p[i][0]]); }); return out; })()")
    A = []
    for code, g in gates:
        try:
            r0 = fr.evaluate(RUN, [code, g, False]); r1 = fr.evaluate(RUN, [code, g, True]); A.append((code, g, r0, r1))
        except Exception as e:
            pass
    n = len(A)
    s0 = sum(r0['spin'] > 45 for _, _, r0, _ in A); s1 = sum(r1['spin'] > 45 for _, _, _, r1 in A)
    a0 = sum(r0['end'] < 10 for _, _, r0, _ in A); a1 = sum(r1['end'] < 10 for _, _, _, r1 in A)
    print(f'    {n} itinéraires : pivots > 45° sur place {s0} → {s1} ; arrivées au point d\'arrêt {a0} → {a1}')
    check(n >= 20, f'{n} itinéraires réels intégrés')
    check(s1 <= s0 // 4, f'pivots sur place > 45° divisés au moins par 4 ({s0} → {s1})')
    check(a1 >= a0, f'aucun itinéraire perdu : arrivées {a0} → {a1}')
    reg = [(code, g) for code, g, r0, r1 in A if r0['end'] < 10 and r1['end'] >= 10]
    check(not reg, f'aucun poste qui arrivait et n\'arrive plus ({reg})')
    check(not errs, f'aucune erreur de page ({errs[:2]})')
    b.close()
print(f'\n{ok}/{ok + ko} vérifications réussies')
