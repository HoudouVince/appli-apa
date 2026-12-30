/* Maquette APA – fiche de premier contact, reprise du document « Fiche de premier contact EAPA » : mêmes questions, même ordre.
   Question : [clé, texte, aide, type, choix, précision [choix concerné, libellé, type]].
   Types : t = ligne, z = texte libre, u = un choix, p = plusieurs choix, e = échelle [de, à, libellé bas, libellé haut]. */
'use strict';
{
const NO = ['Non', 'Oui'];
MAQ.CONTACT = [
  ['Pour faire connaissance', [
    ['metier', 'Votre métier / occupation principale', '', 't'],
    ['loisir', 'Une chose que vous aimez faire pendant votre temps libre', '', 't']]],
  ['Vos antécédents médicaux et votre santé', [
    ['ant', 'Avez-vous eu des blessures, des opérations ou des problèmes de santé importants par le passé\u00a0?', 'Entorses, fractures, prothèses, dos, cœur, souffle, etc.', 'z'],
    ['trait', 'Suivez-vous actuellement un traitement médical qui pourrait influencer vos séances\u00a0?', 'Fatigue, équilibre, rythme cardiaque, essoufflement, vertiges', 'u', ['Oui', 'Non', 'Je préfère en parler directement avec vous'], [0, 'Précisions souhaitées', 't']],
    ['ci', 'Avez-vous des contre-indications médicales ou des restrictions à l’effort\u00a0?', 'Port de charge limité, amplitude articulaire, fréquence cardiaque à ne pas dépasser, gestes interdits…', 'u', NO, [1, 'Précisez', 't']],
    ['aide', 'Utilisez-vous une aide technique au quotidien\u00a0?', 'Canne, déambulateur, orthèse, semelles, lunettes adaptées…', 'u', NO, [1, 'Précisez', 't']],
    ['douleur', 'Avez-vous des douleurs, des gênes ou des craintes particulières quand vous bougez aujourd’hui\u00a0?', 'Localisation, moment d’apparition, gestes qui déclenchent la douleur', 'z'],
    ['chute', 'Avez-vous des difficultés d’équilibre ou avez-vous chuté au cours des 12 derniers mois\u00a0?', '', 'u', ['Non', 'Oui, quelques pertes d’équilibre', 'Oui, chute(s)'], [2, 'Nombre de chutes', 'n']],
    ['energie', 'Comment est votre niveau d’énergie / de fatigue en ce moment\u00a0?', '', 'e', [1, 5, 'Très fatigué(e)', 'En pleine forme']]]],
  ['Votre passé, vos habitudes et votre niveau d’activité physique', [
    ['sport', 'Avez-vous déjà pratiqué un ou plusieurs sports par le passé\u00a0?', 'Même il y a longtemps, en club, à l’école ou en loisir', 'z'],
    ['assis', 'Au quotidien, combien de temps passez-vous environ assis(e) ou allongé(e) par jour (hors sommeil)\u00a0?', 'Écran, lecture, repas, voiture…', 'u', ['Moins de 3 h', 'Entre 3 h et 5 h', 'Entre 5 h et 7 h', 'Plus de 7 h']],
    ['effort', 'Comment vous sentez-vous lors d’un effort du quotidien\u00a0?', 'Monter un étage, porter un sac, marcher 15 min', 'u', ['À l’aise', 'Un peu essoufflé(e)', 'Très essoufflé(e)', 'Je dois faire une pause']],
    ['rapport', 'Comment décririez-vous votre rapport actuel à l’activité physique\u00a0?', 'Plusieurs réponses possibles', 'p', ['Je n’ai pas l’habitude de bouger / je débute totalement', 'J’en faisais avant, mais j’ai dû arrêter', 'J’essaie de bouger un peu, mais j’ai du mal à garder le rythme', 'J’aime bouger, mais je ne sais plus quoi faire avec ma situation actuelle'], [1, 'Depuis combien de temps\u00a0?', 't']],
    ['aime', 'Activités que vous aimez particulièrement', 'Marche, danse, vélo, natation, jeux, étirements…', 'z'],
    ['aimepas', 'Choses que vous n’aimez pas du tout ou que vous appréhendez', '', 'z']]],
  ['Vos objectifs, freins et préférences pratiques', [
    ['but', 'Qu’aimeriez-vous que nos séances vous apportent concrètement\u00a0?', 'Souffle, douleurs, confiance, lien social, autonomie…', 'z'],
    ['frein', 'Qu’est-ce qui pourrait vous freiner ou vous empêcher de venir régulièrement aux séances\u00a0?', 'Fatigue, transport, horaires, météo, appréhension, manque de temps…', 'z'],
    ['groupe', 'Pour vous sentir à l’aise, vous préférez pratiquer', '', 'u', ['En individuel', 'En petit groupe', 'Peu importe']],
    ['lieu', 'Plutôt', '', 'u', ['En intérieur', 'En extérieur']],
    ['motiv', 'Votre motivation à démarrer', '', 'e', [1, 10, 'Très faible', 'Très forte']]]],
  ['Un petit mot pour la fin', [
    ['fin', 'Y a-t-il quelque chose d’important que je devrais savoir pour que vos séances se passent au mieux\u00a0?', 'Horaires, besoin de pause, préférence seul ou en groupe…', 'z']]]
];

/* Réponses inventées des trois patients fictifs. Celle de Lina vient d'arriver : elle reste à relire. */
const { plus, jour } = MAQ.dates;
const EX = {
  'Jeanne (fictive)': { lu: true, r: { metier: 'Retraitée, ancienne couturière', loisir: 'Jardiner et jouer aux cartes', ant: 'Arthrose du genou droit, tension', trait: 0, traitP: 'Traitement de la tension, parfois des vertiges en se levant', ci: 1, ciP: 'Pas de saut ni de flexion profonde du genou', aide: 1, aideP: 'Une canne pour les longues marches', douleur: 'Genou droit, surtout en descendant les escaliers', chute: 1, energie: 3, sport: 'Gymnastique à l’école, danse de salon', assis: 2, effort: 1, rapport: [2], aime: 'La marche et la danse', aimepas: 'Aller au sol, peur de ne pas se relever', but: 'Aller au marché à pied sans pause', frein: 'Le transport quand il pleut', groupe: 2, lieu: 1, motiv: 8, fin: 'Prévoir une pause assise' } },
  'Marc (fictif)': { lu: true, r: { metier: 'Comptable, travail assis', loisir: 'Jardinage', ant: 'Fracture du poignet à 20 ans', trait: 1, ci: 1, ciP: 'Pas de port de charge lourde en flexion', aide: 0, douleur: 'Bas du dos, en se penchant et en fin de journée', chute: 0, energie: 3, sport: 'Football jusqu’à 30 ans', assis: 3, effort: 0, rapport: [1], rapportP: '2 ans', aime: 'Le vélo', aimepas: 'Les mouvements rapides du dos', but: 'Jardiner sans avoir mal', frein: 'Les horaires de travail', groupe: 0, lieu: 0, motiv: 7 } },
  'Lina (fictive)': { lu: false, r: { metier: 'Étudiante', loisir: 'Course à pied', ant: 'Entorse de la cheville gauche, asthme d’effort', trait: 2, ci: 1, ciP: 'Pas de changement brusque de direction', aide: 1, aideP: 'Une chevillère pour marcher longtemps', douleur: 'Cheville gauche sur sol irrégulier', chute: 2, chuteP: '1', energie: 4, sport: 'Athlétisme en club', assis: 1, effort: 0, rapport: [3], aime: 'Courir, nager', aimepas: 'Peur de se tordre à nouveau la cheville', but: 'Reprendre la course en club', groupe: 2, lieu: 1, motiv: 10 } }
};
const maj = MAQ.mettreAJour;
MAQ.mettreAJour = E => {
  maj(E); if (!E.majFC) for (const p of E.patients) { const x = EX[p.nom]; if (x && !p.fc) p.fc = { r: structuredClone(x.r), lu: x.lu, par: 'patient', date: x.lu && p.plan ? plus(p.plan.debut, -5) : jour() }; }
  E.majFC = 1; for (const p of E.patients) p.fc ??= { r: {} }; return E;
};
}
