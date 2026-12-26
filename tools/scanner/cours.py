#!/usr/bin/env python3
"""Cours développeur : extraits du VRAI code, reliés par des flèches (directive CODE SCANNER § 15 et 16, 19/12/2026).

Chaque bloc est copié depuis son fichier source au moment de la construction, avec ses numéros de ligne : rien n'est recopié à la main.
Un lien « observé » est prouvé : un même nom (fonction, route, champ) doit figurer dans les deux extraits, sinon la construction échoue.
Un lien « schéma » explique une idée sans appel direct entre les deux extraits ; il est affiché comme tel.
Lecture seule : cet outil n'écrit que backend/content/developpeur/cours.json.

  python3 tools/scanner/cours.py            construit le fichier
  python3 tools/scanner/cours.py --verifier échoue si le fichier ne correspond plus au code (CI)
"""
import json, pathlib, re, sys
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
from trajets import BLOCS, FAMILLES, TRAJETS
R = pathlib.Path(__file__).resolve().parents[2]; SORTIE = R / 'backend/content/developpeur/cours.json'
X = 'frontend/src/legacy-ext/'
LANG = {'.py': 'Python', '.ts': 'TypeScript', '.tsx': 'TypeScript + JSX (React)', '.php': 'PHP (Symfony)', '.html': 'JavaScript', '.jsx': 'JavaScript + JSX (React)', '.js': 'JavaScript', '.yaml': 'YAML (réglages Symfony)'}
# id : (titre, fichier, début de l'extrait, fin de l'extrait, fonction, rôle en une phrase)
B = {
 'page': ('La page Admin (React)', 'frontend/src/pages/Admin.tsx', '  useEffect(() => {\n    if (vue || !user || user.demo', '}, [user, vue]);', 'Admin', "Quand la page s'affiche, elle demande la liste des inscrits, puis la garde en mémoire avec setList : React redessine alors le tableau."),
 'api': ("Le guichet unique vers le serveur", 'frontend/src/auth.ts', "  eleves: () =>", "'admin/eleves'),", 'auth.eleves', "Une seule ligne décrit la demande : quelle adresse appeler et quelle forme aura la réponse."),
 'symfony': ('Le contrôleur (Symfony)', 'backend/src/Controller/AdminController.php', "    #[Route('/api/admin/eleves'", "\n    }", 'AdminController::eleves', "Symfony reçoit l'adresse, vérifie le rôle administrateur (security.yaml) et appelle cette fonction, qui répond en JSON."),
 'bdd': ('La question posée à la base', 'backend/src/Repository/UserRepository.php', '    public function inscrits()', '        ], $rows);', 'UserRepository::inscrits', "Doctrine traduit ces lignes en SQL : SELECT email, name, created_at. Trois colonnes, rien de plus."),
 'coord': ('Latitude et longitude → case de la carte', X + 'relief.ts', 'function merc(la, lo, z)', '* n]; }', 'merc', "La Terre est ronde, la carte est un carré découpé en cases. Cette formule (Mercator) donne le numéro de la case où l'on se trouve."),
 'tuile': ('Demander les cases autour de l\'avion', X + 'relief.ts', 'function charger(N, la, lo)', 'poser(N, J); }); })(i, j); }', 'charger', "L'avion est au milieu d'un damier de 3 × 3 cases. Quand il change de case, on en demande neuf nouvelles."),
 'lire': ('Image → altitudes', X + 'relief.ts', 'for (var i = 0; i < 65536; i++) h[i]', '- 32768);', 'tuile', "Chaque case est une image. Sa couleur cache une altitude : rouge × 256 + vert + bleu ÷ 256 − 32 768."),
 'relief': ('Altitude du sol en un point', X + 'relief.ts', 'function relief(la, lo)', '? 0 : b; }', 'relief', "Trois sources empilées : la grille embarquée (hors ligne), les sommets connus, puis le relief fin s'il est arrivé."),
 'sol': ('Hauteur au-dessus du sol', X + 'relief.ts', 'GEO.etat = function()', 'hauteurM: S.alt - h', '__PS_MONDE__.etat', "Altitude (au-dessus de la mer) moins terrain = hauteur (au-dessus du sol). Deux notions à ne jamais confondre."),
 'hublot': ('Le hublot découpé dans la paroi', X + 'hublots.ts', 'm.stencilWrite = true;', 'T.KeepStencilOp; return m; }', 'masque du hublot', "Comme un pochoir : la carte graphique marque les points du hublot, et la paroi n'est pas peinte à ces endroits. On voit donc le terrain derrière."),
 'vol': ('Pilote automatique : tenir une altitude', 'frontend/src/engine/flight.ts', 'const altE = AP.alt * FT', 'vsMax = (AP.vs || 1800) * FT / 60,', 'step', "Écart entre l'altitude demandée et l'altitude réelle (st.alt) : c'est lui qui décide de monter ou de descendre."),
 'oeil': ("L'observateur au sol regarde l'avion", X + 'vuesol.ts', 'var y = elevAt(SO.o.lat, SO.o.lon)', 'SO.d = D3;', 'caméra au sol', "Position verticale de l'œil par rapport à l'avion. Le dernier terme, d² ÷ 2R, est la courbure de la Terre."),
 'cache': ("L'avion est-il caché ?", X + 'vuesol.ts', 'if (M && M.obstacle(', "l\\'horizon';", 'raison du masquage', "On demande au monde si une montagne coupe la ligne entre l'œil et l'avion."),
 'obst': ('Suivre la ligne de vue', X + 'relief.ts', 'GEO.obstacle = function(a, b)', 'y = a[2] + (b[2] - a[2]) * t - x', '__PS_MONDE__.obstacle', "On avance pas à pas de l'œil vers l'avion, et on compare la hauteur de la ligne à celle du sol."),
 'pluie': ('La météo allume la pluie', X + 'meteo-vis.ts', 'rain.visible = rainA > 0.05;', '|| hail;', 'boucle des précipitations', "La météo donne une intensité. Au-dessus de 0,05, les gouttes sont dessinées."),
 'goutte': ('Chaque goutte est contrôlée', X + 'meteo-vis.ts', 'if (y < solY || abrite(x, y, z, x - vr.x', 'continue; }', 'boucle des gouttes', "Une goutte abritée est envoyée très loin sous la terre : elle existe encore, mais on ne la voit plus."),
 'abri': ("Suis-je à l'abri ?", X + 'meteo-vis.ts', 'function abrite(x, y, z, X, Y, Z)', 'roof.max.y; }', 'abrite', "Deux abris possibles : la coque de l'avion, ou le toit du bâtiment où l'on marche."),
 'coque': ('Le test du cylindre', X + 'meteo-vis.ts', 'function dansCoque(x, y, z, X, Y, Z)', '< HC.r2; }', 'dansCoque', "La cabine est comparée à un cylindre. Si le trait de la goutte passe plus près de l'axe que le rayon, elle traverserait la coque : refusée. On compare des carrés pour éviter une racine carrée."),
 'choix': ('Ton choix dans « Mon profil pilote »', 'frontend/src/pages/Profil.tsx', '<input type="radio" name="avatar"', 'maj({ avatar: k })} />', 'Profil', "Le personnage est un choix explicite. Le prénom ne décide jamais."),
 'pref': ('Enregistrer sur le compte', 'frontend/src/prefs.ts', "  async ecrire(k: CleP, data: unknown)", "return 'appareil'; }\n  }", 'prefs.ecrire', "D'abord sur l'appareil, puis sur le serveur si tu es connecté. Sans réseau, rien n'est perdu."),
 'lirep': ('Le simulateur relit le profil', X + 'profil.ts', 'try { parent.__PS_PREFS__ &&', 'catch (e) {}', 'chargement du profil', "Le simulateur vit dans une page à l'intérieur de la page. Il demande le profil à sa page parente."),
 'equip': ("Ton nom dans l'équipage", X + 'profil.ts', 'window.__PS_CREW__ = function(k)', 'return c; };', '__PS_CREW__', "La fonction d'origine donne l'équipage ; celle-ci y place ton nom, au rôle choisi. C'est le principe du décorateur."),
}
O, S = 'observé', 'schéma'
# (de, vers, statut, preuve, données transmises, mécanisme, explication)
C = [
 ('react', 'REACT → API → SYMFONY → BASE DE DONNÉES', "Le trajet d'une demande, du bouton jusqu'à la base, puis le retour. C'est la chaîne la plus courante du métier.", [
  ('page', 'api', O, 'eleves', 'aucune donnée envoyée ; en retour, une liste', "appel de fonction, réponse plus tard (promesse)", "La page ne connaît ni l'adresse ni le serveur. Elle dit seulement « donne-moi les élèves ». Le mot .then signifie : quand la réponse arrive, fais ceci."),
  ('api', 'symfony', O, 'admin/eleves', 'requête HTTP GET + cookie de session', 'réseau (HTTP)', "Les deux programmes sont sur deux ordinateurs différents. Leur seul point commun est ce texte : l'adresse. Si l'un la change sans l'autre, le lien casse : erreur 404."),
  ('symfony', 'bdd', O, 'inscrits', 'aucune ; en retour, un tableau PHP', 'appel de méthode (injection de dépendances)', "Le contrôleur ne parle pas à la base. Il demande à un spécialiste, le « repository ». Symfony le lui fournit tout seul, parce qu'il est écrit dans les paramètres."),
 ]),
 ('carte', 'CARTE → COORDONNÉES → TERRAIN 3D → HUBLOT', "Comment une latitude et une longitude deviennent la montagne que tu vois par le hublot.", [
  ('tuile', 'coord', O, 'merc(', 'latitude et longitude en degrés', 'appel de fonction', "Avant de demander une image, il faut savoir laquelle. La fonction rend deux nombres : colonne et ligne."),
  ('tuile', 'lire', S, None, 'numéro de case, puis image', "téléchargement, puis lecture des pixels", "Entre les deux, le navigateur télécharge l'image. Quand elle est là, on lit ses 65 536 points un par un."),
  ('lire', 'relief', S, None, '65 536 altitudes en mètres', 'tableau gardé en mémoire', "Les altitudes lues servent à la couche « fine » du relief. Sans connexion, cette couche manque et la grille embarquée suffit."),
  ('relief', 'hublot', S, None, 'forme du terrain', 'dessin par la carte graphique', "Aucun appel direct : le terrain est dessiné d'abord, puis la paroi avec un trou à l'endroit du hublot. Ton œil fait le lien."),
 ]),
 ('vol', 'MOTEUR DE VOL → ALTITUDE → VUE DU SOL', "Le même nombre, l'altitude, sert au pilote automatique, au calcul de hauteur et à la personne qui regarde du sol.", [
  ('vol', 'sol', S, None, "altitude en mètres", "état partagé (st.alt dans ce module, S.alt dans le simulateur)", "Le moteur change l'altitude, les autres la lisent. Un seul module écrit, beaucoup lisent : c'est ce qui évite les incohérences."),
  ('sol', 'oeil', O, 'S.alt', "altitude et position de l'avion", 'lecture du même état', "Les deux blocs lisent S.alt. Si chacun gardait sa copie, l'avion serait à deux endroits à la fois."),
  ('cache', 'obst', O, 'obstacle', "deux points : l'œil et l'avion", 'appel de fonction, réponse oui ou non', "La vue au sol ne sait rien des montagnes. Elle pose la question au module du monde, qui répond."),
 ]),
 ('pluie', 'MÉTÉO → PARTICULES → COLLISION VITRAGE', "Pourquoi il pleut sur la vitre, mais jamais dans la cabine.", [
  ('pluie', 'goutte', S, None, 'visible ou non, intensité', "même boucle, à chaque image", "Si la pluie est visible, la boucle passe sur chaque goutte, environ 60 fois par seconde."),
  ('goutte', 'abri', O, 'abrite(', 'deux points : début et fin du trait de pluie', 'appel de fonction, réponse vrai ou faux', "On teste un trait et non un point : une goutte rapide pourrait sinon sauter par-dessus la paroi entre deux images."),
  ('abri', 'coque', O, 'dansCoque(', 'les mêmes six nombres', 'appel de fonction', "Le signe || veut dire « ou ». Si la coque protège déjà, l'ordinateur ne teste même pas le toit."),
 ]),
 ('profil', 'COMPTE → PROFIL → AVATAR → ÉQUIPAGE', "Comment ton choix arrive jusqu'au siège du pilote.", [
  ('choix', 'pref', S, None, 'nom, personnage, rôle', "bouton Enregistrer", "Le formulaire garde ton choix en mémoire. Il n'est écrit qu'au moment où tu enregistres."),
  ('pref', 'lirep', S, None, 'le profil, en texte JSON', "stockage, puis relecture", "L'un écrit, l'autre lit plus tard, parfois un autre jour. Le compte sert de boîte aux lettres."),
  ('lirep', 'equip', S, None, 'P.d, le profil chargé', 'variable partagée du module', "La fonction pose(d) range le profil dans P.d ; celle-ci le relit à chaque fois qu'on demande l'équipage."),
 ]),
]
B.update(BLOCS)
def extrait(i):
    titre, f, de, a, fn, role = B[i]; s = (R / f).read_text(encoding='utf-8'); n = s.count(de)
    assert n == 1, f'{i} : début trouvé {n} fois dans {f} : {de!r}'
    x = s.index(de); y = s.index(a, x) + len(a); deb = x + len(de) - len(de.lstrip('\n')); code = s[deb:y]
    vide = min((len(l) - len(l.lstrip()) for l in code.split('\n') if l.strip()), default=0); ld = s.rfind('\n', 0, deb) + 1
    return {'titre': titre, 'fichier': f, 'langage': LANG[pathlib.Path(f).suffix], 'de': s.count('\n', 0, deb) + 1, 'a': s.count('\n', 0, y) + 1, 'fonction': fn, 'role': role, 'partiel': bool(s[ld:deb].strip()) or s[y:y + 1] not in ('\n', ''), 'code': '\n'.join(l[vide:] if l[:vide].strip() == '' else l for l in code.split('\n'))}
