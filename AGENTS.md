# AGENTS.md — COCKPIT SCHOOL – PLANE SIMULATOR

Règles pour tout assistant ou développeur qui intervient sur ce dépôt. Elles reprennent les instructions permanentes de l'auteur (JD Dimitri) et J3DS AI SYNC. En cas de conflit, la dernière consigne écrite de l'auteur l'emporte.

## Commencer
1. Lire ce fichier, puis `BILAN_BASCULE_HORS_LIMITE.md`, puis `docs/pro/PRO.md` et les directives `docs/pro/GO_PRO_*.md`.
2. `git fetch`, `git status`, branche active, dernier commit distant, divergences, derniers résultats GitHub Actions.
3. Comparer avant de modifier. Ne jamais supposer que sa copie est la plus récente, ni refaire ce qui existe.

GitHub est la source de vérité. Plusieurs assistants travaillent sur ce projet : **un seul à la fois**.

## Branches
- Développement PRO : `pro/fondations-pedagogie`. Commits et push incrémentaux autorisés par l'auteur après chaque ensemble cohérent et testé.
- `realistic-3d-immersion` : gelée pour les nouvelles fonctions 3D.
- `main` : intouchable sans accord.

## Interdit sans accord explicite de l'auteur
Fusion dans `main` ; déploiement ou migration en production ; suppression de données, de dépôts, de branches ou de fonctionnalités ; force push ; réécriture de l'historique ; modification des secrets ; toute opération destructive ; abonnement payant ; import de nouveaux modèles d'aéronefs ou humains.

## Toujours
- Aucun secret ni donnée personnelle dans le dépôt ; aucune photographie d'utilisateur.
- Ne pas falsifier l'auteur des commits. Aucune mention attribuant le travail à un assistant dans les fichiers ou l'historique, hors obligation légale.
- Un test n'est « réussi » que s'il a été exécuté jusqu'au bout. Un test interrompu est noté interrompu.
- Ne jamais désactiver, alléger ou modifier un test seulement pour le rendre vert. S'il est faux, écrire pourquoi.
- Distinguer : implémenté, testé, validé, synchronisé, déployé ; validation automatique et validation humaine.
- Une fonction générique est vérifiée sur tous les aéronefs et parcours concernés.
- Un seul moteur par domaine : pas de second moteur météo, audio ou physique.
- Données : statuts [OFFICIEL], [RÉFÉRENCÉ], [OBSERVÉ], [CALCULÉ], [ESTIMÉ], [SIMULÉ]. Ne jamais inventer une valeur. Outil pédagogique, sans prétention de certification.
- Textes de l'interface : français d'origine, traduits dans les six autres langues (`frontend/src/tr/*.json`, `i18n.ts`).

## Décisions de l'auteur à respecter
- **Admin** : gérer le site (maintenance, plus tard). Des élèves, il ne voit que l'e-mail, le prénom et la date d'inscription. Il ne contrôle pas leur travail.
- **Admin → Documentation** (24/12/2026) : « Comment ce projet a été réalisé ? » et Cours développeur (blocs de code reliés par des flèches), réservés aux administrateurs.
- **Cours** : cours d'aviation seulement.
- **Personnages** (24/12/2026) : on monte et on descend par de vrais appuis (escalier, marchepied, échelle), jambes visibles, porte réellement ouverte ; la poignée de la valise est toujours dans la main ; chaque bruit de pas part d'un pied qui se pose. Vaut pour tous les parcours et tous les aéronefs (`tests/e2e_acces_bord.py`).
- **Mode automatique** : tout se valide sans intervention. Contrôle visuel : 30 s par point, pause possible.
- **Dialogues** : jamais deux fois le même dans un vol ; une voix n'est jamais coupée en pleine phrase, sauf arrêt voulu ou annonce urgente.
- **Retour** : bouton « ← Retour » sur toutes les pages, sauf l'accueil.
- **Modèles 3D (20/12/2026)** : import de modèles d'aéronefs et de personnages autorisé s'ils sont sous licence libre (CC0, CC-BY ou compatible), sans achat ; provenance et licence notées dans `docs/pro/LICENCES_MODELES_3D.md`. Registre du lot correctif n°02 : `docs/pro/OBS_REGISTRE.md`.
- Expressions faciales : développement arrêté. `tests/capture_interieurs.py` : en attente, ne pas lancer.

