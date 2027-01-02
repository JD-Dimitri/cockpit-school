"""Règle « 10/1_proj_exc_chs_spec » : le retour à une étape et « Reprendre cette étape » sont les mêmes dans TOUS les vols et pour TOUS les appareils.
L'essai ne contient aucune liste écrite à la main : appareils, vols guidés, vols libres et exercices sont lus dans le simulateur ; un vol ajouté est contrôlé tout seul.
Servir frontend/dist (FRONT_URL, défaut http://localhost:8766), puis : python3 tests/e2e_retour_tous.py [appareil…]"""
import os, sys
from playwright.sync_api import sync_playwright
U = os.environ.get('FRONT_URL', 'http://localhost:8766').rstrip('/'); ko = []; NB = {'guide': 0, 'libre': 0, 'exercice': 0}
def ok(c, m, d=''):
    if not c: ko.append(m); print('ÉCHEC', m, d, flush=True)
    return c
OUTILS = """()=>{ renderer.render=function(){}; window.__N=0; const s0=startMission; startMission=function(){ __N++; return s0.apply(this,arguments); };
 window.__PRET=()=>document.getElementById('menu').hidden&&!!MI;
 window.__SALLE=()=>{ const i=document.getElementById('ps-prep'); return !!(__PS_INTROV__.on||(i&&i.style.display==='block')); };
 /* en l'air ou au sol : ce que dit la dernière étape de mouvement déjà commencée ; vx = leçons d'Étrépagny (vexin.ts), toujours en vol */
 window.__ATT=k=>{ if(ACK==='rafale'){ const p=GD.steps[k].ph; return /Poste|Briefing|Fin|Débrief/.test(p)||p==='Décollage'?'sol':'vol'; } let j=k; while(j>=0&&!GD.steps[j].fly) j--; if(j<0) return 'sol'; if(k>j&&/^(land|hLand)$/.test(GD.steps[j].fly)) return 'sol'; return /^(climb|cruise|descent|approach|land|hCruise|hLand|pattern|vx)$/.test(GD.steps[j].fly)?'vol':'sol'; };
 window.__ETAT=()=>({i:GD.i,n:__N,sol:S.onGround,p:paused,m:document.getElementById('menu').hidden,salle:__SALLE(),c:!!crashed,box:!!document.getElementById('ps-enq'),e:__PS_RETOUR__.err,fini:[S.lat,S.lon,S.alt,S.V].every(Number.isFinite)});
 window.__BON=e=>e.n===0&&!e.p&&e.m&&!e.salle&&!e.c&&!e.box&&!e.e&&e.fini; }"""
