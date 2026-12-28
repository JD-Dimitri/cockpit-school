// Écrit par tools/fiches/relier.py : plans à l'encre (tools/fiches/plans.py) ; w et h : largeur et hauteur du cadre, en mètres. Ne pas modifier à la main.
import a320_profil from '../../../assets/plans/a320_profil.webp';
import a320_face from '../../../assets/plans/a320_face.webp';
import a320_dessus from '../../../assets/plans/a320_dessus.webp';
import a330_profil from '../../../assets/plans/a330_profil.webp';
import a330_face from '../../../assets/plans/a330_face.webp';
import a330_dessus from '../../../assets/plans/a330_dessus.webp';
import a350_profil from '../../../assets/plans/a350_profil.webp';
import a350_face from '../../../assets/plans/a350_face.webp';
import a350_dessus from '../../../assets/plans/a350_dessus.webp';
import aerospatiale_et_bac_concorde_profil from '../../../assets/plans/aerospatiale-et-bac-concorde_profil.webp';
import aerospatiale_et_bac_concorde_face from '../../../assets/plans/aerospatiale-et-bac-concorde_face.webp';
import aerospatiale_et_bac_concorde_dessus from '../../../assets/plans/aerospatiale-et-bac-concorde_dessus.webp';
import b777_profil from '../../../assets/plans/b777_profil.webp';
import b777_face from '../../../assets/plans/b777_face.webp';
import b777_dessus from '../../../assets/plans/b777_dessus.webp';
import bleriot_bleriot_xi_profil from '../../../assets/plans/bleriot-bleriot-xi_profil.webp';
import bleriot_bleriot_xi_face from '../../../assets/plans/bleriot-bleriot-xi_face.webp';
import bleriot_bleriot_xi_dessus from '../../../assets/plans/bleriot-bleriot-xi_dessus.webp';
import breguet_14_profil from '../../../assets/plans/breguet-14_profil.webp';
import breguet_14_face from '../../../assets/plans/breguet-14_face.webp';
import breguet_14_dessus from '../../../assets/plans/breguet-14_dessus.webp';
import c172_profil from '../../../assets/plans/c172_profil.webp';
import c172_face from '../../../assets/plans/c172_face.webp';
import c172_dessus from '../../../assets/plans/c172_dessus.webp';
import curtiss_jn_4_jenny_profil from '../../../assets/plans/curtiss-jn-4-jenny_profil.webp';
import curtiss_jn_4_jenny_face from '../../../assets/plans/curtiss-jn-4-jenny_face.webp';
import curtiss_jn_4_jenny_dessus from '../../../assets/plans/curtiss-jn-4-jenny_dessus.webp';
import deperdussin_monocoque_profil from '../../../assets/plans/deperdussin-monocoque_profil.webp';
import deperdussin_monocoque_face from '../../../assets/plans/deperdussin-monocoque_face.webp';
import deperdussin_monocoque_dessus from '../../../assets/plans/deperdussin-monocoque_dessus.webp';
import douglas_dc_3_profil from '../../../assets/plans/douglas-dc-3_profil.webp';
import douglas_dc_3_face from '../../../assets/plans/douglas-dc-3_face.webp';
import douglas_dc_3_dessus from '../../../assets/plans/douglas-dc-3_dessus.webp';
import farman_farman_iv_profil from '../../../assets/plans/farman-farman-iv_profil.webp';
import farman_farman_iv_face from '../../../assets/plans/farman-farman-iv_face.webp';
import farman_farman_iv_dessus from '../../../assets/plans/farman-farman-iv_dessus.webp';
import fokker_dr_i_profil from '../../../assets/plans/fokker-dr-i_profil.webp';
import fokker_dr_i_face from '../../../assets/plans/fokker-dr-i_face.webp';
import fokker_dr_i_dessus from '../../../assets/plans/fokker-dr-i_dessus.webp';
import ford_4_at_trimotor_profil from '../../../assets/plans/ford-4-at-trimotor_profil.webp';
import ford_4_at_trimotor_face from '../../../assets/plans/ford-4-at-trimotor_face.webp';
import ford_4_at_trimotor_dessus from '../../../assets/plans/ford-4-at-trimotor_dessus.webp';
import h125_profil from '../../../assets/plans/h125_profil.webp';
import h125_face from '../../../assets/plans/h125_face.webp';
import h125_dessus from '../../../assets/plans/h125_dessus.webp';
import junkers_f_13_profil from '../../../assets/plans/junkers-f-13_profil.webp';
import junkers_f_13_face from '../../../assets/plans/junkers-f-13_face.webp';
import junkers_f_13_dessus from '../../../assets/plans/junkers-f-13_dessus.webp';
import latecoere_late_28_profil from '../../../assets/plans/latecoere-late-28_profil.webp';
import latecoere_late_28_face from '../../../assets/plans/latecoere-late-28_face.webp';
import latecoere_late_28_dessus from '../../../assets/plans/latecoere-late-28_dessus.webp';
import levavasseur_antoinette_iv_profil from '../../../assets/plans/levavasseur-antoinette-iv_profil.webp';
import levavasseur_antoinette_iv_face from '../../../assets/plans/levavasseur-antoinette-iv_face.webp';
import levavasseur_antoinette_iv_dessus from '../../../assets/plans/levavasseur-antoinette-iv_dessus.webp';
import lj60_profil from '../../../assets/plans/lj60_profil.webp';
import lj60_face from '../../../assets/plans/lj60_face.webp';
import lj60_dessus from '../../../assets/plans/lj60_dessus.webp';
import lockheed_et_lockheed_martin_u_2s_dragon_lady_profil from '../../../assets/plans/lockheed-et-lockheed-martin-u-2s-dragon-lady_profil.webp';
import lockheed_et_lockheed_martin_u_2s_dragon_lady_face from '../../../assets/plans/lockheed-et-lockheed-martin-u-2s-dragon-lady_face.webp';
import lockheed_et_lockheed_martin_u_2s_dragon_lady_dessus from '../../../assets/plans/lockheed-et-lockheed-martin-u-2s-dragon-lady_dessus.webp';
import lockheed_vega_profil from '../../../assets/plans/lockheed-vega_profil.webp';
import lockheed_vega_face from '../../../assets/plans/lockheed-vega_face.webp';
import lockheed_vega_dessus from '../../../assets/plans/lockheed-vega_dessus.webp';
import montgolfier_montgolfiere_profil from '../../../assets/plans/montgolfier-montgolfiere_profil.webp';
import montgolfier_montgolfiere_face from '../../../assets/plans/montgolfier-montgolfiere_face.webp';
import montgolfier_montgolfiere_dessus from '../../../assets/plans/montgolfier-montgolfiere_dessus.webp';
import r44_profil from '../../../assets/plans/r44_profil.webp';
import r44_face from '../../../assets/plans/r44_face.webp';
import r44_dessus from '../../../assets/plans/r44_dessus.webp';
import rafale_profil from '../../../assets/plans/rafale_profil.webp';
import rafale_face from '../../../assets/plans/rafale_face.webp';
import rafale_dessus from '../../../assets/plans/rafale_dessus.webp';
import ryan_nyp_spirit_of_st_louis_profil from '../../../assets/plans/ryan-nyp-spirit-of-st-louis_profil.webp';
import ryan_nyp_spirit_of_st_louis_face from '../../../assets/plans/ryan-nyp-spirit-of-st-louis_face.webp';
import ryan_nyp_spirit_of_st_louis_dessus from '../../../assets/plans/ryan-nyp-spirit-of-st-louis_dessus.webp';
import s76_profil from '../../../assets/plans/s76_profil.webp';
import s76_face from '../../../assets/plans/s76_face.webp';
import s76_dessus from '../../../assets/plans/s76_dessus.webp';
import santos_dumont_14_bis_profil from '../../../assets/plans/santos-dumont-14-bis_profil.webp';
import santos_dumont_14_bis_face from '../../../assets/plans/santos-dumont-14-bis_face.webp';
import santos_dumont_14_bis_dessus from '../../../assets/plans/santos-dumont-14-bis_dessus.webp';
import santos_dumont_demoiselle_profil from '../../../assets/plans/santos-dumont-demoiselle_profil.webp';
import santos_dumont_demoiselle_face from '../../../assets/plans/santos-dumont-demoiselle_face.webp';
import santos_dumont_demoiselle_dessus from '../../../assets/plans/santos-dumont-demoiselle_dessus.webp';
import spad_s_xiii_profil from '../../../assets/plans/spad-s-xiii_profil.webp';
import spad_s_xiii_face from '../../../assets/plans/spad-s-xiii_face.webp';
import spad_s_xiii_dessus from '../../../assets/plans/spad-s-xiii_dessus.webp';
import supermarine_spitfire_profil from '../../../assets/plans/supermarine-spitfire_profil.webp';
import supermarine_spitfire_face from '../../../assets/plans/supermarine-spitfire_face.webp';
import supermarine_spitfire_dessus from '../../../assets/plans/supermarine-spitfire_dessus.webp';
import voisin_voisin_1907_profil from '../../../assets/plans/voisin-voisin-1907_profil.webp';
import voisin_voisin_1907_face from '../../../assets/plans/voisin-voisin-1907_face.webp';
import voisin_voisin_1907_dessus from '../../../assets/plans/voisin-voisin-1907_dessus.webp';
import wright_flyer_profil from '../../../assets/plans/wright-flyer_profil.webp';
import wright_flyer_face from '../../../assets/plans/wright-flyer_face.webp';
import wright_flyer_dessus from '../../../assets/plans/wright-flyer_dessus.webp';
export type Vue3 = { src: string; w: number; h: number };
export type Plan = { v: { profil: Vue3; face: Vue3; dessus: Vue3 } };
export const PLANS: Record<string, Plan> = {
  'a320': { v: { profil: { src: a320_profil, w: 37.83, h: 11.85 }, face: { src: a320_face, w: 36.03, h: 11.85 }, dessus: { src: a320_dessus, w: 37.83, h: 36.03 } } },
  'a330': { v: { profil: { src: a330_profil, w: 64.3, h: 17.08 }, face: { src: a330_face, w: 64.35, h: 17.08 }, dessus: { src: a330_dessus, w: 64.3, h: 64.35 } } },
  'a350': { v: { profil: { src: a350_profil, w: 68.11, h: 17.34 }, face: { src: a350_face, w: 65.14, h: 17.34 }, dessus: { src: a350_dessus, w: 68.11, h: 65.14 } } },
  'aerospatiale-et-bac-concorde': { v: { profil: { src: aerospatiale_et_bac_concorde_profil, w: 64.13, h: 12.03 }, face: { src: aerospatiale_et_bac_concorde_face, w: 25.95, h: 12.03 }, dessus: { src: aerospatiale_et_bac_concorde_dessus, w: 64.13, h: 25.95 } } },
  'b777': { v: { profil: { src: b777_profil, w: 74.84, h: 18.9 }, face: { src: b777_face, w: 65.21, h: 18.9 }, dessus: { src: b777_dessus, w: 74.84, h: 65.21 } } },
  'bleriot-bleriot-xi': { v: { profil: { src: bleriot_bleriot_xi_profil, w: 8.26, h: 2.65 }, face: { src: bleriot_bleriot_xi_face, w: 7.84, h: 2.65 }, dessus: { src: bleriot_bleriot_xi_dessus, w: 8.26, h: 7.84 } } },
  'breguet-14': { v: { profil: { src: breguet_14_profil, w: 8.95, h: 3.41 }, face: { src: breguet_14_face, w: 14.44, h: 3.41 }, dessus: { src: breguet_14_dessus, w: 8.95, h: 14.44 } } },
  'c172': { v: { profil: { src: c172_profil, w: 8.89, h: 2.85 }, face: { src: c172_face, w: 11.06, h: 2.85 }, dessus: { src: c172_dessus, w: 8.89, h: 11.06 } } },
  'curtiss-jn-4-jenny': { v: { profil: { src: curtiss_jn_4_jenny_profil, w: 8.4, h: 3.08 }, face: { src: curtiss_jn_4_jenny_face, w: 13.37, h: 3.08 }, dessus: { src: curtiss_jn_4_jenny_dessus, w: 8.4, h: 13.37 } } },
  'deperdussin-monocoque': { v: { profil: { src: deperdussin_monocoque_profil, w: 6.14, h: 2.34 }, face: { src: deperdussin_monocoque_face, w: 6.68, h: 2.34 }, dessus: { src: deperdussin_monocoque_dessus, w: 6.14, h: 6.68 } } },
  'douglas-dc-3': { v: { profil: { src: douglas_dc_3_profil, w: 19.16, h: 6.01 }, face: { src: douglas_dc_3_face, w: 29.11, h: 6.01 }, dessus: { src: douglas_dc_3_dessus, w: 19.16, h: 29.11 } } },
  'farman-farman-iv': { v: { profil: { src: farman_farman_iv_profil, w: 12.06, h: 3.56 }, face: { src: farman_farman_iv_face, w: 10.06, h: 3.56 }, dessus: { src: farman_farman_iv_dessus, w: 12.06, h: 10.06 } } },
  'fokker-dr-i': { v: { profil: { src: fokker_dr_i_profil, w: 5.81, h: 2.99 }, face: { src: fokker_dr_i_face, w: 7.23, h: 2.99 }, dessus: { src: fokker_dr_i_dessus, w: 5.81, h: 7.23 } } },
  'ford-4-at-trimotor': { v: { profil: { src: ford_4_at_trimotor_profil, w: 15.31, h: 3.7 }, face: { src: ford_4_at_trimotor_face, w: 22.68, h: 3.7 }, dessus: { src: ford_4_at_trimotor_dessus, w: 15.31, h: 22.68 } } },
  'h125': { v: { profil: { src: h125_profil, w: 13.53, h: 3.63 }, face: { src: h125_face, w: 10.76, h: 3.63 }, dessus: { src: h125_dessus, w: 13.53, h: 10.76 } } },
  'junkers-f-13': { v: { profil: { src: junkers_f_13_profil, w: 9.67, h: 3.58 }, face: { src: junkers_f_13_face, w: 14.88, h: 3.58 }, dessus: { src: junkers_f_13_dessus, w: 9.67, h: 14.88 } } },
  'latecoere-late-28': { v: { profil: { src: latecoere_late_28_profil, w: 13.7, h: 5.05 }, face: { src: latecoere_late_28_face, w: 19.36, h: 5.05 }, dessus: { src: latecoere_late_28_dessus, w: 13.7, h: 19.36 } } },
  'levavasseur-antoinette-iv': { v: { profil: { src: levavasseur_antoinette_iv_profil, w: 11.57, h: 3.07 }, face: { src: levavasseur_antoinette_iv_face, w: 12.87, h: 3.07 }, dessus: { src: levavasseur_antoinette_iv_dessus, w: 11.57, h: 12.87 } } },
  'lj60': { v: { profil: { src: lj60_profil, w: 17.97, h: 4.65 }, face: { src: lj60_face, w: 13.49, h: 4.65 }, dessus: { src: lj60_dessus, w: 17.97, h: 13.49 } } },
  'lockheed-et-lockheed-martin-u-2s-dragon-lady': { v: { profil: { src: lockheed_et_lockheed_martin_u_2s_dragon_lady_profil, w: 19.18, h: 5.26 }, face: { src: lockheed_et_lockheed_martin_u_2s_dragon_lady_face, w: 32.16, h: 5.26 }, dessus: { src: lockheed_et_lockheed_martin_u_2s_dragon_lady_dessus, w: 19.18, h: 32.16 } } },
  'lockheed-vega': { v: { profil: { src: lockheed_vega_profil, w: 8.45, h: 2.66 }, face: { src: lockheed_vega_face, w: 12.56, h: 2.66 }, dessus: { src: lockheed_vega_dessus, w: 8.45, h: 12.56 } } },
  'montgolfier-montgolfiere': { v: { profil: { src: montgolfier_montgolfiere_profil, w: 15.13, h: 23.12 }, face: { src: montgolfier_montgolfiere_face, w: 15.13, h: 23.12 }, dessus: { src: montgolfier_montgolfiere_dessus, w: 15.13, h: 15.13 } } },
  'r44': { v: { profil: { src: r44_profil, w: 12.03, h: 3.53 }, face: { src: r44_face, w: 10.12, h: 3.53 }, dessus: { src: r44_dessus, w: 12.03, h: 10.12 } } },
  'rafale': { v: { profil: { src: rafale_profil, w: 15.72, h: 5.37 }, face: { src: rafale_face, w: 11.06, h: 5.37 }, dessus: { src: rafale_dessus, w: 15.72, h: 11.06 } } },
  'ryan-nyp-spirit-of-st-louis': { v: { profil: { src: ryan_nyp_spirit_of_st_louis_profil, w: 9.0, h: 3.25 }, face: { src: ryan_nyp_spirit_of_st_louis_face, w: 14.07, h: 3.25 }, dessus: { src: ryan_nyp_spirit_of_st_louis_dessus, w: 9.0, h: 14.07 } } },
  's76': { v: { profil: { src: s76_profil, w: 16.01, h: 5.2 }, face: { src: s76_face, w: 13.5, h: 5.2 }, dessus: { src: s76_dessus, w: 16.01, h: 13.5 } } },
  'santos-dumont-14-bis': { v: { profil: { src: santos_dumont_14_bis_profil, w: 9.76, h: 3.81 }, face: { src: santos_dumont_14_bis_face, w: 11.56, h: 3.81 }, dessus: { src: santos_dumont_14_bis_dessus, w: 9.76, h: 11.56 } } },
  'santos-dumont-demoiselle': { v: { profil: { src: santos_dumont_demoiselle_profil, w: 6.1, h: 2.43 }, face: { src: santos_dumont_demoiselle_face, w: 5.52, h: 2.43 }, dessus: { src: santos_dumont_demoiselle_dessus, w: 6.1, h: 5.52 } } },
  'spad-s-xiii': { v: { profil: { src: spad_s_xiii_profil, w: 6.29, h: 2.64 }, face: { src: spad_s_xiii_face, w: 8.29, h: 2.64 }, dessus: { src: spad_s_xiii_dessus, w: 6.29, h: 8.29 } } },
  'supermarine-spitfire': { v: { profil: { src: supermarine_spitfire_profil, w: 9.81, h: 3.34 }, face: { src: supermarine_spitfire_face, w: 11.26, h: 3.34 }, dessus: { src: supermarine_spitfire_dessus, w: 9.81, h: 11.26 } } },
  'voisin-voisin-1907': { v: { profil: { src: voisin_voisin_1907_profil, w: 13.52, h: 3.42 }, face: { src: voisin_voisin_1907_face, w: 10.87, h: 3.42 }, dessus: { src: voisin_voisin_1907_dessus, w: 13.52, h: 10.87 } } },
  'wright-flyer': { v: { profil: { src: wright_flyer_profil, w: 6.47, h: 2.93 }, face: { src: wright_flyer_face, w: 12.36, h: 2.93 }, dessus: { src: wright_flyer_dessus, w: 6.47, h: 12.36 } } },
};
