"""GRA-3D-02 / FIS-3D-02 (20/12/2026) : après un accident, les pilotes restent sur leur siège, dans l'épave (ils ne flottent plus en posture assise),
et leur état est transmis au compte rendu FIS sans déduction médicale (« indéterminé »).
Usage : python3 tests/e2e_occupants.py [appareils…]   (sert frontend/dist sur le port 8766)"""
import json, pathlib, sys
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
ARGS = sys.argv[1:]; sys.argv = sys.argv[:1] + ['rien']
exec((pathlib.Path(__file__).resolve().parent / 'e2e_visite3d.py').read_text().split('with sync_playwright() as p:')[0])
TOUS = [('b777', 'full-777-af'), ('a320', 'full-fw'), ('a350', 'full-350'), ('lj60', 'full-fw'), ('c172', 'full-c172'), ('s76', 'full-rw'), ('h125', 'full-rw'), ('r44', 'full-rw'), ('rafale', 'rafale-lfrj-lfrj')]
LOC = """(()=>{ const C=__PS_HUB__.crew; if(!C||!C.g) return null; MODEL.updateMatrixWorld(true); C.g.updateMatrixWorld(true);
  const out={}; const inv=new THREE.Matrix4().copy(MODEL.matrixWorld).invert(), v=new THREE.Vector3();
  const pts={}; C.g.traverse(o=>{ if(o.isBone&&/^(pelvis|hips)$/i.test(o.name)&&!pts.art) pts.art=o; });
  const box=new THREE.Box3(); let nv=0; C.g.traverse(o=>{ if(!o.isMesh&&!o.isSkinnedMesh) return; let q=o, vis=true; while(q){ if(!q.visible){vis=false;break;} if(q===C.g) break; q=q.parent; } if(!vis) return; const g=o.geometry; if(!g.boundingBox) g.computeBoundingBox(); box.union(g.boundingBox.clone().applyMatrix4(o.matrixWorld)); nv++; });
  if(!nv) return {vide:true, parent:C.g.parent===MODEL?'appareil':C.g.parent===scene?'scène':'autre', vis:C.g.visible}; box.getCenter(v); const w=v.clone(); v.applyMatrix4(inv);
  const mb=new THREE.Box3(); MODEL.traverse(o=>{ if(o.isMesh&&o.visible&&!o.isSprite&&!C.g.getObjectById(o.id)){ o.geometry.computeBoundingBox&&!o.geometry.boundingBox&&o.geometry.computeBoundingBox(); if(o.geometry.boundingBox) mb.union(o.geometry.boundingBox.clone().applyMatrix4(o.matrixWorld)); } });
  const P=C.pos||{}, L=[P.cap,P.fo].filter(Boolean), m=[0,1,2].map(i=>L.reduce((s,q)=>s+q[i],0)/L.length); const sc=MODEL.scale.x||1;
  const siege=[m[0]/sc, (m[1]-(ACK!=='rafale'?A.yOff:0))/sc, m[2]/sc];   /* repère de l'appareil : l'avion 3D peut être mis à l'échelle (MODEL.scale) */
  const sol=elevAt(S.lat,S.lon)-S.alt; return {sc, siege, loc:[v.x,v.y,v.z], monde:[w.x,w.y,w.z], dansAvion:mb.containsPoint(w), parent:C.g.parent===MODEL?'appareil':C.g.parent===scene?'scène':'autre', vis:C.g.visible, sol:sol}; })()"""
R=[0,0]
_c0=check
def check(n, c, d=''):
    R[0 if c else 1]+=1; _c0(n, c, d)
with sync_playwright() as p:
    for ac, mi in [c for c in TOUS if not ARGS or c[0] in ARGS]:
        b, pg, fr, er = ouvrir(p, ac, mi, False, 1366, 768); pg.wait_for_timeout(1500)
        fr.evaluate("(()=>{ for(const id of ['br-skip','br-go']){const q=document.getElementById(id); if(q&&q.offsetParent&&!q.hidden){q.click();break;}} const r=document.getElementById('rtprop'); if(r) r.remove(); ATC.voice=false; AUTO.on=false; })()"); pg.wait_for_timeout(1200)
        fr.evaluate("(()=>{ S.lat+=0.02; S.lon+=0.02; S.alt=elevAt(S.lat,S.lon)+80; S.onGround=false; S.V=80; S.th=0; S.ph=0; setView('ext'); })()"); pg.wait_for_timeout(2500)
        a = fr.evaluate(LOC)
        fr.evaluate("(()=>{ S.alt=elevAt(S.lat,S.lon)+1; S.ph=0.5; S.th=-0.2; CRASH_WHY='Vitesse verticale excessive.'; crash(-9,false); })()"); pg.wait_for_timeout(2500)
        fr.evaluate("setView('ext')"); pg.wait_for_timeout(1500)
        z = fr.evaluate(LOC)
        if a is None or z is None: check(f'{ac} : équipage du poste présent', False, (a, z)); b.close(); continue
        check(f'{ac} : après l\'accident, équipage rattaché à l\'épave', z['parent'] == 'appareil', z)
        if a.get('vide') or not a.get('vis') or z.get('vide'):
            print(f'  … {ac} : équipage non affiché avant ou après l\'accident à cette distance : écart NON MESURÉ', a.get('vis'), z.get('vide')); b.close(); continue
        d = sum((a['loc'][i] - z['loc'][i]) ** 2 for i in range(3)) ** 0.5 * z['sc']   # en mètres
        check(f'{ac} : même place dans l\'appareil avant et après l\'accident (écart {d:.2f} m)', d < 0.35, (a['loc'], z['loc']))
        check(f'{ac} : équipage à l\'intérieur du volume de l\'appareil', z['dansAvion'], z)
        o = fr.evaluate("({etat:__PS_OCC__.etat, rec:(window.__PS_ENQ__&&__PS_ENQ__.rep&&__PS_ENQ__.rep.rec)||null})")
        check(f'{ac} : état des occupants « indéterminé », jamais déduit de l\'impact', o['etat'] and o['etat'].get('medical') == 'indéterminé', o['etat'])
        check(f'{ac} : compte rendu FIS : occupants transmis', o['rec'] is not None and (o['rec'].get('occupants') or {}).get('medical') == 'indéterminé', (o['rec'] or {}).get('occupants'))
        check(f'{ac} : aucune erreur de page', not er, er[:2])
        b.close()
print(f'{R[0]}/{R[0]+R[1]} vérifications'); sys.exit(1 if R[1] else 0)
