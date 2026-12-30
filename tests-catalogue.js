/* Appli APA – catalogue des tests.
   Chaque test : protocole, champs à saisir, calcul, barèmes affichés, repères par population, sources.
   calc(v, p) : v = valeurs saisies, p = { age, sexe:'H'|'F', taille (cm), poids (kg), cat:[…] }.
   Il renvoie { val, unite, dec, niv, titre, lignes:[…], alertes:[…] } ou { err }.
   fiab : 'etude' (étude publiée), 'usuel' (référence d'usage), 'indicatif' (repère sans étude solide), 'aucun' (pas de norme). */
'use strict';
if (typeof module !== 'undefined') globalThis.APA = require('./tests-calculs.js');
{
const { nb, moy, remplis, ligne, interp, classeEcart, classeCentiles, classe3, classeVO2, FACTEUR, VO2 } = APA;
const n = (id, lib, unite, min, max, o = {}) => ({ id, lib, unite, min, max, ...o });
const choix = (id, lib, opts, o = {}) => ({ id, lib, opts, ...o });
const err = t => ({ err: t });
const sx = p => p.sexe === 'H' ? 'homme' : 'femme';

const S = {
  tm6: ['HAS, annexes du guide de prescription d’activité physique (équations d’Enright et limites)', 'https://has-sante.fr/upload/docs/application/pdf/2018-10/guide_aps_annexes.pdf'],
  bru6: ['Bruyneel 2023, évaluation par le test de marche de 6 minutes', 'https://arodes.hes-so.ch/record/11643/files/Bruyneel_2023_evaluation_test_marche_6minutes_finale.pdf'],
  eq6: ['Tableau des équations de référence du TM6 (Chetta, 20 à 50 ans)', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC6710700/table/table1-1753944719870084'],
  tm2: ['Méta-analyse des valeurs de référence du test de 2 minutes', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC5890237'],
  boh2: ['Bohannon 2015, test de 2 minutes, 18 à 85 ans', 'https://pubmed.ncbi.nlm.nih.gov/25450135/'],
  m10: ['Bruyneel 2022, test de marche de 10 mètres', 'https://arodes.hes-so.ch/record/10468/files/Bruyneel_2022_test_marche_10_metres.pdf'],
  vit: ['Vitesses par âge et sexe, d’après Bohannon et Andrews 2011', 'https://www.physicaltherapy.utoronto.ca/sites/default/files/assets/files/11walking-speed-age-and-sex-specific-normative-values-final.pdf'],
  ast: ['Åstrand-Ryhming sur ergocycle : protocole, équations de Buono 1989, facteurs d’âge', 'https://www.topendsports.com/testing/tests/astrand.htm'],
  vo2: ['Classes de VO₂max du Cooper Institute, reproduites par Garmin', 'https://www8.garmin.com/manuals/webhelp/edge530/EN-US/GUID-1FBCCD9E-19E1-4E4C-BD60-1793B5B97EB3.html'],
  har: ['Harvard step test, Physiopedia', 'https://www.physio-pedia.com/Harvard_Step_Test'],
  step: ['Équations d’Åstrand-Ryhming au step, reprises dans une étude coréenne', 'https://www.ksep-es.org/journal/view.php?number=736'],
  stepf: ['Åstrand step test : cadence, fréquence cardiaque valide, facteurs d’âge', 'https://fitnessgrid.app/tools/astrand-step-test-calculator/'],
  rm: ['Reynolds, Gordon et Robergs 2006, prédiction du 1RM', 'https://www.unm.edu/~rrobergs/478RMStrengthPrediction.pdf'],
  bench: ['Développé couché rapporté au poids, Cooper Clinic', 'https://fitnessnorms.com/strength/cooper-bench-press/'],
  grip: ['Dodds 2014, force de préhension, douze études britanniques', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC4256164'],
  sarc: ['Consensus européen sur la sarcopénie (EWGSOP2), 2019', 'https://pubmed.ncbi.nlm.nih.gov/30312372'],
  iso: ['Harbo 2012, force isocinétique, 178 sujets sains', 'https://paulogentil.com/pdf/Maximal%20isokinetic%20and%20isometric%20muscle%20strength%20of%20major%20muscle%20groups%20related%20to%20age,%20body%20mass,%20height,%20and%20sex%20in%20178%20healthy%20subjects.pdf'],
  isosh: ['Valeurs isocinétiques du genou, 2 208 adultes non sportifs, 2025', 'https://www.frontiersin.org/articles/10.3389/fbioe.2025.1573267/full'],
  plank: ['Strand 2014, normes du gainage ventral', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC4096102'],
  shi: ['Test de Shirado, Fullphysio', 'https://www.fullphysio.com/en/tests/shirado-test'],
  ito: ['Revue des tests d’endurance du dos (Ito 1996, Alaranta 1994)', 'https://backtofunction.com/wp-content/uploads/2014/01/Isometric-back-extension-paper.pdf'],
  sor: ['Test de Biering-Sørensen, Shirley Ryan AbilityLab', 'https://www.sralab.org/rehabilitation-measures/biering-sorensen-test'],
  sorn: ['Protocole d’endurance du dos (Alaranta 1994), WSCC', 'https://ftp.uws.edu/udocs/public/CSPE_Protocols_and_Care_Pathways/Protocols/Low_Back_and_Leg_Endurance.pdf'],
  kil: ['Éduscol, test d’endurance musculaire en position de chaise', 'https://eduscol.education.gouv.fr/sites/default/files/document/26ap6testcomplementaireendurancemusculaireguide-129184.pdf'],
  sts: ['CDC, 30-Second Chair Stand', 'https://stacks.cdc.gov/view/cdc/157303/cdc_157303_DS1.pdf'],
  stsn: ['Rikli et Jones, zones de référence par âge', 'https://www.topendsports.com/testing/tests/chair-stand.htm'],
  stsa: ['Shirley Ryan AbilityLab (McKay 2017, Wright 2011)', 'https://www.sralab.org/rehabilitation-measures/30-second-sit-stand-test'],
  push: ['Normes NSCA (Essentials of Personal Training)', 'https://studylib.net/doc/8654770/normative-and-descriptive-data-for-fitness-tests'],
  slj: ['Saut en longueur sans élan, repères adultes', 'https://www.topendsports.com/testing/tests/longjump.htm'],
  sljj: ['Thomas 2020, centiles de 6 à 18 ans', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC7385687'],
  sar: ['Test de Sargent : protocole, formules de puissance et normes', 'https://brianmac.co.uk/sgtjump.htm'],
  mar: ['Margaria-Kalamen : protocole, formule et repères', 'https://www.topendsports.com/testing/tests/margaria-kalamen-power.htm'],
  mb: ['Lancer de medicine-ball assis, protocole et normes 12 à 15 ans', 'https://www.topendsports.com/testing/tests/medicine-ball-throw-seated.htm'],
  mbr: ['Fiabilité du lancer assis, dont adultes âgés (Harris)', 'https://core.ac.uk/download/327257916.pdf'],
  ds: ['Distance doigts-sol, protocole et fiabilité', 'https://physicaltherapyweb.com/fingertip-floor-ftf-test-simple-reliable-valid/'],
  dsp: ['Distance doigts-sol, Physiopedia', 'https://www.physio-pedia.com/Fingertips_to_Floor_Distance_-_Special_Test'],
  uni: ['Springer 2007, normes de l’appui unipodal', 'https://geriatrictoolkit.missouri.edu/balance/Normative_Values_for_the_Unipedal_Stance_Test_Springer-JGPT.pdf'],
  unic: ['Appui unipodal, seuils, Shirley Ryan AbilityLab', 'https://www.sralab.org/rehabilitation-measures/single-leg-stance-or-one-legged-stance-test'],
  tug: ['Bohannon 2006, méta-analyse du TUG', 'https://read.qxmd.com/doi/10.1519/00139143-200608000-00004'],
  tuga: ['Valeurs du TUG de 21 à 85 ans, Singapour', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC10178718/'],
  tugc: ['CDC STEADI, Timed Up and Go', 'https://www.cdc.gov/steadi/pdf/steadi-assessment-tug-508.pdf'],
  gug: ['Get Up and Go (Mathias 1986), fiche en français', 'https://www.jeromeaugerkine.com/wp-content/uploads/2018/02/get-up-and-go-test.pdf'],
  frt: ['Functional Reach Test, Physiopedia (Duncan 1990)', 'https://www.physio-pedia.com/Functional_Reach_Test_%28FRT%29'],
  frts: ['Functional Reach Test, Shirley Ryan AbilityLab', 'https://www.sralab.org/rehabilitation-measures/functional-reach-test-modified-functional-reach-test'],
  tin: ['Test de Tinetti, INAMI', 'https://inami.fgov.be/SiteCollectionDocuments/kinesitherapeutes_test_tinetti.pdf'],
  coo: ['Test de Cooper, tables par âge et sexe', 'https://en.wikipedia.org/wiki/Cooper_test'],
  coof: ['Formules du Cooper et du demi-Cooper', 'https://macalculatriceenligne.com/course/calcul-vma-test-cooper/'],
  dem: ['Demi-Cooper, protocole', 'https://www.campus.coach/blog/test-demi-cooper'],
  balt: ['Balke sur tapis, protocole et équations de Pollock', 'https://www.topendsports.com/testing/tests/balke.htm'],
  balr: ['Balke, course de 15 minutes', 'https://www.topendsports.com/testing/tests/balke-15min.htm']
};

const tVO2 = { titre: 'VO₂max (ml/min/kg), Cooper Institute', cols: ['Sexe', 'Âge', 'Passable dès', 'Bon dès', 'Excellent dès', 'Supérieur dès'],
  rows: ['H', 'F'].flatMap(s => VO2[s].map(l => ({ s, a: [l[0], l[1]], c: [s === 'H' ? 'Hommes' : 'Femmes', l[0] + '-' + l[1], ...l.slice(2).map(x => nb(x, 1))] }))) };
const FCB = 'Bêtabloquant ou autre traitement qui ralentit le cœur : l’estimation par la fréquence cardiaque n’est plus valable.';
const rows2 = (H, F, f) => [['H', H], ['F', F]].flatMap(([s, t]) => t.map(l => ({ s, a: [l[0], l[1]], c: [s === 'H' ? 'Hommes' : 'Femmes', l[0] + '-' + l[1], ...f(l)] })));

/* ---------- Données chiffrées ---------- */
const TM2 = { H: [[20, 29, 217.9], [30, 39, 202.1], [40, 49, 192.1], [50, 59, 189.8], [60, 69, 183], [70, 79, 163.1]], F: [[20, 29, 194.1], [30, 39, 181.4], [40, 49, 180.7], [50, 59, 169.1], [60, 69, 163.7], [70, 79, 150.3]] };
const VIT = { H: [[20, 29, 1.36], [30, 39, 1.43], [40, 49, 1.43], [50, 59, 1.43], [60, 69, 1.34], [70, 79, 1.26], [80, 99, .97]], F: [[20, 29, 1.34], [30, 39, 1.34], [40, 49, 1.39], [50, 59, 1.31], [60, 69, 1.24], [70, 79, 1.13], [80, 99, .94]] };
const BENCH = { H: [[20, 29, .72, .90, 1.06, 1.26, 1.63], [30, 39, .65, .81, .93, 1.08, 1.35], [40, 49, .59, .74, .84, .96, 1.20], [50, 59, .53, .66, .75, .87, 1.05], [60, 120, .49, .60, .68, .79, .94]], F: [[20, 29, .44, .53, .65, .77, 1.01], [30, 39, .39, .49, .57, .65, .82], [40, 49, .35, .45, .52, .60, .77], [50, 59, .31, .41, .46, .53, .68], [60, 120, .26, .39, .45, .53, .72]] };
const GRIP = {
  H: [[5, 6, 7, 8, 9, 10], [10, 12, 15, 17, 20, 22], [15, 21, 25, 29, 33, 38], [20, 30, 35, 40, 46, 52], [25, 36, 41, 48, 55, 61], [30, 38, 44, 51, 58, 64], [35, 39, 45, 51, 58, 64], [40, 38, 44, 50, 57, 63], [45, 36, 42, 49, 56, 61], [50, 35, 41, 48, 54, 60], [55, 34, 40, 47, 53, 59], [60, 33, 39, 45, 51, 56], [65, 31, 37, 43, 48, 53], [70, 29, 34, 39, 44, 49], [75, 26, 31, 35, 41, 45], [80, 23, 27, 32, 37, 42], [85, 19, 24, 29, 33, 38], [90, 16, 20, 25, 29, 33]],
  F: [[5, 6, 7, 8, 9, 10], [10, 12, 14, 16, 19, 21], [15, 17, 20, 24, 27, 30], [20, 21, 24, 28, 32, 36], [25, 23, 26, 30, 35, 38], [30, 24, 27, 31, 35, 39], [35, 23, 27, 31, 35, 39], [40, 23, 27, 31, 35, 39], [45, 22, 26, 30, 34, 38], [50, 21, 25, 29, 33, 37], [55, 19, 23, 28, 32, 35], [60, 18, 22, 27, 31, 34], [65, 17, 21, 25, 29, 33], [70, 16, 20, 24, 27, 31], [75, 14, 18, 21, 25, 28], [80, 13, 16, 19, 23, 26], [85, 11, 14, 17, 20, 23], [90, 9, 11, 14, 17, 20]] };
const HARBO = { H: { q: [81.8, -1.44, 41, 1.25, 30.1], i: [-90.8, -.49, 80, .82, 22.9] }, F: { q: [-96.7, -1, 137, .62, 15.2], i: [-40.2, -.48, 57, .46, 10.3] } };
const PLANK = { H: [62, 79, 89, 97, 110, 122, 137, 157, 201], F: [35, 48, 58, 63, 72, 84, 95, 108, 142] };
const SOR = { H: [[35, 39, 97, 43], [40, 44, 101, 57], [45, 49, 99, 58], [50, 54, 89, 55]], F: [[35, 39, 93, 55], [40, 44, 80, 55], [45, 49, 102, 64], [50, 54, 69, 60]] };
const STS = { H: [[60, 64, 14, 19], [65, 69, 12, 18], [70, 74, 12, 17], [75, 79, 11, 17], [80, 84, 10, 15], [85, 89, 8, 14], [90, 94, 7, 12]], F: [[60, 64, 12, 17], [65, 69, 11, 16], [70, 74, 10, 15], [75, 79, 10, 15], [80, 84, 9, 14], [85, 89, 8, 13], [90, 94, 4, 11]] };
const STSA = { H: [[10, 19, 25.5, 5.7], [20, 59, 24.2, 6.3]], F: [[10, 19, 24.3, 5.9], [20, 59, 22.6, 6.2]] };
const PUSH = { H: [[20, 29, 11, 24, 41], [30, 39, 8, 19, 32], [40, 49, 5, 13, 25], [50, 59, 4, 10, 24], [60, 69, 2, 9, 24]], F: [[20, 29, 6, 18, 31], [30, 39, 1, 16, 27], [40, 49, 4, 14, 25], [50, 59, 0, 11, 19], [60, 69, 0, 9, 18], [70, 120, 0, 7, 24]] };
const SLJ = { H: [191, 211, 221, 231, 241, 251], F: [141, 161, 171, 181, 191, 201] };
const SLJJ = { H: [[6, 6, 101, 124, 138], [7, 7, 103.6, 125, 153.2], [8, 8, 100, 133, 159.2], [9, 9, 104.6, 133, 179.4], [10, 10, 111.1, 142, 172.9], [11, 11, 117.4, 152.5, 177.7], [12, 12, 137.4, 163.5, 192.8], [13, 13, 135, 167.5, 188], [14, 14, 130.3, 166, 205], [15, 15, 132.2, 170, 197.8], [16, 16, 135, 180, 223.2], [17, 17, 150, 195, 228], [18, 18, 146.2, 178, 219.8]],
  F: [[6, 6, 95.1, 115.5, 133.4], [7, 7, 94.4, 122, 148.6], [8, 8, 88, 122, 161.8], [9, 9, 100, 122.5, 154.5], [10, 10, 109, 138, 175], [11, 11, 106.2, 152, 174.8], [12, 12, 122.2, 150.5, 174.9], [13, 13, 121.4, 142, 178], [14, 14, 111.4, 137.5, 167.3], [15, 15, 112, 139, 176], [16, 16, 101.6, 131, 164.8], [17, 17, 95, 126, 169], [18, 18, 100, 123, 157]] };
const SARG = { H: [[16, 19, 30, 40, 50, 66], [20, 120, 31, 41, 56, 71]], F: [[16, 19, 26, 36, 47, 59], [20, 120, 21, 31, 46, 61]] };
const MARG = { H: [500, 1000, 1500, 2000], F: [400, 800, 1200, 1600] };
const MB = { H: [[12, 13, 4.3, .7], [14, 15, 5.2, .8]], F: [[12, 13, 3.4, .5], [14, 15, 3.7, .5]] };
const UNI = { yo: { H: [[18, 39, 44.4, 4.1], [40, 49, 41.6, 10.2], [50, 59, 41.5, 10.5], [60, 69, 33.8, 16], [70, 79, 25.9, 18.1], [80, 99, 8.7, 12.6]], F: [[18, 39, 45.1, .1], [40, 49, 42.1, 9.5], [50, 59, 40.9, 10], [60, 69, 30.4, 16.4], [70, 79, 16.7, 15], [80, 99, 10.6, 13.2]] },
  yf: { H: [[18, 39, 16.9, 13.9], [40, 49, 12, 13.5], [50, 59, 8.6, 8.8], [60, 69, 5.1, 6.8], [70, 79, 2.6, 1.7], [80, 99, 1.8, .9]], F: [[18, 39, 13.1, 12.3], [40, 49, 13.5, 12.4], [50, 59, 7.9, 8], [60, 69, 3.6, 2.3], [70, 79, 3.7, 6.2], [80, 99, 2.1, 1.1]] } };
const TUG = [[60, 69, 8.1, 7.1, 9.0], [70, 79, 9.2, 8.2, 10.2], [80, 99, 11.3, 10.0, 12.7]], TUGA = [[21, 39, 7.20, 1.24], [40, 59, 8.74, 1.33]];
const FRT = { H: [[20, 40, 42.5], [41, 69, 38.0], [70, 87, 33.4]], F: [[20, 40, 37.2], [41, 69, 35.1], [70, 87, 26.6]] };
/* Cooper : bornes basses de « sous la moyenne », « moyen », « au-dessus », et borne haute de « au-dessus ». */
const COO = { H: [[11, 12, 1950, 2050, 2250, 2600], [13, 14, 2100, 2200, 2400, 2700], [15, 16, 2200, 2300, 2500, 2800], [17, 19, 2300, 2500, 2700, 3000], [20, 29, 1600, 2200, 2400, 2800], [30, 39, 1500, 1900, 2300, 2700], [40, 49, 1400, 1700, 2100, 2500], [50, 120, 1300, 1600, 2000, 2400]],
  F: [[11, 12, 1300, 1500, 1750, 1950], [13, 14, 1500, 1600, 1900, 2000], [15, 16, 1600, 1700, 2000, 2100], [17, 19, 1700, 1800, 2100, 2300], [20, 29, 1500, 1800, 2200, 2700], [30, 39, 1400, 1700, 2000, 2500], [40, 49, 1200, 1500, 1900, 2300], [50, 120, 1100, 1400, 1700, 2200]] };

/* ---------- Tinetti ---------- */
const T = (id, grp, lib, ...opts) => ({ id, grp, lib, opts });
const TIN = [
  T('b1', 'E', 'Équilibre assis', 'Penche ou s’affale', 'Stable et sûr'),
  T('b2', 'E', 'Se lever', 'Impossible sans aide', 'Possible avec les bras', 'Possible sans les bras'),
  T('b3', 'E', 'Tentatives pour se lever', 'Impossible sans aide', 'Plus d’une tentative', 'Dès la première tentative'),
  T('b4', 'E', 'Debout, 5 premières secondes', 'Instable', 'Stable avec un appui', 'Stable sans appui'),
  T('b5', 'E', 'Équilibre debout', 'Instable', 'Stable, pieds écartés de plus de 10 cm ou avec appui', 'Stable, pieds joints, sans appui'),
  T('b6', 'E', 'Poussée sur le sternum, 3 fois', 'Commence à tomber', 'Vacille mais se rattrape', 'Stable'),
  T('b7', 'E', 'Yeux fermés, pieds joints', 'Instable', 'Stable'),
  T('b8', 'E', 'Rotation 360° : pas', 'Pas discontinus', 'Pas continus'),
  T('b9', 'E', 'Rotation 360° : stabilité', 'Instable', 'Stable'),
  T('b10', 'E', 'S’asseoir', 'Peu sûr', 'Utilise les bras ou mouvement brusque', 'Mouvement sûr et régulier'),
  T('m1', 'M', 'Départ', 'Hésitation ou plusieurs essais', 'Sans hésitation'),
  T('m2', 'M', 'Pied droit : longueur', 'Ne dépasse pas le pied gauche', 'Dépasse le pied gauche'),
  T('m3', 'M', 'Pied droit : hauteur', 'Ne quitte pas complètement le sol', 'Quitte le sol'),
  T('m4', 'M', 'Pied gauche : longueur', 'Ne dépasse pas le pied droit', 'Dépasse le pied droit'),
  T('m5', 'M', 'Pied gauche : hauteur', 'Ne quitte pas complètement le sol', 'Quitte le sol'),
  T('m6', 'M', 'Symétrie des pas', 'Pas inégaux', 'Pas égaux'),
  T('m7', 'M', 'Continuité des pas', 'Arrêts ou pas discontinus', 'Pas continus'),
  T('m8', 'M', 'Trajectoire', 'Déviation nette', 'Déviation légère ou aide de marche', 'Droite, sans aide'),
  T('m9', 'M', 'Tronc', 'Balancement marqué ou aide', 'Sans balancement, mais genoux ou dos fléchis, ou bras écartés', 'Droit, sans aide'),
  T('m10', 'M', 'Écartement des pieds', 'Talons écartés', 'Talons presque joints')
];

/* ---------- Calculs partagés ---------- */
const parVO2 = (vo2, p, lignes, alertes = []) => {
  const [niv, titre] = classeVO2(vo2, p);
  return { val: vo2, unite: 'ml/min/kg', dec: 1, nom: 'VO₂max estimée', niv, titre, lignes: [...lignes, `Environ ${nb(vo2 / 3.5, 1)} MET (1 MET = 3,5 ml/min/kg).`], alertes };
};
const essais = (v, t, a = 3) => remplis(v, ...Array.from({ length: a }, (_, i) => t + (i + 1)));
const troisEssais = (t, lib, unite, min, max, pas) => [1, 2, 3].map(i => n(t + i, `${lib} ${i}`, unite, min, max, { pas, opt: i > 1 }));

const LISTE = [
/* ===== ENDURANCE ===== */
{ id: 'tm6', nom: 'Marche de 6 minutes', abr: 'TM6', dom: 'Endurance cardiorespiratoire', fiab: 'etude', effort: 'Sous-maximal',
  but: 'Capacité d’endurance à la marche, proche des efforts de la vie courante.',
  materiel: ['Couloir plat de 30 m avec un plot à chaque bout', 'Marques au sol tous les 5 m', 'Chronomètre', 'Oxymètre, échelle de Borg'],
  etapes: ['Repos assis 10 minutes. Relever fréquence cardiaque, SpO₂ et Borg.', 'Consigne : marcher le plus loin possible pendant 6 minutes, en faisant des allers-retours. Ralentir ou s’arrêter est permis, le chronomètre continue.', 'Encourager à chaque minute avec des phrases neutres. Ne pas marcher à côté du patient, sauf pour sa sécurité.', 'À 6 minutes, le patient s’arrête sur place. Mesurer la distance au mètre près et relever de nouveau fréquence cardiaque, SpO₂ et Borg.', 'Prévoir si possible un essai de familiarisation.'],
  prudence: ['Ne pas faire si angor instable, fréquence cardiaque de repos au-dessus de 120, ou tension non contrôlée.', 'Arrêter si douleur thoracique, malaise, essoufflement intolérable ou SpO₂ sous 80 %.'],
  champs: [n('d', 'Distance parcourue', 'm', 10, 1100), n('spo2', 'SpO₂ la plus basse', '%', 50, 100, { opt: 1 }), n('borg', 'Borg à la fin (6 à 20)', '', 6, 20, { opt: 1 })],
  calc(v, p) {
    const al = v.spo2 != null && v.spo2 < 80 ? ['SpO₂ sous 80 % : désaturation importante, à signaler au médecin.'] : [];
    if (p.age >= 40) {
      const th = p.sexe === 'H' ? 7.57 * p.taille - 5.02 * p.age - 1.76 * p.poids - 309 : 2.11 * p.taille - 5.78 * p.age - 2.29 * p.poids + 667;
      const lin = th - (p.sexe === 'H' ? 153 : 139), pct = v.d / th * 100;
      const l = [`Distance théorique : ${nb(th)} m. Limite inférieure de la normale : ${nb(lin)} m.`, `Résultat : ${nb(pct)} % de la distance théorique.`];
      const c = v.d < lin ? ['alerte', 'Sous la limite inférieure de la normale'] : v.d < th ? ['moyen', 'Dans les limites de la normale'] : ['haut', 'Au niveau théorique ou au-dessus'];
      if (p.age > 80) return { val: v.d, unite: 'm', niv: 'info', titre: 'Pas de norme validée après 80 ans', lignes: [...l, 'L’équation porte sur des adultes de 40 à 80 ans : ces chiffres sont donnés à titre indicatif.'], alertes: al };
      return { val: v.d, unite: 'm', niv: c[0], titre: c[1], lignes: l, alertes: al };
    }
    if (p.age >= 20) {
      const th = 479.78 + 1.25 * p.taille - 2.82 * p.age + (p.sexe === 'H' ? 39.07 : 0);
      return { val: v.d, unite: 'm', niv: v.d >= th ? 'haut' : 'info', titre: v.d >= th ? 'Au niveau théorique ou au-dessus' : `${nb(v.d / th * 100)} % de la distance théorique`, lignes: [`Distance théorique (équation de Chetta, 20 à 50 ans) : ${nb(th)} m.`, 'La source ne donne pas de limite inférieure pour cet âge.'], alertes: al };
    }
    return { val: v.d, unite: 'm', niv: 'info', titre: 'Pas de norme retenue avant 20 ans', lignes: [], alertes: al };
  },
  tables: [{ titre: 'Calcul de la distance théorique (m)', cols: ['Population', 'Équation'], rows: [{ s: 'H', a: [40, 80], c: ['Hommes, 40-80 ans', '7,57 × taille − 5,02 × âge − 1,76 × poids − 309 ; limite : − 153 m'] }, { s: 'F', a: [40, 80], c: ['Femmes, 40-80 ans', '2,11 × taille − 5,78 × âge − 2,29 × poids + 667 ; limite : − 139 m'] }, { a: [20, 39], c: ['20-39 ans', '479,78 + 1,25 × taille − 2,82 × âge (+ 39,07 si homme)'] }] }],
  sens: 'haut', seuil: 30, seuilTxt: '30 m, différence minimale perçue par les patients', pops: {}, src: ['tm6', 'bru6', 'eq6'] },

{ id: 'tm2', nom: 'Marche de 2 minutes', abr: 'TM2', dom: 'Endurance cardiorespiratoire', fiab: 'etude', effort: 'Sous-maximal',
  but: 'Version courte du TM6, pour les personnes très limitées ou fatigables.',
  materiel: ['Parcours plat aller-retour de 15 à 30 m', 'Deux plots, chronomètre'],
  etapes: ['Repos assis, relever les constantes.', 'Consigne : couvrir le plus de distance possible en 2 minutes, sans courir.', 'Annoncer le temps restant à 1 minute.', 'Mesurer la distance à l’arrêt. Garder la même longueur de parcours d’un bilan à l’autre.'],
  prudence: ['Mêmes précautions que le TM6.'],
  champs: [n('d', 'Distance parcourue', 'm', 5, 400)],
  calc(v, p) {
    const l = ligne(TM2[p.sexe], p.age);
    if (!l) return { val: v.d, unite: 'm', niv: 'info', titre: 'Pas de norme pour cet âge (20 à 79 ans)', lignes: [] };
    const e = v.d - l[2];
    const c = e >= 0 ? ['haut', 'Au niveau de la moyenne ou au-dessus'] : e > -42.5 ? ['moyen', 'Proche de la moyenne'] : ['bas', 'Nettement sous la moyenne'];
    return { val: v.d, unite: 'm', niv: c[0], titre: c[1], lignes: [`Moyenne ${sx(p)} ${l[0]}-${l[1]} ans : ${nb(l[2], 1)} m. Écart : ${e > 0 ? '+' : ''}${nb(e, 0)} m.`, '« Nettement » : écart supérieur à 42,5 m, l’erreur de mesure du test (convention de l’appli).'] };
  },
  tables: [{ titre: 'Moyennes par âge (m)', cols: ['Sexe', 'Âge', 'Moyenne'], rows: rows2(TM2.H, TM2.F, l => [nb(l[2], 1)]) }],
  sens: 'haut', seuil: 42.5, seuilTxt: '42,5 m, changement minimal détectable', pops: {}, src: ['tm2', 'boh2'] },

{ id: 'm10', nom: 'Marche de 10 mètres', abr: '10 m', dom: 'Coordination', fiab: 'etude', effort: 'Léger',
  but: 'Vitesse de marche, à allure confortable ou rapide.',
  materiel: ['14 m de sol plat : 2 m d’élan, 10 m chronométrés, 2 m pour ralentir', 'Repères à 0, 2, 12 et 14 m', 'Chronomètre'],
  etapes: ['Départ debout, pieds derrière le premier repère.', 'Consigne au choix : « marchez à votre vitesse habituelle » ou « le plus vite possible sans courir ».', 'Déclencher quand le premier pied passe le repère 2 m, arrêter quand il passe le repère 12 m.', 'Faire trois essais, sans encourager. L’appli garde la moyenne.', 'Noter l’aide de marche éventuelle.'],
  prudence: ['Se tenir à portée du patient s’il est instable.'],
  champs: [choix('al', 'Allure', [['c', 'Confortable'], ['r', 'Rapide']]), ...troisEssais('t', 'Temps, essai', 's', 2, 120, .01)],
  calc(v, p) {
    const e = essais(v, 't'), vit = 10 / moy(e), l = ligne(VIT[p.sexe], p.age), L = [`Temps moyen : ${nb(moy(e), 2)} s sur ${e.length} essai${e.length > 1 ? 's' : ''}, soit ${nb(vit * 3.6, 1)} km/h.`];
    const base = { val: vit, unite: 'm/s', dec: 2, nom: v.al === 'r' ? 'Vitesse rapide' : 'Vitesse confortable' };
    if (v.al === 'r') return { ...base, niv: 'info', titre: 'Allure rapide : pas de barème par âge', lignes: [...L, 'Repères moyens : adultes sains 2,53 m/s ; Parkinson 1,11 m/s ; après AVC 1,30 m/s ; BPCO 1,51 à 1,77 m/s.'] };
    if (l) L.push(`Moyenne ${sx(p)} ${l[0]}-${l[1]} ans : ${nb(l[2], 2)} m/s.`);
    if (vit < .7) return { ...base, niv: 'alerte', titre: 'Marche très lente, risque élevé', lignes: [...L, 'Sous 0,7 m/s, la source associe la vitesse à un risque de mortalité très élevé.'] };
    if (vit < 1) return { ...base, niv: 'bas', titre: 'Prévention des chutes recommandée', lignes: [...L, 'Le seuil est de 1 m/s.'] };
    if (!l) return { ...base, niv: 'info', titre: 'Pas de norme pour cet âge (20 à 99 ans)', lignes: L };
    return { ...base, niv: vit >= l[2] ? 'haut' : 'moyen', titre: vit >= l[2] ? 'Au niveau de la moyenne ou au-dessus' : 'Au-dessus des seuils de risque, sous la moyenne d’âge', lignes: [...L, 'Il faut environ 1,3 m/s pour traverser une rue en sécurité.'] };
  },
  tables: [{ titre: 'Vitesse moyenne de marche (m/s)', cols: ['Sexe', 'Âge', 'Moyenne'], rows: rows2(VIT.H, VIT.F, l => [nb(l[2], 2)]) }],
  sens: 'haut', seuil: .1, seuilTxt: '0,10 m/s, bas de la fourchette toutes pathologies (0,10 à 0,20)',
  pops: { parkinson: 'Moyenne Parkinson : 0,68 m/s en confortable, 1,11 m/s en rapide.', avc: 'Moyenne après AVC : 0,89 m/s en confortable. Changement utile : 0,13 m/s.', bpco: 'Moyenne BPCO : 1,27 m/s en confortable.', senior: 'Adultes de plus de 65 ans : 0,94 à 1,27 m/s. Changement utile dès 0,04 à 0,06 m/s.' }, src: ['m10', 'vit'] },

{ id: 'astrand-velo', nom: 'Åstrand-Ryhming sur ergocycle', abr: 'Vélo', dom: 'Endurance cardiorespiratoire', fiab: 'usuel', effort: 'Sous-maximal',
  but: 'Estimer la VO₂max à partir d’un effort stable de 6 minutes.',
  materiel: ['Ergocycle étalonné', 'Cardiofréquencemètre', 'Chronomètre'],
  etapes: ['Régler la selle. Échauffement 2 à 3 minutes à vide, à 50 tours par minute.', 'Pédaler 6 minutes à charge constante. Départ conseillé, homme : 50 à 100 W (non entraîné) ou 100 à 150 W (entraîné) ; femme : 50 à 75 W ou 75 à 100 W.', 'Relever la fréquence cardiaque chaque minute. Elle doit se stabiliser entre 125 et 170.', 'Si les minutes 5 et 6 diffèrent de plus de 5 battements, continuer une minute.', 'Hors de 125 à 170, changer la charge et refaire 6 minutes.'],
  prudence: [FCB, 'Avis médical si facteurs de risque ou maladie cardiovasculaire.'],
  champs: [n('w', 'Puissance', 'W', 20, 400), n('f5', 'Fréquence cardiaque, 5e minute', 'bpm', 60, 220), n('f6', 'Fréquence cardiaque, 6e minute', 'bpm', 60, 220)],
  calc(v, p) {
    if (Math.abs(v.f5 - v.f6) > 5) return err('La fréquence cardiaque n’est pas stable (plus de 5 battements d’écart). Continuer une minute, puis saisir les deux dernières minutes.');
    const fc = (v.f5 + v.f6) / 2, f = interp(FACTEUR, p.age), k = v.w * 6.12;
    if (fc < 125 || fc > 170) return err('Fréquence cardiaque hors de 125 à 170 : l’estimation n’est pas valable. Changer la charge et refaire le test.');
    if (f == null) return err('Le facteur d’âge n’existe que de 15 à 65 ans. Préférer un test de marche.');
    const abs = (p.sexe === 'H' ? (.00212 * k + .299) / (.769 * fc - 48.5) : (.00193 * k + .326) / (.769 * fc - 56.1)) * 100 * f;
    return parVO2(abs * 1000 / p.poids, p, [`VO₂max : ${nb(abs, 2)} l/min, facteur d’âge ${nb(f, 2)} compris. Fréquence retenue : ${nb(fc)} bpm.`]);
  },
  tables: [tVO2], sens: 'haut', seuil: null, pops: { sportif: 'L’estimation est moins précise chez le sportif entraîné : préférer un test maximal encadré.' }, src: ['ast', 'vo2'] },

{ id: 'astrand-step', nom: 'Åstrand-Ryhming au step', abr: 'Step', dom: 'Endurance cardiorespiratoire', fiab: 'usuel', effort: 'Sous-maximal',
  but: 'Estimer la VO₂max sans ergocycle, avec une marche de hauteur fixe.',
  materiel: ['Marche de 40 cm (hommes) ou 33 cm (femmes)', 'Métronome à 90 battements par minute', 'Cardiofréquencemètre'],
  etapes: ['Régler le métronome à 90, un battement par appui : monter, monter, descendre, descendre. Cela fait 22,5 montées par minute.', 'Monter et descendre pendant 5 minutes, sans changer de rythme.', 'S’arrêter. Compter les battements de la 15e à la 30e seconde de récupération et multiplier par 4.', 'La valeur doit être entre 120 et 170.'],
  prudence: [FCB, 'Éviter en cas de douleur de genou ou de trouble de l’équilibre.'],
  champs: [n('fc', 'Fréquence cardiaque', 'bpm', 60, 220)],
  calc(v, p) {
    const f = interp(FACTEUR, p.age);
    if (v.fc < 120 || v.fc > 170) return err('Fréquence cardiaque hors de 120 à 170 : l’estimation n’est pas valable.');
    if (f == null) return err('Le facteur d’âge n’existe que de 15 à 65 ans. Préférer un test de marche.');
    const abs = (p.sexe === 'H' ? 3.744 * (p.poids + 5) / (v.fc - 62) : 3.750 * (p.poids - 3) / (v.fc - 65)) * f;
    return parVO2(abs * 1000 / p.poids, p, [`VO₂max : ${nb(abs, 2)} l/min, facteur d’âge ${nb(f, 2)} compris. Marche de ${p.sexe === 'H' ? 40 : 33} cm.`]);
  },
  tables: [tVO2], sens: 'haut', seuil: null, pops: {}, src: ['step', 'stepf', 'vo2'] },

{ id: 'harvard', nom: 'Harvard step test', abr: 'Harvard', dom: 'Endurance cardiorespiratoire', fiab: 'usuel', effort: 'Intense',
  but: 'Aptitude cardiovasculaire, d’après la récupération après un effort intense.',
  materiel: ['Marche de 50,8 cm (hommes) ou 40 cm (femmes)', 'Métronome, chronomètre'],
  etapes: ['Monter et descendre 30 fois par minute pendant 5 minutes, ou jusqu’à l’épuisement.', 'L’épuisement est atteint quand le rythme n’est plus tenu pendant 15 secondes. Noter la durée.', 'Asseoir la personne aussitôt.', 'Compter les battements de 1 min à 1 min 30, de 2 min à 2 min 30, puis de 3 min à 3 min 30.'],
  prudence: ['Effort intense : réserver aux adultes jeunes et en bonne santé, sans douleur de genou.', FCB],
  champs: [n('t', 'Durée de l’effort', 's', 10, 300), n('p1', 'Battements, 1 min à 1 min 30', '', 20, 110), n('p2', 'Battements, 2 min à 2 min 30', '', 20, 110), n('p3', 'Battements, 3 min à 3 min 30', '', 20, 110)],
  calc(v) {
    const i = 100 * v.t / (2 * (v.p1 + v.p2 + v.p3)), r = Math.round(i);
    const c = r > 96 ? ['haut', 'Excellent'] : r >= 83 ? ['haut', 'Bon'] : r >= 68 ? ['moyen', 'Moyen'] : r >= 54 ? ['bas', 'Un peu faible'] : ['alerte', 'Faible'];
    return { val: i, unite: '', dec: 1, nom: 'Indice', niv: c[0], titre: c[1], lignes: ['Le même barème sert à tous : il n’est étalonné ni par âge, ni par sexe.'] };
  },
  tables: [{ titre: 'Classement de l’indice', cols: ['Niveau', 'Indice'], rows: [['Excellent', 'plus de 96'], ['Bon', '83 à 96'], ['Moyen', '68 à 82'], ['Un peu faible', '54 à 67'], ['Faible', 'moins de 54']].map(c => ({ c })) }],
  sens: 'haut', seuil: null, pops: { senior: 'Déconseillé : préférer le TM6 ou le TM2.' }, src: ['har'] },

{ id: 'cooper', nom: 'Cooper, 12 minutes', abr: 'Cooper', dom: 'Endurance cardiorespiratoire', fiab: 'usuel', effort: 'Maximal',
  but: 'Endurance maximale en course, estimation de la VO₂max et de la VMA.',
  materiel: ['Piste mesurée, de préférence 400 m', 'Plots tous les 50 m, chronomètre'],
  etapes: ['Échauffement d’environ 10 minutes, avec deux accélérations progressives.', 'Courir la plus grande distance possible en 12 minutes. Marcher est permis.', 'Annoncer le temps restant.', 'Mesurer la distance, puis 10 minutes de retour au calme.'],
  prudence: ['Effort maximal : avis médical préalable en cas de maladie chronique, de facteur de risque ou de reprise.'],
  champs: [n('d', 'Distance', 'm', 400, 5000)],
  calc(v, p) {
    const l = ligne(COO[p.sexe], p.age), vo2 = (v.d - 504.9) / 44.73, L = [`VMA estimée : ${nb(v.d / 200, 1)} km/h.`, vo2 > 5 ? `VO₂max estimée : ${nb(vo2, 1)} ml/min/kg (${classeVO2(vo2, p)[1].toLowerCase().replace('vo₂max', 'VO₂max')}).` : 'Distance trop courte pour estimer la VO₂max.'];
    if (!l) return { val: v.d, unite: 'm', niv: 'info', titre: 'Pas de barème avant 11 ans', lignes: L };
    const c = v.d > l[5] ? ['haut', 'Excellent'] : v.d >= l[4] ? ['haut', 'Au-dessus de la moyenne'] : v.d >= l[3] ? ['moyen', 'Moyen'] : v.d >= l[2] ? ['bas', 'Sous la moyenne'] : ['alerte', 'Faible'];
    return { val: v.d, unite: 'm', niv: c[0], titre: c[1], lignes: L };
  },
  tables: [{ titre: 'Distance en 12 minutes (m)', cols: ['Sexe', 'Âge', 'Faible', 'Moyen dès', 'Au-dessus dès', 'Excellent'], rows: rows2(COO.H, COO.F, l => ['< ' + l[2], l[3], l[4], '> ' + l[5]]).map(r => (r.c[1] = r.c[1].replace('-120', ' et +'), r)) }],
  sens: 'haut', seuil: null, pops: { sportif: 'Coureurs expérimentés : moyenne 3 100 à 3 399 m (hommes), 2 400 à 2 699 m (femmes).', senior: 'La dernière tranche du barème commence à 50 ans : prudence après 65 ans.' }, src: ['coo', 'coof', 'vo2'] },

{ id: 'demi-cooper', nom: 'Demi-Cooper, 6 minutes', abr: '½ Cooper', dom: 'Endurance cardiorespiratoire', fiab: 'usuel', effort: 'Maximal',
  but: 'Estimer la VMA sur un effort plus court que le Cooper.',
  materiel: ['Piste ou parcours plat mesuré', 'Chronomètre'],
  etapes: ['Échauffement de 15 à 20 minutes, avec trois ou quatre accélérations de 10 secondes.', 'Courir la plus grande distance possible en 6 minutes, à allure régulière.', 'Mesurer la distance.', 'Marcher ou trottiner 5 à 10 minutes pour récupérer.'],
  prudence: ['Effort maximal : avis médical préalable en cas de maladie chronique, de facteur de risque ou de reprise.'],
  champs: [n('d', 'Distance', 'm', 200, 2600)],
  calc(v, p) { return parVO2(v.d / 100 * 3.5, p, [`VMA estimée : ${nb(v.d / 100, 1)} km/h.`, 'VO₂max déduite de la VMA (VMA × 3,5), puis classée par âge et sexe.']); },
  tables: [tVO2], sens: 'haut', seuil: null, pops: {}, src: ['dem', 'coof', 'vo2'] },

{ id: 'balke', nom: 'Test de Balke', abr: 'Balke', dom: 'Endurance cardiorespiratoire', fiab: 'usuel', effort: 'Maximal',
  but: 'Estimer la VO₂max sur tapis à pente croissante, ou sur une course de 15 minutes.',
  materiel: ['Tapis roulant inclinable, ou piste mesurée', 'Chronomètre, cardiofréquencemètre'],
  etapes: ['Tapis, homme : 5,3 km/h (3,3 mph), pente 0 % la 1re minute, 2 % la 2e, puis + 1 % chaque minute.', 'Tapis, femme : 4,8 km/h (3 mph), pente 0 % pendant 3 minutes, puis + 2,5 % toutes les 3 minutes.', 'Aller jusqu’à l’épuisement et noter le temps total.', 'Version piste : courir la plus grande distance possible en 15 minutes.'],
  prudence: ['Effort maximal : avis médical préalable, surveillance continue. En cas de pathologie cardiaque, uniquement en milieu médical.'],
  champs: [choix('ver', 'Version', [['t', 'Tapis'], ['p', 'Course 15 min']]), n('min', 'Temps, minutes', 'min', 0, 40, { si: ['ver', 't'] }), n('sec', 'Temps, secondes', 's', 0, 59, { si: ['ver', 't'], opt: 1 }), n('d', 'Distance', 'm', 500, 6500, { si: ['ver', 'p'] })],
  calc(v, p) {
    if (v.ver === 'p') return parVO2(6.5 + 12.5 * v.d / 1000, p, ['Équation d’origine : 6,5 + 12,5 × distance en km.']);
    const t = v.min + (v.sec || 0) / 60;
    if (t <= 0) return err('Saisir le temps tenu sur le tapis.');
    return parVO2(p.sexe === 'H' ? 1.444 * t + 14.99 : 1.38 * t + 5.22, p, [`Temps : ${nb(t, 2)} min. Équation de Pollock, valable seulement avec le protocole ci-contre.`]);
  },
  tables: [tVO2], serie: v => v.ver, sens: 'haut', seuil: null, pops: {}, src: ['balt', 'balr', 'vo2'] },

/* ===== FORCE ===== */
{ id: '1rm', nom: 'Répétition maximale', abr: '1RM', dom: 'Force musculaire', fiab: 'usuel', effort: 'Maximal',
  but: 'Charge maximale soulevée une fois, mesurée ou estimée.',
  materiel: ['Machine ou barre avec charges', 'Pareur pour les charges libres'],
  etapes: ['Séance de familiarisation avant le test.', 'Échauffement avec des charges légères puis moyennes.', 'Méthode directe : augmenter la charge jusqu’à ne réussir qu’une répétition, avec un repos complet entre les essais.', 'Méthode indirecte, conseillée en APA : faire le plus de répétitions possible avec une charge permettant 10 répétitions au maximum.', 'Arrêter dès que la technique se dégrade. Ne pas bloquer la respiration.'],
  prudence: ['Méthode directe à éviter en cas d’hypertension non contrôlée, d’ostéoporose sévère, de chirurgie récente ou de douleur.'],
  champs: [choix('ex', 'Exercice', [['dc', 'Développé couché'], ['pr', 'Presse'], ['sq', 'Squat'], ['au', 'Autre']]), n('kg', 'Charge soulevée', 'kg', 1, 500, { pas: .5 }), n('r', 'Répétitions réussies', '', 1, 10)],
  calc(v, p) {
    const b = v.kg / (1.0278 - .0278 * v.r), e = v.kg * (1 + .033 * v.r), rm = v.r === 1 ? v.kg : (b + e) / 2, q = rm / p.poids;
    const L = [v.r === 1 ? 'Mesure directe.' : `Brzycki : ${nb(b, 1)} kg. Epley : ${nb(e, 1)} kg. L’appli garde la moyenne.`, `Soit ${nb(q, 2)} fois le poids du corps.`, `Charges de travail : 50 % = ${nb(rm * .5)} kg, 60 % = ${nb(rm * .6)} kg, 70 % = ${nb(rm * .7)} kg, 80 % = ${nb(rm * .8)} kg.`];
    const o = { val: rm, unite: 'kg', dec: 1, nom: '1RM' };
    const l = v.ex === 'dc' && ligne(BENCH[p.sexe], p.age);
    if (!l) return { ...o, niv: 'info', titre: v.ex === 'dc' ? 'Pas de barème avant 20 ans' : 'Pas de barème retenu pour cet exercice', lignes: [...L, 'À suivre dans le temps, sur la même machine.'] };
    const c = q < l[2] ? ['alerte', 'Très faible (sous le 5e centile)'] : q < l[3] ? ['bas', 'Faible (5e au 25e centile)'] : q <= l[5] ? ['moyen', 'Dans la moyenne (25e au 75e centile)'] : q <= l[6] ? ['haut', 'Élevé (75e au 95e centile)'] : ['haut', 'Très élevé (au-dessus du 95e centile)'];
    return { ...o, niv: c[0], titre: c[1], lignes: L };
  },
  tables: [{ titre: 'Développé couché, 1RM divisé par le poids du corps', cols: ['Sexe', 'Âge', '5e', '25e', '50e', '75e', '95e'], rows: rows2(BENCH.H, BENCH.F, l => l.slice(2).map(x => nb(x, 2))).map(r => (r.c[1] = r.c[1].replace('-120', ' et +'), r)), note: 'Mesuré sur machine, chez des patients volontaires d’une clinique américaine.' }],
  serie: v => v.ex, sens: 'haut', seuil: null, pops: {}, src: ['rm', 'bench'] },

{ id: 'handgrip', nom: 'Force de préhension', abr: 'Handgrip', dom: 'Force musculaire', fiab: 'etude', effort: 'Bref',
  but: 'Force de la main, bon reflet de la force générale et du risque de sarcopénie.',
  materiel: ['Dynamomètre (Jamar ou équivalent)', 'Chaise avec accoudoirs'],
  etapes: ['Assis, coude fléchi à 90°, avant-bras posé, poignet neutre.', 'Régler la poignée à la taille de la main.', 'Consigne : serrer le plus fort possible pendant quelques secondes.', 'Trois essais par main, en alternant. L’appli garde la meilleure valeur.'],
  prudence: ['Reporter en cas de douleur ou de chirurgie récente de la main ou du poignet.'],
  champs: [...[1, 2, 3].map(i => n('d' + i, `Main droite, essai ${i}`, 'kg', 0, 100, { pas: .1, opt: i > 1 })), ...[1, 2, 3].map(i => n('g' + i, `Main gauche, essai ${i}`, 'kg', 0, 100, { pas: .1, opt: 1 }))],
  calc(v, p) {
    const D = Math.max(...essais(v, 'd')), g = essais(v, 'g'), G = g.length ? Math.max(...g) : null, m = Math.max(D, G ?? 0), L = [], al = [];
    if (m <= 0) return err('Saisir au moins une mesure supérieure à zéro.');
    if (G != null) L.push(`Droite ${nb(D, 1)} kg, gauche ${nb(G, 1)} kg. Écart : ${nb(Math.abs(D - G) / m * 100)} %.`);
    const s = p.sexe === 'H' ? 27 : 16;
    if (p.age >= 65 && m < s) al.push(`Sous ${s} kg : sarcopénie probable selon le consensus européen. À signaler au médecin.`);
    const c = [1, 2, 3, 4, 5].map(i => interp(GRIP[p.sexe], p.age, i)), o = { val: m, unite: 'kg', dec: 1, nom: 'Meilleure valeur', alertes: al };
    if (c[0] == null) return { ...o, niv: al.length ? 'alerte' : 'info', titre: 'Pas de centiles pour cet âge (5 à 90 ans)', lignes: L };
    const k = classeCentiles(m, c);
    return { ...o, niv: al.length ? 'alerte' : k[0], titre: k[1], lignes: [`Médiane ${sx(p)} de ${p.age} ans : ${nb(c[2])} kg. Zone moyenne : ${nb(c[1])} à ${nb(c[3])} kg.`, ...L] };
  },
  tables: [{ titre: 'Centiles de force (kg), valeurs à l’âge exact', cols: ['Sexe', 'Âge', '10e', '25e', '50e', '75e', '90e'], rows: ['H', 'F'].flatMap(s => GRIP[s].map((l, i, t) => ({ s, a: [l[0], t[i + 1] ? t[i + 1][0] - 1 : l[0]], c: [s === 'H' ? 'Hommes' : 'Femmes', ...l] }))) }],
  sens: 'haut', seuil: null, pops: { senior: 'Seuils de sarcopénie probable : moins de 27 kg (hommes), moins de 16 kg (femmes).' }, src: ['grip', 'sarc'] },

{ id: 'isocinetisme', nom: 'Isocinétisme du genou', abr: 'Isocin.', dom: 'Force musculaire', fiab: 'etude', effort: 'Maximal',
  but: 'Force des quadriceps et des ischio-jambiers à vitesse constante, équilibre entre muscles et entre côtés.',
  materiel: ['Dynamomètre isocinétique avec correction de la gravité', 'Sangles pour le tronc, le bassin et la cuisse'],
  etapes: ['Échauffement de 5 minutes sur ergocycle, puis essais de familiarisation.', 'Assis, hanche à 90°, axe de l’appareil aligné sur le genou.', 'À vitesse lente (60 ou 90°/s) : 5 répétitions maximales. À 180°/s : 15 répétitions.', 'Repos d’une minute entre les séries. Tester les deux côtés.', 'Relever le pic de couple de chaque muscle.'],
  prudence: ['Attendre l’accord du chirurgien après une ligamentoplastie ou une prothèse.', 'Arrêter en cas de douleur ou d’épanchement.'],
  champs: [choix('vit', 'Vitesse', [['90', '90°/s'], ['60', '60°/s'], ['180', '180°/s']]), n('qd', 'Quadriceps droit', 'Nm', 1, 500), n('qg', 'Quadriceps gauche', 'Nm', 1, 500), n('id', 'Ischio-jambiers droits', 'Nm', 1, 400), n('ig', 'Ischio-jambiers gauches', 'Nm', 1, 400)],
  calc(v, p) {
    const as = (a, b) => Math.abs(a - b) / Math.max(a, b) * 100, aq = as(v.qd, v.qg), ai = as(v.id, v.ig), rd = v.id / v.qd, rg = v.ig / v.qg, al = [];
    const L = [`Rapport ischio-jambiers / quadriceps : ${nb(rd, 2)} à droite, ${nb(rg, 2)} à gauche.`, `Écart entre les côtés : quadriceps ${nb(aq)} %, ischio-jambiers ${nb(ai)} %.`];
    if (aq > 15 || ai > 15) al.push('Écart de plus de 15 % entre les côtés : à rééquilibrer (seuil d’usage, à valider par le praticien).');
    const o = { val: Math.min(v.qd, v.qg), unite: 'Nm', nom: 'Quadriceps le plus faible', alertes: al };
    if (v.vit !== '90') return { ...o, niv: al.length ? 'bas' : 'info', titre: al.length ? 'Asymétrie entre les côtés' : 'Comparer les côtés et suivre dans le temps', lignes: [...L, v.vit === '60' ? 'Rapport moyen à 60°/s chez l’adulte non sportif : 0,49 à 0,53 (hommes), 0,45 à 0,48 (femmes).' : 'Pas de valeurs de référence retenues à 180°/s.'] };
    if (p.age < 18) return { ...o, niv: 'info', titre: 'Pas de norme retenue avant 18 ans', lignes: L };
    const f = c => c[0] + c[1] * p.age + c[2] * p.taille / 100 + c[3] * p.poids, h = HARBO[p.sexe], q = f(h.q), i = f(h.i), lq = q - 1.96 * h.q[4], li = i - 1.96 * h.i[4];
    const bas = Math.min(v.qd, v.qg) < lq || Math.min(v.id, v.ig) < li;
    return { ...o, niv: bas ? 'alerte' : al.length ? 'bas' : 'moyen', titre: bas ? 'Au moins un muscle sous la limite de la normale' : al.length ? 'Force normale, mais asymétrie' : 'Dans les limites de la normale', lignes: [`Quadriceps attendu : ${nb(q)} Nm (limite basse ${nb(lq)}). Ischio-jambiers : ${nb(i)} Nm (limite basse ${nb(Math.max(li, 0))}).`, ...L] };
  },
  tables: [{ titre: 'Pic de couple attendu à 90°/s (Nm), taille en m', cols: ['Muscle', 'Équation', 'Dispersion'], rows: ['H', 'F'].flatMap(s => [['q', 'Quadriceps'], ['i', 'Ischio-jambiers']].map(([k, nom]) => ({ s, c: [`${nom}, ${s === 'H' ? 'hommes' : 'femmes'}`, `${nb(HARBO[s][k][0], 1)} − ${nb(-HARBO[s][k][1], 2)} × âge + ${HARBO[s][k][2]} × taille + ${nb(HARBO[s][k][3], 2)} × poids`, '± ' + nb(HARBO[s][k][4], 1)] }))) }],
  serie: v => v.vit, sens: 'haut', seuil: null, pops: { sportif: 'Les valeurs attendues viennent de sujets sains non sportifs : elles sous-estiment un athlète.' }, src: ['iso', 'isosh'] },

{ id: 'gainage', nom: 'Gainage ventral', abr: 'Gainage', dom: 'Force musculaire', fiab: 'etude', effort: 'Modéré',
  but: 'Endurance statique de la sangle abdominale et du tronc.',
  materiel: ['Tapis, chronomètre'],
  etapes: ['Appui sur les avant-bras et les orteils, coudes sous les épaules.', 'Garder le corps aligné, tête neutre.', 'Démarrer le chronomètre une fois la position correcte.', 'Corriger la posture deux fois au plus. Arrêter ensuite, ou à l’abandon.', 'Un seul essai.'],
  prudence: ['Ne pas bloquer la respiration. Arrêter en cas de douleur lombaire ou d’épaule.'],
  champs: [n('t', 'Temps tenu', 's', 1, 1200)],
  calc(v, p) {
    const c = PLANK[p.sexe], k = classeCentiles(v.t, [c[0], (c[1] + c[2]) / 2, c[4], (c[6] + c[7]) / 2, c[8]]), L = [`Médiane ${sx(p)} : ${c[4]} s, chez des étudiants d’environ 20 ans.`];
    if (p.age < 18 || p.age > 29) return { val: v.t, unite: 's', niv: 'info', titre: 'Pas de norme pour cet âge', lignes: [...L, 'Cette étude ne vaut que pour de jeunes adultes. Suivre l’évolution de la personne.'] };
    return { val: v.t, unite: 's', niv: k[0], titre: k[1], lignes: L };
  },
  tables: [{ titre: 'Temps tenu par centile (s), étudiants', cols: ['Centile', 'Hommes', 'Femmes'], rows: PLANK.H.map((h, i) => ({ c: [(i + 1) * 10 + 'e', h, PLANK.F[i]] })) }],
  sens: 'haut', seuil: null, pops: {}, src: ['plank'] },

{ id: 'ito-shirado', nom: 'Ito-Shirado (abdominaux)', abr: 'Ito', dom: 'Force musculaire', fiab: 'indicatif', effort: 'Modéré',
  but: 'Endurance statique des abdominaux, à comparer au Sorensen pour les muscles du dos.',
  materiel: ['Tapis, chaise ou tabouret pour les mollets', 'Chronomètre'],
  etapes: ['Sur le dos, hanches et genoux à 90°, mollets posés sur la chaise.', 'Bras croisés, mains sur les épaules.', 'Décoller les omoplates, menton rentré, et tenir le plus longtemps possible.', 'Ne pas encourager et ne pas annoncer le temps.', 'Arrêter à l’abandon, ou si la position n’est pas reprise 2 secondes après une correction.'],
  prudence: ['Arrêter en cas de douleur cervicale ou lombaire, et la noter comme cause d’arrêt.'],
  champs: [n('t', 'Temps tenu', 's', 1, 900), choix('arr', 'Cause de l’arrêt', [['f', 'Fatigue'], ['d', 'Douleur']])],
  calc(v) {
    const c = v.t < 76 ? ['bas', 'Sous la zone habituelle de jeunes adultes sains'] : v.t <= 234 ? ['moyen', 'Dans la zone de jeunes adultes sains'] : ['haut', 'Au-dessus de jeunes adultes sains'];
    return { val: v.t, unite: 's', niv: c[0], titre: c[1], lignes: ['Repères : étudiants sains 155 s (± 79), patients lombalgiques 41 s (± 23).', 'Ce ne sont pas des normes : la source le précise, et il n’en existe pas par âge.'], alertes: v.arr === 'd' ? ['Arrêt pour douleur : le temps ne reflète pas l’endurance.'] : [] };
  },
  tables: [{ titre: 'Temps moyens publiés (s)', cols: ['Population', 'Temps'], rows: [{ c: ['Étudiants en kinésithérapie, sains', '155 (± 79)'] }, { cat: 'lombalgie', c: ['Patients lombalgiques', '41 (± 23)'] }, { cat: 'lombalgie', c: ['Lombalgie subaiguë, selon le sexe', '46 à 62'] }] }],
  sens: 'haut', seuil: null, pops: { lombalgie: 'Moyenne chez des patients lombalgiques : 41 s (± 23).' }, src: ['shi', 'ito'] },

{ id: 'sorensen', nom: 'Sorensen', abr: 'Sorensen', dom: 'Force musculaire', fiab: 'etude', effort: 'Modéré',
  but: 'Endurance statique des muscles du dos.',
  materiel: ['Table d’examen, trois sangles', 'Chronomètre'],
  etapes: ['À plat ventre, crêtes iliaques au bord de la table.', 'Sangler le bassin, les genoux et les chevilles.', 'Bras croisés sur la poitrine, tenir le buste à l’horizontale.', 'Arrêter quand la position n’est plus tenue, ou à 240 secondes.'],
  prudence: ['À éviter en cas de lombalgie aiguë, d’hypertension non contrôlée ou de grossesse.'],
  champs: [n('t', 'Temps tenu', 's', 1, 240), choix('arr', 'Cause de l’arrêt', [['f', 'Fatigue ou 240 s'], ['d', 'Douleur']])],
  calc(v, p) {
    const al = v.arr === 'd' ? ['Arrêt pour douleur : le temps ne reflète pas l’endurance.'] : [], L = [], o = { val: v.t, unite: 's', alertes: al };
    if (v.t < 53) al.push('Sous 53 s : risque de lombalgie dans l’année environ trois fois plus élevé, selon la source.');
    const l = ligne(SOR[p.sexe], p.age), j = p.age >= 18 && p.age < 35 ? (p.sexe === 'H' ? [146, 51] : [189, 60]) : null, r = l ? [l[2], l[3]] : j;
    if (p.sexe === 'H') L.push('À nuancer : chez l’homme, une étude associe moins de 176 s à une lombalgie dans l’année et plus de 198 s à son absence.');
    if (!r) return { ...o, niv: v.t < 53 ? 'alerte' : 'info', titre: 'Pas de norme pour cet âge (18 à 54 ans)', lignes: L };
    const k = classeEcart(v.t, r[0], r[1]);
    return { ...o, niv: v.t < 53 ? 'alerte' : k[0], titre: k[1], lignes: [`Moyenne ${sx(p)} ${l ? `${l[0]}-${l[1]} ans` : 'jeune adulte (McGill)'} : ${r[0]} s (± ${r[1]}).`, ...L] };
  },
  tables: [{ titre: 'Temps moyen (s), Alaranta 1994', cols: ['Sexe', 'Âge', 'Moyenne', 'Écart-type'], rows: rows2(SOR.H, SOR.F, l => [l[2], l[3]]), note: 'Variante bras le long du corps, chez des personnes avec et sans lombalgie. Jeunes adultes (McGill) : hommes 146 ± 51, femmes 189 ± 60.' }],
  sens: 'haut', seuil: null, pops: { lombalgie: 'Moyenne avec lombalgie en cours : 163 s (hommes), 177 s (femmes) dans la plus grande étude ; d’autres trouvent 85 à 99 s.' }, src: ['sor', 'sorn'] },

{ id: 'killy', nom: 'Chaise, dit Killy', abr: 'Killy', dom: 'Force musculaire', fiab: 'aucun', effort: 'Modéré',
  but: 'Endurance statique des quadriceps, dos au mur.',
  materiel: ['Mur lisse, sol non glissant', 'Chronomètre'],
  etapes: ['Dos plat contre le mur, hanches et genoux à 90°.', 'Pieds à plat, écartés de la largeur du bassin. Bras le long du corps.', 'Tenir le plus longtemps possible, sans poser les mains sur les cuisses.', 'Arrêter si la personne se lève, glisse, ou après deux corrections.'],
  prudence: ['Éviter en cas de douleur fémoro-patellaire ou d’hypertension non contrôlée. Ne pas bloquer la respiration.'],
  champs: [n('t', 'Temps tenu', 's', 1, 1200)],
  calc(v, p) {
    if (p.age >= 10 && p.age <= 12) { const c = v.t <= 30 ? ['alerte', 'À besoins'] : v.t <= 60 ? ['bas', 'Fragile'] : ['haut', 'Satisfaisant']; return { val: v.t, unite: 's', niv: c[0], titre: c[1], lignes: ['Seuils Éduscol à l’entrée en sixième. Ce test s’arrête à 150 s.'] }; }
    return { val: v.t, unite: 's', niv: 'info', titre: 'Pas de norme adulte validée', lignes: ['Aucun barème publié et fiable par âge ou sexe n’a été trouvé. Suivre l’évolution de la personne.'] };
  },
  tables: [{ titre: 'Seuils Éduscol, entrée en sixième', cols: ['Niveau', 'Temps'], rows: [{ c: ['À besoins', '30 s ou moins'] }, { c: ['Fragile', '31 à 60 s'] }, { c: ['Satisfaisant', 'plus de 60 s'] }] }],
  sens: 'haut', seuil: null, pops: {}, src: ['kil'] },

{ id: 'assis-debout', nom: 'Assis-debout 30 secondes', abr: '30 s', dom: 'Force musculaire', fiab: 'etude', effort: 'Modéré',
  but: 'Force et endurance des jambes, repère du risque de chute.',
  materiel: ['Chaise sans accoudoirs, assise à 43 cm, calée contre un mur', 'Chronomètre'],
  etapes: ['Assis au milieu de la chaise, pieds à plat, bras croisés sur la poitrine.', 'Au signal, se lever complètement puis se rasseoir, autant de fois que possible en 30 secondes.', 'Compter les levers complets. Un lever plus qu’à moitié fait à la fin compte.', 'Si la personne s’aide des bras, noter 0.'],
  prudence: ['Rester à côté de la personne.'],
  champs: [n('n', 'Nombre de levers', '', 0, 60)],
  calc(v, p) {
    const o = { val: v.n, unite: 'levers' }, l = ligne(STS[p.sexe], p.age);
    if (l) {
      const c = v.n < l[2] ? ['alerte', 'Sous la zone de référence : risque de chute'] : v.n <= l[3] ? ['moyen', 'Dans la zone de référence'] : ['haut', 'Au-dessus de la zone de référence'];
      return { ...o, niv: c[0], titre: c[1], lignes: [`Zone de référence ${sx(p)} ${l[0]}-${l[1]} ans : ${l[2]} à ${l[3]} levers.`] };
    }
    const j = ligne(STSA[p.sexe], p.age);
    if (!j) return { ...o, niv: 'info', titre: 'Pas de norme pour cet âge (10 à 94 ans)', lignes: [] };
    const k = classeEcart(v.n, j[2], j[3]);
    return { ...o, niv: k[0], titre: k[1], lignes: [`Moyenne ${sx(p)} ${j[0]}-${j[1]} ans : ${nb(j[2], 1)} (± ${nb(j[3], 1)}).`] };
  },
  tables: [{ titre: 'Zone de référence, 60 à 94 ans (levers)', cols: ['Sexe', 'Âge', 'Zone'], rows: rows2(STS.H, STS.F, l => [`${l[2]} à ${l[3]}`]) }, { titre: 'Moyenne des plus jeunes (levers)', cols: ['Sexe', 'Âge', 'Moyenne'], rows: rows2(STSA.H, STSA.F, l => [`${nb(l[2], 1)} (± ${nb(l[3], 1)})`]) }],
  sens: 'haut', seuil: 2, seuilTxt: '2 levers, établi dans l’arthrose de hanche', pops: {}, src: ['sts', 'stsn', 'stsa'] },

{ id: 'pompes', nom: 'Pompes', abr: 'Pompes', dom: 'Force musculaire', fiab: 'usuel', effort: 'Intense',
  but: 'Endurance de force des membres supérieurs.',
  materiel: ['Tapis', 'Coupelle, toujours la même d’un bilan à l’autre'],
  etapes: ['Femmes : appui sur les genoux. Hommes : appui sur les pieds.', 'Poser la coupelle au sol, sous la poitrine.', 'Corps aligné, coudes collés au corps pendant tout le mouvement.', 'Descendre jusqu’à ce que la poitrine touche le dessus de la coupelle, puis tendre les bras.', 'Enchaîner sans pause le plus de répétitions possible. Ne compter que celles où la poitrine touche la coupelle.', 'Arrêter à l’épuisement ou après deux répétitions mal faites.'],
  prudence: ['Éviter en cas de douleur d’épaule, de coude ou de poignet, ou d’hypertension non contrôlée.'],
  champs: [n('n', 'Répétitions', '', 0, 200)],
  calc(v, p) {
    const o = { val: v.n, unite: 'répétitions' }, l = ligne(PUSH[p.sexe], p.age), pos = p.sexe === 'H' ? 'sur les pieds' : 'sur les genoux';
    if (!l) return { ...o, niv: 'info', titre: `Pas de barème pour cet âge (${p.sexe === 'H' ? '20 à 69 ans' : 'dès 20 ans'})`, lignes: [`Pompes ${pos}.`] };
    const k = classe3(v.n, l.slice(2));
    return { ...o, niv: k[0], titre: k[1], lignes: [`Pompes ${pos}. Médiane ${sx(p)} : ${l[3]}. 10e centile : ${l[2]}. 90e centile : ${l[4]}.`, 'La source ne décrit pas l’exécution : avec les coudes collés et la coupelle, le classement reste indicatif.'] };
  },
  tables: [{ titre: 'Répétitions par centile', cols: ['Sexe', 'Âge', '10e', '50e', '90e'], rows: rows2(PUSH.H, PUSH.F, l => l.slice(2)).map(r => (r.c[1] = r.c[1].replace('-120', ' et +'), r)) }],
  sens: 'haut', seuil: null, pops: {}, src: ['push'] },

/* ===== PUISSANCE ===== */
{ id: 'saut-longueur', nom: 'Saut en longueur sans élan', abr: 'Longueur', dom: 'Force musculaire', fiab: 'indicatif', effort: 'Maximal bref',
  but: 'Puissance des membres inférieurs, vers l’avant.',
  materiel: ['Sol non glissant, réception souple', 'Mètre ruban, ligne de départ'],
  etapes: ['Échauffement des jambes.', 'Debout derrière la ligne, pieds légèrement écartés.', 'Sauter le plus loin possible à deux pieds, avec élan des bras. Pas de pas d’appel.', 'Mesurer de la ligne au talon le plus proche.', 'Trois essais, garder le meilleur.'],
  prudence: ['À éviter en cas d’ostéoporose, de prothèse récente, de trouble de l’équilibre ou de douleur articulaire.'],
  champs: troisEssais('s', 'Distance, essai', 'cm', 10, 400, 1),
  calc(v, p) {
    const m = Math.max(...essais(v, 's')), o = { val: m, unite: 'cm', nom: 'Meilleur saut' }, j = ligne(SLJJ[p.sexe], p.age);
    if (j) { const k = classe3(m, j.slice(2)); return { ...o, niv: k[0], titre: k[1], lignes: [`Médiane à ${p.age} ans : ${nb(j[3], 1)} cm.`] }; }
    if (p.age < 19) return { ...o, niv: 'info', titre: 'Pas de norme avant 6 ans', lignes: [] };
    const s = SLJ[p.sexe], i = s.filter(x => Math.round(m) >= x).length, t = [['alerte', 'Très faible'], ['bas', 'Faible'], ['bas', 'Sous la moyenne'], ['moyen', 'Moyen'], ['haut', 'Au-dessus de la moyenne'], ['haut', 'Très bon'], ['haut', 'Excellent']][i];
    if (p.age >= 40) return { ...o, niv: 'info', titre: 'Pas de norme par âge après 40 ans', lignes: [`Sur l’échelle d’un adulte jeune : ${t[1].toLowerCase()}.`] };
    return { ...o, niv: t[0], titre: t[1], lignes: ['Repères d’entraîneur, sans étude citée et sans distinction d’âge.'] };
  },
  tables: [{ titre: 'Adultes, repères d’entraîneur (cm)', cols: ['Niveau', 'Hommes', 'Femmes'], rows: [['Excellent', '> 250', '> 200'], ['Très bon', '241-250', '191-200'], ['Au-dessus', '231-240', '181-190'], ['Moyen', '221-230', '171-180'], ['Sous la moyenne', '211-220', '161-170'], ['Faible', '191-210', '141-160'], ['Très faible', '< 191', '< 141']].map(c => ({ c })) }, { titre: 'De 6 à 18 ans, centiles (cm)', cols: ['Sexe', 'Âge', '10e', '50e', '90e'], rows: rows2(SLJJ.H, SLJJ.F, l => l.slice(2).map(x => nb(x, 0))).map(r => (r.c[1] = String(r.a[0]), r)) }],
  sens: 'haut', seuil: null, pops: {}, src: ['slj', 'sljj'] },

{ id: 'sargent', nom: 'Sargent, détente verticale', abr: 'Sargent', dom: 'Force musculaire', fiab: 'usuel', effort: 'Maximal bref',
  but: 'Puissance des membres inférieurs, vers le haut.',
  materiel: ['Mur dégagé, craie, mètre ruban'],
  etapes: ['Échauffement de 10 minutes.', 'De profil contre le mur, pieds à plat, marquer le point le plus haut atteint bras tendu.', 'Sauter sur place le plus haut possible et marquer le mur.', 'Trois sauts. L’appli garde le meilleur.'],
  prudence: ['À éviter en cas d’ostéoporose, de prothèse récente, de trouble de l’équilibre ou de douleur articulaire.'],
  champs: [n('h0', 'Hauteur bras tendu, sans sauter', 'cm', 80, 300), ...troisEssais('h', 'Hauteur touchée, saut', 'cm', 80, 420, 1)],
  calc(v, p) {
    const d = Math.max(...essais(v, 'h')) - v.h0;
    if (d < 0) return err('La hauteur en sautant est plus basse que la hauteur bras tendu. Vérifier la saisie.');
    const w = 60.7 * d + 45.3 * p.poids - 2055, L = [w > 0 ? `Puissance maximale estimée (Sayers) : ${nb(w)} W, soit ${nb(w / p.poids, 1)} W/kg.` : 'Saut trop faible pour estimer la puissance.'], o = { val: d, unite: 'cm', nom: 'Détente' }, l = ligne(SARG[p.sexe], p.age);
    if (!l) return { ...o, niv: 'info', titre: 'Pas de barème avant 16 ans', lignes: L };
    const c = [['alerte', 'Faible'], ['bas', 'Sous la moyenne'], ['moyen', 'Moyen'], ['haut', 'Au-dessus de la moyenne'], ['haut', 'Excellent']][l.slice(2).filter(x => Math.round(d) >= x).length];
    if (p.age >= 60) return { ...o, niv: 'info', titre: 'Barème non adapté après 60 ans', lignes: [`Sur l’échelle de tous les adultes : ${c[1].toLowerCase()}. La détente baisse avec l’âge.`, ...L] };
    return { ...o, niv: c[0], titre: c[1], lignes: L };
  },
  tables: [{ titre: 'Détente (cm)', cols: ['Sexe', 'Âge', 'Faible', 'Sous la moy.', 'Moyen', 'Au-dessus', 'Excellent'], rows: rows2(SARG.H, SARG.F, l => ['< ' + l[2], `${l[2]}-${l[3] - 1}`, `${l[3]}-${l[4] - 1}`, `${l[4]}-${l[5] - 1}`, '≥ ' + l[5]]).map(r => (r.c[1] = r.c[1].replace('-120', ' et +'), r)) }],
  sens: 'haut', seuil: null, pops: { sportif: 'Athlètes de niveau mondial : moyenne 61 à 71 cm (hommes), 51 à 61 cm (femmes).' }, src: ['sar'] },

{ id: 'margaria', nom: 'Margaria-Kalamen', abr: 'Margaria', dom: 'Force musculaire', fiab: 'indicatif', effort: 'Maximal bref',
  but: 'Puissance anaérobie des jambes, en montant un escalier au sprint.',
  materiel: ['Escalier d’au moins 9 marches d’environ 17,5 cm', '6 m d’élan', 'Tapis de contact ou chronomètre au centième'],
  etapes: ['Peser la personne et mesurer la hauteur entre la 3e et la 9e marche.', 'Départ à 6 m de l’escalier.', 'Monter au sprint, trois marches à la fois : 3e, 6e, 9e.', 'Chronométrer de l’appui sur la 3e à l’appui sur la 9e marche.', 'Trois essais, 2 à 3 minutes de repos. Garder le plus rapide.'],
  prudence: ['Risque de chute : réserver aux personnes sportives, sans douleur ni trouble de l’équilibre.'],
  champs: [n('h', 'Hauteur de la 3e à la 9e marche', 'm', .5, 2, { pas: .01, def: 1.05 }), ...troisEssais('t', 'Temps, essai', 's', .2, 5, .01)],
  calc(v, p) {
    const t = Math.min(...essais(v, 't')), w = p.poids * 9.81 * v.h / t, o = { val: w, unite: 'W', nom: 'Puissance' }, L = [`Meilleur temps : ${nb(t, 2)} s, soit ${nb(w / p.poids, 1)} W/kg.`], s = MARG[p.sexe];
    const c = [['alerte', 'Faible'], ['bas', 'Sous la moyenne'], ['moyen', 'Moyen'], ['haut', 'Bon'], ['haut', 'Excellent']][s.filter(x => w >= x).length];
    if (!p.cat.includes('sportif') || p.age < 18) return { ...o, niv: 'info', titre: 'Pas de norme hors sportifs adultes', lignes: [...L, 'Le barème trouvé ne vaut que pour des athlètes adultes. Cocher « Sportif » dans le profil pour l’appliquer.'] };
    return { ...o, niv: c[0], titre: c[1], lignes: [...L, 'Barème d’athlètes adultes, sans distinction d’âge.'] };
  },
  tables: [{ titre: 'Puissance, athlètes adultes (W)', cols: ['Niveau', 'Hommes', 'Femmes'], rows: [['Excellent', '> 2 000', '> 1 600'], ['Bon', '1 500-2 000', '1 200-1 600'], ['Moyen', '1 000-1 500', '800-1 200'], ['Sous la moyenne', '500-1 000', '400-800'], ['Faible', '< 500', '< 400']].map(c => ({ c })) }],
  sens: 'haut', seuil: null, pops: { senior: 'Déconseillé.' }, src: ['mar'] },

{ id: 'medicine-ball', nom: 'Lancer de medicine-ball assis', abr: 'Med-ball', dom: 'Force musculaire', fiab: 'etude', effort: 'Maximal bref',
  but: 'Puissance des membres supérieurs, dos contre le mur.',
  materiel: ['Medicine-ball : 1,5 ou 2 kg (seniors, jeunes), 3 kg et plus (adultes)', 'Mur, mètre ruban au sol'],
  etapes: ['Assis au sol, dos plat contre le mur, jambes tendues et écartées d’environ 60 cm.', 'Ballon contre la poitrine, avant-bras parallèles au sol.', 'Pousser vers l’avant et le haut, à environ 45°, sans décoller le dos.', 'Mesurer du mur au premier point de chute.', 'Trois lancers. L’appli garde le meilleur. Reprendre toujours le même poids de ballon.'],
  prudence: ['Éviter en cas de douleur d’épaule ou de chirurgie récente du thorax ou du bras.'],
  champs: [choix('kg', 'Poids du ballon', [['1.5', '1,5 kg'], ['2', '2 kg'], ['3', '3 kg'], ['4', '4 kg'], ['5', '5 kg']]), ...troisEssais('l', 'Distance, lancer', 'm', .3, 15, .01)],
  calc(v, p) {
    const m = Math.max(...essais(v, 'l')), o = { val: m, unite: 'm', dec: 2, nom: 'Meilleur lancer' }, l = v.kg === '2' && ligne(MB[p.sexe], p.age);
    if (!l) return { ...o, niv: 'info', titre: 'Pas de norme pour cet âge et ce ballon', lignes: ['Les normes trouvées vont de 12 à 15 ans, avec un ballon de 2 kg. Chez l’adulte, suivre l’évolution avec le même ballon.'] };
    const k = classeEcart(m, l[2], l[3]);
    return { ...o, niv: k[0], titre: k[1], lignes: [`Moyenne ${l[0]}-${l[1]} ans : ${nb(l[2], 1)} m (± ${nb(l[3], 1)}).`] };
  },
  tables: [{ titre: 'Ballon de 2 kg (m)', cols: ['Sexe', 'Âge', 'Moyenne'], rows: rows2(MB.H, MB.F, l => [`${nb(l[2], 1)} (± ${nb(l[3], 1)})`]) }],
  serie: v => v.kg, sens: 'haut', seuil: v => ({ '1.5': .53, '3': .41 })[v.kg] ?? null, seuilTxt: '0,53 m à 1,5 kg et 0,41 m à 3 kg, calculés d’après l’erreur de mesure chez des adultes âgés', pops: {}, src: ['mb', 'mbr'] },

/* ===== SOUPLESSE ===== */
{ id: 'doigts-sol', nom: 'Distance doigts-sol', abr: 'Doigts-sol', dom: 'Souplesse', fiab: 'indicatif', effort: 'Léger',
  but: 'Mobilité globale vers l’avant : dos, hanches et ischio-jambiers.',
  materiel: ['Mètre ruban'],
  etapes: ['Debout, pieds nus, jambes tendues.', 'Se pencher en avant et chercher à toucher le sol avec les doigts, sans plier les genoux.', 'Mesurer du bout du majeur droit au sol.', 'Demander si l’arrêt vient d’une raideur ou d’une douleur.', 'Trois essais, garder le meilleur. Sol touché = 0. Paumes au sol : compter en négatif.'],
  prudence: ['Se pencher doucement. Prudence en cas de sciatique, de vertige ou d’ostéoporose.'],
  champs: [n('d', 'Distance doigts-sol', 'cm', -30, 100, { pas: .5 }), choix('lim', 'Ce qui limite', [['r', 'Raideur ou rien'], ['d', 'Douleur']]), n('eva', 'Douleur (0 à 10)', '', 0, 10, { opt: 1, si: ['lim', 'd'] })],
  calc(v) {
    const c = v.d <= 0 ? ['haut', 'Sol atteint : mobilité habituelle'] : v.d <= 20 ? ['moyen', 'Sol non atteint, écart modéré'] : ['bas', 'Écart de plus de 20 cm, fréquent en cas de lombalgie'];
    return { val: v.d, unite: 'cm', dec: 1, niv: c[0], titre: c[1], lignes: ['Il n’existe pas de norme par âge ou sexe : la souplesse varie beaucoup, même sans douleur.'], alertes: v.lim === 'd' ? [`Mouvement limité par la douleur${v.eva != null ? ` (${v.eva}/10)` : ''} : à noter dans le dossier.`] : [] };
  },
  tables: [{ titre: 'Repères', cols: ['Distance', 'Lecture'], rows: [{ c: ['0 cm ou moins', 'Mobilité habituelle de l’adulte sain'] }, { c: ['1 à 20 cm', 'Écart modéré (convention de l’appli)'] }, { c: ['plus de 20 cm', 'Fréquent chez les patients lombalgiques'] }] }],
  sens: 'bas', seuil: 4.5, seuilTxt: '4,5 cm, changement minimal détectable', pops: { lombalgie: 'La plupart des patients lombalgiques sont à plus de 20 cm.' }, src: ['ds', 'dsp'] },

/* ===== ÉQUILIBRE ===== */
{ id: 'unipodal', nom: 'Équilibre unipodal', abr: 'Unipodal', dom: 'Équilibre', fiab: 'etude', effort: 'Léger',
  but: 'Équilibre statique sur une jambe.',
  materiel: ['Chronomètre', 'Appui stable à portée de main'],
  etapes: ['Pieds nus, bras croisés sur la poitrine, sur la jambe de son choix.', 'Yeux ouverts : fixer un point au mur à hauteur des yeux.', 'Démarrer quand le pied quitte le sol.', 'Arrêter si le pied touche le sol, si les bras se décroisent, si le pied d’appui bouge, ou à 45 secondes.', 'Trois essais. L’appli garde le meilleur.'],
  prudence: ['Rester à portée de la personne, surtout yeux fermés.'],
  champs: [choix('y', 'Condition', [['yo', 'Yeux ouverts'], ['yf', 'Yeux fermés']]), ...troisEssais('t', 'Temps, essai', 's', 0, 45, .1)],
  calc(v, p) {
    const m = Math.max(...essais(v, 't')), o = { val: m, unite: 's', dec: 1, nom: 'Meilleur essai', alertes: [] }, l = ligne(UNI[v.y][p.sexe], p.age);
    const risque = v.y === 'yo' && m < 5;
    if (risque) o.alertes.push('Moins de 5 s yeux ouverts : risque accru de chute avec blessure.');
    if (!l) return { ...o, niv: risque ? 'alerte' : 'info', titre: 'Pas de norme pour cet âge (18 à 99 ans)', lignes: [] };
    const c = m >= l[2] || m >= 45 ? ['haut', 'Au niveau de la moyenne ou au-dessus'] : m >= l[2] - l[3] ? ['moyen', 'Proche de la moyenne'] : ['bas', 'Nettement sous la moyenne'];
    return { ...o, niv: risque ? 'alerte' : c[0], titre: c[1], lignes: [`Moyenne ${sx(p)} ${l[0]}-${l[1]} ans : ${nb(l[2], 1)} s (± ${nb(l[3], 1)}).`] };
  },
  tables: [{ titre: 'Meilleur de trois essais (s), arrêt à 45 s', cols: ['Sexe', 'Âge', 'Yeux ouverts', 'Yeux fermés'], rows: rows2(UNI.yo.H, UNI.yo.F, l => [nb(l[2], 1)]).map(r => (r.c.push(nb(UNI.yf[r.s].find(x => x[0] === r.a[0])[2], 1)), r)) }],
  serie: v => v.y, sens: 'haut', seuil: null, pops: { parkinson: 'Parkinson : moins de 10 s est associé à des antécédents de chute.' }, src: ['uni', 'unic'] },

{ id: 'tug', nom: 'Timed Up and Go', abr: 'TUG', dom: 'Équilibre', aussi: 'Coordination', fiab: 'etude', effort: 'Léger',
  but: 'Mobilité et risque de chute, avec un temps mesuré.',
  materiel: ['Fauteuil avec accoudoirs, assise à environ 46 cm', 'Repère au sol à 3 m', 'Chronomètre'],
  etapes: ['Assis au fond du fauteuil, chaussures habituelles, avec l’aide de marche usuelle.', 'Au signal : se lever, marcher 3 m à allure normale, faire demi-tour, revenir et s’asseoir.', 'Chronométrer du signal jusqu’à la position assise.', 'Un essai pour comprendre, puis un essai mesuré.'],
  prudence: ['Rester à portée de la personne.'],
  champs: [n('t', 'Temps', 's', 3, 180, { pas: .1 })],
  calc(v, p) {
    const o = { val: v.t, unite: 's', dec: 1, alertes: [] }, l = ligne(TUG, p.age), j = ligne(TUGA, p.age);
    if (p.age >= 60 && v.t >= 12) o.alertes.push('12 s ou plus : risque de chute chez la personne âgée (CDC).');
    if (l) {
      const c = v.t >= 12 ? ['alerte', 'Risque de chute'] : v.t > l[4] ? ['bas', 'Plus lent que la moyenne d’âge'] : v.t >= l[3] ? ['moyen', 'Dans la moyenne d’âge'] : ['haut', 'Plus rapide que la moyenne d’âge'];
      return { ...o, niv: c[0], titre: c[1], lignes: [`Moyenne ${l[0]}-${l[1]} ans : ${nb(l[2], 1)} s (intervalle ${nb(l[3], 1)} à ${nb(l[4], 1)}).`] };
    }
    if (!j) return { ...o, niv: 'info', titre: 'Pas de norme pour cet âge (21 à 99 ans)', lignes: [] };
    const k = classeEcart(v.t, j[2], j[3], false);
    return { ...o, niv: k[0], titre: { alerte: 'Beaucoup plus lent que la moyenne', bas: 'Plus lent que la moyenne', moyen: 'Dans la moyenne', haut: 'Plus rapide que la moyenne' }[k[0]], lignes: [`Moyenne ${j[0]}-${j[1]} ans : ${nb(j[2], 1)} s (± ${nb(j[3], 1)}).`] };
  },
  tables: [{ titre: 'Temps moyen (s)', cols: ['Âge', 'Moyenne', 'Intervalle'], rows: [...TUGA.map(l => ({ a: l, c: [`${l[0]}-${l[1]}`, nb(l[2], 1), '± ' + nb(l[3], 1)] })), ...TUG.map(l => ({ a: l, c: [`${l[0]}-${l[1]}`, nb(l[2], 1), `${nb(l[3], 1)} à ${nb(l[4], 1)}`] }))], note: 'Pas de distinction de sexe. Le risque de chute s’affiche dès 12 s à partir de 60 ans.' }],
  sens: 'bas', seuil: null, pops: {}, src: ['tug', 'tuga', 'tugc'] },

{ id: 'get-up-and-go', nom: 'Get Up and Go', abr: 'GUG', dom: 'Équilibre', aussi: 'Coordination', fiab: 'usuel', effort: 'Léger',
  but: 'Même parcours que le TUG, mais noté à l’œil de 1 à 5.',
  materiel: ['Chaise droite à 3 m d’un mur', 'Chronomètre facultatif'],
  etapes: ['Se lever de la chaise et rester debout un instant.', 'Marcher jusqu’au mur et faire demi-tour sans le toucher.', 'Revenir, faire le tour de la chaise et se rasseoir.', 'Observer l’équilibre à chaque étape et donner une note.'],
  prudence: ['Rester à portée de la personne.'],
  champs: [choix('n', 'Note', [['1', '1. Aucune instabilité'], ['2', '2. Très légère anomalie'], ['3', '3. Anomalie moyenne'], ['4', '4. Anomalie nette'], ['5', '5. Risque de chute permanent']], { v: 1 }), n('t', 'Temps', 's', 3, 300, { opt: 1, pas: .1 })],
  calc(v) {
    const s = +v.n, r = s >= 3 || v.t > 20, c = r ? ['alerte', 'Risque de chute'] : s === 2 ? ['bas', 'Légère anomalie, à surveiller'] : ['haut', 'Aucune instabilité'];
    return { val: s, unite: '/ 5', niv: c[0], titre: c[1], lignes: ['Une note de 3 ou plus, ou plus de 20 s, traduit un risque de chute.', 'Une lenteur, une hésitation, des mouvements anormaux des bras ou du tronc font monter la note.'] };
  },
  tables: [{ titre: 'Lecture de la note', cols: ['Note', 'Lecture'], rows: [{ c: ['1', 'Aucune instabilité'] }, { c: ['2', 'À surveiller'] }, { c: ['3 à 5, ou plus de 20 s', 'Risque de chute'] }], note: 'Même lecture à tout âge.' }],
  sens: 'bas', seuil: 1, seuilTxt: 'un point (convention de l’appli)', pops: {}, src: ['gug'] },

{ id: 'functional-reach', nom: 'Functional Reach Test', abr: 'FRT', dom: 'Équilibre', fiab: 'etude', effort: 'Léger',
  but: 'Limite de stabilité vers l’avant, sans bouger les pieds.',
  materiel: ['Règle graduée fixée au mur, à hauteur d’épaule'],
  etapes: ['Debout de profil près du mur, sans le toucher. Bras à l’horizontale, poing fermé.', 'Repérer la position de la base du majeur.', 'Consigne : avancer le poing le plus loin possible sans faire de pas.', 'La distance est l’écart entre les deux positions.', 'Deux essais pour apprendre, puis trois mesurés. L’appli fait la moyenne.'],
  prudence: ['Se placer devant la personne pour la retenir.'],
  champs: troisEssais('d', 'Distance, essai', 'cm', 0, 70, .5),
  calc(v, p) {
    const m = moy(essais(v, 'd')), l = ligne(FRT[p.sexe], p.age), o = { val: m, unite: 'cm', dec: 1, nom: 'Moyenne' }, L = l ? [`Moyenne ${sx(p)} ${l[0]}-${l[1]} ans : ${nb(l[2], 1)} cm.`] : [`Pas de moyenne publiée à ${p.age} ans (20 à 87 ans).`];
    if (p.cat.includes('parkinson') && m < 31.75) return { ...o, niv: 'alerte', titre: 'Risque de chute (seuil Parkinson)', lignes: ['Avec une maladie de Parkinson, le risque apparaît sous 31,75 cm.', ...L] };
    const c = m === 0 ? ['alerte', 'Risque de chute environ 8 fois plus élevé'] : m <= 15 ? ['alerte', 'Risque de chute environ 4 fois plus élevé'] : m < 25 ? ['bas', 'Risque de chute environ 2 fois plus élevé'] : l && m >= l[2] ? ['haut', 'Risque faible, au niveau de la moyenne ou au-dessus'] : ['moyen', 'Risque de chute faible'];
    return { ...o, niv: c[0], titre: c[1], lignes: L };
  },
  tables: [{ titre: 'Distance moyenne (cm), Duncan 1990', cols: ['Sexe', 'Âge', 'Moyenne'], rows: rows2(FRT.H, FRT.F, l => [nb(l[2], 1)]) }, { titre: 'Risque de chute', cols: ['Distance', 'Risque'], rows: [{ c: ['25 cm ou plus', 'Faible'] }, { c: ['15 à 25 cm', 'Environ × 2'] }, { c: ['15 cm ou moins', 'Environ × 4'] }, { c: ['Ne peut pas avancer', 'Environ × 8'] }] }],
  sens: 'haut', seuil: null, pops: { parkinson: 'Parkinson : risque de chute sous 31,75 cm.', senior: 'Personne âgée fragile : risque de chute sous 18,5 cm.' }, src: ['frt', 'frts'] },

{ id: 'tinetti', nom: 'Tinetti', abr: 'Tinetti', dom: 'Équilibre', fiab: 'usuel', effort: 'Léger',
  but: 'Équilibre (16 points) et marche (12 points), pour le risque de chute.',
  materiel: ['Chaise dure sans accoudoirs', 'Couloir de quelques mètres'],
  etapes: ['Équilibre : assis sur la chaise, suivre les épreuves dans l’ordre de la grille.', 'Marche : traverser le couloir à allure normale, puis revenir d’un pas plus rapide mais sûr.', 'Garder l’aide de marche habituelle.', 'Cocher une réponse par ligne. L’appli additionne les points.'],
  prudence: ['Rester à portée de la personne, surtout pour la poussée et les yeux fermés.'],
  champs: TIN.map(t => choix(t.id, t.lib, t.opts.map((o, i) => [String(i), o]), { v: 1, grp: t.grp === 'E' ? 'Équilibre' : 'Marche' })),
  calc(v) {
    const s = g => TIN.filter(t => t.grp === g).reduce((a, t) => a + +v[t.id], 0), e = s('E'), m = s('M'), t = e + m;
    const c = t < 19 ? ['alerte', 'Risque de chute élevé, environ 5 fois plus grand'] : t < 26 ? ['bas', 'Un problème d’équilibre ou de marche est probable'] : ['haut', 'Pas de problème notable'];
    return { val: t, unite: '/ 28', niv: c[0], titre: c[1], lignes: [`Équilibre : ${e}/16. Marche : ${m}/12.`] };
  },
  tables: [{ titre: 'Lecture du total', cols: ['Total', 'Lecture'], rows: [{ c: ['26 à 28', 'Pas de problème notable'] }, { c: ['19 à 25', 'Problème probable'] }, { c: ['moins de 19', 'Risque de chute × 5'] }], note: 'Même lecture pour les deux sexes. Test conçu pour la personne âgée.' }],
  sens: 'haut', seuil: null, pops: {}, src: ['tin'] }
];

const API = { LISTE, SOURCES: S, TIN, 
  /* Les cinq catégories, dans l'ordre demandé. « aussi » sur un test = seconde catégorie où il apparaît. */
  DOMAINES: [['cat-endurance', 'Endurance cardiorespiratoire', '🚶'], ['cat-souplesse', 'Souplesse', '🤸'], ['cat-equilibre', 'Équilibre', '⚖️'], ['cat-force', 'Force musculaire', '💪'], ['cat-coordination', 'Coordination', '🎯']],
  duDomaine: d => LISTE.filter(t => t.dom === d || t.aussi === d),
  CATS: [['senior', 'Senior'], ['sportif', 'Sportif'], ['lombalgie', 'Lombalgie'], ['parkinson', 'Parkinson'], ['avc', 'Après AVC'], ['bpco', 'BPCO']],
  FIAB: { etude: ['Étude publiée', 'Valeurs issues d’études publiées.'], usuel: ['Référence d’usage', 'Barème ou formule couramment utilisé, repris d’un ouvrage ou d’un site de référence.'], indicatif: ['Repère indicatif', 'Valeurs sans étalonnage solide : à lire avec prudence.'], aucun: ['Pas de norme', 'Aucun barème fiable trouvé pour l’adulte.'] },
  /* Champs visibles selon les choix déjà faits. */
  visibles: (t, v) => t.champs.filter(c => !c.si || (v[c.si[0]] ?? t.champs.find(x => x.id === c.si[0]).opts[0][0]) === c.si[1]),
  /* Lit une saisie brute, la contrôle, puis calcule. manque = champs vides ; faux = champs hors limites. */
  evaluer(t, brut, p) {
    const v = {}, manque = [], faux = [];
    for (const c of API.visibles(t, brut)) {
      const b = brut[c.id];
      if (c.opts) { if (b == null && c.v) manque.push(c); else v[c.id] = b ?? c.opts[0][0]; continue; }
      if (b == null || String(b).trim() === '') { if (!c.opt) manque.push(c); continue; }
      const x = Number(String(b).replace(',', '.').replace(/\s/g, ''));
      if (!isFinite(x) || x < c.min || x > c.max || (c.pas == null && !Number.isInteger(x) && c.unite === '')) faux.push(c); else v[c.id] = x;
    }
    if (faux.length || manque.length) return { v, manque, faux, res: null };
    return { v, manque, faux, res: t.calc(v, p) };
  } };
if (typeof module !== 'undefined') module.exports = API; else window.CATALOGUE = API;
}
