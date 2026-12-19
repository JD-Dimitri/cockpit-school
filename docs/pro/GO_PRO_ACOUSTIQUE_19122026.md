# GO PRO — COHÉRENCE ACOUSTIQUE ET COMMUNICATIONS VOCALES
# COCKPIT SCHOOL SIMULATOR PRO

Compléter CORRESPONDANCES_LOIS_PHYSIQUES.md
avec une nouvelle famille :

PHY-009 — ACOUSTIQUE, INTELLIGIBILITÉ ET COMMUNICATIONS

==================================================
1. ANOMALIE CONSTATÉE
==================================================

Les voix prononcées lors des procédures en vol sont
difficilement audibles, voire inaudibles, car couvertes
par les bruits des moteurs et de l'environnement.

Cette anomalie nuit directement à l'apprentissage.

Corriger cette incohérence sur tous les aéronefs,
tous les parcours et toutes les étapes.

==================================================
2. AUDIT DU MOTEUR AUDIO EXISTANT
==================================================

Identifier :

- Les voix de synthèse.
- Les communications radio.
- Les instructions pédagogiques.
- Les dialogues pilote/copilote.
- Les annonces de cabine.
- Les alarmes.
- Les sons des moteurs.
- Les bruits aérodynamiques.
- Les sons météorologiques.
- Les bruits mécaniques.
- Les sons environnementaux.

Identifier le système réellement utilisé :
Web Audio API, SpeechSynthesis, fichiers audio
ou autre moteur existant.

Ne pas créer un second moteur audio inutile.

==================================================
3. MIXAGE AUDIO CENTRALISÉ
==================================================

Créer ou consolider un gestionnaire audio central.

Séparer les canaux :

MASTER
  ├── VOIX PÉDAGOGIQUES
  ├── RADIO ATC
  ├── PILOTE
  ├── COPILOTE
  ├── ALARMES
  ├── ÉQUIPAGE
  ├── PASSAGERS
  ├── MOTEURS
  ├── MÉTÉOROLOGIE
  ├── AÉRODYNAMIQUE
  └── ENVIRONNEMENT

Chaque canal possède ses propres paramètres :

- Volume.
- Priorité.
- Égalisation.
- Spatialisation si pertinente.
- Atténuation.
- État actif/inactif.

Garantir l'intelligibilité des communications dans
toutes les conditions normales d'utilisation.

==================================================
4. AUDIO DUCKING
==================================================

Lorsqu'une communication importante commence,
atténuer automatiquement les sons d'ambiance.

Lorsqu'elle se termine, rétablir progressivement
le niveau sonore précédent.

Éviter :

- Les changements brutaux de volume.
- Les interruptions injustifiées.
- Les saturations.
- Les superpositions de plusieurs voix importantes.
- Les dialogues couverts par les moteurs.

Utiliser des transitions progressives.

Les voix importantes ne doivent jamais être
sacrifiées au profit de l'ambiance sonore.

Les alarmes critiques doivent rester perceptibles
et conserver leurs règles de priorité propres.

Si SpeechSynthesis est utilisé, vérifier sa capacité
réelle de routage. Piloter si nécessaire l'atténuation
des autres canaux via les événements de la synthèse
vocale, plutôt que supposer un routage Web Audio.

==================================================
5. MODE CASQUE AÉRONAUTIQUE
==================================================

Ajouter un bouton avec une icône de casque :

CASQUE ON / OFF

MODE SANS CASQUE :

- Bruits naturels du cockpit.
- Ambiance sonore réaliste.
- Voix toujours compréhensibles.
- Radio toujours audible.
- Alarmes perceptibles.

MODE AVEC CASQUE :

- Atténuation renforcée des bruits ambiants.
- Amélioration de l'intelligibilité des fréquences
  vocales.
- Communications radio clarifiées.
- Échanges pilote/copilote clarifiés.
- Conservation des alarmes et sons nécessaires
  à la compréhension de la situation.

Le mode casque simule une restitution au travers
d'un casque aéronautique.

Il ne prétend pas fournir une véritable protection
auditive ni transformer le matériel de l'utilisateur.

Pour les pilotes équipés d'un casque dans la scène 3D,
synchroniser éventuellement son état visuel, uniquement
si le modèle existant le permet.

Respecter le gel des nouveaux modèles.

