# Optimiser GitHub Actions — proposition (27/12/2026)

**Statut : proposition. Rien n'est activé.** Aucun test n'est retiré : on change seulement le moment où chacun s'exécute.

## Constat (9 jours)

1 175 minutes : interface 673, migration 146, CodeQL 145, serveur 141, secrets 68. Dépôt public : gratuit. En privé, l'offre gratuite donne 2 000 minutes par mois.

Trois causes :
1. Depuis l'ouverture de la PR n° 5, **chaque envoi lance tout deux fois** (une fois pour la branche, une fois pour la PR).
2. Un changement de documentation relance les 3D, le PHP et les migrations.
3. Les tests navigateur (environ 40 minutes) s'exécutent en file, sur une seule machine.

## Proposition

| Niveau | Quand | Contenu |
|---|---|---|
| **Rapide** | chaque envoi | types, compilation, règles de sécurité, données des cours, crédits, secrets |
| **Ciblé** | chaque envoi, selon les fichiers | `backend/` → PHPUnit ; `migrations/` et entités → migrations ; `.devcontainer/` → Codespaces ; `legacy/`, `legacy-ext/` → 3D ; `pages/`, `cours/` → parcours des cours ; `securite.ts`, `liens.ts`, `pont.ts` → sécurité |
| **Complet** | chaque nuit s'il y a eu un changement, avant un jalon, **obligatoire avant toute fusion dans `main`**, ou à la demande | tout, sans exception |
| **Lourd, en local** | avant envoi | captures, imbrication sur tous les appareils, version autonome |

Et aussi :
- une seule exécution par envoi : la PR quand elle existe, sinon la branche ;
- cache du navigateur de test et des dépendances PHP ;
- annulation des exécutions dépassées (déjà en place), **sauf pour le niveau complet** : aujourd'hui, deux sessions qui envoient à la suite s'annulent, et un commit peut n'être jamais testé en entier ;
- le fichier autonome (83 Mo) n'est déposé qu'au niveau complet.

Garde-fou : un fichier qui n'entre dans aucune règle déclenche le niveau complet.

## Effet attendu (estimation, à mesurer)

La suppression du doublon divise par deux environ la consommation tant que la PR est ouverte. Le ciblage retire le reste pour les envois de documentation. Le délai avant un premier verdict passerait d'environ 40 minutes à quelques minutes.
