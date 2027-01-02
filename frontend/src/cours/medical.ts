// Cours « Médecine aéronautique » (22/12/2026) : bloc MÉDICAL intégré à COURS.
// Contenu général et public (performances et limites humaines). Aucune donnée médicale personnelle :
// les documents médicaux de l'auteur restent privés (prive/, medical-personnel/ : exclus du dépôt par .gitignore)
// et ne sont jamais intégrés au site, au dépôt, aux données de démonstration ni aux ressources partagées.
// Sources : FAA AC 61-107B (temps de conscience utile, valeurs moyennes au repos) ; pages FAA Lessons Learned
// citées dans le cours HISTORY (data/history/faa_lessons_learned.json).
import type { Course } from '../pages/WPCourse';

export const MEDICAL: Course = {
  id: 'medical', kicker: 'Cockpit School · Bloc médical', title: 'Médecine aéronautique',
  sub: 'Le corps du pilote en vol : manque d\'oxygène, pression, désorientation, fatigue, vision et aptitude. Chaque chapitre renvoie aux accidents de la frise « Histoire de l\'aviation » qui l\'illustrent.',
  small: 'Cours général à but pédagogique. Il ne remplace ni un médecin agréé (AME), ni la réglementation en vigueur (EASA Part-MED, FAA 14 CFR Part 67). Aucun diagnostic n\'est produit par ce cours. Espace médical personnel : privé, jamais publié.',
  parts: [
    { title: 'Partie I — Altitude et pression', chapters: [
      { id: 'hypoxie', title: 'L\'hypoxie (manque d\'oxygène)', intro: 'Quand on monte, la pression de l\'air baisse : chaque inspiration apporte moins d\'oxygène au sang. Le cerveau est le premier touché, souvent sans que la personne s\'en rende compte.',
        blocks: [
          { ul: ['**Hypoxie hypoxique** : altitude (moins d\'oxygène disponible).', '**Hypémique** : le sang transporte mal l\'oxygène (monoxyde de carbone, anémie).', '**Stagnante** : la circulation ralentit (accélérations, froid).', '**Histotoxique** : les cellules l\'utilisent mal (alcool, certaines substances).'] },
          { p: 'Signes possibles : euphorie ou fausse confiance, maux de tête, vision qui baisse, picotements, lenteur, erreurs de calcul, lèvres et ongles bleutés. **Le jugement se dégrade avant que l\'on se sente mal** : c\'est ce qui rend l\'hypoxie dangereuse.' },
          { h: 'Temps de conscience utile (TUC) [RÉFÉRENCÉ]' },
          { tb: [['Altitude', 'TUC moyen au repos'], ['FL180 (18 000 ft)', '20 à 30 min'], ['FL220', '10 min'], ['FL250', '3 à 5 min'], ['FL280', '2 min 30 à 3 min'], ['FL300', '1 à 2 min'], ['FL350', '30 s à 1 min'], ['FL400', '15 à 20 s']], head: true },
          { note: 'Valeurs moyennes publiées par la FAA (AC 61-107B) pour une personne au repos. Elles **baissent nettement** après une dépressurisation rapide, avec l\'effort, la fatigue ou le tabac. Réflexe : **masque d\'abord**, puis descente.' },
          { ex: 'Accident Helios 522 (2005, frise « Histoire de l\'aviation »).', steps: ['La pressurisation était restée en mode manuel ; l\'alarme d\'altitude cabine a été prise pour une autre alarme.', 'L\'équipage a perdu connaissance par hypoxie ; l\'avion a volé en pilote automatique jusqu\'à l\'épuisement du carburant.', 'Leçon : une alarme doit être sans ambiguïté, et savoir **reconnaître ses propres symptômes** fait partie de la formation.'] },
        ],
        exercises: [{ q: 'Au FL350, la cabine se dépressurise brutalement. Combien de temps environ pour mettre le masque, et pourquoi faut-il faire vite ?', a: ['Le TUC moyen au repos est de **30 s à 1 min**, et il est plus court après une dépressurisation rapide.', 'Le jugement baisse avant la perte de connaissance : il faut agir **par réflexe**, sans réfléchir longtemps.'] }] },
      { id: 'pression', title: 'Pression : oreilles, sinus, gaz et décompression', blocks: [
          { p: 'Les gaz enfermés dans le corps se dilatent quand la pression baisse (loi de Boyle-Mariotte : à température constante, pression × volume reste constant). Vers 18 000 ft, la pression est environ divisée par deux : un volume de gaz enfermé y double à peu près.' },
          { ul: ['**Oreilles** : à la descente, l\'air doit rentrer dans l\'oreille moyenne. Rhume = trompe bouchée = douleur, voire lésion du tympan (barotraumatisme).', '**Sinus et dents** : même mécanisme.', '**Intestins** : gaz qui se dilatent à la montée.', '**Plongée sous-marine** : l\'azote dissous peut former des bulles si l\'on vole trop tôt après une plongée (accident de décompression).'] },
          { note: 'Un pilote enrhumé ne devrait pas voler : la descente peut devenir très douloureuse. Après une plongée, respecter le délai recommandé avant le vol.' },
        ] },
    ] },
    { title: 'Partie II — Sens et perception', chapters: [
      { id: 'desorientation', title: 'Désorientation spatiale et illusions', intro: 'L\'oreille interne détecte les accélérations, pas la position. Sans repère visuel, le cerveau peut se tromper sur l\'assiette et l\'inclinaison.',
        blocks: [
          { ul: ['**Les « leans »** : après un virage lent, on croit voler droit alors que l\'avion est incliné.', '**Illusion somatogravique** : une forte accélération fait croire à un cabré ; on pousse sur le manche vers le sol.', '**Spirale « du cimetière »** : virage non détecté, perte d\'altitude, on tire sur le manche, le virage se resserre.', '**Trou noir** : approche de nuit au-dessus d\'une zone sans lumières : on se croit trop haut, on descend trop bas.'] },
          { p: 'Remède : **croire les instruments**, garder le circuit visuel (horizon artificiel en premier), annoncer ses doutes à l\'autre pilote.' },
          { ex: 'Accident United 266 (1969, frise « Histoire de l\'aviation »).', steps: ['Après une perte d\'électricité, de nuit au-dessus de la mer, les instruments d\'assiette sont devenus inutilisables.', 'Sans horizon visible ni instrument fiable, l\'équipage a été désorienté.', 'Mesure adoptée : un **troisième horizon** alimenté indépendamment (14 CFR 121.305).'] },
        ] },
      { id: 'vision', title: 'La vision du pilote', blocks: [
          { p: 'L\'œil voit net seulement au centre (environ 1 à 2 degrés). Un avion sur une trajectoire de collision **ne bouge pas** dans le champ de vision : il grossit seulement, très tard.' },
          { ul: ['Balayer le ciel **par secteurs**, avec une pause de chaque côté.', 'De nuit, l\'œil met environ 30 minutes à s\'adapter complètement ; une lumière blanche vive annule cette adaptation.', 'Le manque d\'oxygène réduit la vision de nuit dès les altitudes moyennes.'] },
          { note: 'Frise « Histoire de l\'aviation » : les abordages de Grand Canyon (1956), San Diego (1978) et Cerritos (1986) montrent les limites du « voir et éviter ».' },
        ] },
    ] },
    { title: 'Partie III — Fatigue, vigilance et santé', chapters: [
      { id: 'fatigue', title: 'Fatigue et vigilance', blocks: [
          { p: 'La fatigue réduit l\'attention, ralentit les réactions et pousse à **continuer un plan** même quand il devient mauvais. Elle vient du manque de sommeil, des longues périodes d\'éveil et des horaires de nuit (rythme circadien).' },
          { ul: ['Repérer les signes : bâillements, regard fixe, oublis, irritabilité.', 'Se reposer avant le vol, déclarer la fatigue, partager les tâches.', 'Dans le cockpit, la **règle du cockpit stérile** limite les distractions dans les phases chargées.'] },
          { ex: 'Accidents de la frise « Histoire de l\'aviation » où la fatigue est citée.', steps: ['Korean Air 801 (1997) : fatigue du commandant, briefing d\'approche incomplet.', 'American Airlines 1420 (1999) : approche poursuivie dans l\'orage, fatigue parmi les facteurs.', 'Colgan Air 3407 (2009) : distractions, réaction inadaptée au décrochage.'] },
        ] },
      { id: 'aptitude', title: 'Aptitude médicale et hygiène de vie', blocks: [
          { p: 'Pour piloter, il faut un **certificat médical** délivré par un médecin agréé (classe 1 pour le transport commercial, classe 2 pour le pilote privé en Europe). Les règles exactes (durées de validité, conditions) sont fixées par l\'EASA (Part-MED) et changent : vérifier le texte en vigueur.' },
          { ul: ['**Médicaments** : certains rendent somnolent. Demander l\'avis d\'un médecin agréé avant de voler.', '**Alcool** : il aggrave l\'hypoxie et la désorientation ; respecter les limites réglementaires et un délai suffisant avant le vol.', '**Maladie** : un simple rhume peut rendre la descente douloureuse.', 'Méthode d\'auto-évaluation **IMSAFE** : maladie, médicaments, stress, alcool, fatigue, alimentation.'] },
          { note: 'Ce cours n\'établit aucun diagnostic. Un diagnostic ne peut venir que d\'un médecin ; une hypothèse produite par une IA n\'en est pas un.' },
        ],
        exercises: [{ q: 'Que veut dire chaque lettre de IMSAFE ?', a: ['**I**llness (maladie), **M**edication (médicaments), **S**tress, **A**lcohol (alcool), **F**atigue, **E**ating / Emotion (alimentation, émotions).'] }] },
    ] },
  ],
};
