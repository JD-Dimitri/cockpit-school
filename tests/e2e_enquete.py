"""Accident, boîte noire, secours, PDF, e-mail, bilan daté, causes extérieures au pilotage (demande du 20/12/2026 à 13:17).
Usage : python3 tests/e2e_enquete.py [appareils…]"""
import json, pathlib, sys
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
ARGS = sys.argv[1:]; sys.argv = sys.argv[:1] + ['rien']
exec((pathlib.Path(__file__).resolve().parent / 'e2e_visite3d.py').read_text().split('with sync_playwright() as p:')[0])
TOUS = [('b777', 'full-777-af'), ('a320', 'full-fw'), ('a350', 'full-350'), ('lj60', 'full-fw'), ('c172', 'full-c172'), ('s76', 'full-rw'), ('h125', 'full-rw'), ('r44', 'full-rw')]
def pret(p, ac, mi, w=1366, h=768):
    b, pg, fr, er = ouvrir(p, ac, mi, False, w, h); pg.wait_for_timeout(1500)
    fr.evaluate("(()=>{ for(const id of ['br-skip','br-go']){const q=document.getElementById(id); if(q&&q.offsetParent&&!q.hidden){q.click();break;}} const r=document.getElementById('rtprop'); if(r) r.remove(); ATC.voice=false; AUTO.on=false; })()"); pg.wait_for_timeout(1500); return b, pg, fr, er
