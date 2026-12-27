# Passage du dépôt en privé — bilan des vérifications (27/12/2026)

**Décision de l'auteur (14:27) : reporté après stabilisation du projet.** Le dépôt reste public.

| Point | Vérifié | Conséquence en privé |
|---|---|---|
| Copies (forks) | 0 | aucune copie publique officielle ; un clone déjà fait par quelqu'un reste chez lui |
| Déploiements, GitHub Pages | aucun | rien ne casse |
| CI | 1 175 min en 9 jours | 2 000 min/mois dans l'offre gratuite : à optimiser avant |
| Fichiers déposés par la CI | ZIP et version autonome, 14 jours | limités à 500 Mo dans l'offre gratuite : dépassement rapide |
| CodeQL et détection de secrets de GitHub | actifs | **indisponibles** dans l'offre gratuite en privé ; Gitleaks et les audits de dépendances restent |
| Licences | ressources listées dans « Crédits et licences » | rester privé ne dispense pas des crédits sur le site publié |
| Données FlightGear (GPL) | présentes dans le moteur | point à régler avant toute vente |
| Démo publique | `dist-demo`, sans compte, contenu réservé absent | à héberger ailleurs que sur GitHub Pages gratuit |

Ordre conseillé : stabiliser, fusionner la PR n° 5 pendant que CodeQL est gratuit, optimiser la CI, régler les données GPL, puis passer en privé (Settings → General → Danger Zone → Change visibility). C'est réversible.
