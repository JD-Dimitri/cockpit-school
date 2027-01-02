# Relief : niveau intégré et niveau haute résolution

Évaluation demandée le 19/12/2026 (§ 7). Décision d'adoption : auteur.

| Point | Niveau A, intégré | Niveau B, Terrain Tiles (registre Open Data d'AWS) |
|---|---|---|
| État dans le code | En place, hors ligne | En place, facultatif (`relief.ts`) |
| Précision | Grille de 10 minutes d'arc (environ 18 km), sommets connus recalés | Niveau de zoom 8 (environ 400 m par point à 48° N) |
| Abonnement, clé | Aucun | Aucun compte ni clé : rien à protéger |
| Coût | 0 € | 0 € à ce jour : AWS finance la diffusion du jeu de données (programme Open Data) ; pas de garantie de durée |
| Limite de requêtes | Sans objet | Aucune limite publiée trouvée ; neuf images par changement de case |
| Licence | ETOPO1, domaine public (NOAA) | Données de plusieurs organismes : **attribution obligatoire** |
| Hors ligne | Oui | Non : retour automatique au niveau A, nouvel essai après 60 s |
| Cache | Sans objet | Cache du navigateur et 45 images en mémoire ; aucune copie redistribuée |
| Vie privée | Rien n'est envoyé | Le serveur voit l'adresse IP et les cases demandées : à écrire dans la politique de confidentialité |
| Testé ici | Oui | Seulement avec des images simulées : le service est bloqué dans l'environnement de développement |

**Recommandation** : garder les deux niveaux tels quels. Avant l'ouverture au public : vérifier le service réel sur un PC, et afficher les attributions exigées.

Sources : https://registry.opendata.aws/terrain-tiles ; https://github.com/tilezen/joerd/blob/master/docs/attribution.md
