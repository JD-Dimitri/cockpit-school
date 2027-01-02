"""Textes lisibles (25/12/2026 12:08 : « rectangle noir sur texte noir ») : contraste d'au moins 3 pour tous les textes, thèmes clair et gradé,
et bulle d'étape vérifiée à chaque nouvelle écriture, sans attendre la garde périodique. Usage : python3 tests/e2e_contraste.py [aéronefs]"""
import os, sys
from playwright.sync_api import sync_playwright
URL = os.environ.get('FRONT_URL', 'http://localhost:8766/'); THREE = os.environ.get('THREE_JS', '/tmp/plane-trajectories-simulator/tests/node_modules/three/build/three.min.js')
M = {'a320': 'full-fw', 'a330': 'full-330', 'a350': 'full-350', 'b777': 'full-777-af', 'lj60': 'full-lj60-nce', 's76': 'full-rw', 'h125': 'full-rw', 'r44': 'full-rw', 'c172': 'full-c172', 'rafale': 'rafale-lfrj-lfrj'}
L = sys.argv[1].split(',') if len(sys.argv) > 1 else list(M); n = [0, 0]
def ok(c, m, d=''):
    n[0 if c else 1] += 1; print(('OK    ' if c else 'ÉCHEC ') + m + ('' if c else f' {d}'), flush=True)
SCAN=r"""()=>{ const lum=c=>{ const f=c.map(v=>{ v/=255; return v<=.03928?v/12.92:Math.pow((v+.055)/1.055,2.4)}); return .2126*f[0]+.7152*f[1]+.0722*f[2]};
 const P=s=>{ const m=(s||'').match(/rgba?\(([^)]+)\)/); if(!m) return null; const v=m[1].split(/[, /]+/).map(Number); return [v[0],v[1],v[2],v.length>3?v[3]:1]; };
 const grad=s=>{ const l=[...(s||'').matchAll(/rgba?\([^)]+\)/g)].map(m=>P(m[0])).filter(c=>c[3]>.5); if(!l.length||/url\(/.test(s)&&l.length<2) return null; return l.reduce((a,c)=>[a[0]+c[0]/l.length,a[1]+c[1]/l.length,a[2]+c[2]/l.length,1],[0,0,0,1]); };
 const R={}; const w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT); let n;
 while(n=w.nextNode()){ const t=n.data.trim(); if(t.length<2) continue; const e=n.parentElement; if(!e||/SCRIPT|STYLE|OPTION/.test(e.tagName)||e.closest('svg')) continue; if(e.checkVisibility&&!e.checkVisibility({opacityProperty:true,visibilityProperty:true})) continue; const r=e.getBoundingClientRect(); if(r.width<3||r.height<3) continue;
  const cs=getComputedStyle(e); let fg=P(cs.color); if(!fg||fg[3]<.3||cs.webkitTextFillColor&&P(cs.webkitTextFillColor)&&P(cs.webkitTextFillColor)[3]<.1) continue; let bg=null, lay=[], q=e; while(q){ const c=getComputedStyle(q), g=grad(c.backgroundImage), b=P(c.backgroundColor); if(g){ lay.push(g); break; } if(b&&b[3]>.02){ lay.push(b); if(b[3]>.95) break; } q=q.parentElement; } if(!q) continue; bg=[0,0,0]; for(const l of lay.reverse()) bg=[0,1,2].map(i=>bg[i]*(1-l[3])+l[i]*l[3]);
  const f=[0,1,2].map(i=>bg[i]*(1-fg[3])+fg[i]*fg[3]), a=lum(f), b=lum(bg), k=(Math.max(a,b)+.05)/(Math.min(a,b)+.05); if(k<3){ let id=e; while(id&&!id.id) id=id.parentElement; const key=(id?'#'+id.id:'')+' '+e.tagName.toLowerCase()+'.'+(e.className||'')+' < '+(e.parentElement.className||e.parentElement.tagName); R[key]=[+k.toFixed(1),t.slice(0,40),f.map(Math.round).join(),bg.map(Math.round).join()]; } } return R; }"""
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
    for ac in L:
        c = b.new_context(viewport={'width': 1280, 'height': 800}); c.route('https://cdnjs.cloudflare.com/**', lambda r: r.fulfill(path=THREE, content_type='application/javascript')); c.route('https://aviationweather.gov/**', lambda r: r.abort()); c.add_init_script("window.__PT_DEMO__=true;try{localStorage.setItem('sim-intro','1')}catch(e){}")
        g = c.new_page(); g.goto(f'{URL}#/simulateur/go:{ac}:{M[ac]}:guide'); g.wait_for_timeout(5000); f = [x for x in g.frames if x != g.main_frame][0]; f.wait_for_function("window.__PS_THEMES__&&typeof GD!=='undefined'&&GD.steps.length", timeout=120000); g.wait_for_timeout(2500); E = f.evaluate
        for th in ('clair', 'grade'):
            E("t=>__PS_THEMES__.apply(t)", th); E("()=>{ const q=document.querySelector('#ps-prep [data-close]'); if(q) q.click(); __PS_NAR_STOP__(); window.FORCE=1; JUMP(GD.steps.length>>1,'guide'); }"); g.wait_for_timeout(2500)
            r = {k: v for k, v in E(SCAN).items() if 'eq-lamp' not in k}; ok(not r, f'{ac} · {th} : tous les textes se lisent', list(r.items())[:4])
            # bulle réécrite : lisible tout de suite (0 ms), pas 1,2 s plus tard
            v = E("""async(scan)=>{ let a=document.getElementById('abub'); if(!a){ a=document.createElement('div'); a.id='abub'; a.className='panel cmp'; document.body.appendChild(a); a.dataset.essai=1; } const o=a.innerHTML, h=a.hidden; a.hidden=false;
              a.innerHTML='<div class="ah"><div class="an">1</div><div class="at"><span>Descente</span><b>Titre</b></div></div><div class="ab"><div class="crumb">Piloter › <b>C. Croisière</b> › Étape</div><div class="now">Le pilote automatique vole</div><div class="why">Pourquoi</div><ul class="subs"><li class="cur"><span>Observer</span></li></ul></div>'; await new Promise(f=>requestAnimationFrame(()=>f())); const r=(0,eval)('('+scan+')')(); if(a.dataset.essai) a.remove(); else { a.innerHTML=o; a.hidden=h; } return Object.entries(r).filter(q=>q[0].startsWith('#abub')); }""", SCAN)
            ok(not v, f"{ac} · {th} : bulle d'étape lisible dès l'affichage", v)
        c.close()
    b.close()
print(f'BILAN contraste : {n[0]}/{sum(n)}'); sys.exit(1 if n[1] else 0)
