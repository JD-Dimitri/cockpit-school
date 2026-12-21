"""Aides de rédaction du Cours V : exercices corrigés, encadrés, schémas SVG, questions de QCM."""
NIV = {1: '★ Découverte', 2: '★★ Application', 3: '★★★ Approfondissement', 4: '★★★★ Niveau concours', 5: '★★★★★ Défi'}


def ex(n, niv, enonce, corr):
    """Exercice numéroté, niveau 1 à 5, correction dépliable."""
    return (f'<div class="ex"><p><b>Exercice {n} · {NIV[niv]}</b></p>{enonce}'
            f'<details><summary>Voir la correction</summary><div class="corr">{corr}</div></details></div>')


def vv(titre, html):
    """Encadré « Dans la vraie vie » : cas concret d'utilisation."""
    return f'<div class="vv"><p><b>Dans la vraie vie · {titre}</b></p>{html}</div>'


def defn(titre, html):
    """Encadré de définition ou de théorème à retenir."""
    return f'<div class="def"><p><b>{titre}</b></p>{html}</div>'


def fig(svg, legende, w=520, h=260):
    """Schéma : SVG en traits de la couleur du texte, légende en dessous."""
    return (f'<figure class="sch"><svg viewBox="0 0 {w} {h}" role="img" aria-label="{legende}" '
            f'style="max-width:{w}px;width:100%" fill="none" stroke="currentColor" stroke-width="2" '
            f'font-family="Inter,system-ui,sans-serif" font-size="14">{svg}</svg><figcaption>{legende}</figcaption></figure>')


def T(x, y, t, a='start', s=None):
    """Texte dans un schéma."""
    return f'<text x="{x}" y="{y}" fill="currentColor" stroke="none" text-anchor="{a}"{f" font-size=\"{s}\"" if s else ""}>{t}</text>'


def fl(x1, y1, x2, y2, c='currentColor'):
    """Flèche (vecteur) dans un schéma."""
    import math
    a = math.atan2(y2 - y1, x2 - x1)
    p1 = (x2 - 10 * math.cos(a - 0.4), y2 - 10 * math.sin(a - 0.4))
    p2 = (x2 - 10 * math.cos(a + 0.4), y2 - 10 * math.sin(a + 0.4))
    return (f'<line x1="{x1}" y1="{y1}" x2="{x2}" y2="{y2}" stroke="{c}"/>'
            f'<path d="M{p1[0]:.1f},{p1[1]:.1f} L{x2},{y2} L{p2[0]:.1f},{p2[1]:.1f}" stroke="{c}"/>')


def q(question, options, c, why):
    """Question de QCM : c = indice de la bonne réponse."""
    return {'q': question, 'o': options, 'c': c, 'why': why}