## Contrôle visuel automatisé (permanent, 23/12/2026)
Directives : `docs/pro/GO_VISUAL_QA_AUTOMATION_PRODUCTION_TOTAL.md`, `docs/pro/GO_VISUAL_SHARPNESS_TOTAL.md`.
- Après toute modification visible : lancer `python3 tools/visual_qa/run.py --themes <thèmes touchés>` (contrôle incrémental) ; avant une livraison majeure : `--all` (contrôle intégral).
- Trois captures minimum par thème (un thème = une page ou une vue : cours maths, cockpit A320, cabine 777…). L'inventaire est `tools/visual_qa/themes.json` : toute nouvelle page ou vue y est ajoutée.
- Le script produit une galerie HTML et, si une référence existe, une comparaison AVANT/APRÈS avec écart de pixels. Remettre la galerie à l'auteur à la fin du cycle, sans attendre qu'il la demande.
- Une comparaison de pixels ne valide pas le réalisme : la validation humaine reste nécessaire pour la 3D.
- Netteté : aucun filtre de netteté artificiel ; les flous ne sont admis que pour la météo, l'optique ou une transition demandée. Réglages graphiques centralisés (`window.__PS_GFX__`).

## Préparation à la production et cockpits 3D (permanent, 23/12/2026)
Directives : `docs/pro/GO_PRA_TOTAL.md`, `docs/pro/GO_COCKPIT_3D_REALISM_TOTAL.md`. Suivi : `docs/pra/PRA_MASTER.md`, registre `docs/pra/PRA_ISSUES_REGISTER.md` (P0 à P4).
- Nommage officiel : DIRECTIVE J3DS — UPS, SEC, VQA, I18N, SEO, PERF, A11Y, DATA, SCI, ASSET, OBS, DRP, DOD. Plus de préfixe JUPS (identifiants UPS-001 à UPS-093, `standards/ups/`).
- Langues exigées : 10 (fr, en, de, it, es, zh, ja, ko, hi, ar). Une traduction automatique non relue n'est pas une validation.
- Sécurité : `tools/ups/verify.py`, `npm audit`, `composer audit`, CodeQL et Gitleaks tournent en CI ; ne jamais afficher la valeur d'un secret.
- Toute scène 3D réaliste (cockpit, cabine, personnages, aéroport) est jugée sur le contenu des captures, pas sur leur existence : écrans absents, planche vide ou formes simplifiées = non conforme. Revue humaine requise pour valider.
- GO_REALISTIC_SHAPES (`docs/pro/GO_REALISTIC_SHAPES.md`) : en mode réaliste, plus de boîtes, cylindres ou sphères comme forme finale d'un objet qui n'a pas cette forme (sauf collisions invisibles). Correction par la cause racine, étendue à tous les personnages, appareils et parcours ; test de non-régression pour chaque défaut récurrent (ex. `tests/e2e_poignets.py`).
- GO_AIRCRAFT_SCIENTIFIC_MODELING (`docs/pro/GO_AIRCRAFT_SCIENTIFIC_MODELING.md`), pour tout aéronef existant ou nouveau : partir de l'appareil réel (variante, documents constructeur, photos sous licence), nomenclature Aéronef → Systèmes → Équipements → Composants, reconstruction 3D d'après références, comportement physique documenté, registre `docs/pro/REGISTRE_CONFORMITE_AERONEFS.md`, comparaison AVANT / PHOTO RÉELLE / APRÈS. Photothèque : `docs/references/PHOTOTHEQUE.md` (crédits et licences obligatoires). Une image générée n'est jamais une preuve de géométrie.
- Inventaires et pourcentages : calculés par outil (`tools/pra/inventory.py`), jamais estimés à la main.