def adresses():
    """Toutes les adresses du site, lues dans le routeur : une page ajoutée sans trajet fait échouer la construction."""
    a = (R / 'frontend/src/App.tsx').read_text(encoding='utf-8'); r = set(re.findall(r"\{ path: '([^']*)', label", a))
    h = a[a.index('const HIDDEN'):a.index('\n};', a.index('const HIDDEN'))]; r |= set(re.findall(r"^  '?([a-z-]+)'?: \(", h, re.M))
    c = (R / 'frontend/src/pages/Courses.tsx').read_text(encoding='utf-8'); r |= {'cours/' + x for x in re.findall(r"part === '([a-z]+)'", c)}
    return r | {'cours/' + x for x in re.findall(r'(\w+):', c[c.index('const WP:'):].split('= {', 1)[1].split('}', 1)[0])}
def trajets(blocs):
    T = []; vues = [x for t in TRAJETS for x in t[7]]; mods = [x for t in TRAJETS for x in t[8]]; reels = {p.stem for p in (R / X).glob('*.ts')}
    assert len(vues) == len(set(vues)) and len(mods) == len(set(mods)), 'adresse ou module dans deux trajets : ' + str([x for x in vues + mods if (vues + mods).count(x) > 1])
    manque = adresses() - set(vues); assert not manque, f'adresses sans trajet : {sorted(manque)}'
    assert set(mods) == reels, f'modules sans trajet : {sorted(reels - set(mods))} ; modules inconnus : {sorted(set(mods) - reels)}'
    for tid, fam, titre, zones, ecran, avant, apres, routes, modules, intro, etapes in TRAJETS:
        assert (etapes[0][0], etapes[0][1]) == ('P', 'E') and etapes[-1][1] == 'E', f'{tid} : commence par P → E et finit sur E'
        L = []
        for n, (de, vers, bloc, quoi, texte, preuve) in enumerate(etapes):
            assert n == 0 or de == etapes[n - 1][1], f'{tid}, étape {n + 1} : part de {de}, la précédente finit sur {etapes[n - 1][1]}'
            assert all(z in zones or z in 'PE' for z in (de, vers)), f'{tid}, étape {n + 1} : zone sans nom'
            assert preuve is None or n and bloc != etapes[n - 1][2] and len(preuve) > 2 and all(re.search(r'(?<!\w)' + re.escape(preuve) + r'(?!\w)', blocs[b]['code']) for b in (bloc, etapes[n - 1][2])), f'{tid}, étape {n + 1} : « {preuve} » absent d\'un des deux extraits'
            L.append({'de': de, 'vers': vers, 'bloc': bloc, 'quoi': quoi, 'texte': texte, 'preuve': preuve})
        T.append({'id': tid, 'famille': fam, 'titre': titre, 'zones': zones, 'ecran': ecran, 'avant': avant, 'apres': apres, 'adresses': routes, 'modules': modules, 'intro': intro, 'etapes': L})
    return T
