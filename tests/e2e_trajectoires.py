"""Trajectoires de départ et d'arrivée (auteur, 25/12/2026 16:38). Le vrai modèle de vol et le vrai pilote automatique sont avancés pas à pas (0,1 s), sans attendre le rendu.
Arrivée : saut à l'étape « Approche », puis l'avion vole seul jusqu'au toucher. Départ : alignement, décollage, montée jusqu'à la fin du tracé publié.
Usage : python3 tests/e2e_trajectoires.py [mission[:12] ...]"""
import json, os, sys
from playwright.sync_api import sync_playwright
URL = os.environ.get('FRONT_URL', 'http://localhost:8766/'); THREE = os.environ.get('THREE_JS', '/tmp/plane-trajectories-simulator/tests/node_modules/three/build/three.min.js'); n = [0, 0]
AC = {'full-fw': 'a320', 'full-fw-ret': 'a320', 'full-777-af': 'b777', 'full-777-af-ret': 'b777', 'full-350': 'a350', 'full-350-ret': 'a350', 'full-330': 'a330', 'full-330-ret': 'a330', 'full-lj60-nce': 'lj60', 'full-lj60-pbi': 'lj60', 'full-lj60-ele': 'lj60', 'full-lj60-teb': 'lj60', 'rafale-lfrj-lfrj': 'rafale'}
def ok(c, m, d=''):
    n[0 if c else 1] += 1; print(('OK    ' if c else 'ÉCHEC ') + m + ('' if c else f'  {d}'), flush=True)
VOL = """([quoi,mx])=>{ const st=GD.steps, ki=q=>st.findIndex(s=>s.fly===q), k=quoi==='takeoff'?ki('takeoff'):[ki('approach'),ki('descent'),ki('climb')].find(x=>x>=0); paused=true; try{ AUTO.on=false }catch(e){} if(k>=0) JUMP(k,'guide'); else { const F=__PS_TRAJ__.fiche(), q=offsetLL(F.thr[0],F.thr[1],30000*Math.cos(F.crs*D2R),30000*Math.sin(F.crs*D2R)); Object.assign(S,{lat:q[0],lon:q[1],alt:F.z+1500,psi:(F.crs+180)*D2R,onGround:false,gear:false,V:150,gam:0,th:.03,ph:0,flap:0,thr:.6}); }  /* Rafale : étapes sans saut ; arrivée à contresens, donc vent arrière et base */ paused=true; DIR.active=true; TX.auto=false; rate=1;
  const T=__PS_TRAJ__, out=[], f=T.fiche(), R=[]; let t=0, crash='', imax=0, deb=null; const dt=.1; const c0=window.crash; S.eng[0]=S.eng[1]=true; if(S.n2){S.n2[0]=S.n2[1]=1;} S.pbrake=false; if(quoi==='takeoff'){ AUTO.stage='act'; for(let j=0;j<4;j++) (GD.steps[GD.i].items||[]).forEach(it=>{ try{ if(it[2]&&!/en vol/i.test(it[0])&&!it[1]()) it[2](); }catch(e){} }); S.pbrake=false; } let zMin=0, decol=null, D0=null;
  while(t<mx){ t+=dt; simMs+=dt*1000; const g0=S.onGround; try{ engStep(dt); sys320(dt); }catch(e){} rate=1; IN.pitch=IN.roll=IN.yaw=IN.thrD=0; dirStep(dt); dirApply(); fwStep(dt); if(crashed){ crash=typeof CRASH_WHY!=='undefined'?CRASH_WHY:'?'; break; }
    if(g0&&!S.onGround) decol=[S.lat,S.lon,t,S.th*R2D]; if(T.dep&&!D0) D0={nom:T.dep.P.nom,legs:T.dep.P.legs,pente:T.dep.P.pente,h:T.dep.q.h}; imax=Math.max(imax,Math.abs(S.ph*R2D)); if(Math.round(t*10)%10===0){ const I=f?ilsDev():null; R.push([+S.lat.toFixed(5),+S.lon.toFixed(5),Math.round(S.alt/FT),+(S.gam*R2D).toFixed(2),+wrap360(S.psi*R2D).toFixed(1),I&&I.d<4e5?[+(I.d/1000).toFixed(2),+I.loc.toFixed(2),+I.gs.toFixed(2)]:0,AP.appr?1:0,+(S.th*R2D).toFixed(1),Math.round(S.V)]); }
    if(quoi!=='takeoff'&&S.onGround) break; if(quoi==='takeoff'&&decol&&(T.fait&&!T.dep&&!T.sens)&&t>decol[2]+90) break; }
  let tdz=null; if(f&&S.onGround){ const b=gcKm(f.thr[0],f.thr[1],S.lat,S.lon), a=brg(f.thr[0],f.thr[1],S.lat,S.lon); tdz=[b*Math.cos((a-f.crs)*D2R)*1000,b*Math.sin((a-f.crs)*D2R)*1000]; }
  return JSON.stringify({R,crash,imax,t,sol:S.onGround,tdz,decol,err:T.err,dep:D0,f:f&&{thr:f.thr,FAF:f.FAF,IF:f.IF,J:f.J,crs:f.crs,alt:f.alt,dfaf:f.dfaf,nom:f.nom},L:T.arr&&T.arr.L}); }"""
