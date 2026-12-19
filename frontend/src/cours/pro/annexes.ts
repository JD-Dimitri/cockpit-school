// ANNEXES : une entrée canonique par sujet, appelée depuis toutes les notions et tous les chapitres (aucun contenu dupliqué).
import type { ProBlock } from './types';

const isa = (h: number) => { const T = 288.15 - 0.0065 * h, p = 1013.25 * Math.pow(T / 288.15, 5.25588); return { T: T - 273.15, p, r: (p * 100) / (287.05 * T) }; };
const n = (x: number, d = 1) => x.toFixed(d).replace('.', ',').replace('-', '−');
const mil = (x: number) => String(x).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
const tableISA = [0, 1000, 2000, 5000, 10000, 15000, 20000, 25000, 30000, 35000].map((ft) => { const a = isa(ft * 0.3048); return [mil(ft), mil(Math.round(ft * 0.3048)), n(a.T), n(a.p, 0), n(a.r, 3), n((a.r / 1.225) * 100, 0) + ' %']; });

export interface Annexe { id: string; title: string; blocks: ProBlock[]; ch: string[]; src?: string[] }
export const ANNEXES: Annexe[] = [
  { id: 'a-unites', title: 'Table des unités', ch: ['p-nombres'], blocks: [
    { tb: [['Grandeur', 'Unité', 'Équivalence', 'Opération inverse'], ['Distance', '1 NM', '1,852 km', '1 km = 0,540 NM'], ['Distance', '1 SM (mille terrestre)', '1,609 km', '1 km = 0,621 SM'], ['Hauteur', '1 ft', '0,3048 m', '1 m = 3,281 ft'], ['Vitesse', '1 kt', '1,852 km/h = 0,514 m/s', '1 m/s = 1,944 kt'], ['Vitesse verticale', '100 ft/min', '0,508 m/s', '1 m/s = 197 ft/min'], ['Pression', '1 inHg', '33,86 hPa', '1 013,25 hPa = 29,92 inHg'], ['Température', '°F', '°C = (°F − 32) ÷ 1,8', '°F = 1,8 × °C + 32'], ['Température', 'K', '°C = K − 273,15', 'K = °C + 273,15']], head: true },
    { note: 'La visibilité se donne en mètres ou kilomètres en Europe, et en milles terrestres (SM) aux États-Unis.' },
    { h: 'Symboles des formules' },
    { tb: [['Symbole', 'Sens', 'Unité'], ['ρ (rhô)', 'Masse volumique de l\'air', 'kg/m³'], ['P', 'Pression', 'Pa'], ['T', 'Température', 'K dans les formules'], ['Td', 'Point de rosée', '°C'], ['V', 'Vitesse', 'm/s ou kt'], ['h', 'Hauteur ou altitude', 'm ou ft'], ['≈', 'Environ égal', ''], ['√', 'Racine carrée', '']], head: true } ] },
  { id: 'a-isa', title: 'L\'atmosphère type en chiffres', ch: ['m01', 'l-pression'], src: ['isa'], blocks: [
    { p: 'Valeurs calculées avec le modèle de l\'OACI dans la troposphère : température qui baisse de 6,5 °C par kilomètre, puis pression déduite de l\'équilibre de l\'air.' },
    { tb: [['Altitude (ft)', 'Altitude (m)', 'Température (°C)', 'Pression (hPa)', 'Densité (kg/m³)', 'Part du sol'], ...tableISA], head: true },
    { p: 'À environ 18 000 ft, la pression n\'est plus que **la moitié** de celle du sol : la moitié de l\'air est déjà en dessous.' },
    { h: 'D\'où vient la baisse de pression ?' },
    { ul: ['Une tranche d\'air d\'épaisseur Δh pèse ρ × g × Δh par mètre carré.', 'En montant de Δh, la pression baisse donc de ΔP = ρ × g × Δh.', 'Près du sol : 1,225 × 9,81 × Δh = 100 Pa, d\'où Δh ≈ 8,3 m, soit environ **27 ft par hPa**.'] } ] },
  { id: 'a-altimetrie', title: 'L\'altimétrie pas à pas', ch: ['p-altitude'], blocks: [
    { fig: 'altitudes' },
    { ex: 'Terrain à 600 ft, QNH 1 003 hPa. Que lit l\'altimètre au sol selon le réglage ?', steps: ['QNH (1 003) : **600 ft**, l\'altitude du terrain.', 'QFE : il est plus petit de 600 ÷ 27 ≈ 22 hPa, soit environ 981 hPa. Lecture : **0 ft**.', 'Standard (1 013) : 600 + 27 × 10 = environ **870 ft**.'] },
    { p: '« Du chaud vers le froid, ou du haut vers le bas, regarde dehors » : si l\'air devient plus froid, ou si la pression baisse sans nouveau réglage, l\'avion est **plus bas** que ce qu\'indique l\'altimètre.' },
    { note: 'L\'altitude de transition (passage du QNH au réglage standard) change selon les pays et les aérodromes : elle se lit sur les cartes.' } ] },
  { id: 'a-condensation', title: 'Du sol au nuage : la démonstration', ch: ['m03', 'l-humidite'], src: ['faa'], blocks: [
    { p: 'Une bulle d\'air monte depuis le sol sans échanger de chaleur avec ses voisines.' },
    { ul: ['Sa température baisse de **3 °C par 1 000 ft** (9,8 °C par km) : en montant, elle se détend et pousse l\'air autour d\'elle, ce qui lui coûte de l\'énergie.', 'Son point de rosée baisse aussi, d\'environ **0,5 °C par 1 000 ft**, car la pression diminue.', 'L\'écart se referme donc de 3 − 0,5 = **2,5 °C par 1 000 ft**.', 'Hauteur où l\'écart s\'annule : 1 000 × (T − Td) ÷ 2,5 = **400 × (T − Td)** pieds.'] },
    { h: 'Après la base' },
    { p: 'Dans le nuage, la condensation rend de la chaleur : la bulle ne perd plus que 1,5 à 2 °C par 1 000 ft en bas de l\'atmosphère, et presque autant que l\'air sec en altitude, où il reste peu de vapeur. C\'est cette chaleur qui donne leur force aux orages.' },
    { tb: [['L\'air ambiant perd…', 'Conclusion'], ['Moins de 1,5 °C par 1 000 ft', 'Stable'], ['Entre 1,5 et 3 °C par 1 000 ft', 'Instable seulement si l\'air est saturé'], ['Plus de 3 °C par 1 000 ft', 'Instable']], head: true } ] },
  { id: 'a-genres', title: 'Fiche des dix genres de nuages', ch: ['m04'], src: ['omm-genres', 'omm-etages'], blocks: [
    { act: 'galerie' },
    { tb: [['Genre', 'Étage habituel', 'Constitution', 'Précipitations', 'À surveiller en vol'], ['Cirrus', 'Supérieur', 'Cristaux', 'Aucune au sol', 'Parfois l\'annonce d\'un front'], ['Cirrocumulus', 'Supérieur', 'Cristaux, un peu d\'eau surfondue', 'Aucune au sol', 'Turbulence possible'], ['Cirrostratus', 'Supérieur', 'Cristaux', 'Aucune au sol', 'Halo ; front chaud possible'], ['Altocumulus', 'Moyen', 'Surtout eau', 'Rares', 'Givrage, turbulence légère'], ['Altostratus', 'Moyen, parfois plus haut', 'Eau et cristaux', 'Continues, faibles', 'Givrage'], ['Nimbostratus', 'Moyen, déborde sur les autres', 'Eau et cristaux', 'Continues', 'Plafond bas, givrage'], ['Stratocumulus', 'Inférieur', 'Eau', 'Faibles', 'Turbulence sous la couche'], ['Stratus', 'Inférieur', 'Eau', 'Bruine', 'Plafond très bas'], ['Cumulus', 'Base inférieure, sommet variable', 'Eau', 'Averses s\'il est développé', 'Ascendances'], ['Cumulonimbus', 'Base inférieure, sommet très haut', 'Eau et cristaux', 'Fortes, grêle', 'Tous les dangers : à éviter']], head: true },
    { p: 'Dans les régions tempérées, l\'OMM place l\'étage moyen entre environ 2 et 7 km, et l\'étage supérieur entre environ 5 et 13 km. Près de l\'équateur l\'étage supérieur monte jusqu\'à environ 18 km ; près des pôles il commence vers 3 km.' } ] },
  { id: 'a-metar', title: 'METAR et TAF commentés', ch: ['m08', 'm13'], src: ['mf'], blocks: [
    { p: 'Messages fictifs. LFXX, LFYY et FMXX ne sont pas de vrais aérodromes.' },
    { code: 'METAR LFXX 190600Z 00000KT 0300 R24/0450N FG VV001 06/06 Q1028' },
    { p: 'Matin calme d\'anticyclone : visibilité 300 m, portée de piste 450 m sans changement, brouillard, visibilité verticale 100 ft, air saturé.' },
    { code: 'METAR LFYY 191430Z 31022G38KT 9999 SCT030TCU 13/04 Q1009 TEMPO SHRA' },
    { p: 'Après un front froid : vent fort rafaleux, bonne visibilité, cumulus bourgeonnants, averses possibles.' },
    { code: 'METAR FMXX 191000Z 12018KT 9999 FEW020 SCT045 29/22 Q1014 NOSIG' },
    { p: 'Alizé dans l\'océan Indien : vent de sud-est régulier, quelques cumulus, aucun changement notable prévu dans les deux heures.' },
    { h: 'Codes utiles' },
    { tb: [['Code', 'Sens', 'Code', 'Sens'], ['− / +', 'Faible / fort', 'VC', 'Au voisinage'], ['TS', 'Orage', 'SH', 'Averses'], ['FZ', 'Se congelant', 'BL', 'Chasse élevée (poussière, neige)'], ['RA, DZ', 'Pluie, bruine', 'SN, SG', 'Neige, neige en grains'], ['GR, GS', 'Grêle, grésil', 'PL', 'Granules de glace'], ['FG, BR', 'Brouillard, brume', 'HZ, DU, SA', 'Brume sèche, poussière, sable'], ['VA', 'Cendres volcaniques', 'SQ', 'Grain'], ['NSC', 'Pas de nuage significatif', 'NOSIG', 'Pas de changement significatif'], ['CAVOK', 'Visibilité et nuages sans gêne', 'VV', 'Visibilité verticale']], head: true } ] },
  { id: 'a-givrage', title: 'Givrage et piste : repères', ch: ['m05', 'm11'], blocks: [
    { fig: 'precipitations' },
    { tb: [['Situation', 'Givrage structurel ?'], ['Air clair et sec, −20 °C', 'Non attendu'], ['Stratus, −5 °C', 'Possible : givre blanc'], ['Cumulus développé, −8 °C', 'Possible, parfois fort : givre transparent'], ['Pluie verglaçante, −2 °C', 'Très fort'], ['Cirrus, −45 °C', 'Très peu probable : surtout des cristaux']], head: true },
    { h: 'Code d\'état de piste (format mondial de l\'OACI)' },
    { tb: [['Code', 'Exemple de surface', 'Freinage'], ['6', 'Sèche', 'Normal'], ['5', 'Mouillée, givre léger', 'Bon'], ['4', 'Neige compactée, très froid', 'Bon à moyen'], ['3', 'Neige sèche ou mouillée', 'Moyen'], ['2', 'Eau stagnante ou neige fondante', 'Moyen à faible'], ['1', 'Glace', 'Faible'], ['0', 'Glace mouillée', 'Presque nul']], head: true },
    { note: 'Tableau simplifié pour apprendre. Pour un vol réel : le rapport de piste officiel et le manuel de l\'appareil.' } ] },
  { id: 'a-vecteurs', title: 'Vecteurs et vent : la démonstration', ch: ['l-vecteurs', 'l-travers', 'l-cisaillement'], blocks: [
    { fig: 'triangle' },
    { p: 'On découpe chaque flèche en une part « vers l\'est » et une part « vers le nord ». Pour une direction θ comptée depuis le nord, dans le sens des aiguilles d\'une montre :' },
    { f: 'est = V × sin θ\nnord = V × cos θ' },
    { ex: 'Vitesse air 110 kt, cap 060°. Vent 330°/25 kt.', steps: ['Air : est = 110 × sin 60° = 95,3 ; nord = 110 × cos 60° = 55,0.', 'Le vent **vient** de 330°, il **va** vers 150° : est = 25 × sin 150° = 12,5 ; nord = 25 × cos 150° = −21,7.', 'Sol : est = 107,8 ; nord = 33,3.', 'Vitesse sol : √(107,8² + 33,3²) ≈ **113 kt**.', 'Route : arctan(107,8 ÷ 33,3) ≈ **073°**. Dérive : 13° à droite.'] } ] },
  { id: 'a-carte', title: 'Lire une carte, du général au détail', ch: ['m06', 'm07', 'm12', 'm13'], blocks: [
    { p: 'Carte fictive. Elle montre une dépression de l\'hémisphère Nord et ses deux fronts.' },
    { fig: 'perturbation' },
    { ul: ['**Titre et heure de validité** d\'abord : prévue pour quand ?', '**L et H** : centres de basse et de haute pression.', '**Ligne bleue à triangles** : front froid. **Ligne rouge à demi-cercles** : front chaud. Les symboles sont du côté vers lequel le front avance.', '**Flèches** : sens du vent.'] },
    { p: 'Sur une **TEMSI**, les zones entourées d\'un trait festonné décrivent les nuages ; deux nombres superposés donnent le sommet et la base, en niveaux de vol. Sur une **WINTEM**, une hampe donne la direction du vent : petite barbule 5 kt, grande barbule 10 kt, fanion 50 kt.' } ] },
];