VOL = "(()=>{ const a=APTS[ATC.dep||'LFPG']; S.lat+=%s; S.lon+=%s; S.alt=elevAt(S.lat,S.lon)+60; S.onGround=false; S.V=80; S.gear=%s; S.th=0; S.ph=0; setView('ck'); })()"
with sync_playwright() as p:
    for ac, mi in [c for c in TOUS if not ARGS or c[0] in ARGS]:
        b, pg, fr, er = pret(p, ac, mi); avion = ac in ('b777', 'a320', 'a350', 'lj60')  # le C172 a un train fixe : jamais « train rentré »
        v = fr.evaluate("JSON.parse(localStorage.getItem('ps-vols')||'[]').slice(-1)[0]"); check(f'{ac} : parcours horodaté', v and v['ac'] == ac and v['debut'].startswith('2') and v['etat'] == 'en-cours', v)
        fr.evaluate(VOL % ('0.02', '0.02', 'false')); pg.wait_for_timeout(2500)
        fr.evaluate("(()=>{ S.alt=elevAt(S.lat,S.lon)+2; SYS.essaiBn=(SYS.essaiBn||0)+1; flash('GPWS : TOO LOW GEAR','red'); CRASH_WHY=%s; crash(-7.5,false); })()" % ("'Train rentré.'" if avion else "'Vitesse verticale excessive.'")); pg.wait_for_timeout(1500)
        q = fr.evaluate("(()=>{ const e=document.getElementById('ps-enq'), v=x=>{const q=document.getElementById(x); return !!(q&&getComputedStyle(q).display!=='none'&&!q.hidden&&q.getBoundingClientRect().height)}; return {t:e&&e.innerText, n:document.querySelectorAll('#ps-enq').length, autres:['crash','ckl','ps-presse','abub'].filter(v), err:__PS_ENQ__.err, rep:__PS_ENQ__.rep&&{s:__PS_ENQ__.rep.s,l:__PS_ENQ__.rep.lecons,pays:__PS_ENQ__.rep.l.pays,n:__PS_ENQ__.rep.rec.P.length,A:__PS_ENQ__.rep.rec.A.length}}; })()")
        check(f'{ac} : une seule boîte, avec la cause tirée des enregistrements', q['t'] and q['n'] == 1 and not q['autres'] and (('train rentré' in q['t']) if avion else '1476 ft/min' in q['t']) and not q['err'], {k: q[k] for k in ('autres', 'err', 'rep')})
        check(f'{ac} : facteur « alarme du sol », enseignements, cadre de l\'enquête', 'Alarme de proximité du sol' in q['t'] and len(q['rep']['l']) >= 2 and (('BEA' in q['t']) if q['rep']['pays'] == 'FR' else ('NTSB' in q['t'])), q['rep'] and (q['rep']['l'], q['rep']['pays']))
        tait = fr.evaluate("(()=>{const n=document.getElementById('ps-nar'); return !(n&&!n.hidden&&n.getBoundingClientRect().height)&&!window.__PS_NAR_BUSY__})()"); check(f'{ac} : la présentation du vol se tait après l\'accident', tait)
        fr.evaluate("()=>{ __PS_SEC__.t=Math.max(...__PS_SEC__.U.map(u=>u.s))-10; window.__R=renderer.render; renderer.render=function(){}; }")   # délai réel contrôlé par e2e_secours.py : ici, on va à l'arrivée
        for _ in range(110):
            pg.wait_for_timeout(700); s = fr.evaluate("({a:__PS_ENQ__.arrives||0,n:__PS_ENQ__.vehicules.length,k:__PS_ENQ__.vehicules.map(g=>g.userData.k),h:__PS_ENQ__.vehicules.map(g=>{const q=offsetLL(S.lat,S.lon,-g.position.z,g.position.x);return +(g.position.y-(elevAt(q[0],q[1])-S.alt)).toFixed(2)}),e:__PS_ENQ__.vehicules.filter(g=>{const v=g.position.clone().project(camera);return Math.abs(v.x)<1&&Math.abs(v.y)<1&&v.z<1}).length})")
            if s['a'] == s['n']: break
        fr.evaluate("()=>{ renderer.render=__R; }"); pg.wait_for_timeout(600)
        check(f'{ac} : police, ambulances et pompiers arrivés, posés sur le sol, visibles à l\'écran', s['e'] >= 3 and s['a'] == s['n'] >= 4 and {'police', 'ambulance', 'pompier'} <= set(s['k']) and all(x is not None and abs(x) < 1.2 for x in s['h']), s)
        if ac in ('b777', 's76'): pg.screenshot(path=f'/tmp/enq_{ac}.png', timeout=120000)
        fr.locator('[data-e=bn]').click(); pg.wait_for_timeout(900); bn = {}
        for o in ('3d', 'par', 'vx', 'cmd'):
            fr.locator(f'#ps-bn [data-o="{o}"]').click(); pg.wait_for_timeout(500)
            bn[o] = fr.evaluate("(()=>{const c=document.querySelector('#ps-bn canvas'); if(!c) return document.querySelector('#ps-bn .v').innerText; const d=c.getContext('2d').getImageData(0,0,c.width,c.height).data; let n=0; for(let i=0;i<d.length;i+=16) if(d[i]+d[i+1]+d[i+2]>150) n++; return n; })()")
            if ac == 'b777' and o in ('3d', 'par'): pg.screenshot(path=f'/tmp/bn_{o}.png', timeout=120000)
        check(f'{ac} : boîte noire : trajectoire, paramètres, commandes et alarmes', bn['3d'] > 300 and bn['par'] > 300 and 'TOO LOW GEAR' in bn['cmd'] and 'essaiBn' in bn['cmd'], {k: str(x)[:120] for k, x in bn.items()}); fr.locator('#ps-bn [data-o=x]').click()
        if ac in ('b777', 'c172'):
            with pg.expect_download(timeout=20000) as d: fr.locator('[data-e=pdf]').click()
            f = pathlib.Path(d.value.path()).read_bytes(); check(f'{ac} : PDF enregistré', f[:4] == b'%PDF' and len(f) > 2500, len(f)); pathlib.Path('/tmp/cr.pdf').write_bytes(f)
            fr.locator('[data-e=mail]').click(); pg.wait_for_timeout(1500); m = fr.evaluate("document.querySelector('#ps-enq .m').textContent"); check(f'{ac} : sans serveur, l\'e-mail n\'est pas annoncé comme envoyé', 'connectez-vous' in m, m)
        etat = fr.evaluate("JSON.parse(localStorage.getItem('ps-vols')).slice(-1)[0].etat"); check(f'{ac} : vol classé « accident »', etat == 'accident', etat)
        pg.wait_for_timeout(1200); fr.locator('[data-e=re]').click(); pg.wait_for_timeout(4000)
        r = fr.evaluate("({ouverte:!!document.getElementById('ps-enq'),veh:!!scene.getObjectByName('ps-secours'),n:__PS_ENQ__.rex.length,l:__PS_ENQ__.lecons().length,doc:DOCS.D.retex.gen(DOCS.ctx()).txt,ofp:(DOCS.D.ofp.gen(DOCS.ctx()).txt||''),et:GD.steps.filter(s=>/Retour d'expérience/.test(s.txt||'')).map(s=>s.t)})")
        check(f'{ac} : vol suivant : bilan dans les documents et les étapes, scène nettoyée', not r['ouverte'] and not r['veh'] and r['n'] == 1 and r['l'] >= 2 and 'RETOUR D\'EXPÉRIENCE' in r['doc'] and 'RETOUR D\'EXPÉRIENCE' in r['ofp'] and r['et'], {**r, 'doc': r['doc'][:80], 'ofp': r['ofp'][-80:]})
        a = fr.evaluate("(()=>{ const L=JSON.parse(localStorage.getItem('ps-rapports')); L[0].date='2099-01-01T00:00:00Z'; localStorage.setItem('ps-rapports',JSON.stringify(L)); __PS_ENQ__.vol=null; return 1; })()"); pg.wait_for_timeout(1500); check(f'{ac} : un accident postérieur au départ ne compte pas', fr.evaluate("__PS_ENQ__.rex.length") == 0)
        check(f'{ac} : aucune erreur', not er and not fr.evaluate("__PS_ENQ__.err"), er[:2] + [fr.evaluate("__PS_ENQ__.err")]); b.close()
    if not ARGS or 'surete' in ARGS:
        b, pg, fr, er = pret(p, 'a320', 'full-fw')
        for k, code in (('violent', None), ('bombe', 7700), ('detour', 7500)):
            fr.evaluate("(()=>{ S.onGround=false; S.alt=elevAt(S.lat,S.lon)+900; S.V=90; paused=true; })()"); fr.evaluate(f"__PS_ENQ__.lancer('{k}')"); n = fr.evaluate("__PS_ENQ__.sur.e.length")
            for _ in range(n):
                if fr.evaluate("(()=>{const z=__PS_ENQ__.sur,c=z.e[z.i];return !!(c&&c[2]&&!c[1])})()"): break
                fr.evaluate("__PS_ENQ__.faire()")
            i0 = fr.evaluate("__PS_ENQ__.sur.i"); fr.evaluate("__PS_ENQ__.faire()"); bloque = fr.evaluate("__PS_ENQ__.sur.i") == i0
            fr.evaluate("(()=>{ S.alt=elevAt(S.lat,S.lon); S.onGround=true; S.V=0; })()"); pg.wait_for_timeout(1200)
            for _ in range(n): fr.evaluate("__PS_ENQ__.faire()")
            pg.wait_for_timeout(500); z = fr.evaluate("({f:__PS_ENQ__.sur.fini,x:+SYS.xpdrCode,v:__PS_ENQ__.vehicules.map(g=>g.userData.k),t:(document.getElementById('ps-enq')||{}).innerText||'',err:__PS_ENQ__.err})")
            check(f'Sûreté « {k} » : atterrissage exigé, police envoyée, compte rendu', bloque and z['f'] and (code is None or z['x'] == code) and z['v'].count('police') >= 2 and 'Événement de sûreté' in z['t'] and not z['err'], {**z, 't': z['t'][:60], 'bloque': bloque}); fr.evaluate("(()=>{ __PS_ENQ__.sur=null; __PS_ENQ__.ranger(); const e=document.getElementById('ps-enq'); if(e) e.remove(); document.body.classList.remove('ps-enq'); })()")
        S0 = fr.evaluate("(()=>{ const E=__PS_ENQ__, f=(km,r,e)=>E.secours({km,relief:r,eau:e,n:'X'}).min; return [f(1,0,0),f(12,0,0),f(120,200,0),f(120,2500,0),f(400,0,true)]; })()"); check('Délai des secours : court sur l\'aérodrome, tardif en lieu isolé, en montagne et en mer', S0[0] == 3 and S0[0] < S0[1] < S0[2] < S0[3] and S0[4] > 60, S0); b.close()
print(f'{sum(res)}/{len(res)}'); sys.exit(0 if all(res) else 1)
