"""Boeing 777 : panneau de pilote automatique Boeing (MCP) branché sur le pilote automatique (05/12/2026).

Usage : python3 tests/e2e_mcp777.py   (sert frontend/dist sur le port 8766, ou FRONT_URL)
"""
import os, pathlib
from playwright.sync_api import sync_playwright
THREE = str(pathlib.Path(__file__).resolve().parents[2] / 'plane-trajectories-simulator/tests/node_modules/three/build/three.min.js')
URL = os.environ.get('FRONT_URL', 'http://localhost:8766/')
SHOT = os.environ.get('SHOT')
ok = ko = 0
def check(n, c, d=''):
    global ok, ko
    if c: ok += 1; print('  ✔', n)
    else: ko += 1; print('  ✘', n, '—', d)
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-gl=swiftshader', '--enable-unsafe-swiftshader'])
    c = b.new_context(viewport={'width': 1600, 'height': 900})
    c.route('https://cdnjs.cloudflare.com/**', lambda r: r.fulfill(path=THREE, content_type='application/javascript'))
    c.route('https://fonts.googleapis.com/**', lambda r: r.fulfill(body='', content_type='text/css'))
    c.route('https://aviationweather.gov/**', lambda r: r.abort())
    c.add_init_script("window.__PT_DEMO__=true;try{localStorage.setItem('sim-intro','1')}catch(e){}")
    pg = c.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.goto(URL + '#/simulateur/go:b777:full-777-af:guide')
    fr = None
    for _ in range(60):
        pg.wait_for_timeout(500); fr = next((f for f in pg.frames if f != pg.main_frame), None)
        try:
            if fr and fr.evaluate("!!MI && $('menu').hidden && !!window.__PS_MCP__"): break
        except Exception: pass
    pg.wait_for_timeout(2000)
    m = lambda k: fr.evaluate(f"__PS_MCP__.cmd('{k}')")
    lab = fr.evaluate("[...document.querySelectorAll('#fcu.mcp777 [data-m]')].map(b=>b.textContent.trim())")
    check('MCP Boeing affiché (LNAV, VNAV, FLCH, HDG HOLD, ALT HOLD, A/T, A/P DISENGAGE)', all(x in lab for x in ['LNAV', 'VNAV', 'FLCH', 'HDG HOLD', 'ALT HOLD', 'A/T', 'A/P DISENGAGE', 'CLB/CON']), lab)
    check('plus de boutons Airbus (EXPED, AP1, AP2)', fr.evaluate("!document.querySelector('#fcu [data-f=exped]') && !document.querySelector('#fcu [data-f=ap2]')"))
    if SHOT: fr.evaluate("setView('ck')"); pg.wait_for_timeout(600); pg.screenshot(path=f'{SHOT}/mcp777.png')
    m('at'); check('A/T sans A/T ARM : refusé', fr.evaluate("AP.ath") is False)
    m('atArmL'); m('at'); check('A/T ARM puis A/T : automanette engagée, voyant allumé', fr.evaluate("AP.ath && document.querySelector('#fcu [data-m=at]').classList.contains('on')"))
    m('apL'); check('A/P au sol : refusé', fr.evaluate("AP.on") is False)
    m('lnav'); check('LNAV au sol : armé (voyant allumé)', fr.evaluate("__PS_MCP__.lnavArm===true && document.querySelector('#fcu [data-m=lnav]').classList.contains('on')"))
    fr.evaluate("paused=true; S.onGround=false; S.alt=elevAt(S.lat,S.lon)+3000*FT; S.V=130")
    pg.wait_for_timeout(800)
    check('LNAV engagé après le décollage', fr.evaluate("AP.lat") == 'NAV')
    m('apL'); check('A/P gauche engagé en vol', fr.evaluate("AP.on && document.querySelector('#fcu [data-m=apL]').classList.contains('on')"))
    m('hdgHold'); check('HDG HOLD : cap actuel gardé', fr.evaluate("AP.lat==='HDG' && Math.abs(((AP.hdg-S.psi*R2D)%360+540)%360-180)<1"))
    m('alt+'); m('alt+'); m('flch'); check('FLCH : montée vers l\'altitude affichée (taux positif)', fr.evaluate("__PS_MCP__.vert==='FLCH' && AP.vs>0 && AP.alt>S.alt/FT"))
    m('altHold'); check('ALT HOLD : altitude actuelle gardée', fr.evaluate("AP.althold && Math.abs(AP.alt-S.alt/FT)<60"))
    m('vs'); m('vs+'); check('V/S : mode vitesse verticale', fr.evaluate("__PS_MCP__.vert==='VS' && document.querySelector('#fcu [data-m=vs]').classList.contains('on')"))
    m('app'); check('APP : capture LOC + G/S armée', fr.evaluate("!!AP.appr && document.querySelector('#fcu [data-m=app]').classList.contains('on')"))
    m('apDisc'); check('A/P DISENGAGE : pilote automatique coupé', fr.evaluate("AP.on") is False)
    fr.evaluate("S.onGround=true; S.alt=elevAt(S.lat,S.lon); paused=false")
    check('aucune erreur JavaScript', not errs, errs[:2])
    c.close()
    # les autres avions de ligne gardent leur panneau Airbus
    c = b.new_context(viewport={'width': 1600, 'height': 900})
    c.route('https://cdnjs.cloudflare.com/**', lambda r: r.fulfill(path=THREE, content_type='application/javascript'))
    c.route('https://fonts.googleapis.com/**', lambda r: r.fulfill(body='', content_type='text/css'))
    c.route('https://aviationweather.gov/**', lambda r: r.abort())
    c.add_init_script("window.__PT_DEMO__=true;try{localStorage.setItem('sim-intro','1')}catch(e){}")
    pg = c.new_page(); pg.goto(URL + '#/simulateur/go:a320:full-fw:guide')
    for _ in range(60):
        pg.wait_for_timeout(500); fr = next((f for f in pg.frames if f != pg.main_frame), None)
        try:
            if fr and fr.evaluate("!!MI && $('menu').hidden"): break
        except Exception: pass
    pg.wait_for_timeout(1500)
    check('A320 : FCU Airbus inchangé (EXPED, AP1, AP2)', fr.evaluate("!!document.querySelector('#fcu [data-f=exped]') && !document.querySelector('#fcu.mcp777')"))
    c.close(); b.close()
print(f'{ok}/{ok + ko}')
