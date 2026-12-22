# Données HISTORY / ACCIDENTOLOGIE

- `amorce_faa_lessons_learned.csv` : liste de départ transmise par l'auteur (98 lignes). Statut par ligne : « À VÉRIFIER » ou « VÉRIFIÉ (FAA Lessons Learned) ».
- `faa_lessons_learned.json` : les 86 pages de la bibliothèque FAA « Transport Airplane Lessons Learned » (index consulté le 22/12/2026), soit les 98 lignes de l'amorce (certaines pages regroupent plusieurs vols). Pour chacun : faits, facteurs, leçons retenues (reformulées en français), mesures que la FAA nomme comme adoptées, thème pédagogique [CALCULÉ], lien source. Les textes FAA ne sont pas recopiés : on garde le lien.
- Affichage : COURS › HISTORY (`#/cours/histoire`), frise année par année, une fiche par accident avec illustration schématique (pas une photographie), et fiche de synthèse globale par thème (`#/cours/histoire/fiche`).
- `../accidentologie/*.json` : fiches détaillées (ex. ERA27MA026, Learjet 60 N722BD), schéma `cockpit-school/accidentologie/fiche@1`.

Règles : une recommandation publiée n'est pas une mesure adoptée ; aucun nom de victime ; textes résumés, jamais recopiés ; importer les bases officielles plutôt que rédiger des fiches à la main.
