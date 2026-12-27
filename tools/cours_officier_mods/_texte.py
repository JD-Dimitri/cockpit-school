"""Chapitres rédigés en texte simple (27/12/2026) : un fichier .txt par matière dans chapitres/, converti en HTML du Cours V.

# id | titre           nouveau chapitre
## titre               section
! titre :: texte       définition ou théorème (encadré)
> titre :: texte       « Dans la vraie vie »
= formule              formule centrée
- texte                liste
| a | b                tableau (1re ligne : en-têtes)
@3 énoncé => corrigé   exercice corrigé, niveau 1 à 5 (¶ : nouveau paragraphe)
? q | juste | faux | faux | faux | pourquoi
~ légende ; xmin xmax ymin ymax ; nom des x ; nom des y ; formule :: nom ; …   courbe calculée
```                    bloc de programme (exécuté par le test si « ```python »)
%chk expression        calcul vérifié à la fabrication (erreur si faux)
%src m1 m2 …           programmes officiels suivis
x^2, x^{n+1}, x_0, x_{n+1} : exposants et indices ; **gras** ; `code`."""
import html, math, pathlib, re
from _aide import ex, vv, defn, fig, T, q
BO = 'https://cache.media.education.gouv.fr/file/'
SRC = {
    'm1': ('Programme de mathématiques, première année MPSI (Bulletin officiel spécial n° 1 du 11 février 2021)', BO + 'SPE1-MEN-MESRI-4-2-2021/64/8/spe779_annexe_1373648.pdf'),
    'm2': ('Programme de mathématiques, seconde année MP (Bulletin officiel n° 31 du 26 août 2021)', BO + '31/08/5/ensecsup702_annexes_1417085.pdf'),
    'p1': ('Programmes de première année PCSI : physique, chimie, sciences de l\'ingénieur (Bulletin officiel spécial n° 1 du 11 février 2021)', BO + 'SPE1-MEN-MESRI-4-2-2021/65/0/spe780_annexe_1373650.pdf'),
    'psi': ('Programme de physique-chimie, seconde année PSI (ministère de l\'Enseignement supérieur, 2021)', 'https://agreg.phys.ens.fr/documents/Programmes/CPGE2_PSI.pdf'),
    'pc': ('Programme de physique, seconde année PC (ministère de l\'Enseignement supérieur, 2021)', 'https://agreg.phys.ens.fr/documents/Programmes/CPGE2_PC_physique.pdf'),
    'info': ('Programme d\'informatique de tronc commun (arrêté du 5 janvier 2021)', 'https://www.education.gouv.fr/bo/21/Special1/ESRS2035774A.htm'),
    'eae': ('Notice 2026 du concours sur épreuves, École de l\'air et de l\'espace', 'https://www.ecole-air-espace.fr/wp-content/uploads/2025/12/20251204_NP_DRHAAE-SDEF__notice-ce-eae-cpge-mp-mpi-pc-psi-2026.pdf'),
}
ENV = {k: getattr(math, k) for k in dir(math) if k[0] != '_'} | {'abs': abs, 'min': min, 'max': max, 'sum': sum, 'range': range, 'round': round, 'comb': math.comb, 'complex': complex}
MOT = r'(?:\{([^}]*)\}|(max|min|paroi|fluide|N[12](?!\d)|[−-]?\d+|[−-]?[A-Za-zα-ωΑ-Ω∞*°′]|[+−]))'   # un nombre, une lettre, ou un mot de la liste


HAUT = dict(zip('0123456789+−-=()abcdefghijklmnoprstuvwxyzαβγθ', '⁰¹²³⁴⁵⁶⁷⁸⁹⁺⁻⁻⁼⁽⁾ᵃᵇᶜᵈᵉᶠᵍʰⁱʲᵏˡᵐⁿᵒᵖʳˢᵗᵘᵛʷˣʸᶻᵅᵝᵞᶿ'))
BAS = dict(zip('0123456789+−-=()aehijklmnoprstuvxβγρφχ', '₀₁₂₃₄₅₆₇₈₉₊₋₋₌₍₎ₐₑₕᵢⱼₖₗₘₙₒₚᵣₛₜᵤᵥₓᵦᵧᵨᵩᵪ'))


