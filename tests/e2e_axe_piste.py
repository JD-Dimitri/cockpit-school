import json, sys
from playwright.sync_api import sync_playwright
THREE='/tmp/plane-trajectories-simulator/tests/node_modules/three/build/three.min.js'
SETUP = r"""
window.selAC1=(ac,mi)=>{ ACK=ac; A=AC[ac]; MI=MISSIONS[mi]||MISSIONS[A.kind==='fw'?'full-fw':'full-rw']; resetState(); crashed=null; paused=true; window.FPLN=null; };
window.onFinal=(distM,kt)=>{ const r=rwStart(MI.dest,MI.destRw), crs=(r.hdg!=null?r.hdg:brg(r.lat,r.lon,r.lat2??r.lat,r.lon2??r.lon));
  const p=offsetLL(r.lat,r.lon,-distM*Math.cos(crs*D2R),-distM*Math.sin(crs*D2R)); S.lat=p[0]; S.lon=p[1]; S.psi=crs*D2R;
  S.onGround=false; S.alt=elevAt(r.lat,r.lon)+distM*Math.tan(3*D2R)+15; S.V=kt*KT; S.gam=-3*D2R; S.th=S.gam+3*D2R; S.ph=0; S.thr=0.45; AP.gamHold=S.gam; AP.hdg=crs; };
window.xt=()=>{ const r=rwStart(MI.dest,MI.destRw), h=r.hdg*D2R, c=Math.cos(r.lat*D2R), dN=(S.lat-r.lat)*111195, dE=(S.lon-r.lon)*111195*c; return [dN*Math.cos(h)+dE*Math.sin(h), -dN*Math.sin(h)+dE*Math.cos(h)]; };
window.runLand=(ac,mi,kt,flap)=>{ selAC1(ac,mi); onFinal(9000,kt); AP.on=true; AP.ath=true; AP.appr=true; AP.spd=kt; S.flap=flap; S.gear=true; try{SYS.spdbrk='ARMED';}catch(e){}
  const log=[]; let td=null, maxX=0;
  for(let i=0;i<30000;i++){ if(S.onGround){ S.brake=S.V>3; } fwStep(0.02); const x=xt(); if(S.onGround&&!td) td=[+x[0].toFixed(0),+x[1].toFixed(1),+(S.psi/D2R).toFixed(1)]; if(td) maxX=Math.max(maxX,Math.abs(x[1])); if(i%500===0) log.push([+x[0].toFixed(0),+x[1].toFixed(1),+(S.V/KT).toFixed(0),S.onGround?1:0]); if(crashed) return {crash:String(crashed),log,td}; if(S.onGround&&S.V<2) break; }
  return {td, maxX:+maxX.toFixed(1), end:xt().map(v=>+v.toFixed(1)), log:log.slice(-6), wind: (typeof wxHere==='function'?wxHere():(SND.wxHere?SND.wxHere():{}))};
};
"""
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    c=b.new_context(viewport={'width':1280,'height':800}); c.route('https://cdnjs.cloudflare.com/**', lambda r: r.fulfill(path=THREE, content_type='application/javascript')); c.route('https://aviationweather.gov/**', lambda r: r.abort())
    c.add_init_script("window.__PT_DEMO__=true;try{localStorage.setItem('sim-intro','1')}catch(e){}")
    pg=c.new_page(); pg.goto('http://localhost:8766/#/simulateur/go:a320:full-fw:guide'); pg.wait_for_timeout(15000)
    fr=[f for f in pg.frames if f!=pg.main_frame][0]; E=fr.evaluate
    E("(()=>{"+SETUP+"; return 1;})()")
    import re
    ok=[];bad=[]
    def chk(c,m):
        (ok if c else bad).append(m); print(('OK ' if c else 'KO ')+m, flush=True)
    # 23/12/2026 : A330-900 (Corsair) ajouté, approche 140 kt volets FULL [ESTIMÉ]
    for ac,mi,kt,fl in [('a320','full-fw',140,4),('a350','full-350',145,4),('a330','full-330',140,4),('b777','full-777-af',145,4)]:
      for w in ['17020G30KT','35025KT']:
        E(f"selAC1('{ac}','{mi}')"); dest=E("MI.dest"); E(f"wxSet('{dest} 171200Z {w} 9999 FEW030 12/05 Q1015','user')")
        r=json.loads(E(f"JSON.stringify(runLand('{ac}','{mi}',{kt},{fl}))"))
        chk(not r.get('crash') and r['maxX']<8 and abs(r['end'][1])<3, f"{ac} → {dest} vent {w} : posé sur l'axe (écart max {r.get('maxX')} m, fin {r.get('end')})")
    # roulement : toucher en crabe simulé (cap +8°, 12 m à droite de l'axe) pour tous les avions
    E("""(()=>{ window.onRwy=(ac)=>{ selAC1(ac,'full-fw'); const r=rwStart('LFPG','08L'), h=r.hdg*D2R; const p=offsetLL(r.lat,r.lon,600*Math.cos(h)-12*Math.sin(h),600*Math.sin(h)+12*Math.cos(h)); S.lat=p[0]; S.lon=p[1]; S.alt=elevAt(p[0],p[1]); S.onGround=true; S.psi=h+8*D2R; S.V=(A.vr||60)*KT*0.9; S.thr=0; S.gear=true; S.brake=true; S.gam=0; S.th=0; S.ph=0;
      let mx=0; for(let i=0;i<20000;i++){ fwStep(0.02); const x=xt(); mx=Math.max(mx,Math.abs(x[1])); if(crashed) return {crash:String(crashed)}; if(S.V<2) break; } return {mx:+mx.toFixed(1), end:+xt()[1].toFixed(1)}; }; return 1; })()""")
    for ac in [k for k in E("Object.keys(AC).filter(k=>AC[k].kind==='fw')")]:
        r=json.loads(E(f"JSON.stringify(onRwy('{ac}'))"))
        chk(not r.get('crash') and r['mx']<17 and abs(r['end'])<10, f"{ac} : toucher en crabe 12 m à droite de l'axe : reste sur la piste (demi-largeur 22,5 m), ramené vers l'axe (écart max {r.get('mx')} m, fin {r.get('end')} m)")
    E("__PS_AXE__.on=false")
    r=json.loads(E("JSON.stringify(onRwy('a320'))")); chk(abs(r['end'])>20, f"témoin sans correction : l'avion sort de l'axe ({r['end']} m)")
    print('BILAN',len(ok),'/',len(ok)+len(bad))
    b.close()
