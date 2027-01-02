# J3DS — Definition of Done (UPS 1.0.0)

Un travail n'est terminé que si chaque point est vrai, avec une preuve (commande exécutée, capture, commit).
Un point non vérifiable est écrit « non vérifié », jamais coché.

- [ ] Exigences utilisateur respectées
- [ ] Fonctionnalité réellement opérationnelle
- [ ] Existant préservé
- [ ] Cohérence globale vérifiée (tous les modules, aéronefs et parcours concernés)
- [ ] Compilation réussie
- [ ] Tests applicables réussis (exécutés jusqu'au bout)
- [ ] Absence de défaut visuel bloquant
- [ ] Captures produites pour les thèmes concernés (`tools/visual_qa/run.py`, 3 minimum par thème)
- [ ] Compatibilité responsive vérifiée
- [ ] Sécurité contrôlée (`tools/ups/verify.py` : secrets)
- [ ] Documentation et historique actualisés (`BILAN_BASCULE_HORS_LIMITE.md`)
- [ ] Traductions complètes dans les 10 langues pour les textes ajoutés (ou écart déclaré)
- [ ] Scène 3D réaliste : contenu des captures contrôlé (aucun écran absent, aucune planche vide, aucune géométrie en simples boîtes) et comparée aux références photographiques ; revue humaine demandée. Des instruments visibles ne suffisent pas.
- [ ] Défaut récurrent : cause racine identifiée, correction étendue à tous les cas, test de non-régression ajouté
- [ ] Animation de personnage : vérifiée sur plusieurs cycles (série d'images ou vidéo), pas sur une capture isolée
- [ ] Synchronisation Git effectuée si autorisée

États à distinguer : implémenté · testé · validé · partiellement validé · non testé · bloqué · non applicable (avec justification). Aucun faux 100 %.