def uni(s):
    """Exposants et indices en caractères (questions, légendes : pas de balises)."""
    def f(T, sinon):
        def g(m):
            x = m[1] if m[1] is not None else m[2]
            return ''.join(T[c] for c in x) if all(c in T for c in x) else sinon(x)
        return g
    s = re.sub(r'\^' + MOT, f(HAUT, lambda x: '^(' + x + ')'), s)
    s = re.sub(r'(?<=\S)_' + MOT, f(BAS, lambda x: x), s)
    return s.replace('**', '').replace('`', '')


def ligne(s):
    codes = []
    s = re.sub(r'`([^`]+)`', lambda m: codes.append(m[1]) or f'\0{len(codes) - 1}\0', s)
    s = html.escape(s, quote=False)
    for _ in range(2):
        s = re.sub(r'\^' + MOT, lambda m: f'<sup>{m[1] if m[1] is not None else m[2]}</sup>', s)
        s = re.sub(r'(?<!id)(?<!date)_' + MOT, lambda m: f'<sub>{m[1] if m[1] is not None else m[2]}</sub>', s)
    s = re.sub(r'\*\*(.+?)\*\*', r'<b>\1</b>', s)
    return re.sub('\0(\\d+)\0', lambda m: f'<code>{html.escape(codes[int(m[1])], quote=False)}</code>', s)


def paras(s):
    return ''.join(f'<p>{ligne(x.strip())}</p>' for x in s.split('¶'))


def courbe(s):
    leg, bornes, nx, ny, *F = [x.strip() for x in s.split(' ; ')]
    x0, x1, y0, y1 = map(float, bornes.replace('−', '-').split()); L, H, g = 520, 280, 50
    X = lambda x: g + (x - x0) / (x1 - x0) * (L - g - 20); Y = lambda y: H - 36 - (y - y0) / (y1 - y0) * (H - 60)
    pas = lambda a, b: next(k * 10 ** math.floor(math.log10((b - a) / 5)) for k in (1, 2, 5, 10) if (b - a) / (k * 10 ** math.floor(math.log10((b - a) / 5))) <= 6)
    o = []
    for a, b, h in ((x0, x1, 1), (y0, y1, 0)):
        p = pas(a, b); v = math.ceil(a / p) * p
        while v <= b + 1e-9:
            t = f'{v:.6g}'.replace('.', ',').replace('-', '−')
            o.append((f'<line x1="{X(v):.1f}" y1="{Y(y0):.1f}" x2="{X(v):.1f}" y2="{Y(y1):.1f}" stroke-width="1" opacity=".18"/>' + T(round(X(v), 1), H - 20, t, 'middle', 12)) if h else
                     (f'<line x1="{X(x0):.1f}" y1="{Y(v):.1f}" x2="{X(x1):.1f}" y2="{Y(v):.1f}" stroke-width="1" opacity=".18"/>' + T(g - 6, round(Y(v) + 4, 1), t, 'end', 12))); v += p
    ax = Y(max(y0, min(0, y1))); o.append(f'<line x1="{X(x0):.1f}" y1="{ax:.1f}" x2="{X(x1):.1f}" y2="{ax:.1f}"/><line x1="{g}" y1="{Y(y0):.1f}" x2="{g}" y2="{Y(y1):.1f}"/>' + T(L - 18, H - 5, html.escape(nx), 'end', 13) + T(6, 15, html.escape(ny), 'start', 13))
    for i, f in enumerate(F):
        ex_, nom = [x.strip() for x in f.split('::')]; pts, seg = [], []
        for k in range(401):
            x = x0 + (x1 - x0) * k / 400
            try: y = eval(ex_, ENV, {'x': x}); ok = y0 - 1e-9 <= y <= y1 + 1e-9
            except (ValueError, ZeroDivisionError, OverflowError): ok = False
            if ok: seg.append((X(x), Y(y)))
            elif seg: pts.append(seg); seg = []
        if seg: pts.append(seg)
        assert pts, 'courbe vide : ' + ex_
        d = ' '.join('M' + ' L'.join(f'{a:.1f},{b:.1f}' for a, b in s_[::1 if len(s_) < 5 else 3] + s_[-1:]) for s_ in pts); tir = ['', ' stroke-dasharray="8 5"', ' stroke-dasharray="2 5"', ' stroke-dasharray="12 4 2 4"'][i]
        o.append(f'<path d="{d}" stroke-width="2.5"{tir}/>' + (f'<line x1="{L - 172}" y1="{30 + 19 * i}" x2="{L - 140}" y2="{30 + 19 * i}" stroke-width="2.5"{tir}/>' + T(L - 134, 34 + 19 * i, html.escape(nom), 'start', 13) if len(F) > 1 else ''))
    return fig(''.join(o), html.escape(uni(leg), quote=True), L, H)


