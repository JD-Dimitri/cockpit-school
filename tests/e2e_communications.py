"""OBS-08 et OBS-13 (20/12/2026) : attribution des alarmes et priorité des communications (son.ts).

- « Stall, stall » (SND.say('ac', …)) et les alarmes GPWS/TCAS dites par speak() sont attribuées à la voix de l'appareil, jamais au contrôle aérien ;
- un vrai message radio reste attribué au contrôle aérien ;
- en situation d'urgence (décrochage), une annonce ordinaire du commandant est annulée (notée dans N.annulees), une consigne de sécurité passe ;
- hors urgence, l'annonce ordinaire est diffusée ;
- une alarme passe en tête de la file.
Servir frontend/dist sur le port 8766, puis : python3 tests/e2e_communications.py
"""
import os, sys, pathlib
from playwright.sync_api import sync_playwright
THREE = os.environ.get('THREE_PATH', str(pathlib.Path(__file__).resolve().parents[1] / 'frontend/node_modules/three/build/three.min.js'))
PREP_EXIT = "setInterval(function(){ try { if (window.__PS_PREP__ && __PS_PREP__.open) { var b = document.querySelector('#ps-prep [data-close]'); if (b) b.click(); } } catch (e) {} }, 300);"
ok = ko = 0
def check(n, c, d=''):
    global ok, ko
    if c: ok += 1; print('  ✔', n)
    else: ko += 1; print('  ✘', n, '—', d)
T = """(()=>{ const N=__PS_SON__; ATC.voice=true; paused=true; N.log.length=0; N.annulees.length=0; speechSynthesis.cancel();
  const last=()=>N.log[N.log.length-1]||{};
  const r={};
  Object.assign(S,{onGround:false,alt:20000*FT,stall:false}); GPWS.t=0;
  SND.say('cdb','Mesdames et messieurs, nous commençons notre descente vers Paris Charles de Gaulle.'); r.normal=last().c; r.normalTxt=last().t||'';
  speak('Air France one two three, climb flight level three five zero'); r.radio=last().c;
  speak('sink rate'); r.sink=last().c;
  speak('Traffic, traffic'); r.tcas=last().c;
  N.log.length=0; speechSynthesis.cancel();
  S.stall=true;
  SND.say('ac','Stall, stall',{urgent:true}); r.stall=last().c; r.stallTxt=last().t||'';
  const nA=N.annulees.length; SND.say('cdb','Mesdames et messieurs, nous commençons notre descente vers Paris Charles de Gaulle.');
  r.annule=N.annulees.length>nA; r.annuleR=(N.annulees[N.annulees.length-1]||{}).r;
  SND.say('cdb','Attachez vos ceintures, restez assis.'); r.surete=N.annulees.length===nA+1;
  S.stall=false; speechSynthesis.cancel();
  SND.say('cdb','Annonce ordinaire numéro deux.'); speak('stall, stall'); r.tete=(N.file().en||'').toLowerCase().includes('stall') || ((N.file().attente[0]||'').toLowerCase().includes('stall'));
  r.urg=N.urgence(); speechSynthesis.cancel(); return r; })()"""
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-gl=swiftshader', '--enable-unsafe-swiftshader'])
    c = b.new_context(viewport={'width': 1366, 'height': 768})
    c.route('https://cdnjs.cloudflare.com/**', lambda r: r.fulfill(path=THREE, content_type='application/javascript'))
    c.route('https://fonts.googleapis.com/**', lambda r: r.fulfill(body='', content_type='text/css'))
    c.route('https://aviationweather.gov/**', lambda r: r.abort())
    c.add_init_script(PREP_EXIT)
    c.add_init_script("window.__PT_DEMO__=true;try{localStorage.setItem('sim-intro','1');}catch(e){}")
    pg = c.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.goto(os.environ.get('FRONT_URL', 'http://localhost:8766/') + '#/simulateur/go:a320:full-fw:guide')
    fr = None
    for _ in range(90):
        pg.wait_for_timeout(500); fr = next((f for f in pg.frames if f != pg.main_frame), None)
        try:
            if fr and fr.evaluate("typeof MI!=='undefined' && !!MI && $('menu').hidden && !!window.__PS_SON__ && !!__PS_SON__.annulees"): break
        except Exception: pass
    r = fr.evaluate(T)
    check('annonce ordinaire hors urgence : diffusée (équipage de cabine)', r['normal'] == 'crew', r)
    check('message radio : contrôle aérien', r['radio'] == 'atc', r)
    check('« sink rate » : voix de l\'appareil', r['sink'] == 'ac', r)
    check('« Traffic, traffic » : voix de l\'appareil', r['tcas'] == 'ac', r)
    check('« Stall, stall » : voix de l\'appareil, pas le contrôle aérien', r['stall'] == 'ac' and 'stall' in r['stallTxt'].lower(), r)
    check('décrochage : annonce de descente annulée', r['annule'] and 'urgence' in (r['annuleR'] or ''), r)
    check('décrochage : consigne de sécurité maintenue', r['surete'], r)
    check('alarme placée en tête de la file', r['tete'], r)
    check('aucune erreur de page', not errs, errs[:3])
    b.close()
print(f'{ok}/{ok+ko} vérifications'); sys.exit(1 if ko else 0)
