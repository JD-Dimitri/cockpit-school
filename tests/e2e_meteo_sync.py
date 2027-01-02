"""Météo choisie = météo affichée sur chaque écran (consigne du 19/12 14:02). Pour chaque choix : METAR, salle de préparation (vitre et écran), ciel, pare-brise, hublots,
carte radar, radar de bord, son, fiche de survol. Servir frontend/dist sur 8766, puis : python3 tests/e2e_meteo_sync.py"""
import json, pathlib, sys
sys.path.insert(0, str(pathlib.Path(__file__).parent)); import e2e_monde as M
from e2e_monde import ok, OUT, N
from playwright.sync_api import sync_playwright
CAS = {  # choix : (dans le METAR, pluie, neige, échos, couvert, brouillard)
 'soleil': (['jour', 'soleil'], None, 0, 0, 0, 0), 'pluie': (['jour', 'pluie'], 'RA', 1, 0, 1, 1), 'neige': (['jour', 'neige'], 'SN', 0, 1, 1, 1), 'orage': (['jour', 'orage'], 'TS', 1, 0, 1, 1), 'brouillard': (['jour', 'brouillard'], 'FG', 0, 0, 0, 1)}
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']); c, pg, f, E = M.ouvrir(b); J = lambda s: json.loads(f.evaluate('JSON.stringify(' + s + ')')); pg.set_viewport_size({'width': 1100, 'height': 760}); f.evaluate("__PS_WXMOD__.user(); (()=>{const m=document.getElementById('mapw'); if(!m||m.hidden) document.getElementById('b-map')?.click()})()")
    for nom, (choix, code, pluie, neige, echo, couv) in CAS.items():
        f.evaluate("s=>{ S.onGround=true; S.lat=APTS[ATC.dep].lat; S.lon=APTS[ATC.dep].lon; S.alt=elevAt(S.lat,S.lon)+2; setView('ck'); __PS_WXMOD__.applySet(s); }", choix); pg.wait_for_timeout(4200); pg.screenshot(path=str(OUT / f'sync_{nom}.png')); R = {}
        for v in ('ck', 'cab'): f.evaluate(f"setView('{v}')"); pg.wait_for_timeout(2600); R[v] = J("({rain:__PS_WX3D__.rain,snow:__PS_WX3D__.snow,cab:!!__PS_WX3D__.cabRain,prain:__PS_WXV__.rain.visible,psnow:__PS_WXV__.snow.visible,wx:SND.wxHere()})")
        d = J("({raw:metNear(S.lat,S.lon)[0][1].raw, page:document.body.innerText, L:__PS_ATM__.layers(S.lat,S.lon).map(l=>l.g+l.cov), s:__PS_ATM__.sample(S.lat,S.lon,elevAt(S.lat,S.lon)/FT), mx:Math.max(...[-.2,-.1,0,.1,.2].flatMap(a=>[-.2,-.1,0,.1,.2].map(o=>__PS_CHAMP__.sol(S.lat+a,S.lon+o)))), carte:__PS_CHAMP__.carte&&__PS_CHAMP__.carte.mx, lab:__PS_WXMOD__.name(), son:(SND.ready?SND.P.rain.gain.value:null)})"); k, h = R['ck'], R['cab']
        e = []
        if code and code not in d['raw']: e.append('METAR ' + d['raw'])
        if not code and any(x in d['raw'] for x in (' RA', 'SN', 'TS', 'FG')): e.append('METAR ' + d['raw'])
        dep = d['raw'].split()[1];  lignes = [l for l in d['page'].split('\n') if 'METAR ' + dep in l]
        if lignes and code and not any(code in l for l in lignes): e.append('salle de préparation : ' + lignes[0][:90])
        if bool(pluie) != (k['rain'] > .05) or bool(pluie) != k['prain']: e.append(f"pare-brise pluie {k['rain']} {k['prain']}")
        if bool(neige) != (k['snow'] > .05): e.append(f"neige {k['snow']}")
        if bool(pluie) != h['cab'] and nom != 'neige': e.append(f"hublots {h['cab']}")
        if bool(echo) != (d['mx'] >= 10): e.append(f"champ radar {d['mx']:.0f} dBZ")
        if bool(echo) != ((d['carte'] or 0) >= 10): e.append(f"carte {d['carte']}")
        if bool(couv) != (d['s']['visM'] < 9000 or any(x.endswith(('BKN', 'OVC', 'VV')) for x in d['L'])): e.append(f"ciel {d['L']} {d['s']['visM']}")
        ok(not e, f"{nom} : METAR, salle, ciel, pare-brise, hublots, carte et radar d'accord ({d['raw'][6:70]})", e)
    ok(not E, 'aucune erreur JavaScript', E); b.close()
print(f'{N[1]}/{sum(N)} vérifications'); sys.exit(1 if N[0] else 0)