def gc(a, b):
    import math as m; return m.hypot((a[0] - b[0]) * 111.195, (a[1] - b[1]) * 111.195 * m.cos(m.radians(a[0])))
if __name__ == '__main__':
    L = sys.argv[1:] or ['full-777-af', 'full-777-af:14', 'full-350', 'full-330', 'full-777-af-ret', 'full-350-ret', 'full-fw', 'full-fw-ret', 'full-lj60-nce', 'full-lj60-pbi', 'full-lj60-ele', 'full-lj60-teb', 'rafale-lfrj-lfrj']; TRACES = {}
    with sync_playwright() as p:
        b = p.chromium.launch(args=['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
        for x in L:
            mi, _, ap = x.partition(':'); ac = AC[mi]
            for quoi in ('approach', 'takeoff'):
                if quoi == 'takeoff' and (ap or ac == 'rafale'): continue
                c = b.new_context(viewport={'width': 640, 'height': 420}); c.route('https://cdnjs.cloudflare.com/**', lambda r: r.fulfill(path=THREE, content_type='application/javascript')); c.route('**/*', lambda r: r.fallback() if 'localhost' in r.request.url or 'cdnjs' in r.request.url else r.abort())
                c.add_init_script("window.__PT_DEMO__=true;try{localStorage.setItem('sim-intro','1');" + ("localStorage.setItem('ps-app-run','14')" if ap == '14' else '') + "}catch(e){}"); g = c.new_page(); g.set_default_timeout(150000); g.goto(f'{URL}#/simulateur/go:{ac}:{mi}:guide'); g.wait_for_timeout(5000)
                f = [y for y in g.frames if y != g.main_frame][0]; f.wait_for_function("window.__PS_TRAJ__&&typeof GD!=='undefined'&&GD.steps.length", timeout=120000); g.wait_for_timeout(2500); f.evaluate("()=>{ const q=document.querySelector('#ps-prep [data-close]'); if(q) q.click(); try{__PS_NAR_STOP__()}catch(e){} }")
                r = json.loads(f.evaluate(VOL, [quoi, 2400 if quoi == 'approach' else 700])); TRACES[x + '/' + quoi] = r; R = r['R']; t = f'{x} · {ac}'
                if quoi == 'approach':
                    F = r['f']; ok(not r['crash'] and r['sol'] and r['t'] > 60, f"{t} : se pose ({F['nom']}, {r['t'] / 60:.0f} min)", (r['crash'], r['err'], R[-1:], r['L']))
                    if not r['sol'] or r['t'] < 60: c.close(); continue
                    fin = [q for q in R if q[6] and q[5] and abs(q[5][1]) < 80 and 0.8 < q[5][0] < min(12, F['dfaf'] - 1)]; ok(bool(fin) and max(abs(q[5][1]) for q in fin) < 1.0, f'{t} : dans l’axe à moins de 1° en finale', [q[5] for q in fin][::12]); ok(bool(fin) and max(abs(q[5][2]) for q in fin) < 0.4, f'{t} : sur le plan à 0,4° près', [q[5] for q in fin][::12])
                    m = sum(q[3] for q in fin) / max(1, len(fin)); ok(-3.4 < m < -2.6, f'{t} : pente moyenne de la finale {m:.2f}°', m)
                    pf = min(gc(q, F['FAF']) for q in R); q = min(R, key=lambda q: gc(q, F['FAF'])); ok(pf < 0.6 and abs(q[2] - F['alt']) < 250, f"{t} : passe au FAF à {pf * 1000:.0f} m, {q[2]} ft (publié {F['alt']} ft)", (pf, q))
                    if F.get('J'): pj = min(gc(q, F['J']) for q in R); ok(pj < 0.35, f'{t} : virage au Barachois, à {pj * 1000:.0f} m du point', pj)
                    
                    if F.get('J'):   # tracé de l'auteur : points lus sur sa carte (Google Earth), du large de la Grande Chaloupe au Barachois
                        for la, lo in ((-20.87246, 55.3785), (-20.87247, 55.4030), (-20.87248, 55.4290), (-20.87324, 55.4469)): dt = min(gc(q, (la, lo)) for q in R); ok(dt < 0.25, f'{t} : passe à {dt * 1000:.0f} m du tracé de l’auteur ({lo:.3f}° E)', dt)
                        w = [q[4] for q in R if 55.37 < q[1] < 55.425 and q[2] < 3300]; ok(bool(w) and all(85 < x < 95 for x in w), f'{t} : cap plein est le long de la côte', w[::10])
                    ok(r['tdz'] and 60 < r['tdz'][0] < 1100 and abs(r['tdz'][1]) < 22, f"{t} : toucher à {r['tdz'][0]:.0f} m du seuil, {abs(r['tdz'][1]):.0f} m de l’axe", r['tdz']); ok(r['imax'] < 32, f"{t} : inclinaison maximale {r['imax']:.0f}°", r['imax'])
                else:
                    V = [q for q in R if r['decol'] and q[3] > 0.5]; ok(bool(r['decol']) and not r['crash'], f'{t} : décolle', (r['crash'], r['err'], R[-1:]))
                    if not V: c.close(); continue
                    d = r['decol']; z = [q for q in R if gc(q, d) > 0.3]; i = next((q for q in z if q[2] - R[0][2] > 1500), z[-1]); D = sum(gc(a, b_) for a, b_ in zip(z[:z.index(i) + 1], z[1:z.index(i) + 1])) + 0.3; pc = (i[2] - R[0][2]) * 0.3048 / (D * 1000) * 100
                    P = r['dep'] or {}; ok(bool(P), f"{t} : tracé de départ « {P.get('nom')} »", R[-1:])
                    for l in P.get('legs', []):
                        if l.get('vers'): pv = min(gc(q, l['vers']) for q in R); ok(pv < (l.get('r') or 1) + 0.3, f"{t} : passe à {pv * 1000:.0f} m de {l['n']}", pv)
                    l0 = P.get('legs', [{}])[0]; tr = l0.get('trk') or P.get('h', 0); a0 = [q for q in z if q[2] - R[0][2] > 900 and q[2] < (l0.get('alt') or 2500) - 200][:40]; ok(all(abs((q[4] - tr + 180) % 360 - 180) < 25 for q in a0), f'{t} : tient la route initiale {tr:.0f}°', [q[4] for q in a0][::5])
                    ok(pc >= P.get('pente', 3.3), f"{t} : pente de montée {pc:.1f} % ≥ {P.get('pente', 3.3)} % publiés", pc)
                    ok(4 < pc < 45, f'{t} : montée initiale {pc:.0f} %, assiette maximale {max(q[7] for q in R):.0f}°', pc); print('      caps :', [round(q[4]) for q in z[::20]][:22], 'alt :', [q[2] for q in z[::20]][:22])
                ok(not r['err'], f'{t} : aucune erreur du module', r['err'][:300]); c.close()
        # fenêtre « Trajectoire », choix de l'approche, lien Google Earth
        c = b.new_context(viewport={'width': 390, 'height': 800}); c.route('https://cdnjs.cloudflare.com/**', lambda r: r.fulfill(path=THREE, content_type='application/javascript')); c.route('**/*', lambda r: r.fallback() if 'localhost' in r.request.url or 'cdnjs' in r.request.url else r.abort()); c.add_init_script("window.__PT_DEMO__=true;try{localStorage.setItem('sim-intro','1')}catch(e){}")
        g = c.new_page(); g.set_default_timeout(150000); er = []; g.on('pageerror', lambda e: er.append(str(e))); g.goto(f'{URL}#/simulateur/go:b777:full-777-af:guide'); g.wait_for_timeout(5000); f = [y for y in g.frames if y != g.main_frame][0]; f.wait_for_function("window.__PS_TRAJ__&&typeof GD!=='undefined'&&GD.steps.length&&document.getElementById('b-traj')", timeout=120000)
        v = f.evaluate("""()=>{ const q=document.querySelector('#ps-prep [data-close]'); if(q) q.click(); const T=__PS_TRAJ__, t=()=>document.getElementById('ps-traj').innerText, st=()=>GD.steps.map(s=>s.t+' '+s.txt).join(' '); document.getElementById('b-traj').click(); const o={rw:MI.destRw,a:t(),s1:/ILS (piste )?14/.test(st()),r:/Approche RNP 12/.test(st())}; const r=document.getElementById('ps-traj').getBoundingClientRect(); o.large=r.left>=0&&r.right<=innerWidth; document.querySelector('#ps-traj [data-a="14"]').click(); o.rw2=MI.destRw; o.b=t(); o.s2=/Approche RNP/.test(st()); document.querySelector('#ps-traj [data-a="12"]').click(); o.rw3=MI.destRw; S.lat=-20.8745; S.lon=55.45; S.alt=300; S.psi=116*D2R; S.onGround=false; o.u=T.earth(); o.radio=T.typ('12'); const C=window.__PS_CARTES__; o.err=T.err; return o; }""")
        ok(v['rw'] == '12' and 'ouest' in v['a'] and v['r'] and not v['s1'], 'La Réunion : arrivée par l’ouest, piste 12, par défaut, étapes accordées', v); ok(v['rw2'] == '14' and 'ILS Y' in v['b'] and not v['s2'] and v['rw3'] == '12', 'choix ILS 14 puis retour', v); ok(v['large'], 'fenêtre entière sur téléphone (390 px)')
        import re; m = re.match(r'https://earth\.google\.com/web/@(-?[\d.]+),(-?[\d.]+),[\d.]+a,\d+d,35y,116\.00h,[\d.]+t,0r$', v['u']); ok(bool(m) and gc((float(m[1]), float(m[2])), (-20.8745, 55.45)) < 3, 'lien Google Earth : même lieu, même cap', v['u']); ok('ILS' not in v['radio'], 'radio : pas d’ILS annoncé en 12'); ok(not er and not v['err'], 'aucune erreur', (er[:2], v['err'])); c.close(); b.close()
    json.dump(TRACES, open('/tmp/traces.json', 'w')); print(f'BILAN trajectoires : {n[0]}/{sum(n)}'); sys.exit(1 if n[1] else 0)