## DIRECTIVE J3DS — GEN (généralisation, permanente, 23/12/2026)
Texte : `docs/pro/GO_GEN.md`. Un exemple illustre une exigence, il n'en limite pas le périmètre. Pour toute consigne : objectif général → catégories concernées → recensement de tous les éléments → application à 100 % des éléments concernés, adaptée à chacun → contrôle d'exhaustivité (tests, rendus, registres). Les exceptions et cas non applicables sont documentés ; une restriction explicite de l'auteur reste prioritaire. Une réussite sur un seul exemple ne valide pas l'exigence générale. S'applique aux demandes passées encore ouvertes, actuelles et futures, et aux autres projets J3DS (UPS).

## SIGLES (demande de l'auteur, 28/12/2026 14:43)

Tout sigle écrit dans une page ou dans le simulateur est souligné, cliquable et défini. En ajoutant un texte, ajouter la définition de chaque sigle nouveau dans `frontend/src/sigles-plus.ts` (une ligne : `SIGLE|nom complet|explication simple`) : le soulignement, la boîte, la liste de la page et le glossaire suivent seuls. Contrôle : `tests/sigles.mjs` et `tests/e2e_sigles.py`.

## RÈGLE « 10/1_proj_exc_chs_spec » (permanente, 28/12/2026)
Une demande ou une modification faite à propos d'un appareil ou d'un vol s'applique à **tous** les vols, à **tous** les appareils et au projet lui-même, sauf les choses spécifiques à un aéronef ou à un vol.
Pour chaque demande : recenser les appareils et les vols concernés (`__PS_AERO__.vols(ac)`, scénarios compris), appliquer partout, puis contrôler par un essai qui les énumère tous (exemple : `tests/e2e_retour_tous.py`). Un essai réussi sur un seul appareil ne suffit pas. Chaque exception est écrite dans le bilan avec sa raison.

## DIRECTIVE J3DS — ANTI-VOID (AV) (permanente, 23/12/2026)
Texte : `docs/pro/GO_ANTI_VOID_TOTAL.md`. Aucun trou, jour, ouverture ou discontinuité qui ne corresponde pas à la réalité (planche/fuselage, pare-brise/planche, parois, sols, plafonds, faces manquantes, objets flottants, transparences involontaires, personnages). Corriger la cause géométrique, jamais masquer par une plaque générique ou une texture ; ne pas combler un vrai dégagement (allées, débattements, vitrages, jeux). Contrôles automatiques de continuité + revue humaine ; critère d'acceptation de toute nouvelle modélisation (GEN : toutes les scènes).

## Commandes
```
cd frontend && npm install && node build.mjs          # compile dans frontend/dist
python3 -m http.server 8766 --directory frontend/dist # serveur local des tests
python3 tests/e2e_<suite>.py                          # une suite, seule : la 3D logicielle est lente
python3 tools/standalone.py SORTIE.html --three <three.min.js r128> --profil "Dimitri:m"
cd backend && composer install && php bin/phpunit     # serveur (exécuté aussi par la CI)
```

## Finir
Mettre à jour `BILAN_BASCULE_HORS_LIMITE.md`, contrôler l'absence de secrets, committer, pousser, vérifier le commit distant et la CI. Sauvegarder tôt, avant toute limite de session (format `REINIT. = JJ/MM/AAAA à HH:mm`, Europe/Paris, jamais inventé).

Terminer chaque intervention par **F → TF → RF → BIL → JP → JPGLOB**, sans pourcentage gonflé.

## Références par appareil et équipages (auteur, 27/12/2026 07:57)
- **Un poste se modèle uniquement d'après des images de l'appareil lui-même.** Ne jamais prendre un autre avion pour modèle. L'auteur fournit les images d'origine des autres postes : les attendre pour les éléments non sourcés.
- À reprendre pour cette raison : plafonnier de l'A350 (`poste350.ts`), plafonnier et largeur du poste de l'A330neo (`poste330.ts`), dérivés de l'A320.
- Équipages et personnages dans **tous** les appareils et bâtiments, avec la même qualité que ceux déjà faits : porte-avions, U-2 (combinaison pressurisée complète), Concorde (deux pilotes, mécanicien navigant, équipage de cabine).
- Vocabulaire visible en français : « Histoire de l'aviation », jamais « History ».