def lire(nom):
    """Chapitres d'une matière, dans l'ordre du fichier."""
    t = (pathlib.Path(__file__).parent / 'chapitres' / (nom + '.txt')).read_text(encoding='utf-8'); mods = []; M = None; liste = tab = code = None; ne = 0
    def clore():
        nonlocal liste, tab
        if liste: M['h'] += '<ul>' + ''.join(f'<li>{ligne(x)}</li>' for x in liste) + '</ul>\n'; liste = None
        if tab: M['h'] += '<div class="tabl"><table>' + ''.join('<tr>' + ''.join(f'<{"td" if i else "th"}>{ligne(c)}</{"td" if i else "th"}>' for c in r) + '</tr>' for i, r in enumerate(tab)) + '</table></div>\n'; tab = None
    for no, l in enumerate(t.split('\n'), 1):
        if code is not None:
            if l.startswith('```'): M['h'] += '<pre class="code"><code>' + html.escape('\n'.join(code), quote=False) + '</code></pre>\n'; code = None
            else: code.append(l)
            continue
        if l.startswith('- '): (liste := liste or []).append(l[2:]); continue
        if l.startswith('| '):
            if liste: clore()
            (tab := tab or []).append([x.strip() for x in l.strip('| ').split(' | ')]); continue
        if M: clore()
        k, r = l[:1], l[1:].strip()
        try:
            if not l.strip(): pass
            elif l.startswith('```'): code = []
            elif l.startswith('## '): M['ns'] += 1; M['h'] += f'<h3>{M["ns"]}. {ligne(l[3:])}</h3>\n'
            elif k == '#': i, ti = r.split(' | '); M = {'id': i, 't': uni(ti), 'h': '', 'quiz': [], 'ns': 0, 'x': [], 's': []}; mods.append(M)
            elif k == '!': a, b = r.split(' :: '); M['h'] += defn(ligne(a), paras(b)) + '\n'
            elif k == '>': a, b = r.split(' :: '); M['h'] += vv(ligne(a), paras(b)) + '\n'
            elif k == '=': M['h'] += f'<p class="formule">{ligne(r)}</p>\n'
            elif k == '~': M['h'] += courbe(r) + '\n'
            elif k == '@': a, b = r[1:].split(' => '); M['x'].append(ex(len(M['x']) + 1, int(r[0]), paras(a.strip()), paras(b)))
            elif k == '?': a, *o, w = [x.strip() for x in r.split(' | ')]; assert len(o) == 4 and len(set(o)) == 4; M['quiz'].append(q(uni(a), [uni(x) for x in o], 0, uni(w)))
            elif l.startswith('%chk '): assert eval(l[5:], ENV), 'calcul faux : ' + l[5:]
            elif l.startswith('%src '): M['s'] = l[5:].split()
            else: M['h'] += f'<p>{ligne(l)}</p>\n'
        except Exception as e: raise SystemExit(f'{nom}.txt ligne {no} : {e!r}\n{l[:200]}')
    clore()
    for M in mods:
        assert len(M['x']) >= 4 and len(M['quiz']) >= 5 and M['s'], (M['id'], len(M['x']), len(M['quiz']), M['s'])
        M['h'] += '<h3>Exercices corrigés</h3>\n' + '\n'.join(M.pop('x')) + '\n<h3>Sources officielles</h3><ul>' + ''.join(f'<li><a href="{SRC[s][1]}" target="_blank" rel="noopener noreferrer">{SRC[s][0]}</a></li>' for s in M.pop('s')) + '</ul><p><small>Texte, exemples et exercices rédigés pour ce projet. Les valeurs d\'avion sont des ordres de grandeur [ESTIMÉ], sauf mention.</small></p>'; M.pop('ns')
    return mods
