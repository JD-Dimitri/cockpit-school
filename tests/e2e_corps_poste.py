"""Dans le poste, les corps restent entiers et les mains tiennent les commandes, pour neuf appareils sur dix, Rafale à faire (auteur, 28/12/2026 : « sa main se fermait dans le vide », « le corps disparaît ou est coupé »).
Tout est mesuré au moment du dessin. Servir frontend/dist (FRONT_URL), puis : python3 tests/e2e_corps_poste.py [appareil…]"""
import os, sys
from playwright.sync_api import sync_playwright
U = os.environ.get('FRONT_URL', 'http://localhost:8766').rstrip('/'); ko = []
MI = {'a320': 'full-fw', 'a330': 'full-330', 'a350': 'full-350', 'b777': 'full-777-af', 'lj60': 'full-lj60-nce', 's76': 'full-rw', 'h125': 'full-rw', 'r44': 'full-rw', 'c172': 'full-c172'}
# Rafale : NON CONTRÔLÉ. Son poste dessine lui-même les cuisses du pilote, sans bras ni mains ; reste à faire avec ses commandes en 3D (bilan, travaux restants).
def ok(c, m, d=''):
    print('OK   ' if c else 'ÉCHEC', m, '' if c else d, flush=True)
    if not c: ko.append(m)
with sync_playwright() as p:
    for ac in [a for a in sys.argv[1:] or MI if a in MI]:
        b = p.chromium.launch(args=['--use-gl=swiftshader', '--enable-unsafe-swiftshader']); c = b.new_context(viewport={'width': 480, 'height': 320}); c.add_init_script("window.__PT_DEMO__=true;try{localStorage.setItem('sim-intro','1')}catch(e){}"); g = c.new_page(); g.set_default_timeout(120000); er = []; g.on('pageerror', lambda e: er.append(str(e)[:200])); g.goto(f'{U}/#/simulateur/go:{ac}:{MI[ac]}:guide'); f = None
        for _ in range(240):
            g.wait_for_timeout(500); f = next((x for x in g.frames if x != g.main_frame), None)
            try:
                if f and f.evaluate("()=>document.getElementById('menu').hidden&&GD.on&&!!window.__PS_PIL__&&!!window.__PS_HUMAN__&&!!window.__PS_PLACE__"): break
            except Exception: pass
        E = f.evaluate; E("()=>__PS_HUMAN__.load()"); f.wait_for_function("()=>__PS_HUMAN__.ready()")
        # 02/01/2027 : guide coupé. Son étape 0 est au sol et saut.ts y replace l'appareil toutes les 1,2 s quand on le force en vol : mesures au hasard
        E("()=>{ const i=document.getElementById('ps-prep'); if(i) i.style.display='none'; if(window.__PS_PREP__) __PS_PREP__.open=false; GD.on=false; S.onGround=false; S.alt=elevAt(S.lat,S.lon)+(A.kind==='rw'||ACK==='c172'?500:3000); S.V=A.kind==='rw'||ACK==='c172'?52:150; S.eng[0]=S.eng[1]=true; setView('ck'); window.__iv=setInterval(()=>{S.onGround=false;S.V=A.kind==='rw'||ACK==='c172'?52:150;AP.on=false;S.ph=0;S.th=.03;S.alt=Math.max(S.alt,elevAt(S.lat,S.lon)+300)},50); paused=false; }")
        f.wait_for_function("()=>__PS_POSTE_CREW__.art&&__PS_POSTE_CREW__.art.cap&&__PS_POSTE_CREW__.art.cap.prise"); g.wait_for_timeout(2500)
        # seule exception, dans les vues du poste : la personne à l'intérieur de laquelle l'œil se trouve (dansCorps)
        # à chaque dessin d'un corps, on note qu'il a été dessiné et où est sa main par rapport à la commande
        # 02/01/2027 : on suit le maillage du CORPS ; le premier trouvé était un sourcil, masqué depuis les visages validés
        E("""()=>{ window.__VU={}; window.__EC={}; ['cap','fo'].forEach(r=>{ const h=__PS_POSTE_CREW__.art[r]; if(!h) return; let pose=0; h.obj.traverse(o=>{ if(!o.isSkinnedMesh||pose||!/^superhero/i.test(o.name)) return; pose=1; const o0=o.onBeforeRender; o.onBeforeRender=function(rn,sc,ca){ if(o0) o0.apply(this,arguments); if(ca!==camera) return; __VU[r]=(__VU[r]||0)+1; ['l','r'].forEach(s=>{ const f=h.targets&&h.targets['arm_'+s]; if(!f||!(h.prise&&h.prise[s]>0.4)) return; const t=f(h); if(t){ const d=h.rig.B['hand_'+s].getWorldPosition(new THREE.Vector3()).distanceTo(t); __EC[r+s]=Math.max(__EC[r+s]||0,+d.toFixed(3)); } }); }; }); }); }""")
        roles = E("()=>['cap','fo'].filter(r=>__PS_POSTE_CREW__.art[r])")
        for role in (['cap', 'fo'] if E("__PS_PLACE__.deux()") else ['cap']):
            E("r=>{ __PS_PLACE__.choisir(r,true); }", role)
            g.wait_for_timeout(1500)
            E("__EC={}")
            for y, q in ((0, -.2), (.9, -.7), (-.9, -.7), (0, -1.1), (1.6, -.4), (-1.6, -.4)):
                E("([y,q])=>{ __VU={}; clearInterval(window.__R); window.__R=setInterval(()=>{LK.ty=LK.yaw=y;LK.tp=LK.pitch=q},40) }", [y, q]); g.wait_for_timeout(1300); v = E("__VU"); ok(all(v.get(r) for r in roles), f'{ac}, place {role}, regard ({y} ; {q}) : tous les corps sont dessinés', v)
            vol = E("()=>[!S.onGround,S.V>40,AP.on,__PS_PIL__.mode]"); ok(vol[:3] == [True, True, False], f'{ac}, place {role} : l\'appareil est bien en vol, pilote automatique coupé', vol)   # 01/01/2027 : au sol, mains libres, la mesure restait vide
            e = E("__EC"); ok(e and max(e.values()) < 0.035, f'{ac}, place {role} : les mains fermées tiennent leur commande {e}', E("[__PS_PLACE__.ecart,__PS_PLACE__.recul,__PS_PLACE__.err]"))
        if E("()=>{const k=(window.__PS_POSTES7__||{})[ACK];return !!(k&&k.voir)}"):
            for n in range(9):
                E("n=>{ clearInterval(window.__R); __PS_POSTES7__[ACK].voir(n) }", n); g.wait_for_timeout(1300)
                # le changement de vue prend une image : on compte à partir de la vue posée, sur deux images complètes au moins (machine lente)
                E("()=>{ window.__VU={} }"); f.wait_for_function("()=>Math.max(__VU.cap||0,__VU.fo||0)>1"); v = {**E("__VU"), **E("__PS_POSTES7__[ACK].dansCorps||{}")}; ok(all(v.get(r) for r in roles), f'{ac}, vue du poste {n + 1} : pilote et copilote présents', v)
        ok(not er and not E("__PS_PLACE__.err"), f'{ac} : aucune erreur', (er[:2], E("__PS_PLACE__.err"))); b.close()
print('NON CONTRÔLÉ  rafale : bras et mains pas encore dessinés dans son poste')
print('Tout passe.' if not ko else f'{len(ko)} échec(s)'); sys.exit(bool(ko))
