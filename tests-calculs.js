/* Appli APA – module Tests : fonctions de calcul communes (aucun accès à la page). */
'use strict';
const APA = {};

APA.nb = (x, d = 0) => x == null || !isFinite(x) ? '–' : x.toLocaleString('fr-FR', { minimumFractionDigits: d, maximumFractionDigits: d });
APA.moy = a => a.reduce((s, x) => s + x, 0) / a.length;
APA.remplis = (v, ...cles) => cles.map(c => v[c]).filter(x => typeof x === 'number' && isFinite(x));

/* Ligne d'un barème dont les deux premières colonnes sont âge mini et âge maxi. */
APA.ligne = (tab, age) => tab.find(l => age >= l[0] && age <= l[1]) || null;

/* Interpolation linéaire entre deux âges ; null hors de la plage (on n'extrapole jamais). */
APA.interp = (tab, age, col = 1) => {
  if (age < tab[0][0] || age > tab[tab.length - 1][0]) return null;
  for (let i = 0; i < tab.length - 1; i++) {
    const a = tab[i], b = tab[i + 1];
    if (age >= a[0] && age <= b[0]) return a[col] + (b[col] - a[col]) * (age - a[0]) / (b[0] - a[0]);
  }
  return tab[0][col];
};

/* Position par rapport à une moyenne ± écart-type (convention de l'appli : 1 écart-type). */
APA.classeEcart = (val, moy, et, plusHautMieux = true) => {
  const z = (val - moy) / et * (plusHautMieux ? 1 : -1);
  if (z < -2) return ['alerte', 'Très en dessous de la moyenne'];
  if (z < -1) return ['bas', 'En dessous de la moyenne'];
  if (z <= 1) return ['moyen', 'Dans la moyenne'];
  return ['haut', 'Au-dessus de la moyenne'];
};

/* Position parmi des centiles 10-25-50-75-90. */
APA.classeCentiles = (val, c) => {
  if (val < c[0]) return ['alerte', 'Très faible (sous le 10e centile)'];
  if (val < c[1]) return ['bas', 'Faible (10e au 25e centile)'];
  if (val <= c[3]) return ['moyen', 'Dans la moyenne (25e au 75e centile)'];
  if (val <= c[4]) return ['haut', 'Élevé (75e au 90e centile)'];
  return ['haut', 'Très élevé (au-dessus du 90e centile)'];
};

/* Position avec seulement trois centiles 10-50-90. */
APA.classe3 = (val, c) => {
  if (val < c[0]) return ['alerte', 'Très faible (sous le 10e centile)'];
  if (val < c[1]) return ['bas', 'Sous la médiane (10e au 50e centile)'];
  if (val <= c[2]) return ['moyen', 'À la médiane ou au-dessus (50e au 90e centile)'];
  return ['haut', 'Très élevé (au-dessus du 90e centile)'];
};

/* VO2max en ml/min/kg, Cooper Institute : centiles 40, 60, 80, 95. */
APA.VO2 = {
  H: [[20, 29, 41.7, 45.4, 51.1, 55.4], [30, 39, 40.5, 44, 48.3, 54], [40, 49, 38.5, 42.4, 46.4, 52.5], [50, 59, 35.6, 39.2, 43.4, 48.9], [60, 69, 32.3, 35.5, 39.5, 45.7], [70, 79, 29.4, 32.3, 36.7, 42.1]],
  F: [[20, 29, 36.1, 39.5, 43.9, 49.6], [30, 39, 34.4, 37.8, 42.4, 47.4], [40, 49, 33, 36.3, 39.7, 45.3], [50, 59, 30.1, 33, 36.7, 41.1], [60, 69, 27.5, 30, 33, 37.8], [70, 79, 25.9, 28.1, 30.9, 36.7]]
};
APA.classeVO2 = (vo2, p) => {
  const l = APA.ligne(APA.VO2[p.sexe], p.age);
  if (!l) return ['info', 'Pas de barème de VO₂max pour cet âge (20 à 79 ans)'];
  if (vo2 < l[2]) return ['bas', 'VO₂max faible pour l’âge et le sexe'];
  if (vo2 < l[3]) return ['moyen', 'VO₂max passable pour l’âge et le sexe'];
  if (vo2 < l[4]) return ['moyen', 'VO₂max bonne pour l’âge et le sexe'];
  if (vo2 < l[5]) return ['haut', 'VO₂max excellente pour l’âge et le sexe'];
  return ['haut', 'VO₂max supérieure pour l’âge et le sexe'];
};

/* Facteur de correction d'âge d'Åstrand, défini de 15 à 65 ans. */
APA.FACTEUR = [[15, 1.10], [25, 1.00], [35, 0.87], [40, 0.83], [45, 0.78], [50, 0.75], [55, 0.71], [60, 0.68], [65, 0.65]];

/* Exactitude d'une évolution par rapport au changement minimal retenu. */
APA.evolution = (avant, apres, sens, seuil) => {
  const d = apres - avant, mieux = sens === 'haut' ? d > 0 : d < 0;
  if (d === 0) return { d, niv: 'info', txt: 'Résultat identique au précédent' };
  if (seuil == null) return { d, niv: 'info', txt: (mieux ? 'En progrès' : 'En baisse') + ' (pas de seuil de changement publié retenu)' };
  if (Math.abs(d) < seuil - 1e-9) return { d, niv: 'info', txt: 'Changement trop petit pour conclure' };
  return mieux ? { d, niv: 'haut', txt: 'Progrès réel' } : { d, niv: 'bas', txt: 'Baisse réelle' };
};

if (typeof module !== 'undefined') module.exports = APA;
