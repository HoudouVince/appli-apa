/* Maquette APA – données d'exemple, banque d'exercices et trames PROVISOIRES, dates.
   À remplacer par les documents de Thaïs : EXOS (base d'exercices), TRAMES (séance type). Fiche de premier contact : maquette-contact.js. */
'use strict';
const MAQ = {};
{
/* ---------- Dates (texte AAAA-MM-JJ, heure locale) ---------- */
const iso = d => [d.getFullYear(), d.getMonth() + 1, d.getDate()].map(x => String(x).padStart(2, '0')).join('-');
const D = s => new Date(s + 'T12:00');
const jour = () => iso(new Date());
const plus = (s, n) => { const d = D(s); d.setDate(d.getDate() + n); return iso(d); };
const ecart = (a, b) => Math.round((D(b) - D(a)) / 864e5);
const rangJ = s => (D(s).getDay() + 6) % 7; /* 0 = lundi */
const lundi = s => plus(s, -rangJ(s));
const ageDe = (n, s = jour()) => +s.slice(0, 4) - +n.slice(0, 4) - (s.slice(5) < n.slice(5) ? 1 : 0);
MAQ.dates = { iso, D, jour, plus, ecart, rangJ, lundi, ageDe };

/* ---------- Banque d'exercices (exemples provisoires) ---------- */
MAQ.ZONES = [['epaule', 'Épaule'], ['lombaire', 'Bas du dos'], ['genou', 'Genou'], ['cheville', 'Cheville'], ['chute', 'Risque de chute'], ['cardio', 'Cœur, effort limité']];
/* id, nom, qualité, matériel, lieux (c = cabinet, m = maison), consigne, plus facile, plus difficile, zones à surveiller, séries, quantité, unité, repos (s), Borg visé */
MAQ.EXOS = [
  ['marche', 'Marche active', 'Endurance cardiorespiratoire', 'Aucun', 'cm', 'Marcher d’un bon pas, dos droit, bras souples. On doit pouvoir parler.', 'Faire des pauses assises', 'Ajouter une légère pente', [], 1, 10, 'min', 0, 12],
  ['velo', 'Vélo d’appartement', 'Endurance cardiorespiratoire', 'Ergocycle', 'c', 'Pédaler régulièrement, selle à hauteur de hanche.', 'Baisser la résistance', 'Alterner 1 min plus vite, 2 min lentes', [], 1, 12, 'min', 60, 13],
  ['step', 'Montée de marche', 'Endurance cardiorespiratoire', 'Marche ou step', 'cm', 'Monter puis descendre un pied après l’autre, pied entier sur la marche.', 'Se tenir à la rampe', 'Marche plus haute', ['genou', 'chute', 'cardio'], 3, 10, 'rép.', 60, 13],
  ['assis-debout', 'Lever de chaise', 'Force musculaire', 'Chaise stable', 'cm', 'Se lever sans élan puis se rasseoir lentement.', 'S’aider des mains', 'Tenir un poids contre soi', [], 3, 8, 'rép.', 60, 13],
  ['squat', 'Demi-flexion avec appui', 'Force musculaire', 'Appui stable', 'cm', 'Fléchir un peu les genoux en reculant les fesses, dos long.', 'Descendre moins bas', 'Tenir 3 secondes en bas', ['genou'], 3, 10, 'rép.', 60, 13],
  ['pompe-mur', 'Pompes au mur', 'Force musculaire', 'Mur', 'cm', 'Mains au mur, corps aligné, approcher la poitrine puis repousser.', 'Se rapprocher du mur', 'Mains sur une table', ['epaule'], 3, 10, 'rép.', 60, 12],
  ['tirage', 'Tirage avec élastique', 'Force musculaire', 'Élastique', 'cm', 'Tirer les coudes vers l’arrière en serrant les omoplates.', 'Élastique plus souple', 'Élastique plus dur', ['epaule'], 3, 12, 'rép.', 60, 13],
  ['pont', 'Pont fessier', 'Force musculaire', 'Tapis', 'cm', 'Sur le dos, genoux pliés, monter le bassin puis redescendre lentement.', 'Monter moins haut', 'Tenir 5 secondes en haut', [], 3, 10, 'rép.', 45, 12],
  ['planche', 'Gainage sur les avant-bras', 'Force musculaire', 'Tapis', 'cm', 'Corps aligné, ventre serré, respirer sans bloquer.', 'Appui sur les genoux', 'Lever un pied', ['lombaire', 'epaule', 'cardio'], 3, 20, 's', 45, 13],
  ['pointes', 'Montée sur la pointe des pieds', 'Force musculaire', 'Dossier de chaise', 'cm', 'Monter sur les pointes, tenir, redescendre lentement.', 'Garder les deux mains', 'Un seul pied', ['cheville'], 3, 12, 'rép.', 45, 12],
  ['un-pied', 'Équilibre sur un pied', 'Équilibre', 'Appui à portée de main', 'cm', 'Tenir sur un pied, regard fixe devant soi.', 'Garder un doigt sur l’appui', 'Tourner la tête', ['chute', 'cheville'], 3, 20, 's', 30, 11],
  ['ligne', 'Marche sur une ligne', 'Équilibre', 'Ligne au sol', 'cm', 'Poser le talon juste devant l’autre pied.', 'Longer un mur', 'En arrière', ['chute'], 3, 10, 'pas', 45, 11],
  ['balle', 'Lancer et rattraper une balle', 'Coordination', 'Balle souple', 'cm', 'Lancer à hauteur des yeux et rattraper à deux mains.', 'Assis', 'En marchant', [], 3, 15, 'rép.', 30, 11],
  ['chat', 'Dos rond, dos creux', 'Souplesse', 'Tapis', 'cm', 'À quatre pattes, arrondir puis creuser doucement le dos avec la respiration.', 'Assis sur une chaise', 'Tendre un bras', [], 2, 8, 'rép.', 20, 9],
  ['mollets', 'Étirement des mollets', 'Souplesse', 'Mur', 'cm', 'Jambe arrière tendue, talon au sol, avancer le bassin.', 'Réduire le pas', 'Genou arrière fléchi', [], 2, 30, 's', 15, 8],
  ['souffle', 'Respiration calme', 'Souplesse', 'Aucun', 'cm', 'Inspirer par le nez, souffler longuement par la bouche.', 'Allongé', 'Souffler deux fois plus longtemps', [], 1, 3, 'min', 0, 7]
].map(([id, nom, dom, mat, l, txt, facile, dur, zones, s, r, u, p, b]) => ({ id, nom, dom, mat, lieux: l, txt, facile, dur, zones, s, r, u, p, b, fig: id }));

/* Dessins dans l'esprit du coureur du logo : [tête x, tête y, corps, décor]. */
MAQ.FIG = {
  marche: [52, 18, 'M50 29L46 56L60 72L62 92M46 56L38 74L26 90M49 34L62 46L72 40M49 34L36 46L32 57', ''],
  velo: [56, 17, 'M51 27L42 52L57 62L52 78M50 32L66 47', 'M18 78a12 12 0 1 0 24 0a12 12 0 1 0-24 0M62 78a12 12 0 1 0 24 0a12 12 0 1 0-24 0M30 78L42 55M52 78H30M52 78L68 48L74 78'],
  step: [48, 14, 'M48 25L46 52L64 58L64 75M46 52L42 72L40 92M48 31L60 43L70 36', 'M52 92V77H88V92'],
  'assis-debout': [58, 25, 'M54 35L42 58L65 62L62 92M53 40L74 47', 'M24 32V92M24 62H46V92'],
  squat: [54, 21, 'M51 31L36 58L60 70L54 92M49 38L77 42', 'M80 40V92'],
  'pompe-mur': [56, 21, 'M52 31L38 62L24 92M51 36L66 46L82 38', 'M86 8V92'],
  tirage: [42, 18, 'M42 29V58L36 92M42 58L52 74V92M42 35L28 46L48 48', 'M48 48L90 42M90 26V60'],
  pont: [17, 82, 'M26 84L54 62L72 60L74 90M28 87L50 90', 'M8 95H92'],
  planche: [19, 58, 'M28 61L56 71L88 90M31 63L30 88H14', 'M8 95H92'],
  pointes: [50, 13, 'M50 24V54L46 72L48 86L56 91M50 54L54 72L56 86L64 91M50 31L72 42', 'M74 40V92M74 66H92V92'],
  'un-pied': [50, 13, 'M50 24V92M50 54L66 66L54 78M50 31L26 40M50 31L74 40', ''],
  ligne: [50, 13, 'M50 24L49 54L58 72L62 91M49 54L43 74L36 91M50 31L26 36M50 31L74 36', 'M10 95H90'],
  balle: [38, 18, 'M38 29V58L32 92M38 58L48 74V92M38 35L54 38L64 28', 'M69 20a8 8 0 1 0 16 0a8 8 0 1 0-16 0'],
  chat: [21, 50, 'M30 52Q50 30 72 54L70 90H88M34 50L33 90', 'M8 95H94'],
  mollets: [60, 22, 'M56 32L46 58L26 92M46 58L62 72L60 92M55 38L82 36', 'M86 8V92'],
  souffle: [50, 28, 'M50 39V72L26 82L62 90M50 72L74 82L38 90M50 48L34 62L30 78M50 48L66 62L70 78', 'M8 95H92']
};

/* ---------- Trames de séance type (provisoires) : échauffement / corps de séance / retour au calme ---------- */
MAQ.BLOCS = ['Échauffement', 'Corps de séance', 'Retour au calme'];
MAQ.DOMINANTES = [['effort', 'Réadaptation à l’effort'], ['force', 'Renforcement'], ['equilibre', 'Équilibre'], ['souplesse', 'Mobilité et souplesse'], ['coordination', 'Coordination'], ['autonomie', 'Autonomie']];
const fin = ['mollets', 'souffle'];
MAQ.TRAMES = {
  effort: { c: [['marche', 'chat'], ['velo', 'assis-debout', 'pont'], fin], m: [['chat'], ['marche', 'assis-debout'], ['souffle']] },
  force: { c: [['marche', 'chat'], ['assis-debout', 'tirage', 'pont', 'pompe-mur'], fin], m: [['marche'], ['assis-debout', 'pont', 'pointes'], ['mollets']] },
  equilibre: { c: [['marche', 'pointes'], ['un-pied', 'ligne', 'assis-debout'], fin], m: [['marche'], ['un-pied', 'pointes'], ['souffle']] },
  souplesse: { c: [['marche'], ['chat', 'pont', 'squat'], fin], m: [['chat'], ['pont', 'mollets'], ['souffle']] },
  coordination: { c: [['marche'], ['balle', 'ligne', 'step'], fin], m: [['marche'], ['balle', 'assis-debout'], ['souffle']] },
  autonomie: { c: [['marche', 'chat'], ['step', 'assis-debout', 'un-pied', 'balle'], fin], m: [['marche'], ['assis-debout', 'pont', 'balle'], ['mollets']] }
};
MAQ.CHARGES = [[1, 'Récupération'], [2, 'Légère'], [3, 'Moyenne'], [4, 'Forte']];
MAQ.exo = (E, id) => E.exos.find(x => x.id === id) || MAQ.EXOS.find(x => x.id === id);
MAQ.ligne = (E, id, charge = 2) => { const x = MAQ.exo(E, id), s = x.s < 2 ? x.s : Math.max(1, x.s + (charge === 1 ? -1 : charge === 4 ? 1 : 0)); return { e: id, s, r: x.r, p: x.p, b: x.b, c: '', f: [] }; };
MAQ.seance = (E, date, lieu, dom, charge, h = '') => ({ id: ++E.n, date, lieu, dom, h, fait: false, blocs: MAQ.TRAMES[dom][lieu].map(b => b.map(id => MAQ.ligne(E, id, charge))), av: {}, ap: {}, fc: '', com: '', msg: '' });

/* ---------- Questionnaire d'entrée (rubriques provisoires, d'après le cahier des charges) ---------- */
/* [clé, libellé, type] ; type : t = ligne, z = plusieurs lignes, d = date, n = nombre */
MAQ.RUBRIQUES = [
  ['id', '👤 Identité', [['contact', 'Contact', 't'], ['adresse', 'Adresse du domicile (rue, code postal, ville)', 't'], ['medecin', 'Médecin prescripteur', 't'], ['urgence', 'Personne à prévenir', 't']]],
  ['patho', '🩺 Pathologies', [['patho', 'Pathologie principale', 't'], ['assoc', 'Pathologies associées', 'z'], ['diag', 'Date du diagnostic, stade', 't'], ['trait', 'Traitements en cours', 'z']]],
  ['ant', '📖 Antécédents et habitudes', [['med', 'Médicaux', 'z'], ['chir', 'Chirurgicaux et traumatiques', 'z'], ['fam', 'Familiaux', 'z'], ['vie', 'Activité, tabac, sommeil', 'z']]],
  ['prec', '⚠️ Contre-indications et précautions', [['ci', 'À ne pas faire', 'z'], ['fcmax', 'Fréquence cardiaque à ne pas dépasser (batt./min)', 'n'], ['evamax', 'Douleur à ne pas dépasser (EVA, 0 à 10)', 'n'], ['o2min', 'Saturation à ne pas laisser descendre sous (SpO2, %)', 'n']]],
  ['ord', '📄 Ordonnance', [['ordDate', 'Date de la prescription', 'd'], ['ordMois', 'Durée (mois)', 'n'], ['ordNb', 'Séances prescrites', 'n']]]
];
MAQ.CONSENT = [['donnees', 'Traitement des données'], ['partage', 'Partage dans l’équipe de soins'], ['appli', 'Utilisation de l’appli']];
MAQ.COLLEGUES = ['Paul, kiné (fictif)', 'Inès, ergothérapeute (fictive)', 'Hugo, enseignant APA (fictif)'];

/* ---------- Échelles ---------- */
MAQ.BORG = {
  '6-20': [[6, 'Aucun effort'], [7, 'Extrêmement facile'], [8, 'Extrêmement facile'], [9, 'Très facile'], [10, 'Très facile'], [11, 'Facile'], [12, 'Facile'], [13, 'Un peu difficile'], [14, 'Un peu difficile'], [15, 'Difficile'], [16, 'Difficile'], [17, 'Très difficile'], [18, 'Très difficile'], [19, 'Extrêmement difficile'], [20, 'Effort maximal']],
  '0-10': [[0, 'Aucun effort'], [1, 'Très léger'], [2, 'Léger'], [3, 'Modéré'], [4, 'Un peu difficile'], [5, 'Difficile'], [6, 'Difficile'], [7, 'Très difficile'], [8, 'Très difficile'], [9, 'Extrêmement difficile'], [10, 'Effort maximal']]
};
/* Équivalences approximatives, pour les exemples et l'intensité visée seulement ; jamais pour convertir une note du patient. */
MAQ.versDix = b => b <= 6 ? 0 : b <= 8 ? 1 : b <= 11 ? 2 : b === 12 ? 3 : b === 13 ? 4 : b === 14 ? 5 : b === 15 ? 6 : b === 16 ? 7 : b === 17 ? 8 : b < 20 ? 9 : 10;

/* ---------- Trois patients fictifs, en cours de prise en charge au jour de la première ouverture ---------- */
MAQ.modele = () => {
  const auj = jour(), k = rangJ(auj), E = { v: 1, n: 0, actif: 0, role: 'praticien', borg: '6-20', brouillons: {}, f: {}, exos: [], patients: [] };
  const suite = s => Object.fromEntries([...s].map((c, i) => [i + 1, +c]));
  const jours = { c: [k, (k + 3) % 7], m: [(k + 1) % 7, (k + 5) % 7] };
  const meso = (nom, dom, sem, bilan, but, micro) => ({ id: ++E.n, nom, dom, sem, bilan, but, micro: [...micro].map(Number) });
  const p = o => { const x = { hist: [], sf36: [], obj: [], seances: [], acces: {}, plan: null, ...o }; x.age = ageDe(x.d.naissance); E.patients.push(x); return x; };
  const ne = (ans, md) => (+auj.slice(0, 4) - ans - (auj.slice(5) < md ? 1 : 0)) + '-' + md;
  /* Remplit le passé : ressenti lissé, quelques séances manquées. */
  const remplir = (x, h, eva, borg, manque) => {
    const P = x.plan, tot = P.mesos.reduce((a, m) => a + m.sem, 0); let w = 0, i = 0;
    for (const m of P.mesos) for (const ch of m.micro) {
      for (const [l, js] of Object.entries(P.jours)) for (const j of js) {
        const date = plus(P.debut, 7 * w + j), s = MAQ.seance(E, date, l, m.dom, ch, l === 'c' ? h : ''); x.seances.push(s);
        if (date < auj) {
          const t = w / tot, g = [0, .5, 1, 0, -.5, .5, 0][i % 7]; i++;
          if (manque(i, l)) { if (i % 2) continue; s.blocs[1].forEach((y, n) => { if (!n) y.f = Array(y.s).fill(true); }); } else s.blocs.flat().forEach(y => { y.f = Array(y.s).fill(true); });
          const e0 = Math.max(0, Math.min(10, eva(t) + g)), b0 = Math.round(borg(t) + (l === 'm' ? -1 : 0) + g), rond = v => Math.round(v * 2) / 2;
          s.fait = true; s.av = { eva: rond(e0), b20: 7 + i % 2, b10: 1 }; s.ap = { eva: rond(Math.max(0, e0 + (i % 5 === 0 ? 1 : .5))), b20: b0, b10: MAQ.versDix(b0) };
        }
      }
      w++;
    }
    x.seances.sort((a, b) => a.date.localeCompare(b.date));
  };
  const L = lundi(auj), consent = { donnees: true, partage: true, appli: true };

  const j = p({ nom: 'Jeanne (fictive)', sexe: 'F', taille: 160, poids: 62, cat: ['senior'], consent, acces: { [MAQ.COLLEGUES[0]]: 'rw' },
    d: { naissance: ne(72, '04-12'), contact: '06 00 00 00 01 (fictif)', medecin: 'Dr Exemple', urgence: 'Sa fille', patho: 'Arthrose du genou droit', assoc: 'Hypertension traitée', diag: 'Il y a 4 ans, stade modéré', trait: 'Traitement de la tension, antalgique si besoin', med: 'Hypertension', chir: 'Aucun', fam: 'Ostéoporose (mère)', vie: 'Marche 15 minutes par jour, ne fume pas, sommeil moyen', ci: 'Pas de saut ni de flexion profonde du genou', fcmax: '125', evamax: '5', ordDate: plus(L, -84), ordMois: '6', ordNb: '48', zones: ['genou', 'chute'] } });
  const dj = plus(L, -77);
  j.plan = { debut: dj, jours, mesos: [meso('Reprendre le mouvement', 'effort', 6, true, 'Marcher sans s’arrêter pendant 10 minutes', '122332'), meso('Se renforcer', 'force', 8, true, 'Se relever d’une chaise sans les mains', '23312334'), meso('Gagner en équilibre', 'equilibre', 6, false, 'Tenir sur un pied pour s’habiller', '122331'), meso('Bouger en autonomie', 'autonomie', 4, true, 'Faire seule son programme à la maison', '2332')] };
  remplir(j, '10:00', t => 5 - 5 * t, t => 14 - 3 * t, (i, l) => l === 'm' ? i % 9 === 0 : i % 23 === 0);
  j.hist = [['tm6', 1, { d: '298', borg: '14' }], ['tug', 1, { t: '12,8' }], ['assis-debout', 1, { n: '8' }], ['tm6', 40, { d: '335', borg: '13' }], ['tug', 40, { t: '11,4' }], ['assis-debout', 40, { n: '10' }], ['tm6', 71, { d: '352', borg: '13' }]].map(([t, n, v]) => ({ t, date: plus(dj, n), v }));
  j.sf36 = [['initial', 1, '441121221223111212234354535433233424'], ['inter', 40, '331221222233121222224244534543344334']].map(([b, n, r], i) => ({ id: i + 1, b, date: plus(dj, n), r: suite(r) }));
  j.obj = [{ id: ++E.n, txt: 'Aller au marché à pied sans pause', qui: 'patient', t: 'tm6', dep: 298, cible: 400, ech: plus(dj, 167) }, { id: ++E.n, txt: 'Me relever du fauteuil sans m’aider des mains', qui: 'patient', t: 'assis-debout', dep: 8, cible: 12, ech: plus(dj, 98) }, { id: ++E.n, txt: 'Réduire le risque de chute', qui: 'praticien', t: 'tug', dep: 12.8, cible: 10, ech: plus(dj, 167) }];
  const dm = j.seances.filter(s => s.lieu === 'm' && s.fait).at(-1); dm.msg = 'Le genou tire un peu dans les escaliers, est-ce normal ?';

  const m = p({ nom: 'Marc (fictif)', sexe: 'H', taille: 178, poids: 84, cat: ['lombalgie'], consent: { ...consent, partage: false },
    d: { naissance: ne(45, '09-03'), contact: '06 00 00 00 02 (fictif)', medecin: 'Dr Modèle', urgence: 'Sa compagne', patho: 'Lombalgie chronique', assoc: '', diag: 'Il y a 2 ans', trait: 'Aucun', med: 'Aucun', chir: 'Fracture du poignet à 20 ans', fam: '', vie: 'Travail assis, ne fume plus, sommeil correct', ci: 'Pas de port de charge lourde en flexion', fcmax: '', evamax: '4', ordDate: plus(L, -35), ordMois: '3', ordNb: '24', zones: ['lombaire'] } });
  const dmc = plus(L, -28);
  m.plan = { debut: dmc, jours, mesos: [meso('Retrouver de la mobilité', 'souplesse', 4, true, 'Bouger le dos sans appréhension', '1223'), meso('Renforcer le tronc', 'force', 5, false, 'Tenir 90 secondes au Sorensen', '23341'), meso('Reprendre ses activités', 'autonomie', 3, true, 'Jardiner une heure', '233')] };
  remplir(m, '14:30', t => 4.5 - t, t => 13 - t, (i, l) => l === 'm' && i % 4 !== 1);
  m.seances.filter(s => s.fait).at(-1).ap.eva = 6;
  m.hist = [['sorensen', 1, { t: '48', arr: 'f' }], ['doigts-sol', 1, { d: '24', lim: 'r' }], ['sorensen', 25, { t: '66', arr: 'f' }], ['doigts-sol', 25, { d: '17', lim: 'r' }]].map(([t, n, v]) => ({ t, date: plus(dmc, n), v }));
  m.obj = [{ id: ++E.n, txt: 'Jardiner une heure sans douleur', qui: 'patient', t: 'sorensen', dep: 48, cible: 90, ech: plus(dmc, 84) }, { id: ++E.n, txt: 'Gagner en souplesse', qui: 'praticien', t: 'doigts-sol', dep: 24, cible: 10, ech: plus(dmc, 63) }];

  const l = p({ nom: 'Lina (fictive)', sexe: 'F', taille: 168, poids: 60, cat: ['sportif'], consent, acces: { [MAQ.COLLEGUES[2]]: 'r' },
    d: { naissance: ne(24, '06-21'), contact: '06 00 00 00 03 (fictif)', medecin: 'Dr Specimen', urgence: 'Son frère', patho: 'Entorse de la cheville gauche', assoc: '', diag: 'Il y a 10 semaines', trait: 'Aucun', med: 'Asthme d’effort', chir: 'Aucun', fam: '', vie: 'Course à pied en club, ne fume pas', ci: 'Pas de changement brusque de direction pour l’instant', fcmax: '', evamax: '4', ordDate: plus(L, -16), ordMois: '2', ordNb: '16', zones: ['cheville'] } });
  const dl = plus(L, -14);
  l.plan = { debut: dl, jours, mesos: [meso('Stabiliser la cheville', 'equilibre', 3, false, 'Tenir 30 secondes sur le pied gauche', '123'), meso('Reprendre l’effort', 'effort', 3, true, 'Courir 10 minutes sans gêne', '234'), meso('Retourner à l’entraînement', 'coordination', 2, true, 'Reprendre le club', '32')] };
  remplir(l, '17:00', t => 2 - 2 * t, t => 13 + t, () => false);
  l.hist = [{ t: 'unipodal', date: plus(dl, 1), v: { y: 'yo', t1: '18', t2: '21' } }];
  l.obj = [{ id: ++E.n, txt: 'Tenir 40 secondes sur le pied gauche', qui: 'praticien', t: 'unipodal', dep: 21, cible: 40, ech: plus(dl, 21) }, { id: ++E.n, txt: 'Recourir 5 km', qui: 'patient', t: '', ind: 'Distance courue', u: 'km', dep: 0, cur: 1, cible: 5, ech: plus(dl, 56) }];
  return E;
};
}
