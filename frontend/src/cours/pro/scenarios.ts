// Scénarios météo prédéfinis : toujours les mêmes choix, donc reproductibles. Clés = éléments du moteur météo (meteo.ts).
export const SCENARIOS: Record<string, { t: string; set: string[]; obs: string; ch: string }> = {
  convection: { t: 'Cumulus de beau temps et ascendances', set: ['jour', 'cu', 'therm'], obs: 'Repérez les bases : elles sont presque toutes à la même hauteur.', ch: 'm03' },
  genres: { t: 'Trois étages de nuages superposés', set: ['jour', 'sc', 'ac', 'ci'], obs: 'Montez : traversez les stratocumulus, puis passez les altocumulus, et regardez les cirrus rester au-dessus.', ch: 'm04' },
  pluie: { t: 'Pluie sous nimbostratus', set: ['jour', 'ns', 'pluie'], obs: 'Comparez la visibilité vers la piste et vers l\'horizon.', ch: 'm05' },
  vent: { t: 'Vent fort et régulier', set: ['jour', 'vent'], obs: 'Comparez le cap et la route sur l\'écran de navigation.', ch: 'm06' },
  travers: { t: 'Vent de travers rafaleux', set: ['jour', 'vent', 'meca'], obs: 'Lisez le vent, calculez le travers, puis vérifiez la dérive.', ch: 'l-travers' },
  frontchaud: { t: 'À l\'avant d\'un front chaud', set: ['jour', 'cs', 'as'], obs: 'Deux voiles superposés : le soleil s\'éteint peu à peu.', ch: 'm07' },
  brouillard: { t: 'Brouillard', set: ['jour', 'brouillard'], obs: 'Comptez combien de feux de piste vous voyez.', ch: 'm08' },
  relief: { t: 'Ondes de relief', set: ['jour', 'lent', 'meca'], obs: 'Les lenticulaires restent immobiles malgré le vent.', ch: 'm09' },
  orage: { t: 'Orage', set: ['jour', 'orage', 'pluie'], obs: 'Comparez ce que vous voyez dehors et ce que montre le radar.', ch: 'm10' },
  givrage: { t: 'Givrage', set: ['jour', 'givrage', 'st'], obs: 'Surveillez la vitesse et les protections contre le givre.', ch: 'm11' },
  tempete: { t: 'Tempête', set: ['jour', 'tempete'], obs: 'Notez tout ce qui rendrait ce vol impossible.', ch: 'm12' },
};
