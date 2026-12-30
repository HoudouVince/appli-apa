/* Maquette APA – fiche de séance, reprise de la « Trame de séance d'APA » : date et numéro, vu la séance précédente, objectifs, à renforcer,
   échauffement, exercices 1 à 5, retour au calme (saturation, fréquence cardiaque, RPE, douleur, fatigue), bilan de fin de séance.
   Mesures : par exercice (x.o2, x.bpm, x.rpe, x.dl, x.fat, x.com), et pour toute la phase à l'échauffement et au retour au calme (s.mes[0], s.mes[2]). */
'use strict';
{
const { jour } = MAQ.dates;
MAQ.NB_EX = 5;
/* Mots du visuel de Borg de Thaïs (0 à 10), à la place de ceux de la trame papier. */
const mot = n => MAQ.BORG['0-10'].find(x => x[0] === n)[1].toLowerCase();
MAQ.REPERES = `Repères RPE : ${[0, 3, 5, 7, 10].map(n => `${n} ${mot(n)}`).join(', ')}. Noter toute douleur, essoufflement ou adaptation nécessaire.`;
MAQ.numeroS = (p, s) => p.seances.filter(x => x.lieu === 'c').findIndex(x => x.id === s.id) + 1;
MAQ.precedente = (p, s) => p.seances.filter(x => x.lieu === 'c' && x.fait && x.id !== s.id && (x.date + x.h) <= (s.date + s.h)).at(-1);
/* Exemple : la dernière séance de Jeanne est remplie, la suivante est préparée. */
const maj = MAQ.mettreAJour;
MAQ.mettreAJour = E => {
  maj(E); if (E.majT) return E; E.majT = 1;
  const p = E.patients.find(x => x.nom === 'Jeanne (fictive)'), S = p?.seances.filter(s => s.lieu === 'c') || [], a = S.filter(s => s.fait).at(-1), n = S.find(s => !s.fait && s.date >= jour());
  if (!a || a.mes || a.com) return E;
  a.mes = { 0: { o2: '97', bpm: '88', rpe: '2', dl: '1', fat: '1' }, 2: { o2: '98', bpm: '82', rpe: '1', dl: '1', fat: '3' } };
  [['96', '104', '4', '2', '2'], ['96', '108', '5', '2', '3'], ['95', '112', '5', '3', '3'], ['96', '106', '4', '2', '4'], ['96', '110', '5', '3', '4']].forEach(([o2, bpm, rpe, dl, fat], i) => { if (a.blocs[1][i]) Object.assign(a.blocs[1][i], { o2, bpm, rpe, dl, fat }); });
  if (a.blocs[1][2]) a.blocs[1][2].com = 'Amplitude réduite, dernière série plus courte. À reprendre plus léger.';
  Object.assign(a, { objS: 'Renforcer les jambes sans douleur', renf: 'Appuis et équilibre', com: 'Bonne séance. Fatigue en fin de parcours, garder des pauses plus longues.' });
  if (n) Object.assign(n, { objS: 'Se relever d’une chaise plus facilement', renf: 'Mollets, stabilité du genou droit' });
  return E;
};
}
