import json
from playwright.sync_api import sync_playwright
THREE='/tmp/plane-trajectories-simulator/tests/node_modules/three/build/three.min.js'
ok=[];bad=[]
def chk(c,m):
    (ok if c else bad).append(m); print(('OK ' if c else 'KO ')+m, flush=True)
PREP_EXIT = "setInterval(function(){ try { if (window.__PS_PREP__ && __PS_PREP__.open) { var b = document.querySelector('#ps-prep [data-close]'); if (b) b.click(); } } catch (e) {} }, 300);"
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    c=b.new_context(viewport={'width':1280,'height':800}); c.route('https://cdnjs.cloudflare.com/**', lambda r: r.fulfill(path=THREE, content_type='application/javascript')); c.route('https://aviationweather.gov/**', lambda r: r.abort())
    c.add_init_script("window.__PT_DEMO__=true;try{localStorage.setItem('sim-intro','1')}catch(e){}")
    pg=c.new_page(); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto('http://localhost:8766/#/simulateur/go:a320:full-fw:guide'); pg.wait_for_timeout(16000)
    fr=[f for f in pg.frames if f!=pg.main_frame][0]; E=fr.evaluate
    E(PREP_EXIT); E("__PS_HUMAN__.load()"); E("setView('cab')"); pg.wait_for_timeout(6000)
    row=E("""(()=>{ const L=__PS_CAB2__.list||[]; const by={}; L.forEach(p=>{ const m=/^(\\d+)([A-Z])$/.exec(p.id); if(m){ (by[m[1]]=by[m[1]]||{})[m[2]]=p; } });
      const r=Object.keys(by).find(k=>by[k].A&&by[k].B&&by[k].C&&+k>3); if(!r) return null; window.__R=['A','B','C'].map(l=>({n:by[r][l].n,s:r+l,bag:false})); return r; })()""")
    print('rang',row); chk(bool(row),'rang complet A-B-C trouvé dans le plan de cabine : %s'%row)
    # 12A embarque seul : 12B et 12C (hors liste en cours) sont déjà assis
    E("__PS_BRIDGE__.board('pax',[__R[0]],1.2,2)")
    phA=set(); vo=set(); pos=[]
    for i in range(160):
        pg.wait_for_timeout(1000)
        s=json.loads(E("JSON.stringify({w:__PS_BOARDING__.W.map(W=>[W.kind,W.ph,W.id,+W.x.toFixed(2),+W.z.toFixed(2)]), st:__PS_BOARDING__.st, pass:__PS_BOARDING__.pass, e:__PS_BOARDING__.err})"))
        for w in s['w']:
            (vo if w[0]=='voisin' else phA).add(w[1])
            if w[0]=='voisin': pos.append(w)
        if 'attend' in vo and not getattr(chk,'shot',0):
            chk.shot=1; E("(()=>{ const W=__PS_BOARDING__.W.find(W=>W.kind==='voisin'); if(W){ CABIN.cam && 0; } })()"); pg.screenshot(path='/tmp/outputs/passage-12abc.png')
        if s['pass']['n']>0 and not s['w'] and i>5: break
    print('A',phA,'voisins',vo,s['pass'],s['st'], s['e'])
    chk(s['pass']['n']==1 and len(s['pass']['log'][0]['blockers'])==2,'deux voisins (B et C) se lèvent : %s'%s['pass']['log'])
    chk({'leve','sort','recule','attend','revient','rentre','rassoit'}<=vo,'voisins : se lever → sortir → reculer → attendre → revenir → rentrer → se rasseoir')
    chk('passage' in phA,'le passager du hublot attend dans l\'allée pendant que ses voisins sortent')
    sz=E("__PS_CAB2__.seats.byId[__R[0].s].z"); zs=[w[4] for w in pos if w[1]=='attend']; print('z rang',sz,'attente',sorted(set(zs))); chk(bool(zs) and min(zs)>sz+0.5,'voisins en attente derrière le rang, dans l\'allée')
    pg.wait_for_timeout(1500); print('fin',E("JSON.stringify({st:__PS_BOARDING__.st,W:__PS_BOARDING__.W.length,a:__PS_BOARDING__.active})"))
    st=E("JSON.stringify(['A','B','C'].map(l=>[__R[0].s.replace('A',l), __PS_BOARDING__.hidden(__R[0].s.replace('A',l))]))")
    chk(st.count('false')==3,'les trois sont assis à leur place à la fin : '+st)
    chk(E("(()=>{ const M=__PS_MANIFEST__.bySeat[__R[0].s]; return M&&M.seated&&M.seatbeltFastened; })()"),'manifeste : 12A assis, ceinture attachée')
    chk(not errs and not s['e'],'aucune erreur '+str(errs[:2]))
    print('BILAN',len(ok),'/',len(ok)+len(bad)); b.close()
