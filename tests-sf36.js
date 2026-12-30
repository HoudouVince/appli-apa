/* Appli APA – questionnaire de qualité de vie aux bilans.
   Base : RAND 36-Item Health Survey 1.0 (utilisation permise par RAND avec mention de l’origine).
   Traduction française faite pour cette appli, NON validée. La version française validée (Leplège) est protégée :
   pour la mettre à la place, changer seulement les textes ci-dessous, pas les numéros ni l’ordre des réponses. */
'use strict';
{
const LIM = ['Oui, beaucoup', 'Oui, un peu', 'Non, pas du tout'], ON = ['Oui', 'Non'];
const FREQ6 = ['Tout le temps', 'La plupart du temps', 'Une bonne partie du temps', 'Une partie du temps', 'Un peu de temps', 'Jamais'];
const GENE = ['Pas du tout', 'Légèrement', 'Moyennement', 'Beaucoup', 'Énormément'], VF = ['Tout à fait vrai', 'Plutôt vrai', 'Je ne sais pas', 'Plutôt faux', 'Tout à fait faux'];
/* [titre, consigne, [[numéro, question, réponses]…]] ; la réponse vaut 1, 2, 3… dans l’ordre. */
const BLOCS = [
  ['Votre santé en général', '', [
    [1, 'Comment jugez-vous votre santé en général ?', ['Excellente', 'Très bonne', 'Bonne', 'Passable', 'Mauvaise']],
    [2, 'Et si vous la comparez à celle d’il y a un an ?', ['Bien meilleure', 'Un peu meilleure', 'À peu près pareille', 'Un peu moins bonne', 'Bien moins bonne']]]],
  ['Vos activités de tous les jours', 'En ce moment, votre santé vous limite-t-elle pour faire ces activités ?', [
    [3, 'Des efforts intenses : courir, porter des objets lourds, faire un sport exigeant', LIM],
    [4, 'Des efforts modérés : bouger une table, passer l’aspirateur, jouer aux boules', LIM],
    [5, 'Soulever ou porter les courses', LIM], [6, 'Monter plusieurs étages à pied', LIM], [7, 'Monter un seul étage à pied', LIM],
    [8, 'Se pencher, se mettre à genoux ou s’accroupir', LIM], [9, 'Marcher plus d’un kilomètre et demi', LIM],
    [10, 'Marcher plusieurs centaines de mètres', LIM], [11, 'Marcher une centaine de mètres', LIM], [12, 'Se laver ou s’habiller sans aide', LIM]]],
  ['Conséquences de votre état physique', 'Ces 4 dernières semaines, votre santé physique a-t-elle eu ces effets sur votre travail ou vos activités habituelles ?', [
    [13, 'Vous y avez passé moins de temps', ON], [14, 'Vous en avez fait moins que vous ne vouliez', ON],
    [15, 'Certaines tâches ou activités vous étaient impossibles', ON], [16, 'Vous avez eu du mal à les faire, il a fallu forcer', ON]]],
  ['Conséquences de votre état émotionnel', 'Ces 4 dernières semaines, le fait de vous sentir triste, anxieux ou anxieuse a-t-il eu ces effets sur votre travail ou vos activités habituelles ?', [
    [17, 'Vous y avez passé moins de temps', ON], [18, 'Vous en avez fait moins que vous ne vouliez', ON], [19, 'Vous les avez faites avec moins de soin que d’habitude', ON]]],
  ['Vie sociale et douleur', 'Ces 4 dernières semaines :', [
    [20, 'Votre santé physique ou vos émotions ont-elles gêné vos relations avec votre famille, vos amis, vos voisins ou d’autres groupes ?', GENE],
    [21, 'Avez-vous eu des douleurs dans le corps ?', ['Aucune', 'Très légères', 'Légères', 'Moyennes', 'Fortes', 'Très fortes']],
    [22, 'La douleur vous a-t-elle gêné dans votre travail, à l’extérieur ou à la maison ?', GENE]]],
  ['Comment vous vous êtes senti', 'Ces 4 dernières semaines, combien de temps avez-vous été dans cet état ?', [
    [23, 'Plein d’entrain', FREQ6], [24, 'Très nerveux', FREQ6], [25, 'Si abattu que rien ne pouvait vous réconforter', FREQ6],
    [26, 'Calme et apaisé', FREQ6], [27, 'Débordant d’énergie', FREQ6], [28, 'Découragé et triste', FREQ6],
    [29, 'Épuisé', FREQ6], [30, 'Heureux', FREQ6], [31, 'Fatigué', FREQ6],
    [32, 'Votre santé physique ou vos émotions ont gêné votre vie sociale, comme voir vos amis ou vos proches', ['Tout le temps', 'La plupart du temps', 'Une partie du temps', 'Un peu de temps', 'Jamais']]]],
  ['Votre regard sur votre santé', 'Ces phrases sont-elles vraies ou fausses pour vous ?', [
    [33, 'Je tombe malade un peu plus facilement que les autres', VF], [34, 'Ma santé est aussi bonne que celle des gens que je connais', VF],
    [35, 'Je m’attends à ce que ma santé se dégrade', VF], [36, 'Ma santé est excellente', VF]]]];

/* Points par réponse, table de cotation RAND. */
const PTS = {};
const poser = (nums, pts) => nums.forEach(n => PTS[n] = pts);
poser([1, 2, 20, 22, 34, 36], [100, 75, 50, 25, 0]);
poser([3, 4, 5, 6, 7, 8, 9, 10, 11, 12], [0, 50, 100]);
poser([13, 14, 15, 16, 17, 18, 19], [0, 100]);
poser([21, 23, 26, 27, 30], [100, 80, 60, 40, 20, 0]);
poser([24, 25, 28, 29, 31], [0, 20, 40, 60, 80, 100]);
poser([32, 33, 35], [0, 25, 50, 75, 100]);

/* id, nom, ce que cela mesure, questions, seuil de changement (Wyrwich 2003), moyenne et écart-type RAND. */
const ECHELLES = [
  ['pf', 'Activité physique', 'Marcher, monter, porter, se laver', [3, 4, 5, 6, 7, 8, 9, 10, 11, 12], 10, 70.61, 27.42],
  ['rp', 'Limitations physiques', 'Effet de l’état physique sur les activités', [13, 14, 15, 16], 12.5, 52.97, 40.78],
  ['bp', 'Douleur', 'Un score haut veut dire peu de douleur', [21, 22], 10, 70.77, 25.46],
  ['gh', 'Santé générale', 'Regard sur sa propre santé', [1, 33, 34, 35, 36], 10, 56.99, 21.11],
  ['vt', 'Énergie', 'Un score haut veut dire peu de fatigue', [23, 27, 29, 31], 12.5, 52.15, 22.39],
  ['sf', 'Vie sociale', 'Relations avec les proches', [20, 32], 12.5, 78.77, 25.43],
  ['re', 'Limitations émotionnelles', 'Effet des émotions sur les activités', [17, 18, 19], 8.3, 65.78, 40.71],
  ['mh', 'Bien-être émotionnel', 'Calme, moral, nervosité', [24, 25, 26, 28, 30], 10, 70.38, 21.97]
].map(([id, nom, aide, q, seuil, moy, et]) => ({ id, nom, aide, q, seuil, moy, et }));

/* r = {numéro: réponse 1..n}. Moyenne des questions répondues ; null si aucune. */
const pts = (r, n) => PTS[n][r[n] - 1];
function scores(r) {
  const s = {};
  for (const e of ECHELLES) { const l = e.q.map(n => pts(r, n)).filter(x => x != null); s[e.id] = { val: l.length ? l.reduce((a, b) => a + b, 0) / l.length : null, n: l.length, sur: e.q.length }; }
  return s;
}
function evolution(e, avant, apres) {
  if (avant == null || apres == null) return null;
  const d = apres - avant;
  return { d, txt: Math.abs(d) < e.seuil - 1e-9 ? 'Stable' : d > 0 ? 'Mieux' : 'Moins bien', niv: Math.abs(d) < e.seuil - 1e-9 ? 'info' : d > 0 ? 'haut' : 'alerte' };
}
const QUESTIONS = BLOCS.flatMap(b => b[2]);
const API = { BLOCS, QUESTIONS, PTS, ECHELLES, scores, evolution,
  BILANS: [['initial', 'Bilan initial'], ['inter', 'Bilan intermédiaire'], ['final', 'Bilan final']],
  SOURCES: [
    ['RAND, conditions d’utilisation du questionnaire', 'https://www.rand.org/health-care/surveys_tools/mos/36-item-short-form/terms.html'],
    ['RAND, calcul des scores et moyennes', 'https://www.rand.org/health-care/surveys_tools/mos/36-item-short-form/scoring.html'],
    ['RAND, questionnaire d’origine en anglais', 'https://www.rand.org/health/surveys/mos/36-item-short-form/survey-instrument-b.html'],
    ['Wyrwich 2003, seuils de changement important (BPCO)', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC1494834/'],
    ['Droits sur la version française validée, Physio Learning', 'https://physio-learning.com/en/ressources/sf-36/']] };
if (typeof module !== 'undefined') module.exports = API; else window.SF36 = API;
}