def construire():
    blocs = {i: extrait(i) for i in B}; chaines = []
    for cid, titre, intro, liens in C:
        L = []
        for de, vers, statut, preuve, donnees, meca, expl in liens:
            if statut == O: assert all(preuve in blocs[k]['code'] for k in (de, vers)), f'lien {de} → {vers} annoncé observé, mais « {preuve} » ne figure pas dans les deux extraits'
            else: assert preuve is None
            L.append({'de': de, 'vers': vers, 'statut': statut, 'preuve': preuve, 'donnees': donnees, 'mecanisme': meca, 'explication': expl})
        chaines.append({'id': cid, 'titre': titre, 'intro': intro, 'liens': L})
    return json.dumps({'blocs': blocs, 'chaines': chaines, 'familles': [{'id': a, 'titre': b} for a, b in FAMILLES], 'trajets': trajets(blocs)}, ensure_ascii=False, indent=1) + '\n'
if __name__ == '__main__':
    t = construire()
    if '--verifier' in sys.argv:
        if not SORTIE.exists() or SORTIE.read_text(encoding='utf-8') != t: sys.exit('Cours développeur dépassé par le code : lancer python3 tools/scanner/cours.py')
        print('cours développeur à jour')
    else: SORTIE.write_text(t, encoding='utf-8'); d = json.loads(t); L = [l for c in d['chaines'] for l in c['liens']]; print(len(d['blocs']), 'blocs,', len(d['chaines']), 'chaînes,', len(L), 'liens dont', sum(l['statut'] == O for l in L), 'observés ;', len(d['trajets']), 'trajets,', sum(len(t['etapes']) for t in d['trajets']), 'étapes,', sum(len(t['adresses']) for t in d['trajets']), 'adresses et', sum(len(t['modules']) for t in d['trajets']), 'modules couverts')
