# Registre — GO_REALISME_BIOMECANIQUE_INSTRUMENTATION_TOTAL (22/12/2026)

Case cochée [x] seulement quand l'exigence est implémentée ET testée sur tous les aéronefs et personnages concernés.

- [ ] BIO-01 — Contraintes anatomiques — partiel : limites articulaires existantes dans `corps.ts` (épaules, coudes, genoux) ; à auditer (poignets, chevilles, doigts).
- [ ] BIO-02 — Mains et doigts articulés — non commencé (poses de préhension : poignée, manche, manette, bouton, ceinture, téléphone, document).
- [ ] BIO-03 — Locomotion naturelle — non commencé (audit de la marche, ancrage des pieds).
- [ ] BIO-04 — Cinématique inverse — partiel (21/12) : appui gardé 4 s, vitesse angulaire des membres limitée ; sautes des mains réduites mais encore 0,05 à 0,34 m en 0,1 s.
- [ ] BAG-01 — Préhension réelle des bagages — non commencé (les bagages suivent encore leur propriétaire).
- [ ] BAG-02 — Physique des bagages — non commencé.
- [ ] BAG-03 — Animations de rangement — non commencé.
- [ ] INS-01 — Tableaux de bord réalistes en 3D — non commencé (audit par aéronef à faire).
- [ ] INS-02 — Instruments fonctionnels — partiel : PFD/ND/ECAM de l'A320 et instruments du Cessna reliés au moteur ; autres à auditer.
- [ ] INS-03 — Affichages dynamiques — partiel, à auditer (chiffres fixes signalés par l'auteur).
- [ ] INS-04 — Commandes interactives — partiel : FCU, plafond, pédestal de l'A320 ; autres à auditer.
- [ ] COH-01 — État central de l'aéronef — à auditer (état `S` du moteur, systèmes `SYS`) avant tout nouvel état.
- [ ] COH-02 — Synchronisation de tous les espaces — non commencé (LEARJET ÉTUDE a son propre état).
- [ ] COH-03 — Cohérence documentaire — partiel : catégories dans la fiche ERA27MA026.
- [ ] COH-04 — Conformité physique — à auditer selon `docs/CORRESPONDANCES_LOIS_PHYSIQUES.md`.
- [ ] QA-01 — Tests dynamiques et non-régression — partiel : suites e2e existantes ; mesure des sautes des mains (21/12) ; vidéos à produire.