==================================================
6. PARAMÈTRES SONORES UTILISATEUR
==================================================

Ajouter un panneau PARAMÈTRES AUDIO accessible
pendant le vol.

Réglages indépendants :

- Volume général.
- Voix pédagogiques.
- Communications radio.
- Pilote/copilote.
- Équipage.
- Passagers.
- Moteurs.
- Vent.
- Météorologie.
- Environnement.

Ajouter les options :

- Casque aéronautique simulé.
- Priorité aux voix.
- Sous-titres.
- Réinitialisation des réglages.
- Test audio.

Sauvegarder les préférences dans le compte PRO.

Préserver les réglages pendant les changements
de caméra, d'étape et d'aéronef.

Ne pas augmenter automatiquement le volume général
jusqu'à des niveaux excessifs.

==================================================
7. COHÉRENCE ACOUSTIQUE SPATIALE
==================================================

Le rendu sonore dépend de la position de l'observateur :

- Cockpit.
- Cabine.
- Siège passager.
- Hublot.
- Vue extérieure.
- Aéroport.
- Tour de contrôle.
- Bâtiment.
- Observateur au sol.

Prendre en compte :

- Distance.
- Orientation.
- Obstacles.
- Atténuation par le fuselage.
- Isolation de la cabine.
- Ouverture des portes.
- État des moteurs.
- Conditions météorologiques.
- Déplacement relatif.

Le son perçu depuis le sol ne doit pas être identique
au son entendu dans le cockpit.

Un aéronef éloigné ne doit pas être entendu comme
s'il était immédiatement à côté de l'observateur.

Les communications internes du cockpit ne doivent
pas être audibles depuis l'extérieur, sauf canal
radio ou mode pédagogique explicitement identifié.

Étudier l'effet Doppler et le temps de propagation
des sons selon la fidélité recherchée.

Ne pas présenter une approximation acoustique
comme une mesure réelle certifiée.

==================================================
8. COMMUNICATIONS ET SOUS-TITRES
==================================================

Ajouter un affichage facultatif des communications :

- Locuteur.
- Texte prononcé.
- Nature de la communication.
- Heure simulée.
- Historique.

Permettre de réécouter une instruction pédagogique
sans modifier l'état du vol.

Distinguer cette réécoute de la communication
radio réellement en cours.

Éviter qu'une instruction obsolète soit interprétée
comme une instruction active.

Conserver le français et l'anglais ainsi que les
autres langues déjà intégrées.

==================================================
9. COURS ACOUSTIQUE
==================================================

Ajouter dans COURS une section :

ACOUSTIQUE ET COMMUNICATIONS AÉRONAUTIQUES

Expliquer :

- Nature du son.
- Fréquence.
- Amplitude.
- Décibels.
- Propagation.
- Atténuation.
- Isolation acoustique.
- Effet Doppler.
- Rapport signal/bruit.
- Réduction active du bruit.
- Communications radio.
- Casques aéronautiques.
- Priorités des communications.

Relier les notions au glossaire, aux mathématiques
et au mode CODE SCANNER.

==================================================
10. TESTS OBLIGATOIRES
==================================================

Tester les communications vocales pendant :

- Préparation.
- Roulage.
- Décollage.
- Montée.
- Croisière.
- Turbulences.
- Orage.
- Descente.
- Approche.
- Atterrissage.
- Situations d'urgence.

Pour chaque appareil :

- Avec casque.
- Sans casque.
- Moteurs à différents régimes.
- Météo calme.
- Météo bruyante.
- Plusieurs sources vocales.
- Déclenchement simultané d'une alarme.

Contrôler la saturation et les niveaux relatifs.
Réaliser des tests d'écoute réels si l'environnement
le permet.

Ne pas déclarer la qualité sonore validée uniquement
sur la base de tests unitaires.

==================================================
11. SUIVI
==================================================

Intégrer PHY-009 aux lois physiques permanentes.

Appliquer J3DS AI SYNC.

Ne pas fusionner dans main.
Ne pas déployer sans autorisation.
Ne pas importer de nouveaux modèles sans accord.

Inclure les résultats dans le rapport global :

F → TF → RF → BIL → JP → JPGLOB.

OBJECTIF :

LE RÉALISME SONORE DOIT FAVORISER L'APPRENTISSAGE,
JAMAIS LE COMPROMETTRE.
