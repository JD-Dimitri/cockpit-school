# Consigne permanente : structure de tous les cours

**Décision de l'auteur, 31/12/2026, 09:37.** Vaut pour tous les cours, sans exception : maths, physique, météorologie, médecine, géologie, réglementation, communications, histoire, etc.
Repères : **[DEMANDÉ]** par l'auteur ; **[PROPOSÉ]** à valider par lui, à ne pas appliquer avant.

## 1. Les six parties de chaque chapitre [DEMANDÉ]

1. **Cours.**
2. **Applications au pilote** : plusieurs exemples concrets liés au cours. Modèle : le wronskien, relié aux oscillations d'un avion après une rafale.
3. **Exemples résolus**, avec énoncé, résolution et explication détaillée, en quatre niveaux : ★ facile, ★★ moyen, ★★★ difficile, ★★★★ très difficile.
4. **Exercices** : énoncés seuls.
5. **Correction**, protégée par le parcours du point 2.
6. **Rapport de l'élève**, dans son espace personnel.

Matières sans calcul (médecine, histoire, réglementation) : les exercices sont des situations à analyser ou des décisions à prendre [PROPOSÉ].

## 2. Ouvrir une correction [DEMANDÉ]

La correction ne s'ouvre jamais d'un seul clic.

1. Clic sur « Correction > montrer ».
2. « Êtes-vous certain·e de vouloir regarder la correction ? Ou préférez-vous continuer la réflexion et tenter de trouver la ou les réponses ? » : **oui / non**.
3. **Oui ou non : même parcours.** « Faites un dernier essai, essayez de résoudre cet exercice ! », avec le cadre « Écrivez ce qui vous bloque ».
4. Compte à rebours de **10 minutes**, avec le bouton « Rallonger la réflexion de 10 minutes ».
5. Après **20 minutes**, deux boutons :
   - « Je veux la correction » : elle s'ouvre ;
   - « Je vais continuer » : 5 minutes de plus, avec compte à rebours.
6. À la fin de ces 5 minutes, **STOP** : « Mieux vaut revoir ce ou ces points. Il ne faut pas passer davantage de temps sur ce sujet, mais approfondir les notions liées. » Les notions sont listées avec leur lien.
7. Le cadre reste ouvert : « Ajoutez ce que vous voulez. Cockpit School en tiendra compte : un cours, des explications ou d'autres exercices seront ajoutés. »

Les réponses servent à personnaliser les exercices et les cours suivants.

### Points à trancher [PROPOSÉ]

| Question | Proposition |
|---|---|
| L'élève ne prolonge pas après 10 minutes | la correction reste fermée jusqu'à 20 minutes, il peut quitter et revenir |
| Il quitte la page | le temps est gardé et le compte reprend au retour |
| Après le STOP | la correction devient lisible, avec les notions à revoir |
| L'élève trouve la réponse | la correction s'ouvre tout de suite |
| Un exercice ★ | 10 minutes en tout au lieu de 20 |
| À 10 minutes | un indice facultatif, sans la solution |
| Élève ayant besoin de plus de temps | réglage « sans compte à rebours » dans son profil |

## 3. Rapport de l'élève [DEMANDÉ]

Bouton « Enregistrer mon rapport individuel ». Il produit deux choses.

**Dans l'espace de l'élève**, visible de lui seul : exercices faits, temps, prolongations, blocages écrits, notions à revoir, progression par cours.

**Sur le site, de façon anonyme et classée par cours** : page « Difficultés rencontrées par les élèves et éclaircissements ». Chaque difficulté reçoit une explication, un exemple ou un lien vers un cours.

### Anonymat [PROPOSÉ]

- Dire à l'élève, avant l'enregistrement, ce qui sera publié, et le laisser enregistrer sans publier.
- Aucun nom, e-mail, identifiant ni heure exacte dans la partie anonyme ; aucun lien technique avec le compte.
- **Le texte libre n'est jamais publié tel quel** : il peut contenir un nom ou un détail personnel. Il est relu, puis reformulé.
- Les chiffres d'un cours ne s'affichent qu'à partir de 5 élèves ; en dessous, on pourrait deviner qui a écrit.
- Règle existante à respecter (`AGENTS.md`) : l'administrateur ne voit pas le travail des élèves. Il ne lit donc que la partie anonyme.
- Informer l'élève qu'un texte devenu anonyme ne peut plus être retrouvé pour être supprimé.

## 4. Forum des passionnés d'aviation [DEMANDÉ, PLUS TARD]

À ouvrir selon la notoriété du site, après l'ajout d'autres aéronefs et aéroports.
Avant l'ouverture [PROPOSÉ] : règles de conduite, bouton « Signaler », modérateurs, protection des mineurs, vérification des obligations légales.

## 5. Mise en œuvre [PROPOSÉ]

1. Un chapitre pilote complet : **Mathématiques, équations différentielles et wronskien**.
2. Validation par l'auteur.
3. Composant unique de correction, réutilisé partout, puis rapport et espace de l'élève.
4. Extension matière par matière, sans rien supprimer des exercices existants.

**Contrôles** : un essai automatique refuse tout chapitre sans ses six parties ou ses quatre niveaux ; il vérifie qu'aucune correction n'est lisible avant la fin du parcours ; chaque résultat numérique est recalculé ; aucune donnée personnelle dans le rapport anonyme. Aucun contenu n'est inventé : sources citées, relecture par un instructeur.

## 6. Chapitre pilote : ce qui est réglé aujourd'hui (01/01/2027)

Chapitre : `#/cours/wronskien`. Les choix [PROPOSÉ] se changent dans `backend/content/exercices/regles.json`, sans toucher au code.

| Réglage | Valeur actuelle |
|---|---|
| Premier temps, rallonge, temps supplémentaire | 10 min, 10 min, 5 min |
| Sans rallonge à 10 minutes | la correction reste fermée (`sans_prolongation` : `attendre`, ou `choix`) |
| Bonne réponse | ouvre la correction |
| Après le STOP | la correction peut être lue |
| Indice | facultatif, après 5 minutes, noté dans le rapport |
| Exercice ★ | même durée que les autres |
| Publication | aucune : rien de ce que l'élève écrit ne sort de son espace |