TOUR = """()=>{ const L=[], n=GD.steps.length; __N=0; JUMP(n-1,'guide'); for(let k=n-2;k>=0;k--){ JUMP(k,'guide'); const e=__ETAT(), a=__ATT(k); if(e.i!==k||!__BON(e)||e.sol!==(a==='sol')) L.push([k,GD.steps[k].t.slice(0,40),a,e]); __PS_RETOUR__.err=''; } return {n,L}; }"""
VOL = "()=>{ let k=-1; GD.steps.forEach((s,i)=>{ if(__ATT(i)==='vol'&&k<0) k=i; }); const f=GD.steps.length-1; for(let i=f;i>k;i--) if(__ATT(i)==='vol'){ k=Math.floor((k+i)/2); break; } JUMP(k,'guide'); return GD.i; }"
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-gl=swiftshader', '--enable-unsafe-swiftshader'])
    def ouvrir(ac):
        c = b.new_context(viewport={'width': 1000, 'height': 640}); c.add_init_script("window.__PT_DEMO__=true"); g = c.new_page(); g.set_default_timeout(90000); er = []; g.on('pageerror', lambda e: er.append(str(e)[:200])); g.goto(f'{U}/#/simulateur'); f = None
        for _ in range(240):
            g.wait_for_timeout(500); f = next((x for x in g.frames if x != g.main_frame), None)
            try:
                if f and f.evaluate("()=>!!window.__PS_RETOUR__&&!!window.__PS_AERO__&&!!window.__PS_PONT__&&!!window.__PS_SEC__"): break
            except Exception: pass
        f.evaluate(OUTILS); return c, g, f, er
    def attendre(g, E, js, n=60):
        for _ in range(n):
            if E(js): return True
            g.wait_for_timeout(250)
        return False
    def accident(g, E, nom):
        """accident, bouton, clic : l'appareil repart sans relance"""
        E("()=>{ __N=0; paused=false; if(__PS_RETOUR__.genre()!=='exercice') FAIL.fire1=true; crash(-20,false); }")
        if not ok(attendre(g, E, "!!document.querySelector('#ps-enq [data-e=etape]')"), f'{nom} : bouton « Reprendre cette étape »', E("[__PS_RETOUR__.genre(),__PS_RETOUR__.points.length,GD.on,__PS_RETOUR__.err,!!document.getElementById('ps-enq')]")): return None
        E("document.querySelector('#ps-enq [data-e=etape]').click()"); return E("()=>{ const e=__ETAT(); if(__PS_RETOUR__.genre()!=='exercice'&&FAIL.fire1) e.e='la panne est restée'; return e; }")
    c, g, f, _ = ouvrir(''); E = f.evaluate
    V = E("()=>Object.fromEntries(Object.keys(AC).map(k=>{ const v=__PS_AERO__.vols(k); return [k,{guide:v.guide.map(o=>o.mi),libre:v.free.map(o=>o.mi),exercice:(v.scn||[]).filter(o=>o.scn).map(o=>o.scn)}]; }))"); c.close()
    for ac in sys.argv[1:] or list(V):
        c, g, f, er = ouvrir(ac); E = f.evaluate; print(ac, {k: len(x) for k, x in V[ac].items()}, flush=True)
        for mi in V[ac]['guide']:
            nom = f'{ac} {mi} (guidé)'; E("([a,m])=>{ __PS_RETOUR__.err=''; __PS_PONT__.lancer(a,m,'guide'); }", [ac, mi])
            if not ok(attendre(g, E, f"__PRET()&&ACK==='{ac}'&&MISSIONS['{mi}']===MI&&GD.on&&GD.steps.length>2"), f'{nom} : lancé'): continue
            E("()=>{ const b=document.getElementById('brief'); if(b) b.hidden=true; }"); g.wait_for_timeout(300); r = E(TOUR); ok(not r['L'], f"{nom} : retour à chacune des {r['n']} étapes", r['L'][:3])
            k = E(VOL); e = accident(g, E, nom); ok(e is None or (e['i'] == k and not e['sol'] and E("e=>__BON(e)", e)), f'{nom} : l\'étape {k} reprend en vol', e); NB['guide'] += 1
        for mi in V[ac]['libre']:
            nom = f'{ac} {mi} (libre)'; E("([a,m])=>{ __PS_RETOUR__.err=''; __PS_PONT__.lancer(a,m,'free'); }", [ac, mi])
            if not ok(attendre(g, E, f"__PRET()&&ACK==='{ac}'&&MISSIONS['{mi}']===MI"), f'{nom} : lancé'): continue
            g.wait_for_timeout(600)
            # le vol est joué en accéléré : sol, montée, palier, descente ; 30 s simulées par phase
            r = E("""()=>{ GD.on=false; paused=false; const R=__PS_RETOUR__; R.noter(); const lat=S.lat, lon=S.lon, z=elevAt(lat,lon); const phase=(h0,v,n)=>{ S.onGround=false; S.V=60; S.ph=0; S.stall=false; for(let t=0;t<n;t++){ S.alt=z+h0+v*t*2.5; S.lat+=0.0008; SIMT+=2.5; simMs+=2500; R.noter(); } }; phase(700,4,12); phase(820,0,12); phase(820,-3,12); return R.points.map(q=>[q.nom,q.T]); }""")
            ok(len(r) >= 4, f'{nom} : phases gardées', r); e = accident(g, E, nom); ok(e is None or (not e['sol'] and E("e=>__BON(e)", e)), f'{nom} : reprise en vol', e)
            E("()=>{ __N=0; document.getElementById('b-jump').click(); }"); x = E("document.querySelectorAll('#jmp [data-pt]').length"); ok(x >= 3, f'{nom} : liste des étapes volées', x)
            if x: E("document.querySelector('#jmp [data-pt=\"0\"]').click()"); e = E("__ETAT()"); ok(E("e=>__BON(e)", e) and e['sol'] == (r[0][0] != 'Début du vol'), f'{nom} : retour à la première étape', e)
            NB['libre'] += 1
        for sc in V[ac]['exercice']:
            nom = f'{ac} {sc} (exercice)'; E("s=>{ __PS_RETOUR__.err=''; scnStart(s); }", sc)
            if not ok(attendre(g, E, f"__PRET()&&SCN.run&&ACK==='{ac}'&&__PS_RETOUR__.points.length>0"), f'{nom} : lancé', E("[SCN.run,ACK,__PS_RETOUR__.points.length,__PS_RETOUR__.err]")): continue
            CE = "SCNG.on&&GD.on&&SCNG.run===SCN.t0+':'+SCN.cur.id"
            if attendre(g, E, CE, 16):
                r = E("()=>{ __N=0; const R=__PS_RETOUR__, L=[], n=GD.steps.length; paused=false; for(let i=0;i<n;i++){ if(i){ goStep(i); GD.i=i; /* la question « sous-étapes à faire » est passée */ } SIMT+=10; R.noter(); } for(let k=n-2;k>=0;k--){ JUMP(k,'guide'); const e=__ETAT(); if(e.i!==k||!__BON(e)||!SCN.run||!GD.on) L.push([k,e]); } return {n,L}; }"); ok(not r['L'], f"{nom} : retour à chacune des {r['n']} étapes", r['L'][:3])
            E("SIMT+=10"); e = accident(g, E, nom); ok(e is None or (E("e=>__BON(e)", e) and E("SCN.run&&!SCN.ended")), f'{nom} : l\'exercice reprend', e); g.wait_for_timeout(700); ok(E("SCN.run&&!crashed"), f'{nom} : l\'exercice continue'); NB['exercice'] += 1
        ok(not er, f'{ac} : aucune erreur JavaScript', er[:3]); c.close()
    b.close()
print('Vols contrôlés :', NB, '; appareils :', len(sys.argv[1:] or V)); print('Tout passe.' if not ko else f'{len(ko)} échec(s)'); sys.exit(bool(ko))
