# FIS — registre de suivi (Flight Investigation & Safety)

Directive : `directives-20122026/07-FIS-enquetes-retour-experience.txt`. États : FAIT (codé et testé), PARTIEL, À FAIRE.
« Testé » veut dire test automatique exécuté ; aucune validation humaine à ce jour.

| Phase | État | Ce qui existe | Ce qui manque |
|---|---|---|---|
| 1. Audit | PARTIEL | points d'entrée relevés : `showCrash`, `crash`, `ditch`, accidents au sol, `flash` | audit écrit complet |
| 2. Données et horodatage | PARTIEL | flight_log, flight_report, flight_event, safety_lesson, mail_delivery, flight_telemetry | les autres entités de la liste (manifeste, chargement, sources…) sont aujourd'hui dans le JSON du rapport ou absentes |
| 3. CVR, FDR, SER | PARTIEL | paramètres à 1 Hz, transcriptions, commandes, alarmes | audio conservé, accélérations, gouvernes, centrage |
| 4. Détection | À FAIRE (écran) | stockage serveur | détection côté simulateur |
| 5. Fenêtre d'analyse | PARTIEL | causes, facteurs, secours | séparation A à F, confiance, état de l'enquête |
| 6. Secours 3D | PARTIEL | pompiers, ambulances, police, navires, délais | hélicoptère, gendarmerie, routes réelles, équipes à pied |
| 7. Bureau virtuel | À FAIRE | écran d'ordinateur en 2D incliné | salle 3D, dix états d'enquête |
| 8. Reconstitution | À FAIRE | trajectoire 3D avec curseur | avion, instruments et caméras rejoués |
| 9. PDF | PARTIEL | serveur et navigateur | graphiques et carte dans le PDF |
| 10. E-mail | PARTIEL | adresse saisie, refus des autorités, statut, historique (serveur) | écran de saisie, envoi asynchrone, essai réel avec MAILER_DSN |
| 11. Bibliothèque BEA/NTSB | À FAIRE | liens officiels | fiches et recherche |
| 12–13. Retour d'expérience | PARTIEL | bilan daté, règles de validation (serveur) | validation à l'écran |
| 14. Tableau de bord | À FAIRE | API | page React |
| 15. Tests transversaux | À FAIRE | e2e_enquete, FlightControllerTest | multilingue, performances |

## Choix d'architecture
- Télémétrie par blocs d'environ une minute, compressés et figés : jamais une ligne par image.
- Un rapport reçu n'est jamais réécrit ; les enseignements évoluent à part, avec leur date d'effet.
- Une hypothèse ne peut pas devenir un enseignement applicable (refus du serveur).
- « Accepté » signifie pris en charge par le serveur de messagerie, pas reçu.
- Les documents portent « Document non officiel, sans affiliation avec le BEA, le NTSB ou une autorité aéronautique ».
