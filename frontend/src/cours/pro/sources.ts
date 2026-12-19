// Sources publiques (consultation : 19/12/2026). `lu` dit honnêtement ce qui a été ouvert ce jour-là.
export const SOURCES: Record<string, { t: string; u: string; d: string }> = {
  'omm-genres': { t: 'OMM, Atlas international des nuages : les dix genres', u: 'https://cloudatlas.wmo.int/en/principles-of-cloud-classification-genera.html', d: 'Page lue le 19/12/2026' },
  'omm-etages': { t: 'OMM, Atlas international des nuages : étages (tableau 6)', u: 'https://cloudatlas.wmo.int/en/some-useful-concepts-levels.html', d: 'Extrait lu le 19/12/2026' },
  mf: { t: 'Météo-France, Guide aviation 2024', u: 'https://meteofrance.fr/sites/default/files/files/editorial/Guide_aviation_2024.pdf', d: 'Sommaire vu le 19/12/2026 ; relecture détaillée à faire' },
  faa: { t: 'FAA, Aviation Weather Handbook, FAA-H-8083-28B (2026)', u: 'https://www.faa.gov/regulationspolicies/handbooksmanuals/aviation/faa-h-8083-28b-aviation-weather-handbook', d: 'Extraits lus le 19/12/2026 (édition 28, chapitre 22)' },
  acws: { t: 'FAA, AC 00-54, Pilot Windshear Guide', u: 'https://www.faa.gov/regulations_policies/advisory_circulars/', d: 'Référence déjà utilisée par le simulateur ; non relue le 19/12/2026' },
  noaa: { t: 'NOAA, Aviation Weather Center : description des données (conventions américaines)', u: 'https://aviationweather.gov/help/data/', d: 'Référence donnée par l\'auteur ; non relue' },
  sofia: { t: 'DGAC / DSNA, SOFIA-Briefing', u: 'https://sofia-briefing.aviation-civile.gouv.fr/', d: 'Service officiel de consultation ; non ouvert ici' },
  'easa-radar': { t: 'EASA : limites du radar météorologique embarqué', u: 'https://www.easa.europa.eu/', d: 'Limite citée par l\'auteur le 19/12/2026 ; document précis à retrouver' },
  isa: { t: 'OACI, Doc 7488 : atmosphère type', u: 'https://www.icao.int/', d: 'Valeurs déjà utilisées et testées par le simulateur' },
};
