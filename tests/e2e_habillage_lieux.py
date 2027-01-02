"""Vêtements partout, pas seulement en cabine (demande du 19/12/2026 22:55) : salle de préparation, extérieur à pied, passerelle, aérogare, poste.
Pour chaque corps VISIBLE de la scène, le programme réellement compilé par la carte graphique doit contenir l'habillage (uCols)."""
import base64, os, pathlib, sys
from playwright.sync_api import sync_playwright
THREE = os.environ.get('THREE_PATH', '/tmp/plane-trajectories-simulator/tests/node_modules/three/build/three.min.js'); URL = os.environ.get('FRONT_URL', 'http://localhost:8766/'); OUT = pathlib.Path(__file__).parent / 'out'; N = [0, 0]
def ok(c, m, d=''): N[1 if c else 0] += 1; print('OK   ' if c else 'ÉCHEC', m, '' if c else d, flush=True)
SCAN = """(()=>{ const o={corps:0,compiles:0,nus:[]}; const R0=THREE.WebGLRenderer; const voir=(root,rd)=>{ if(!root) return; root.traverse(m=>{ if(!m.isMesh||!m.material) return; const L=Array.isArray(m.material)?m.material:[m.material]; L.forEach(M=>{ if(!/Superhero/i.test(M.name||'')) return; let v=true; for(let q=m;q;q=q.parent) if(!q.visible) v=false; if(!v) return; o.corps+=m.isInstancedMesh?m.count:1;
  let src=''; rd.forEach(r=>{ try{ const P=r.properties.get(M); const pr=P.currentProgram||P.program; if(pr&&!src) src=r.getContext().getShaderSource(pr.fragmentShader)||''; }catch(e){} }); if(src) o.compiles++; if(!m.geometry.attributes.aCut||(src?!/uCols/.test(src):!/uCols|habill/.test(M.onBeforeCompile.toString()))) { let n=m,c=[]; while(n){ if(n.name) c.push(n.name); n=n.parent; } o.nus.push((M.name||'')+' < '+c.slice(0,4).join(' < ')); } }); }); };
  const rd=[renderer]; window.__SC.forEach(s=>{ rd.push(s[1]); }); voir(scene,rd); window.__SC.forEach(s=>voir(s[0],rd)); o.nus=[...new Set(o.nus)]; return o; })()"""
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
    for ac, mi in (('a320', 'full-fw'), ('a350', 'full-350'), ('c172', 'full-c172'), ('s76', 'full-rw')):
        c = b.new_context(viewport={'width': 640, 'height': 400}); c.route('https://cdnjs.cloudflare.com/**', lambda r: r.fulfill(path=THREE, content_type='application/javascript')); c.route('https://aviationweather.gov/**', lambda r: r.abort())
        c.add_init_script("window.__PT_DEMO__=true;try{localStorage.setItem('sim-intro','1')}catch(e){}"); pg = c.new_page(); er = []; pg.on('pageerror', lambda e: er.append(str(e)[:200])); pg.goto(URL + f'#/simulateur/go:{ac}:{mi}:guide'); pg.wait_for_timeout(13000); f = [x for x in pg.frames if x != pg.main_frame][0]; E = f.evaluate
        # autres scènes 3D (salle de préparation, intérieurs) : relevées quand elles sont dessinées
        E("""(()=>{ window.__SC=[]; const P=THREE.WebGLRenderer.prototype; const note=(r)=>{ const g=r.render; r.render=function(s,cam){ if(s!==scene&&!__SC.some(x=>x[0]===s)) __SC.push([s,r]); return g.call(this,s,cam); }; }; note(renderer); [window.__PS_ROOM__,window.__PS_SALLE__,window.__PS_INT__].forEach(o=>{ if(!o) return; Object.values(o).forEach(v=>{ if(v&&v.isWebGLRenderer||v&&v.render&&v.domElement) note(v); if(v&&v.isScene) __SC.push([v,renderer]); }); }); document.getElementById('menu').hidden=true; __PS_HUMAN__.load(); paused=false; })()"""); pg.wait_for_timeout(6000)
        def lieu(nom, js, att=6000, mini=1):
            try: E(js)
            except Exception as e: ok(False, f'{ac} · {nom}', str(e)[:200]); return
            pg.wait_for_timeout(att); r = E(SCAN); pg.screenshot(path=str(OUT / f'habits_{ac}_{nom}.png'))
            if r['corps'] < mini: print(f'—     {ac} · {nom} : aucun personnage affiché ici'); return
            ok(not r['nus'], f"{ac} · {nom} : {r['corps']} personnages, tous habillés ({r['compiles']} programmes relus)", r)
        lieu('preparation', "0")
        E("document.querySelector('#ps-prep [data-close]')?.click()")
        lieu('a_pied', "setView('walk')"); lieu('exterieur', "setView('ext')"); lieu('passerelle', "(()=>{ setView('ext'); const k=GD.steps.findIndex(s=>/embarqu|passagers/i.test(s.t)); if(k>0) goStep(k); try{ __PS_BRIDGE__.board('pax',(__PS_CAB2__.list||[]).slice(0,8).map(p=>({n:p.n,s:p.id,bag:true})),1.5,2); }catch(e){} })()", 9000); lieu('passerelle_vue', "setView('emb')", 6000)
        lieu('sol', "setView('sol')"); lieu('poste', "setView('ck')"); lieu('cabine', "setView('cab')", 9000)
        lieu('aerogare', "(()=>{ const I=window.__PS_INT__; (I.enter).call(I); })()", 9000); ok(not er, f'{ac} · aucune erreur', er[:2]); c.close()
    b.close()
print(f'{N[1]}/{sum(N)} vérifications réussies'); sys.exit(N[0] > 0)
