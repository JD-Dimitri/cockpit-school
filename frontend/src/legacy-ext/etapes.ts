/**
 * ÉTAPES NUMÉROTÉES DE 0 À N (demande de l'auteur, 07/12/2026 21:43 : « numéroter de 0 à … nombre d'étapes, de la salle de préparation
 * à l'atterrissage et au débarquement »).
 * Le parcours guidé commence déjà à l'étape 0 (salle de préparation : briefing et dossier de vol). On ajoute l'étape explicite
 * « Débarquement des passagers » juste avant la fin, pour tout parcours avec passagers : la numérotation va donc de 0 (salle de
 * préparation) à N (fin), en passant par l'atterrissage, le roulage, le parking et le débarquement.
 * Liste publiée pour le cours : window.__PS_ETAPES__.list().
 */
export const ETAPES_EXT = String.raw`(function(){
  if (window.__PS_ETAPES__ || typeof stepsFor !== 'function') return;
  var _sf = stepsFor;
  stepsFor = function(){ var st = _sf.apply(this, arguments);
    try { if (!st || !st.length || MI && MI.escale === 1 || st.some(function(s){ return s.emb === 'deb'; })) return st;   /* escale technique : personne ne descend */
      var n = 0; try { var c = window.__PS_CREW__ ? (__PS_CREW__() || {}) : {}; n = String(c.paxl || '').split('\n').filter(function(l){ return l.trim(); }).length; } catch (e) {}
      var hasPax = st.some(function(s){ return s.emb === 'pax'; }) || n > 0; if (!hasPax) return st;
      var fin = st.length - 1, isFin = /Fin/i.test(st[fin].ph || '') || st[fin].calc === 'end'; if (!isFin) return st;
      st.splice(fin, 0, { ph: 'Parking', t: 'Débarquement des passagers', emb: 'deb',
        txt: 'Moteurs arrêtés, feu anticollision (BEACON) éteint, consigne « attachez vos ceintures » éteinte : la porte est ouverte (passerelle ou escalier). '
          + 'Les passagers quittent l\'appareil par la porte avant, de l\'avant vers l\'arrière, sous la surveillance du personnel de cabine ; '
          + 'l\'équipage fait le tour de la cabine (objets oubliés) puis complète le carnet de route (TECHLOG).',
        items: [['Passagers débarqués', function(){ return !!(window.__PS_EMB__ && __PS_EMB__.E.debDone); }, null, null]] });
    } catch (e) {}
    return st; };
  window.__PS_ETAPES__ = { list: function(){ try { return (GD.steps || []).map(function(s, i){ return { n: i, ph: s.ph, t: s.t }; }); } catch (e) { return []; } } };
})();`;
