# GO_PUBLIC_DEMO — COCKPIT SCHOOL (reçue le 23/12/2026 à 11:36)

## Directive (résumé fidèle)

- Démonstration publique accessible par un simple lien HTTPS, sans inscription.
- Page « COCKPIT SCHOOL — Découvrir l'aviation autrement » : présentation concise, aperçu 3D interactif du poste d'un avion civil (instruments, vues), extrait de cours, exemple de visite guidée, bouton « Lancer la démonstration », mention « simulateur pédagogique en développement, sans certification aéronautique ».
- Route `/demo` ou version autonome équivalente ; données fictives uniquement ; authentification, comptes élèves, espaces ADMIN et DÉVELOPPEUR et leurs contrôles préservés.
- Jamais de documents personnels, médicaux, secrets, identifiants ou données des utilisateurs ; ni nom, ni logo, ni partenariat de l'Aéro-Club du Vexin sans accord.
- Professionnelle et adaptée au téléphone ; GEN / VQA / I18N / SEC / PERF ; scènes civiles stables ; licences vérifiées.
- Tests : navigation privée sans cookie, interactions, 3D, téléphone, visiteur anonyme sans accès aux ressources privées ni possibilité de modifier des données ; captures PC et téléphone.
- Build de démonstration indépendant. Publier sur un environnement de prévisualisation HTTPS isolé uniquement s'il est autorisé et gratuit ; sinon fournir le build et demander seulement la validation de la destination. Ne pas inventer d'URL ; pas de production ; pas de fusion dans main.

## Réalisation (23/12/2026)

| Élément | Fichier |
|---|---|
| Page et vols de démonstration | `frontend/src/pages/Demo.tsx`, styles en fin de `frontend/src/styles.css` |
| Route publique `demo`, lien « Démo », redirection du build de démonstration | `frontend/src/App.tsx` |
| Aucun appel au serveur pendant la démonstration | `frontend/src/legacy-ext/enquete.ts` (`__PS_NO_API__`) |
| Build `--demo` → `frontend/dist-demo/` | `frontend/build.mjs` |
| Tests | `tests/e2e_demo.py` (`DEMO_URL`, `FRONT_URL`) |

Contenu du build de démonstration : moteur, données des appareils, aéroports, missions, glossaire, histoire (FAA). Exclus : académie (cours complets), PDF, études Learjet, sourcemap. Aucun nom réel d'élève, aucune adresse électronique, aucune mention de l'Aéro-Club du Vexin (vérifié par recherche dans le build).

Limites connues : le fichier `app.js` contient le code des modules de cours ; traduction de la page : français seulement (I18N à faire) ; licences des modèles 3D (PRA-008) toujours à documenter.

Publication : non faite. Destination à valider par l'auteur.
