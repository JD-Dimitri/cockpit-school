# Données HISTORY / ACCIDENTOLOGIE

- `amorce_faa_lessons_learned.csv` : liste de départ transmise par l'auteur (98 lignes). Statut par ligne : « À VÉRIFIER » ou « VÉRIFIÉ (FAA Lessons Learned) ».
- `faa_lessons_learned.json` : événements vérifiés sur les pages FAA « Lessons Learned » fournies par l'auteur (16 pages, 21 lignes de l'amorce). Pour chacun : faits, facteurs (résumés en français), mesures que la FAA nomme comme adoptées (règlements, AD, circulaires), lien source.
- `../accidentologie/*.json` : fiches détaillées (ex. ERA27MA026, Learjet 60 N722BD), schéma `cockpit-school/accidentologie/fiche@1`.

Règles : une recommandation publiée n'est pas une mesure adoptée ; aucun nom de victime ; textes résumés, jamais recopiés ; importer les bases officielles plutôt que rédiger des fiches à la main.
