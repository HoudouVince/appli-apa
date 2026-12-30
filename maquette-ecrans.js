/* Maquette APA – écrans et navigation. Les données restent dans ce navigateur. */
'use strict';
{
const { dates: { jour, plus, ecart, rangJ, lundi, ageDe, D }, ZONES, BLOCS, DOMINANTES, TRAMES, CHARGES, RUBRIQUES, CONSENT, COLLEGUES, BORG, FIG } = MAQ;
const C = window.CATALOGUE, Q = window.SF36, { nb } = APA, $ = s => document.querySelector(s), CLE = 'apa-maquette-1';
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const n1 = x => nb(x, x % 1 ? 1 : 0), pl = (n, s, p = s + 's') => `${n} ${n > 1 ? p : s}`;
const num = s => { const x = Number(String(s ?? '').trim().replace(',', '.')); return String(s ?? '').trim() && isFinite(x) ? x : null; };
const dfr = s => s ? D(s).toLocaleDateString('fr-FR', { weekday: 'short', day: 'numeric', month: 'short' }) : '';
const dc = s => s ? s.slice(8) + '/' + s.slice(5, 7) : '', dl = s => s ? s.split('-').reverse().join('/') : '';
const quand = s => { const n = ecart(jour(), s); return n === 0 ? 'Aujourd’hui' : n === 1 ? 'Demain' : n === -1 ? 'Hier' : dfr(s); };
const JOURS = ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'], LIEU = { c: '🩺 Avec le praticien', m: '🏠 Seul à la maison' };

/* ---------- État ---------- */
let E; try { E = JSON.parse(localStorage.getItem(CLE)); } catch { /* stockage indisponible */ }
const chaud = window.claude?.hot?.data; if (chaud?.v === 1) E = chaud;
if (E?.v !== 1) E = MAQ.modele(); MAQ.mettreAJour(E);
const garder = () => { try { localStorage.setItem(CLE, JSON.stringify(E)); } catch { /* idem */ } };
window.claude?.hot?.snapshot?.(() => E);
Object.assign(MAQ, { E, garder });
const pat = () => E.patients[E.actif], vue = () => location.hash.slice(1) || 'accueil', exo = id => MAQ.exo(E, id);
const chemin = (o, ch, v) => { const k = ch.split('.'), d = k.pop(), c = k.reduce((a, x) => a[x] ??= {}, o); if (v !== undefined) c[d] = v; return c[d]; };

/* ---------- Petits morceaux d'écran ---------- */
const haut = (t, s = '', vers, lib) => { $('#tb-titre').textContent = t; $('#tb-sous').textContent = s; $('#tb-droite').innerHTML = vers ? `<a class="btn small" href="#${vers}">← ${esc(lib)}</a>` : ''; };
const btn = (a, v, l, c = 'btn', x = '') => `<button type="button" class="${c}" data-a="${a}" data-v="${esc(v)}" ${x}>${l}</button>`;
const puce = (a, v, l, on) => btn(a, v, l, 'puce' + (on ? ' on' : ''), `aria-pressed="${!!on}"`);
const lien = (v, l, c = 'btn') => `<a class="${c}" href="#${v}">${l}</a>`;
const tuile = (v, ico, t, s, h, c = '') => `<a class="tuile h${h} ${c}" href="#${v}"><span class="ico" aria-hidden="true">${ico}</span><b>${t}</b><small>${esc(s)}</small></a>`;
const tag = (niv, t) => `<span class="tag" style="--n:var(--n-${niv})">${t}</span>`;
const prov = t => `<p class="prov">🧩 <span><b>Exemple provisoire.</b> ${t}</span></p>`;
const champ = (attr, l, type, v, x = '') => `<label${type === 'z' ? ' class="large"' : ''}>${l}${type === 'z' ? `<textarea ${attr} rows="2">${esc(v)}</textarea>` : `<input ${attr} type="${{ d: 'date', h: 'time' }[type] || 'text'}" ${type === 'n' ? 'inputmode="decimal"' : ''} autocomplete="off" value="${esc(v)}" ${x}>`}</label>`;
const liste = (attr, l, opts, v) => `<label>${l}<select ${attr}>${opts.map(([k, t]) => `<option value="${esc(k)}"${String(k) === String(v) ? ' selected' : ''}>${esc(t)}</option>`).join('')}</select></label>`;
const dessin = x => { if (x.img) return `<img class="fig ph" src="${x.img}" alt="" loading="lazy">`; const f = FIG[x.fig]; return f ? `<svg class="fig" viewBox="0 0 100 100" aria-hidden="true"><path class="dec" d="${f[3]}"/><path d="${f[2]}"/><circle cx="${f[0]}" cy="${f[1]}" r="7"/></svg>` : `<span class="fig" aria-hidden="true">🏋️</span>`; };
const jauge = (p, t) => `<div class="jauge" role="img" aria-label="${esc(t)}"><i style="width:${Math.max(0, Math.min(100, p))}%"></i></div>`;
let minuteur;
function toast(t, annuler) {
  const z = $('#toast'); z.innerHTML = `<span>${esc(t)}</span>${annuler ? btn('annuler', '', 'Annuler', 'btn small') : ''}`; z.className = 'vu'; MAQ.defaire = annuler;
  clearTimeout(minuteur); minuteur = setTimeout(() => { z.className = ''; z.innerHTML = ''; }, annuler ? 9000 : 4000);
}
/* Toute suppression passe par ici : on garde une copie du patient pour « Annuler ». */
const avecRetour = (t, f) => { const i = E.actif, av = JSON.stringify(E.patients[i]); f(); toast(t, () => { E.patients[i] = JSON.parse(av); }); };

/* ---------- Calculs ---------- */
const libTest = id => C.LISTE.find(t => t.id === id);
function mesures(p, id) { const t = libTest(id); return p.hist.filter(h => h.t === id).map(h => ({ date: h.date, r: C.evaluer(t, h.v, h.p || p).res })).filter(x => x.r && !x.r.err).sort((a, b) => a.date.localeCompare(b.date)); }
const nomT = t => ({ tm6: 'Marche de 6 min', tug: 'Timed Up and Go' }[t.id] || t.nom);
function avance(p, o) {
  const m = o.t ? mesures(p, o.t).at(-1) : null, cur = o.t ? m?.r.val ?? o.dep : o.cur, u = o.t ? m?.r.unite ?? '' : o.u || '';
  const pc = cur == null || o.dep == null || o.cible === o.dep ? 0 : (cur - o.dep) / (o.cible - o.dep) * 100;
  return { cur, u, pc: Math.max(0, Math.min(100, pc)), ok: pc >= 99.99, nom: o.t ? nomT(libTest(o.t)) : o.ind || 'Mesure à la main', date: m?.date };
}
const total = P => P.mesos.reduce((a, m) => a + m.sem, 0);
const finP = P => plus(P.debut, total(P) * 7 - 1);
const semaines = P => { let w = 0; return P.mesos.flatMap((m, i) => m.micro.map((ch, j) => ({ w: w++, i, j, m, ch }))); };
const semDe = (P, date) => Math.floor(ecart(P.debut, date) / 7);
const dateSem = (P, w) => plus(P.debut, w * 7);
const series = s => { const l = s.blocs.flat(); return [l.reduce((a, x) => a + x.f.filter(Boolean).length, 0), l.reduce((a, x) => a + x.s, 0)]; };
const taux = l => { const [a, b] = l.map(series).reduce((x, y) => [x[0] + y[0], x[1] + y[1]], [0, 0]); return b ? Math.round(a / b * 100) : null; };
const cleB = () => E.borg === '6-20' ? 'b20' : 'b10';
const borgVise = b => E.borg === '6-20' ? b : MAQ.versDix(b);
const libB = v => { const L = BORG[E.borg], i = L.findIndex(x => x[0] === v); return L[i]?.[1] || (i > 0 ? `entre « ${L[i - 1][1]} » et « ${L[i + 1][1]} »` : ''); };
/* Lieu d'une séance : cabinet, centre, domicile, ou exercices seul à la maison. */
const lieuS = (s, pt) => { if (s.lieu === 'm') return LIEU.m; const l = MAQ.lieuDe(E, s.ou); return `${l.ico} ${esc(s.ou === 'dom' ? (pt ? 'Chez vous' : 'À domicile') : l.nom)}`; };
const adrS = (p, s) => (s.ou === 'dom' ? p.d.adresse : MAQ.lieuDe(E, s.ou).adr)?.trim() || '';
const choixLieux = () => [...E.lieux, MAQ.DOM].map(l => [l.id, `${l.ico} ${l.nom}`]);
/* Adresse et itinéraire, prêts à ouvrir dans Waze ou Maps. */
function trajet(p, s, pt) {
  if (s.lieu === 'm' || (pt && s.ou === 'dom')) return ''; const a = adrS(p, s);
  if (!a) return `<p class="traj"><span>📍 Adresse à renseigner</span>${pt ? '' : lien(s.ou === 'dom' ? 'dossier' : 'lieux', s.ou === 'dom' ? 'Ouvrir le dossier' : 'La renseigner', 'btn small')}</p>`;
  return `<p class="traj"><span>📍 ${esc(a)}</span>${MAQ.itineraires(a).map(([n, u]) => `<a class="btn small" href="${esc(u)}" target="_blank" rel="noopener noreferrer" aria-label="Itinéraire vers ${esc(a)} dans ${n}">🧭 ${n}</a>`).join('')}</p>`;
}
const prochaine = (p, l) => p.seances.find(s => s.date >= jour() && !s.fait && (!l || s.lieu === l));
const conflits = (p, x) => (x?.zones || []).filter(z => (p.d.zones || []).includes(z)).map(z => ZONES.find(y => y[0] === z)[1].toLowerCase());
/* Depuis la dernière séance au cabinet : exercices prévus à la maison et activités signalées par la personne. */
function periode(p) { const auj = jour(), c = p.seances.filter(s => s.lieu === 'c' && (s.fait || s.date < auj) && s.date < auj).at(-1), d0 = c ? c.date : plus(auj, -14); return { c, d0, S: p.seances.filter(s => s.lieu === 'm' && s.date >= d0 && (s.fait || s.date < auj)), F: p.faits.filter(f => f.date >= d0) }; }
const nouveaux = p => { const { S, F } = periode(p); return [...S.filter(s => s.fait), ...F].filter(x => !x.vu).length; };
function alertes(p) {
  const l = [], auj = jour(), seuil = num(p.d.evamax), deb = plus(auj, -14), rec = p.seances.filter(s => s.fait && s.date >= deb), d = rec.at(-1);
  if (seuil != null) { const x = rec.filter(s => s.ap.eva > seuil).at(-1); if (x) l.push(['alerte', `Douleur à ${n1(x.ap.eva)} sur 10 après la séance du ${dc(x.date)} (limite du dossier : ${n1(seuil)})`]); }
  if (d && d.ap.eva - d.av.eva >= 2) l.push(['bas', `Douleur en hausse de ${n1(d.ap.eva - d.av.eva)} points pendant la dernière séance`]);
  const m = p.seances.filter(s => s.lieu === 'm' && s.date < auj && s.date >= deb), t = taux(m); if (t != null && t < 50) l.push(['bas', `${t} % du travail à la maison fait sur 14 jours`]);
  const rt = nouveaux(p); if (rt) l.push(['info', `${pl(rt, 'retour')} de la personne depuis la dernière séance, à regarder`]); const mal = periode(p).S.flatMap(s => s.vu ? [] : s.blocs.flat().filter(x => x.av === 'mal')); if (mal.length) l.push(['alerte', `Exercice signalé douloureux : ${mal.map(x => exo(x.e)?.nom).join(', ')}`]);
  if (p.fc.date && !p.fc.lu) l.push(['info', 'Fiche de premier contact reçue, à relire dans le dossier']);
  const msg = rec.filter(s => s.msg && !s.lu).at(-1); if (msg) l.push(['info', `Question du ${dc(msg.date)} : « ${msg.msg} »`]);
  p.obj.filter(o => avance(p, o).ok).forEach(o => l.push(['haut', `Objectif atteint : ${o.txt}`]));
  return l;
}
const vAlertes = p => alertes(p).map(([n, t]) => `<p class="alerte" style="--n:var(--n-${n})"><b aria-hidden="true">${{ alerte: '⛔', bas: '⚠️', info: '💬', haut: '🎯' }[n]}</b><span>${esc(t)}</span></p>`).join('');
const bilansPrevus = P => { if (!P) return []; let w = 0; const l = [{ b: 'initial', date: P.debut, nom: 'Bilan initial' }]; P.mesos.forEach((m, i) => { w += m.sem; const der = i === P.mesos.length - 1; if (m.bilan || der) l.push({ b: der ? 'final' : 'inter', date: plus(P.debut, w * 7 - 1), nom: der ? 'Bilan final' : 'Bilan intermédiaire', w }); }); return l; };
/* Un bilan regroupe ce qui a été mesuré à moins de 10 jours de sa date. */
const contenuB = (p, b) => { const pr = d => Math.abs(ecart(b.date, d)) <= 10; return { tests: p.hist.filter(h => pr(h.date)), sf: p.sf36.find(x => x.b === b.b && pr(x.date)) }; };

/* ---------- Espace praticien ---------- */
const V = {};
const logo = () => `<div class="logo">${$('#logo').innerHTML}<b>Thaïs</b><span>Réentraînement · Mouvement · Autonomie</span></div>`;
const roles = r => `<div class="roles" role="group" aria-label="Espace affiché">${puce('role', 'praticien', '🩺 Espace praticien', r === 'praticien')}${puce('role', 'patient', '📱 Espace patient', r === 'patient')}</div>`;
const duJour = () => E.patients.flatMap((p, i) => p.seances.filter(s => s.lieu === 'c' && s.date === jour()).map(s => ({ p, i, s }))).sort((a, b) => a.s.h.localeCompare(b.s.h));
V.accueil = () => {
  haut('Activité Physique Adaptée', 'Espace praticien'); const l = duJour(), al = E.patients.filter(p => alertes(p).some(a => a[0] === 'alerte' || a[0] === 'bas')).length;
  return `<div class="accueil">${logo()}${roles('praticien')}
  <a class="jour" href="#jour"><strong>${l.length ? pl(l.length, 'séance') + ' aujourd’hui' : 'Pas de séance aujourd’hui'}</strong><span>${D(jour()).toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' })}</span>${l.length ? `<span class="comptes">${l.map(x => `<i style="--n:var(--n-${x.s.fait ? 'haut' : 'moyen'})">${x.s.fait ? '✓ ' : ''}${esc(x.s.h)} ${esc(x.p.nom.split(' ')[0])}</i>`).join('')}</span>` : ''}</a>
  <nav class="tuiles six" aria-label="Menu">${tuile('patients', '👥', '1 · Mes patients', pl(E.patients.length, 'patient'), 1)}${tuile('tests', '🧪', '2 · Tests', C.LISTE.length + ' tests et SF-36', 2)}${tuile('exercices', '🏋️', '3 · Exercices', pl(E.exos.length + MAQ.EXOS.length, 'exercice'), 3)}${tuile('jour', '📅', '4 · Calendrier', l.length ? pl(l.length, 'séance') + ' aujourd’hui' : 'Lieux et itinéraires', 5)}${tuile('suivi-maison', '🏠', '5 · Suivi entre les séances', al ? pl(al, 'patient') + ' à surveiller' : 'Rien à signaler', 4)}${tuile('partages', '🤝', '6 · Partages et réunions', 'Qui voit quoi', 6)}${tuile('facturation', '🧾', '7 · Facturation', MAQ.resumeFact(), 5, 'large')}</nav>
  <div class="ligne">${lien('echelles', '🌡️ Échelles EVA et Borg')}${lien('installer', '📲 Installer l’appli')}${btn('raz', '', '↺ Remettre les exemples', 'btn gris')}</div></div>`;
};
V.patients = () => { haut('👥 Mes patients', pl(E.patients.length, 'patient fictif', 'patients fictifs'), 'accueil', 'Accueil');
  return `<div class="grille">${E.patients.map((p, i) => { const s = prochaine(p, 'c'), a = alertes(p).filter(x => x[0] === 'alerte' || x[0] === 'bas'); return btn('ouvrir', i, `<b>${esc(p.nom)}</b><span>${p.age} ans · ${esc(p.d.patho || 'Dossier à remplir')}</span><span>${s ? `📅 ${quand(s.date)} ${esc(s.h)}` : 'Aucune séance prévue'}</span>${a.length ? tag(a[0][0], pl(a.length, 'alerte')) : ''}`, 'carte-t', 'style="--h:var(--h1)"'); }).join('')}
  <a class="carte-t ajout" style="--h:var(--h6)" href="#nouveau"><b>➕ Nouveau patient</b><span>Ouvrir un dossier, puis la fiche de premier contact</span></a></div>`; };

const ETAPES = [['patient', 'Fiche'], ['dossier', 'Dossier'], ['bilans', 'Bilans'], ['objectifs', 'Objectifs'], ['plan', 'Planification'], ['seances', 'Séances'], ['retours', 'Entre 2 séances'], ['suivi-patient', 'Suivi'], ['factures', 'Factures']];
const hautP = t => haut(pat().nom, `${pat().age} ans · ${pat().d.patho || 'dossier à remplir'}`, t === 'patient' ? 'patients' : 'patient', t === 'patient' ? 'Patients' : 'Fiche');
const onglets = v => { hautP(v); return `<nav class="onglets" aria-label="Dossier de ${esc(pat().nom)}">${ETAPES.map(([k, l]) => `<a href="#${k}"${k === v ? ' aria-current="page"' : ''}>${l}</a>`).join('')}</nav>`; };

/* Frise : mésocycles, charge de chaque microcycle, bilans et jour présent. */
function frise(p, sel) {
  const P = p.plan, T = total(P), W = semaines(P), wj = semDe(P, jour()), B = bilansPrevus(P);
  return `<div class="scroll frise-s"><div class="frise" style="--t:${T}">
  <div class="fr-b">${B.map((b, i) => `<span class="${i ? '' : 'g'}${i === B.length - 1 ? ' d' : ''}" style="left:${(b.w || 0) / T * 100}%"><i aria-hidden="true">🚩</i> ${b.nom.replace('Bilan ', '').replace('intermédiaire', 'interm.')} ${dc(b.date)}</span>`).join('')}</div>
  <div class="fr-m">${P.mesos.map((m, i) => btn('voirMeso', i, `<b>${esc(m.nom)}</b><small>${pl(m.sem, 'semaine')}</small>`, `me h${i % 5 + 1}${sel && sel.i === i ? ' on' : ''}`, `style="flex:${m.sem} 1 0" aria-pressed="${!!sel && sel.i === i}"`)).join('')}</div>
  <div class="fr-w">${W.map(x => btn('voirSem', x.w, `<i class="ch${x.ch}"></i><small>${x.w + 1}</small>`, `we h${x.i % 5 + 1}${x.w === wj ? ' auj' : ''}${sel && sel.w === x.w ? ' on' : ''}`, `aria-label="Semaine ${x.w + 1}, charge ${CHARGES[x.ch - 1][1].toLowerCase()}${x.w === wj ? ', semaine en cours' : ''}" aria-pressed="${!!sel && sel.w === x.w}"`)).join('')}</div></div></div>
  <p class="pn">Une barre par semaine : plus elle est haute, plus la charge prévue est forte.${wj >= 0 && wj < T ? ` Semaine en cours : ${wj + 1} sur ${T}, entourée en rouge.` : ''}</p>`;
}
V.patient = () => {
  const p = pat(), o = onglets('patient'), s = prochaine(p), nt = p.hist.length, vides = RUBRIQUES.filter(r => r[2].every(c => !p.d[c[0]])).length, B = bilansPrevus(p.plan).find(b => b.date >= jour()), f = p.seances.filter(x => x.fait).length;
  return `${o}<section class="carte fiche"><div><h2>${esc(p.nom)}</h2><p>${p.sexe === 'F' ? 'Femme' : 'Homme'}, ${p.age} ans, ${n1(p.taille)} cm, ${n1(p.poids)} kg</p><p><b>${esc(p.d.patho || 'Pathologie à renseigner')}</b></p>${p.d.zones?.length ? `<p class="ligne gauche">${p.d.zones.map(z => tag('bas', '⚠️ ' + ZONES.find(y => y[0] === z)[1])).join('')}</p>` : ''}${p.d.ci ? `<p>${esc(p.d.ci)}</p>` : ''}</div>
  <div>${s ? `<h3>${s.date === jour() ? 'Séance du jour' : 'Prochaine séance'}</h3><p>${quand(s.date)} ${esc(s.h)} · ${lieuS(s)}<br>${DOMINANTES.find(d => d[0] === s.dom)[1]}</p>${trajet(p, s)}${btn('ouvrirS', s.id, '▶️ Ouvrir la séance', 'btn fort')}` : `<h3>Par où commencer</h3><p>Suivre les tuiles dans l’ordre : dossier, bilan initial, objectifs, puis planification.</p>${lien(vides ? 'dossier' : p.plan ? 'seances' : 'plan', vides ? '📁 Remplir le dossier' : p.plan ? '📅 Voir les séances' : '🗓️ Construire la planification', 'btn fort')}`}</div></section>
  ${vAlertes(p)}
  ${p.plan ? `<section class="carte"><h3>Planification, du ${dl(p.plan.debut)} au ${dl(finP(p.plan))}</h3>${frise(p)}</section>` : ''}
  ${ordonnance(p)}
  <nav class="tuiles six" aria-label="Étapes du suivi">${tuile('dossier', '📁', '1 · Dossier', !p.fc.date ? 'Fiche de premier contact à remplir' : !p.fc.lu ? 'Fiche de premier contact à relire' : vides ? pl(vides, 'rubrique') + ' à remplir' : 'Rempli', 1)}${tuile('bilans', '🧪', '2 · Bilans et tests', B ? `Prochain : ${dc(B.date)}` : pl(nt, 'mesure'), 2)}${tuile('objectifs', '🎯', '3 · Objectifs', p.obj.length ? `${p.obj.filter(x => avance(p, x).ok).length} atteint sur ${p.obj.length}` : 'À fixer', 3)}${tuile('plan', '🗓️', '4 · Planification', p.plan ? pl(p.plan.mesos.length, 'mésocycle') : 'À construire', 5)}${tuile('seances', '📅', '5 · Séances', `${f} faite${f > 1 ? 's' : ''} sur ${p.seances.length}`, 4)}${tuile('suivi-patient', '📈', '6 · Suivi', 'Douleur, effort, régularité', 6)}</nav>`;
};
/* Ordonnance : photo prise avec le téléphone, ou image déjà enregistrée. */
const ordonnance = p => `<section class="carte" id="ordo"><h3>📄 Ordonnance</h3>${p.d.ordDate || p.d.ordNb ? `<p>${[p.d.ordDate && 'Prescription du ' + dl(p.d.ordDate), p.d.medecin, p.d.ordMois && p.d.ordMois + ' mois', p.d.ordNb && pl(num(p.d.ordNb) || 0, 'séance')].filter(Boolean).map(esc).join(' · ')}</p>` : ''}
  ${p.ords?.length ? `<div class="ords">${p.ords.map(o => `<figure>${btn('voirOrd', o.id, `<img data-photo="${esc(o.id)}" alt="">`, 'mini', `aria-label="Agrandir la photo ajoutée le ${dl(o.date)}"`)}<figcaption>Ajoutée le ${dl(o.date)}${btn('supOrd', o.id, 'Supprimer', 'suppr', `aria-label="Supprimer la photo ajoutée le ${dl(o.date)}"`)}</figcaption></figure>`).join('')}</div>` : '<p>Aucune photo pour l’instant.</p>'}
  <div class="ligne gauche"><label class="btn fort fichier">📷 Prendre en photo<input type="file" id="ord-photo" accept="image/*" capture="environment" data-ord></label><label class="btn fichier">🖼️ Choisir une image<input type="file" id="ord-image" accept="image/*" data-ord></label></div>
  <p id="ord-err" class="err" role="alert"></p><p class="pn">Maquette : utiliser une ordonnance vierge ou inventée, jamais celle d’un vrai patient. La photo reste sur cet appareil. Les collègues sans accès ne la voient pas. La personne peut la joindre à ses factures, pour sa mutuelle.</p></section>`;
async function ajouterOrd(el) {
  const f = el.files[0], p = pat(); if (!f) return; const err = t => { const e = $('#ord-err'); if (e) e.textContent = t; };
  err(''); toast('Ajout de la photo…'); let src; try { src = await MAQ.photos.reduire(f); } catch { $('#toast').className = ''; el.value = ''; return err('Cette image ne peut pas être lue. Essayer une photo au format JPEG ou PNG.'); }
  const id = Date.now().toString(36) + Math.random().toString(36).slice(2, 6), ok = await MAQ.photos.garder(id, src); if (!E.patients.includes(p)) return MAQ.photos.oter(id);
  (p.ords ??= []).push({ id, date: jour() }); garder(); perime(); if ($('#ordo')) rendre(); toast(ok ? 'Ordonnance ajoutée à la fiche.' : 'Ordonnance ajoutée, mais ce navigateur ne pourra pas la garder après fermeture.');
}
const poserPhotos = () => document.querySelectorAll('[data-photo]').forEach(async i => { const v = await MAQ.photos.lire(i.dataset.photo); if (v) i.src = v; else i.closest('.mini').textContent = 'Photo introuvable sur cet appareil'; });

/* Fiche de premier contact : remplie par la personne dans son espace, ou avec le praticien. */
const FC = MAQ.CONTACT.flatMap(x => x[1]), sansRep = v => v == null || v === '' || (Array.isArray(v) && !v.length);
const actif = (r, k, i) => Array.isArray(r[k]) ? r[k].includes(i) : r[k] === i;
const repFC = (r, [k, , , ty, ch, pr]) => { const v = r[k]; if (sansRep(v)) return ''; if (ty === 'e') return `${v} sur ${ch[1]}`; if (!ch) return String(v); return (Array.isArray(v) ? v : [v]).map(i => ch[i] + (pr && pr[0] === i && r[k + 'P'] ? ` (${pr[1].toLowerCase().replace(/\s\?/, '')} : ${r[k + 'P']})` : '')).join(' ; '); };
const vides = r => FC.filter(q => sansRep(r[q[0]])).length;
function questionFC(r, [k, t, aide, ty, ch, pr]) {
  const a = aide ? `<small>${aide}</small>` : ''; if (!ch) return `<div class="qfc">${champ(`data-m="fc.r.${k}" id="fc-${k}"`, `<span>${t}${a}</span>`, ty, r[k])}</div>`;
  const L = ty === 'e' ? Array.from({ length: ch[1] - ch[0] + 1 }, (_, i) => [i + ch[0], i + ch[0]]) : ch.map((l, i) => [i, l]);
  return `<fieldset class="qfc"><legend>${t}${a}</legend><div class="chips">${L.map(([i, l]) => puce('fcRep', `${k}|${i}|${ty === 'p' ? 1 : 0}`, l, actif(r, k, i))).join('')}</div>${ty === 'e' ? `<div class="bornes"><span>${ch[0]} : ${ch[2]}</span><span>${ch[1]} : ${ch[3]}</span></div>` : ''}${pr && actif(r, k, pr[0]) ? champ(`data-m="fc.r.${k}P" id="fc-${k}P"`, pr[1], pr[2], r[k + 'P']) : ''}</fieldset>`;
}
function ficheFC(p, pt) {
  const { r, date, par } = p.fc, qui = `<p>${esc(p.nom)}, ${p.d.naissance ? `date de naissance ${dl(p.d.naissance)}, ` : ''}${p.age} ans, ${n1(p.poids)} kg</p>`;
  if (date) { const n = vides(r); return `<section class="carte"><h2>📋 Fiche de premier contact</h2>${qui}<p>${par === 'patient' ? (pt ? 'Envoyée' : 'Remplie par la personne') : 'Remplie avec le praticien'} le ${dl(date)}.${n ? ` ${pl(n, 'question')} sans réponse.` : ''}</p>${MAQ.CONTACT.map(([t, qs], i) => `<h3 class="esp">${i + 1}. ${t}</h3><dl class="rfc">${qs.map(q => `<div><dt>${q[1]}</dt><dd>${esc(repFC(r, q)) || '<i>Sans réponse</i>'}</dd></div>`).join('')}</dl>`).join('')}<div class="ligne gauche">${btn('fcRouvrir', '', pt ? '✏️ Corriger mes réponses' : '✏️ Modifier', 'btn')}</div></section>`; }
  return `<form><section class="carte"><h2>📋 Fiche de premier contact</h2><p><b>Bienvenue !</b> Avant de commencer nos séances ensemble, ces quelques questions me permettent de mieux vous connaître, d’assurer votre sécurité et d’adapter les exercices à votre parcours, vos besoins et vos envies. Ces informations restent strictement confidentielles. Il n’y a aucune mauvaise réponse.</p></section>
  ${MAQ.CONTACT.map(([t, qs], i) => `<section class="carte"><h3>${i + 1}. ${t}</h3>${i ? '' : `${qui}${pt ? '<p class="pn">Une erreur ? Dites-le à votre praticien.</p>' : ''}`}${qs.map(q => questionFC(r, q)).join('')}</section>`).join('')}
  <section class="carte"><p class="pn">Chaque réponse est gardée aussitôt. Il est possible de laisser une question vide.</p><p id="err" class="err" role="alert"></p>${btn('fcFinir', pt ? 'patient' : 'praticien', pt ? '📤 Envoyer à mon praticien' : '💾 Enregistrer la fiche', 'btn fort')}</section></form>`;
}
/* Ce que la fiche apporte au dossier. Rien n'est reporté sans l'accord du praticien. */
function pointsFC(p) {
  const { r } = p.fc, l = [], P = k => r[k + 'P']?.trim() ? ` : ${r[k + 'P'].trim()}` : '';
  if (r.ci === 1) l.push(['Restriction à l’effort' + P('ci'), P('ci') && !(p.d.ci || '').toLowerCase().includes(r.ciP.trim().toLowerCase()) && ['ci', 'Ajouter aux choses à ne pas faire']]);
  if (r.chute > 0) l.push([r.chute === 1 ? 'Quelques pertes d’équilibre sur 12 mois' : 'Chute sur les 12 derniers mois' + (r.chuteP ? `, nombre : ${r.chuteP}` : ''), !p.d.zones?.includes('chute') && ['chute', 'Ajouter « Risque de chute » aux zones à protéger']]);
  if (r.trait === 0) l.push(['Traitement pouvant influencer les séances' + P('trait')]); if (r.trait === 2) l.push(['Traitement : la personne préfère en parler directement']);
  if (r.aide === 1) l.push(['Aide technique' + P('aide')]); if (r.douleur?.trim()) l.push(['Douleurs ou craintes : ' + r.douleur.trim()]);
  if (r.effort >= 2) l.push(['Effort du quotidien : ' + FC.find(q => q[0] === 'effort')[4][r.effort].toLowerCase()]); if (r.energie <= 2) l.push([`Énergie : ${r.energie} sur 5`]);
  if (r.aimepas?.trim()) l.push(['N’aime pas ou appréhende : ' + r.aimepas.trim()]); if (r.but?.trim()) l.push(['Attente : ' + r.but.trim(), !p.obj.some(o => o.txt.toLowerCase() === r.but.trim().toLowerCase()) && ['but', 'En faire un objectif']]);
  return l;
}
const resumeFC = (p, lire) => { const { date, lu, r } = p.fc, l = date ? pointsFC(p) : [], n = FC.length - vides(r); return `<section class="carte"><h3>📋 ${lire ? 'À retenir de la fiche' : 'Fiche de premier contact'}</h3>${date ? `<p>${tag(lu ? 'haut' : 'info', lu ? `✓ Relue, remplie le ${dl(date)}` : `À relire, remplie le ${dl(date)}`)}</p>${l.length ? `<ul class="pfc">${l.map(([t, a]) => `<li><span>${esc(t)}</span>${a ? btn('fcPrendre', a[0], '➕ ' + a[1], 'btn small') : ''}</li>`).join('')}</ul>` : '<p>Aucun point particulier dans les réponses.</p>'}` : `<p>${n ? `En cours : ${n} réponse${n > 1 ? 's' : ''} sur ${FC.length}.` : 'Pas encore remplie. La personne peut la remplir dans son espace, ou avec vous pendant le premier rendez-vous.'}</p>`}<div class="ligne gauche">${lire ? '' : lien('contact', date ? '📋 Lire toutes les réponses' : '📋 Remplir la fiche', 'btn' + (date ? '' : ' fort'))}${date && !lu ? btn('fcLu', '', '✓ J’ai relu', 'btn fort') : ''}</div></section>`; };
V.contact = () => { const p = pat(), o = onglets('dossier'); return `${o}${p.fc.date ? resumeFC(p, true) : ''}${ficheFC(p)}<div class="ligne">${lien('dossier', '← Retour au dossier')}</div>`; };

V.nouveau = () => { haut('➕ Nouveau patient', 'Ouvrir un dossier', 'patients', 'Patients'); const f = E.f.nv ??= { sexe: 'F', zones: [] };
  return `<form class="carte"><p class="pn">Quelques repères pour ouvrir le dossier. La fiche de premier contact se remplit ensuite, par la personne dans son espace ou avec vous.</p><h3>La personne</h3><div class="champs">${champ('data-f="nv.nom" id="nv-nom"', 'Prénom ou nom fictif', 't', f.nom)}${champ('data-f="nv.naissance" id="nv-naissance"', 'Date de naissance', 'd', f.naissance, `max="${jour()}"`)}${liste('data-f="nv.sexe" id="nv-sexe"', 'Sexe (pour les barèmes)', [['F', 'Femme'], ['H', 'Homme']], f.sexe)}${champ('data-f="nv.taille" id="nv-taille"', 'Taille (cm)', 'n', f.taille)}${champ('data-f="nv.poids" id="nv-poids"', 'Poids (kg)', 'n', f.poids)}</div>
  <h3 class="esp">Sa santé</h3><div class="champs">${champ('data-f="nv.patho" id="nv-patho"', 'Pathologie principale', 't', f.patho)}${champ('data-f="nv.ci" id="nv-ci"', 'À ne pas faire', 'z', f.ci)}</div>
  <fieldset class="esp"><legend>Zones à protéger</legend><div class="chips">${ZONES.map(([k, l]) => puce('nvZone', k, l, f.zones.includes(k))).join('')}</div></fieldset>
  <p id="err" class="err" role="alert"></p>${btn('creerP', '', '💾 Créer le dossier', 'btn fort')}</form>`; };
V.dossier = () => { const p = pat(), o = onglets('dossier');
  return `${o}${resumeFC(p)}<div class="deux">${RUBRIQUES.map(([id, t, ch]) => `<section class="carte"><h3>${t}</h3><div class="champs une">${id === 'id' ? champ('data-m="nom" id="m-nom"', 'Nom affiché', 't', p.nom) + champ('data-m="d.naissance" data-r id="m-naiss"', 'Date de naissance', 'd', p.d.naissance, `max="${jour()}"`) + liste('data-m="sexe" data-r id="m-sexe"', 'Sexe (pour les barèmes)', [['F', 'Femme'], ['H', 'Homme']], p.sexe) + champ('data-m="taille" data-n="80,230" id="m-taille"', 'Taille (cm)', 'n', n1(p.taille)) + champ('data-m="poids" data-n="15,300" id="m-poids"', 'Poids (kg)', 'n', n1(p.poids)) : ''}${ch.map(([k, l, ty]) => champ(`data-m="d.${k}" id="m-${k}"`, l, ty, p.d[k])).join('')}</div>
  ${id === 'id' ? `<fieldset class="esp"><legend>Catégories (pour l’interprétation des tests)</legend><div class="chips">${C.CATS.map(([k, l]) => puce('cat', k, l, p.cat.includes(k))).join('')}</div></fieldset>` : ''}${id === 'prec' ? `<fieldset class="esp"><legend>Zones à protéger : l’appli signale les exercices concernés</legend><div class="chips">${ZONES.map(([k, l]) => puce('zone', k, l, p.d.zones?.includes(k))).join('')}</div></fieldset>` : ''}</section>${id === 'ord' ? ordonnance(p) : ''}`).join('')}
  <section class="carte"><h3>✅ Consentements</h3><div class="chips">${CONSENT.map(([k, l]) => puce('consent', k, (p.consent?.[k] ? '✓ ' : '') + l, p.consent?.[k])).join('')}</div><p class="pn">Sans accord pour le partage, aucun collègue ne peut ouvrir ce dossier.</p></section></div><p class="pn">Chaque changement est gardé aussitôt.</p><div class="ligne">${lien('bilans', 'Continuer : bilans et tests →', 'btn fort')}</div>`; };

V.bilans = () => { const p = pat(), o = onglets('bilans'), P = p.plan, L = bilansPrevus(P), ids = [...new Set(p.hist.map(h => h.t))].filter(libTest);
  const etat = b => { const c = contenuB(p, b), n = c.tests.length, pret = b.date > plus(jour(), 10); return `<section class="carte bilan"><h3>🚩 ${b.nom}</h3><p>${dl(b.date)}</p><p>${n ? '✓ ' + pl(n, 'test') : pret ? 'Tests à venir' : '○ Aucun test'}<br>${c.sf ? '✓ SF-36 rempli' : pret ? 'SF-36 à venir' : '○ SF-36 à remplir'}</p>${pret ? '' : `<div class="ligne gauche">${lien(n ? 'suivi' : 'tests', n ? '🧪 Voir les résultats' : '🧪 Faire les tests', 'btn small')}${c.sf ? lien('sf36', '📝 Voir le SF-36', 'btn small') : btn('sf', b.b, '📝 Remplir le SF-36', 'btn small')}</div>`}</section>`; };
  return `${o}${P ? `<div class="grille">${L.map(etat).join('')}</div>` : `<section class="carte bilan"><h3>🚩 Bilan initial</h3><p>Les dates des bilans suivants viendront de la planification.</p><div class="ligne gauche">${lien('tests', '🧪 Faire les tests')}${btn('sf', 'initial', '📝 Remplir le SF-36')}</div></section>`}
  <section class="carte"><h3>Évolution des tests</h3>${ids.length ? `<table class="tbl"><thead><tr><th scope="col">Test</th><th scope="col">Premier</th><th scope="col">Dernier</th><th scope="col">Évolution</th></tr></thead><tbody>${ids.map(id => { const t = libTest(id), m = mesures(p, id); if (!m.length) return ''; const a = m[0], z = m.at(-1), d = z.r.val - a.r.val, bon = t.sens === 'haut' ? d > 0 : d < 0, dec = z.r.dec || 0; return `<tr><td><a href="#${id}">${esc(t.nom)}</a></td><td>${nb(a.r.val, dec)} ${esc(a.r.unite)}<br><small>${dc(a.date)}</small></td><td>${m.length > 1 ? `${nb(z.r.val, dec)} ${esc(z.r.unite)}<br><small>${dc(z.date)}</small>` : '–'}</td><td>${m.length < 2 ? 'Une seule mesure' : d === 0 ? 'Stable' : `${tag(bon ? 'haut' : 'bas', (bon ? 'En progrès' : 'En recul') + ' (' + (d > 0 ? '+' : '−') + nb(Math.abs(d), dec) + ')')}`}</td></tr>`; }).join('')}</tbody></table><p class="pn">Toucher un test pour son protocole, son barème et le seuil à partir duquel un changement compte.</p>` : '<p>Aucun test enregistré. Commencer par le bilan initial.</p>'}</section><div class="ligne">${lien('objectifs', 'Continuer : objectifs →', 'btn fort')}</div>`; };

const carteObj = (p, o, prat) => { const a = avance(p, o); return `<section class="carte obj"><h3>${a.ok ? '✅' : '🎯'} ${esc(o.txt)}</h3>${jauge(a.pc, `${Math.round(a.pc)} % du chemin`)}<div class="ob-l"><span>Départ<b>${n1(o.dep)}</b></span><span>Aujourd’hui<b>${a.cur == null ? '–' : n1(Math.round(a.cur * 10) / 10)}</b></span><span>Cible<b>${n1(o.cible)} ${esc(a.u)}</b></span></div><p class="pn">${o.qui === 'patient' ? 'Objectif de la personne' : 'Objectif du praticien'} · ${esc(a.nom)}${a.date ? `, mesuré le ${dc(a.date)}` : ''} · échéance ${dl(o.ech)}</p>${prat ? `<div class="ligne gauche">${o.t ? lien(o.t, '🧪 Refaire le test', 'btn small') : champ(`data-o="${o.id}" id="ob-${o.id}"`, 'Mesure du jour', 'n', o.cur ?? '')}${btn('supObj', o.id, 'Supprimer', 'suppr')}</div>` : ''}</section>`; };
V.objectifs = () => { const p = pat(), o = onglets('objectifs'), f = E.f.ob ??= { qui: 'patient', t: '', ech: p.plan ? finP(p.plan) : plus(jour(), 84) };
  return `${o}<div class="grille">${p.obj.map(x => carteObj(p, x, true)).join('') || '<p class="carte">Aucun objectif pour l’instant. Partir de ce que la personne veut refaire dans sa vie de tous les jours.</p>'}</div>
  <form class="carte saisie"><h3>➕ Ajouter un objectif</h3><div class="champs">${champ('data-f="ob.txt" id="ob-txt" placeholder="Monter deux étages sans pause"', 'Objectif, avec les mots de la personne', 't', f.txt)}${liste('data-f="ob.qui" id="ob-qui"', 'Fixé par', [['patient', 'La personne'], ['praticien', 'Le praticien']], f.qui)}${liste('data-f="ob.t" data-r id="ob-t"', 'Mesuré par', [['', 'Autre mesure, notée à la main'], ...C.LISTE.map(t => [t.id, t.nom])], f.t)}${f.t ? '' : champ('data-f="ob.ind" id="ob-ind" placeholder="Étages montés"', 'Ce qui est mesuré', 't', f.ind) + champ('data-f="ob.u" id="ob-u"', 'Unité', 't', f.u)}${champ('data-f="ob.dep" id="ob-dep"', 'Valeur de départ', 'n', f.dep)}${champ('data-f="ob.cible" id="ob-cible"', 'Valeur à atteindre', 'n', f.cible)}${champ('data-f="ob.ech" id="ob-ech"', 'Échéance', 'd', f.ech)}</div><p id="err" class="err" role="alert"></p>${btn('addObj', '', 'Ajouter l’objectif', 'btn fort')}</form><div class="ligne">${lien('plan', 'Continuer : planification →', 'btn fort')}</div>`; };

/* ---------- Planification ---------- */
const ligneS = (s, prat = true) => { const [a, b] = series(s), pc = b ? Math.round(a / b * 100) : 0, passe = s.date < jour(); return btn(prat ? 'ouvrirS' : 'ouvrirPS', s.id, `<b>${quand(s.date)} ${esc(s.h)}</b><span>${lieuS(s, !prat)} · ${DOMINANTES.find(d => d[0] === s.dom)[1]}</span><span>${s.fait ? tag('haut', `✓ Faite, ${pc} %`) + (s.ap.eva != null ? ` <small>EVA ${n1(s.ap.eva)}${s.ap[cleB()] != null ? ` · Borg ${s.ap[cleB()]}` : ''}</small>` : '') : passe ? tag('bas', 'Non notée') : tag('info', 'Prévue')}</span>`, 'rs'); };
const JOURL = ['lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi', 'dimanche'];
const joursChoix = (l, js) => `<fieldset><legend>${l === 'c' ? 'Jours avec le praticien' : 'Jours seul à la maison'}</legend><div class="chips">${JOURS.map((j, i) => puce('jourP', l + i, j, js[l].includes(i))).join('')}</div>${l === 'c' ? `<div class="champs esp">${js.c.map(j => liste(`data-ouj="${j}" id="ouj-${j}"`, `Lieu du ${JOURL[j]}`, choixLieux(), MAQ.ouJour(js, j))).join('')}</div>` : ''}</fieldset>`;
V.plan = () => {
  const p = pat(), o = onglets('plan'), P = p.plan;
  if (!P) { const f = E.f.pl ??= { debut: lundi(plus(jour(), 6)), sem: '12', jours: { c: [0, 3], m: [2, 5] } };
    return `${o}<section class="carte"><h3>🎯 Objectifs de départ</h3>${p.obj.length ? `<ul class="pt">${p.obj.map(x => `<li>${esc(x.txt)}, pour le ${dl(x.ech)}</li>`).join('')}</ul>` : `<p>Aucun objectif fixé. La planification part d’eux : ${lien('objectifs', 'fixer un objectif', '')}.</p>`}</section>
    <form class="carte saisie"><h3>Construire le macrocycle</h3><p>L’appli propose trois mésocycles, à modifier ensuite librement.</p><div class="champs">${champ('data-f="pl.debut" id="pl-debut"', 'Début de la prise en charge', 'd', f.debut)}${liste('data-f="pl.sem" id="pl-sem"', 'Durée', [6, 8, 12, 16, 24, 36, 52].map(n => [n, n + ' semaines']), f.sem)}${joursChoix('c', f.jours)}${joursChoix('m', f.jours)}</div><p id="err" class="err" role="alert"></p>${btn('creerPlan', '', '🗓️ Proposer une planification', 'btn fort')}</form>`; }
  const W = semaines(P), T = W.length, wj = semDe(P, jour());
  let w = E.f.sem?.[E.actif] ?? wj; w = Math.max(0, Math.min(T - 1, w)); const x = W[w], m = x.m, i = x.i, d0 = dateSem(P, w), d1 = plus(d0, 6);
  const S = p.seances.filter(s => s.date >= d0 && s.date <= d1), nbC = p.seances.filter(s => s.lieu === 'c').length, ord = num(p.d.ordNb), k = `plan.mesos.${i}`;
  return `${o}<section class="carte"><h3>Macrocycle : ${pl(T, 'semaine')}, du ${dl(P.debut)} au ${dl(finP(P))}</h3>${frise(p, { i, w })}
  <div class="ligne gauche">${btn('addMeso', '', '➕ Ajouter un mésocycle', 'btn small')}${ord ? `<span class="tag" style="--n:var(--n-${nbC > ord ? 'bas' : 'moyen'})">${pl(nbC, 'séance')} avec le praticien planifiée${nbC > 1 ? 's' : ''}, ${n1(ord)} sur l’ordonnance</span>` : ''}</div>
  <details><summary>Début et jours habituels</summary><div class="champs esp">${champ('data-a2="debut" id="pl-deb"', 'Début du macrocycle', 'd', P.debut)}${joursChoix('c', P.jours)}${joursChoix('m', P.jours)}</div><p class="pn">Les séances déjà créées gardent leur date. Un changement de lieu s’applique aussi aux séances à venir de ce jour.</p></details></section>
  <div class="deux"><section class="carte cadre h${i % 5 + 1}"><h3>Mésocycle ${i + 1} : ${esc(m.nom)}</h3><div class="champs une">${champ(`data-m="${k}.nom" data-r id="me-nom"`, 'Nom', 't', m.nom)}${liste(`data-m="${k}.dom" data-r id="me-dom"`, 'Dominante', DOMINANTES, m.dom)}${champ(`data-m="${k}.but" id="me-but"`, 'Objectif du mésocycle', 'z', m.but)}</div>
  <div class="ligne gauche"><span>Durée</span>${btn('duree', i + '|-1', '−', 'rond', 'aria-label="Une semaine de moins"' + (m.sem < 2 ? ' disabled' : ''))}<b>${pl(m.sem, 'semaine')}</b>${btn('duree', i + '|1', '+', 'rond', 'aria-label="Une semaine de plus"')}${i < P.mesos.length - 1 ? puce('bilanM', i, (m.bilan ? '✓ ' : '') + '🚩 Bilan à la fin', m.bilan) : tag('info', '🚩 Bilan final à la fin')}</div>
  <div class="ligne gauche">${btn('genMeso', i, '📅 Créer toutes ses séances', 'btn small')}${P.mesos.length > 1 ? btn('supMeso', i, 'Supprimer', 'suppr') : ''}</div></section>
  <section class="carte"><div class="sem-n">${btn('voirSem', w - 1, '‹', 'rond', 'aria-label="Semaine précédente"' + (w ? '' : ' disabled'))}<h3>Microcycle : semaine ${w + 1}<small>du ${dc(d0)} au ${dc(d1)}${w === wj ? ' · en cours' : ''}</small></h3>${btn('voirSem', w + 1, '›', 'rond', 'aria-label="Semaine suivante"' + (w < T - 1 ? '' : ' disabled'))}</div>
  <fieldset><legend>Charge prévue</legend><div class="chips">${CHARGES.map(([c, l]) => puce('charge', `${i}|${x.j}|${c}`, l, x.ch === c)).join('')}</div></fieldset>
  <h4>Séances de la semaine</h4>${S.map(s => ligneS(s)).join('') || '<p>Aucune séance.</p>'}<div class="ligne gauche">${d1 >= jour() ? btn('genSem', w, S.length ? '📅 Compléter la semaine' : '📅 Créer les séances', 'btn small') : ''}</div></section></div>`;
};

/* ---------- Séances ---------- */
V.seances = () => { const p = pat(), o = onglets('seances'), auj = jour(), av = p.seances.filter(s => s.date >= auj), ap = p.seances.filter(s => s.date < auj).reverse(), f = E.f.se ??= { date: auj, dom: 'effort' }, tout = E.f.tout;
  return `${o}<div class="deux"><section class="carte"><h3>À venir</h3>${av.slice(0, 6).map(s => ligneS(s) + trajet(p, s)).join('') || `<p>Aucune séance prévue. ${lien('plan', 'Les créer depuis la planification', '')}.</p>`}${av.length > 6 ? `<p class="pn">${pl(av.length - 6, 'autre')} dans la planification.</p>` : ''}</section><section class="carte"><h3>Passées</h3>${(tout ? ap : ap.slice(0, 6)).map(s => ligneS(s)).join('') || '<p>Aucune séance passée.</p>'}${ap.length > 6 ? btn('tout', '', tout ? 'Voir moins' : `Voir les ${ap.length}`, 'btn small') : ''}</section></div>
  <form class="carte saisie"><h3>➕ Ajouter une séance</h3><div class="champs">${champ('data-f="se.date" id="se-date"', 'Date', 'd', f.date)}${champ('data-f="se.h" id="se-h"', 'Heure', 'h', f.h)}${liste('data-f="se.ou" id="se-ou"', 'Lieu', [...choixLieux(), ['m', LIEU.m]], f.ou || 'cab')}${liste('data-f="se.dom" id="se-dom"', 'Trame de départ', [['vide', 'Fiche vide, à composer'], ...MAQ.CIRCUITS.map(c => [c[0], c[1] + ' (Thaïs)']), ...DOMINANTES], f.dom)}</div><p class="pn">La fiche suit la trame de séance : échauffement, 5 exercices, retour au calme. Les circuits « Renfo » sont ceux de Thaïs, les autres départs sont des exemples. Tout se change ensuite.</p>${btn('addSea', '', 'Créer la séance', 'btn fort')}</form>`; };

const choixB = () => `<div class="filtres" role="group" aria-label="Version de l’échelle de Borg">${puce('echB', '6-20', '6 à 20', E.borg === '6-20')}${puce('echB', '0-10', '0 à 10', E.borg === '0-10')}</div>`;
const coul = x => `--c:${x[2]};--ci:${x[3] ? '#fff' : '#12324a'}`;
const visages = (m, v) => `<div class="vis" role="group" aria-label="Visages de l’EVA">${MAQ.EVA.map(([n, t], i) => m ? btn('evaV', m + '|' + n, `${MAQ.visage(i)}<span>${n}</span>`, 'vi' + (v === n ? ' on' : ''), `aria-label="${n}, ${t}" aria-pressed="${v === n}"`) : `<div class="vi">${MAQ.visage(i)}<span>${n}</span><small>${t}</small></div>`).join('')}</div>`;
const libE = v => { const i = Math.floor(v / 2), a = MAQ.EVA[i]; return v === a[0] ? a[1] : `entre « ${a[1]} » et « ${MAQ.EVA[i + 1][1]} »`; };
const txtE = v => v == null ? 'À noter' : `${n1(v)} · ${libE(v)}`;
function eva(s, m) { const v = s[m].eva, id = `eva-${m}`; return `<div class="eva"><div class="ec-t"><b>Douleur (EVA)</b><output id="${id}-o">${txtE(v)}</output></div>${visages(m, v)}<input type="range" id="${id}" min="0" max="10" step="0.5" value="${v ?? 0}" class="${v == null ? 'vide' : ''}" data-e="${m}" aria-label="Douleur ${LIBM[m]}, de 0 à 10"></div>`; }
const LIBM = { av: 'avant la séance', ap: 'après la séance', si: 'pendant l’activité' };
const borg = (s, m) => { const v = s[m][cleB()], L = BORG[E.borg]; return `<div class="borg"><div class="ec-t"><b>Effort perçu (Borg)</b><output>${v == null ? 'À noter' : `${v} · ${libB(v)}`}</output></div>${choixB()}<div class="bg${L.length === 11 ? ' dix' : ''}" role="group" aria-label="Borg ${LIBM[m]}">${L.map(x => btn('borg', m + '|' + x[0], x[0], 'bo' + (v === x[0] ? ' on' : ''), `style="${coul(x)}" aria-label="${x[0]}, ${esc(libB(x[0]))}" aria-pressed="${v === x[0]}"`)).join('')}</div></div>`; };
const ressenti = (s, m) => `<section class="carte ress"><h3>${m === 'av' ? 'Avant la séance' : 'Après la séance'}</h3>${eva(s, m)}${borg(s, m)}${lien('echelles', '❔ Comprendre les échelles', 'aide')}</section>`;
const qte = l => `${pl(l.s, 'série')} de ${n1(l.r)} ${exo(l.e)?.u || ''}`;
const avis = a => { const x = MAQ.AVIS.find(y => y[0] === a); return x ? tag(x[2], x[1]) : ''; };
const reglages = (l, b, i, x) => { const k = `${b}|${i}`; return `<div class="regl"><span>Séries ${btn('pas', k + '|s|-1', '−', 'rond', 'aria-label="Moins de séries"')}<b>${l.s}</b>${btn('pas', k + '|s|1', '+', 'rond', 'aria-label="Plus de séries"')}</span><span>${{ s: 'Secondes', min: 'Minutes', 'rép.': 'Répétitions', pas: 'Pas' }[x.u] || esc(x.u)} ${btn('pas', k + '|r|-1', '−', 'rond', 'aria-label="Diminuer la quantité"')}<b>${n1(l.r)}</b>${btn('pas', k + '|r|1', '+', 'rond', 'aria-label="Augmenter la quantité"')}</span><span>Borg visé ${btn('pas', k + '|b|-1', '−', 'rond', 'aria-label="Borg visé plus bas"')}<b>${borgVise(l.b)}</b>${btn('pas', k + '|b|1', '+', 'rond', 'aria-label="Borg visé plus haut"')}</span><label>Charge<input data-x="${k}|c" id="x-${b}-${i}" value="${esc(l.c)}" placeholder="2 kg"></label><label class="lad">Adaptation<input data-x="${k}|ad" id="ad-${b}-${i}" value="${esc(l.ad)}" placeholder="Si douleur au genou : sans élastique"></label>${i ? btn('monter', k, '↑ Monter', 'suppr') : ''}${btn('pioche', b + '|' + i, '🔁 Remplacer', 'suppr')}${btn('supEx', k, 'Retirer', 'suppr')}</div>`; };
/* Mesures de la trame : saturation, fréquence cardiaque, RPE, douleur, fatigue, commentaire. */
const RPE = [['', '–'], ...BORG['0-10'].map(x => [x[0], `${x[0]} · ${x[1]}`])], libRpe = v => BORG['0-10'].find(x => String(x[0]) === String(v))?.[1].toLowerCase() || '';
const DIX = [['', '–'], ...Array.from({ length: 11 }, (_, i) => [i, i])];
function alerteM(p, m) {
  const l = [], o = num(m.o2), b = num(m.bpm), d = num(m.dl), fc = num(p.d.fcmax), mn = num(p.d.o2min), ev = num(p.d.evamax);
  if (o != null && (o > 100 || o < 50) || b != null && (b < 25 || b > 250)) l.push('Valeur à vérifier');
  if (fc != null && b > fc) l.push(`Fréquence cardiaque au-dessus de ${n1(fc)}, limite du dossier`); if (mn != null && o != null && o < mn) l.push(`Saturation sous ${n1(mn)} %, limite du dossier`); if (ev != null && d > ev) l.push(`Douleur au-dessus de ${n1(ev)}, limite du dossier`);
  return l.length ? '⚠️ ' + l.join('. ') : '';
}
const mesures5 = (p, m, k, nom) => { const id = 'm-' + k.replace('|', '-'), f = (c, l, x = '') => `<label>${l}<input data-mes="${k}|${c}" id="${id}-${c}" inputmode="numeric" maxlength="3" autocomplete="off" value="${esc(m[c])}"${x}></label>`, g = (c, l, o = DIX) => liste(`data-mes="${k}|${c}" id="${id}-${c}"`, l, o, m[c] ?? ''); return `<div class="mes" role="group" aria-label="Mesures, ${esc(nom)}">${f('o2', 'SpO2 (%)')}${f('bpm', 'BPM')}${g('rpe', 'RPE', RPE)}${g('dl', 'Douleur')}${g('fat', 'Fatigue')}</div><p class="cf" id="${id}-al" role="status">${alerteM(p, m)}</p><label class="com">Commentaire, remédiation<textarea data-mes="${k}|com" id="${id}-com" rows="1">${esc(m.com)}</textarea></label>`; };
const mesuresEx = (p, l, k) => mesures5(p, l, k, exo(l.e).nom);
/* En séance : alléger, progresser ou changer d'exercice sans quitter la fiche. */
const remede = (l, b, i, x) => E.f.aju === `${S().id}|${b}|${i}` ? `<div class="aju">${reglages(l, b, i, x)}${btn('ajuster', '', 'Fermer le réglage', 'btn small')}</div>` : `<div class="ligne gauche">${btn('ajuster', `${S().id}|${b}|${i}`, '🔧 Ajuster', 'btn small')}${btn('pioche', b + '|' + i, '🔁 Remplacer', 'btn small')}</div>`;
/* Banque en images, ouverte dans la phase choisie. */
function banque(p, s, bi) {
  const [b, i] = String(E.f.pick).split('|'); if (+b !== bi || E.f.pickS !== s.id) return ''; const rem = i !== undefined, q = E.f.pq || '', deja = s.blocs[bi].map(l => l.e), prio = bi === 1 ? 'Force musculaire' : '';
  const X = [...E.exos, ...MAQ.EXOS].filter(x => (s.ou === 'dom' ? x.lieux.includes('m') : x.lieux.includes(s.lieu)) && (!q || x.dom === q)).sort((a, c) => (c.dom === prio) - (a.dom === prio));
  return `<div class="ban" id="ban"><h4>${rem ? `Remplacer «\u00a0${esc(exo(s.blocs[bi][i]?.e)?.nom || '')}\u00a0» par` : 'Piocher dans la banque'}</h4><label>Chercher<input id="ban-q" data-q autocomplete="off" placeholder="Nom, matériel, muscle"></label><div class="filtres esp fil">${puce('pq', '', 'Tous', !q)}${C.DOMAINES.map(([, n, ic]) => puce('pq', n, `${ic} ${n}`, q === n)).join('')}</div>
  <div class="ban-g">${X.map(x => { const cf = conflits(p, x); return btn('choisir', x.id, `${dessin(x)}<b>${esc(x.nom)}</b><small>${esc(x.mat)}</small>${cf.length ? `<small class="cf">⚠️ ${esc(cf.join(', '))}</small>` : ''}${deja.includes(x.id) ? '<small class="dj">✓ Dans la séance</small>' : ''}`, 'ban-c', `data-nom="${esc([x.nom, x.mat, x.dom, x.muscles || ''].join(' ').toLowerCase())}"`); }).join('')}</div>${s.ou === 'dom' ? '<p class="pn">Séance à domicile : seuls les exercices faisables à la maison sont proposés.</p>' : ''}${btn('pioche', '', '✓ Fermer la banque', 'btn fort')}</div>`;
}
/* La fiche terminée, avec les colonnes de la trame papier. */
function fichePapier(p, s) {
  const ds = l => `<b>${esc(exo(l.e)?.nom || '')}</b><br>${qte(l)}${l.c ? ', ' + esc(l.c) : ''}${l.ad ? '<br>↪ ' + esc(l.ad) : ''}`, li = (c, t, d, m) => `<tr class="${c}"><th scope="row">${t}</th><td>${d}${m.com ? `<br><i>${esc(m.com)}</i>` : ''}</td><td data-l="SpO2">${m.o2 ? esc(m.o2) + ' %' : '–'}</td><td data-l="BPM">${m.bpm ? esc(m.bpm) : '–'}</td><td data-l="Ressentis">${[['rpe', 'RPE'], ['dl', 'Douleur'], ['fat', 'Fatigue']].filter(x => m[x[0]]).map(([k, t]) => `${t} ${esc(m[k])}${k === 'rpe' ? ', ' + libRpe(m[k]) : ''}`).join('<br>') || '–'}</td></tr>`, m = s.mes || {}, V = t => esc(t || '').replace(/\n/g, '<br>') || '–';
  return `<article class="papier trame"><h2>Trame de séance d’APA</h2><dl class="tr-t"><div><dt>Date et numéro de la séance</dt><dd>${dl(s.date)} ${esc(s.h)}, séance n° ${MAQ.numeroS(p, s)}</dd></div><div><dt>Vu la séance précédente</dt><dd>${V(s.prec)}</dd></div><div class="ob"><dt>Objectifs de la séance</dt><dd>${V(s.objS)}</dd></div><div class="rf"><dt>À renforcer</dt><dd>${V(s.renf)}</dd></div></dl>
  <div class="scroll"><table class="tbl"><thead><tr><th scope="col">Phase</th><th scope="col">Exercice</th><th scope="col">SpO2</th><th scope="col">BPM</th><th scope="col">Ressentis</th></tr></thead><tbody>${li('t0', 'Échauffement', s.blocs[0].map(ds).join('<br>') || '–', m[0] || {})}${s.blocs[1].map((l, i) => li('t1', `Exercice ${i + 1}`, ds(l), l)).join('')}${li('t2', 'Retour au calme', s.blocs[2].map(ds).join('<br>') || '–', m[2] || {})}</tbody></table></div>
  <h3>Commentaires généraux, bilan de fin de séance</h3><p>${V(s.com)}</p></article>`;
}
/* Ce qu'il faut retenir de la séance d'avant. */
function resumePrec(p, s) {
  const a = MAQ.precedente(p, s); if (!a) return null; const l = [...a.blocs[1], a.mes?.[0], a.mes?.[2]].filter(x => x?.com).map(x => (x.e ? exo(x.e)?.nom + ' : ' : '') + x.com);
  return { a, l, txt: [a.renf && 'À renforcer : ' + a.renf.trim(), ...l, a.com?.trim()].filter(Boolean).map(t => /[.!?]$/.test(t) ? t : t + '.').join(' ') };
}
function enteteS(p, s) {
  const r = resumePrec(p, s), P = p.plan, x = P && semaines(P)[semDe(P, s.date)], idees = [...new Set([...p.obj.filter(o => !avance(p, o).ok).map(o => o.txt), x?.m.but].filter(Boolean))].slice(0, 4);
  return `<section class="carte"><h3>Séance n° ${MAQ.numeroS(p, s)}, le ${dl(s.date)}</h3>${r ? `<p><b>Séance du ${dl(r.a.date)} :</b> ${[r.a.ap.eva != null && `douleur ${n1(r.a.ap.eva)} après`, r.a.ap[cleB()] != null && `Borg ${r.a.ap[cleB()]}`, `${taux([r.a]) ?? 0} % des séries faites`].filter(Boolean).join(', ')}.</p>` : ''}
  <div class="champs une">${champ('data-s="prec" id="s-prec"', 'Vu la séance précédente', 'z', s.prec)}</div>${r?.txt && !s.prec?.includes(r.txt) ? btn('reprendre', '', '↩ Reprendre les notes de la dernière séance', 'btn small') : ''}
  <div class="champs esp">${champ('data-s="objS" id="s-objS"', 'Objectifs de la séance', 'z', s.objS)}${champ('data-s="renf" id="s-renf"', 'À renforcer', 'z', s.renf)}</div>${idees.length ? `<div class="chips esp" role="group" aria-label="Ajouter un objectif déjà fixé">${idees.filter(t => !s.objS?.includes(t)).map(t => btn('ideeO', t, '➕ ' + esc(t), 'puce pointille')).join('')}</div>` : ''}</section>`;
}
function ligneEx(p, l, b, i, mode) {
  const seanceC = mode !== 'patient' && S().lieu === 'c';
  const x = exo(l.e); if (!x) return ''; const k = `${b}|${i}`, cf = conflits(p, x), n = l.f.filter(Boolean).length;
  const coches = `<div class="sers" role="group" aria-label="Séries faites, ${esc(x.nom)}">${Array.from({ length: l.s }, (_, j) => btn('serie', `${k}|${j}`, l.f[j] ? '✓' : j + 1, 'ser' + (l.f[j] ? ' on' : ''), `aria-pressed="${!!l.f[j]}" aria-label="Série ${j + 1}"`)).join('')}</div>`;
  return `<article class="ex${n >= l.s ? ' ok' : ''}">${dessin(x)}<div class="ex-c">${seanceC && +b === 1 ? `<small>Exercice ${i + 1}</small>` : ''}<b>${esc(x.nom)}</b><span>${qte(l)}${l.p ? ` · repos ${l.p} s` : ''} · Borg visé ${borgVise(l.b)}${l.c ? ` · ${esc(l.c)}` : ''}</span>${l.ad ? `<span class="ad">↪ ${esc(l.ad)}</span>` : ''}${mode === 'patient' ? `<p>${esc(x.txt)}</p><small>Plus facile : ${esc(x.facile || 'demander à votre praticien')}</small>` : cf.length ? `<span class="cf">⚠️ À vérifier : ${esc(cf.join(', '))}. Plus facile : ${esc(x.facile.toLowerCase())}</span>` : ''}
  ${mode === 'prep' ? reglages(l, b, i, x) : coches + (mode === 'faire' && seanceC ? (+b === 1 ? mesuresEx(p, l, k) : '') + remede(l, b, i, x) : '') + (mode === 'patient' ? `<div class="chips avis" role="group" aria-label="Votre avis, ${esc(x.nom)}">${MAQ.AVIS.map(([a, t]) => puce('avis', `${k}|${a}`, t, l.av === a)).join('')}</div>` : l.av ? `<span>Avis de la personne : ${avis(l.av)}</span>` : '')}</div></article>`;
}
const aEmporter = s => [...new Set(s.blocs.flat().map(l => exo(l.e)?.mat).filter(m => m && !/^(aucun|mur)/i.test(m)))];
const laSeance = () => { for (const [i, p] of E.patients.entries()) { const s = p.seances.find(x => x.id === E.s); if (s) return { p, s, i }; } };
const phase = (p, s, l, bi, mode) => `<section class="carte ph${bi}" id="ph${bi}"><h3>${BLOCS[bi]}${bi === 1 && s.circuit ? ` : ${MAQ.CIRCUITS.find(c => c[0] === s.circuit)[1]}` : ''}</h3>${l.map((x, i) => ligneEx(p, x, bi, i, mode)).join('')}${mode === 'faire' && s.lieu === 'c' && bi !== 1 ? `<div class="phm"><b>Mesures : ${BLOCS[bi].toLowerCase()}</b>${mesures5(p, s.mes?.[bi] || {}, 'B' + bi, BLOCS[bi])}</div>` : ''}
  ${E.f.pickS === s.id && String(E.f.pick).split('|')[0] === String(bi) ? banque(p, s, bi) : mode === 'prep' && s.lieu === 'c' && bi === 1 ? Array.from({ length: Math.max(1, MAQ.NB_EX - l.length) }, (_, j) => btn('pioche', '1', `➕ ${l.length < MAQ.NB_EX ? `Choisir l’exercice ${l.length + j + 1}` : 'Ajouter un exercice'}`, 'vide-ex', j ? `aria-label="Choisir l’exercice ${l.length + j + 1}"` : '')).join('') : mode === 'prep' || !l.length ? btn('pioche', bi, '➕ Piocher dans la banque', 'vide-ex') : `<div class="ligne gauche">${s.fait ? '' : btn('pioche', bi, '➕ Ajouter un exercice', 'suppr')}</div>`}</section>`;
V.seance = () => {
  const c = laSeance(); if (!c) return V.seances(); const { p, s } = c, tr = s.lieu === 'c', mode = E.f.mode === 'prep' && !s.fait ? 'prep' : 'faire', [a, b] = series(s);
  haut(`${quand(s.date)} ${s.h}`.trim(), `${p.nom} · ${DOMINANTES.find(d => d[0] === s.dom)[1]}`, 'seances', 'Séances'); const P = p.plan, w = P ? semDe(P, s.date) : -1, sw = P && semaines(P)[w];
  const tete = `<section class="carte ses"><div><p>${sw ? `Mésocycle ${sw.i + 1}, ${esc(sw.m.nom)} · semaine ${w + 1} · charge ${CHARGES[sw.ch - 1][1].toLowerCase()}` : 'Séance hors planification'}</p>${p.d.ci ? `<p><b>⚠️ ${esc(p.d.ci)}</b></p>` : ''}${p.d.fcmax ? `<p>Ne pas dépasser ${esc(p.d.fcmax)} battements par minute.</p>` : ''}</div><div class="ligne">${s.fait ? tag('haut', '✓ Séance terminée') + btn('rouvrir', '', '✏️ Corriger ou compléter', 'btn small') : puce('mode', 'prep', '✏️ Préparer', mode === 'prep') + puce('mode', 'faire', '▶️ Réaliser', mode === 'faire')}</div></section>`, msg = s.msg ? `<p class="alerte" style="--n:var(--n-info)"><b aria-hidden="true">💬</b><span>Message de la personne : « ${esc(s.msg)} »</span></p>${s.lu ? '<p class="pn">Marqué comme lu.</p>' : btn('lu', '', 'Marquer comme lu', 'btn small')}` : '';
  if (s.fait && tr) return `${tete}${msg}<section class="carte"><p>Avant : douleur ${s.av.eva == null ? '–' : n1(s.av.eva)}, Borg ${s.av[cleB()] ?? '–'}. Après : douleur ${s.ap.eva == null ? '–' : n1(s.ap.eva)}, Borg ${s.ap[cleB()] ?? '–'}. ${taux([s]) ?? 0} % des séries faites.</p></section>${fichePapier(p, s)}`;
  return `${tete}
  ${tr ? `<section class="carte"><h3>${lieuS(s)}</h3>${trajet(p, s)}${s.ou === 'dom' && aEmporter(s).length ? `<p><b>🎒 À emporter :</b> ${aEmporter(s).map(esc).join(', ')}</p>` : ''}${mode === 'prep' ? `<div class="champs esp">${champ('data-rv="date" id="rv-date"', 'Date', 'd', s.date)}${champ('data-rv="h" id="rv-h"', 'Heure', 'h', s.h)}${liste('data-rv="ou" id="rv-ou"', 'Lieu', choixLieux(), s.ou)}</div>` : ''}</section>` : ''}${nouveaux(p) && tr ? `<p class="alerte" style="--n:var(--n-info)"><b aria-hidden="true">🏠</b><span>${pl(nouveaux(p), 'retour')} depuis la dernière séance. ${lien('retours', 'Voir et réadapter', '')}</span></p>` : ''}${tr ? enteteS(p, s) : ''}
  ${mode === 'prep' && tr && MAQ.precedente(p, s) ? `<div class="ligne gauche">${btn('copierS', '', '📋 Reprendre les exercices de la dernière séance', 'btn small')}</div>` : ''}${mode === 'faire' ? ressenti(s, 'av') : ''}${mode === 'faire' && tr ? `<p class="pn">${MAQ.REPERES}</p>` : ''}
  ${s.blocs.map((l, bi) => phase(p, s, l, bi, mode)).join('')}
  ${mode === 'faire' ? `${ressenti(s, 'ap')}<section class="carte"><div class="champs une">${champ('data-s="com" id="s-com"', 'Commentaires généraux, bilan de fin de séance', 'z', s.com)}</div>${msg}<p class="pn">${a} série${a > 1 ? 's' : ''} cochée${a > 1 ? 's' : ''} sur ${b}. Tout est gardé au fur et à mesure.</p><p id="err" class="err" role="alert"></p>${s.fait ? '' : `<div class="ligne gauche">${btn('toutes', '', '✓ Tout cocher')}${btn('finir', '', '💾 Terminer la séance', 'btn fort')}</div>`}</section>` : `<div class="ligne">${btn('mode', 'faire', '▶️ Passer à la réalisation', 'btn fort')}${btn('supSea', '', 'Supprimer la séance', 'suppr')}</div>`}`;
};
/* Calendrier : toutes les séances avec le praticien, semaine par semaine, avec lieu et itinéraire. */
V.jour = () => { const auj = jour(), l0 = lundi(auj), dec = E.f.cal || 0, d0 = plus(l0, 7 * dec), T = E.patients.flatMap(p => p.seances.filter(s => s.lieu === 'c').map(s => ({ p, s }))).sort((a, b) => (a.s.date + a.s.h).localeCompare(b.s.date + b.s.h)), de = d => T.filter(x => x.s.date === d);
  haut('📅 Calendrier', D(auj).toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' }), 'accueil', 'Accueil');
  const c = ({ p, s }, al) => `<div class="pj"><h3>${esc(p.nom)}</h3>${ligneS(s)}${s.fait ? '' : trajet(p, s)}${al ? vAlertes(p) : ''}</div>`, J = Array.from({ length: 7 }, (_, i) => plus(d0, i));
  const carte = d => de(d).length ? `<section class="carte${d === auj ? ' ajd' : ''}" id="j-${d}"><h2>${d === auj ? 'Aujourd’hui' : maju(D(d).toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' }).replace(' 1 ', ' 1er '))}</h2>${de(d).map(x => c(x, d === auj)).join('')}</section>` : d === auj ? '<section class="carte ajd"><h2>Aujourd’hui</h2><p>Aucune séance.</p></section>' : '', passe = J.filter(d => !dec && d < auj && de(d).length);
  return `<section class="carte"><div class="sem-n">${btn('cal', dec - 1, '‹', 'rond', 'aria-label="Semaine précédente"')}<h2>Semaine du ${D(d0).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long' }).replace(/^1 /, '1er ')}</h2>${btn('cal', dec + 1, '›', 'rond', 'aria-label="Semaine suivante"')}</div>
  <div class="cal">${J.map((d, i) => { const n = de(d).length; return btn('calJ', d, `<small>${JOURS[i]}</small><b>${+d.slice(8)}</b><span>${de(d).map(x => MAQ.lieuDe(E, x.s.ou).ico).join('') || '–'}</span>`, 'cj' + (d === auj ? ' auj' : ''), `aria-label="${dfr(d)}, ${n ? pl(n, 'séance') : 'aucune séance'}"${n ? '' : ' disabled'}`); }).join('')}</div>
  <p class="pn">${[...E.lieux, MAQ.DOM].map(l => `${l.ico} ${esc(l.nom)}`).join(' · ')}</p><div class="ligne gauche">${dec ? btn('cal', 0, 'Revenir à cette semaine', 'btn small') : ''}${lien('lieux', '📍 Mes lieux et adresses', 'btn small')}</div></section>
  ${J.filter(d => dec || d >= auj).map(carte).join('') || '<p class="carte">Aucune séance cette semaine.</p>'}${passe.length ? `<details class="carte" id="cal-passe"><summary>Plus tôt cette semaine</summary>${passe.map(carte).join('')}</details>` : ''}`; };
const maju = t => t[0].toUpperCase() + t.slice(1);
V.lieux = () => { haut('📍 Lieux et adresses', 'Pour le calendrier et l’itinéraire', 'jour', 'Calendrier'); const f = E.f.li ??= {};
  return `<p class="prov">🧩 <span><b>Adresses d’essai.</b> Ce sont des places publiques, à remplacer par les vraies adresses du cabinet et du centre.</span></p><div class="deux">${E.lieux.map((l, i) => `<section class="carte"><h3>${l.ico} ${esc(l.nom)}</h3><div class="champs une">${champ(`data-li="${i}|nom" id="li-n${i}"`, 'Nom', 't', l.nom)}${champ(`data-li="${i}|adr" id="li-a${i}"`, 'Adresse (rue, code postal, ville)', 't', l.adr)}</div>${trajet({ d: {} }, { lieu: 'c', ou: l.id })}${E.lieux.length > 1 ? btn('supLieu', l.id, 'Supprimer', 'suppr') : ''}</section>`).join('')}
  <section class="carte"><h3>🚗 Domicile des personnes</h3><p>L’adresse se note une fois dans le dossier de chaque personne. Elle suit ensuite toutes ses séances à domicile.</p><div class="ligne gauche">${lien('patients', '👥 Mes patients', 'btn small')}</div></section></div>
  <form class="carte saisie"><h3>➕ Ajouter un lieu</h3><div class="champs">${champ('data-f="li.nom" id="li-nom" placeholder="Salle de sport"', 'Nom', 't', f.nom)}${champ('data-f="li.adr" id="li-adr"', 'Adresse', 't', f.adr)}</div><p id="err" class="err" role="alert"></p>${btn('addLieu', '', 'Ajouter', 'btn fort')}</form><p class="pn">Un bouton d’itinéraire transmet l’adresse, et rien d’autre, à l’appli choisie.</p>`; };

/* ---------- Suivi ---------- */
const borgAutre = p => p.seances.some(s => s.fait && s.ap[cleB()] == null && (s.ap.b20 ?? s.ap.b10) != null);
function blocSuivi(p) {
  const f = p.seances.filter(s => s.fait), l = E.f.toutS ? f : f.slice(-12), d14 = plus(jour(), -14), m = taux(p.seances.filter(s => s.lieu === 'm' && s.date < jour() && s.date >= d14)), der = f.at(-1);
  return `<div class="chif"><div><b>${f.length}</b><span>séance${f.length > 1 ? 's' : ''} faite${f.length > 1 ? 's' : ''} sur ${p.seances.filter(s => s.date <= jour() || s.fait).length}</span></div><div><b>${m == null ? '–' : m + ' %'}</b><span>du travail à la maison fait, sur 14 jours</span></div><div><b>${der?.ap.eva != null ? n1(der.ap.eva) : '–'}</b><span>douleur EVA après la dernière séance</span></div><div><b>${der?.ap[cleB()] ?? '–'}</b><span>Borg après la dernière séance (${E.borg.replace('-', ' à ')})</span></div></div>
  ${f.length ? `${choixB()}<div class="filtres">${puce('toutS', '', '12 dernières séances', !E.f.toutS)}${puce('toutS', '1', 'Toutes', E.f.toutS)}<span class="lg"><i class="av"></i>Avant la séance</span><span class="lg"><i class="ap"></i>Après la séance</span></div>
  <div class="deux"><section class="carte"><h3>Douleur (EVA, 0 à 10)</h3><div class="gra" data-g="eva"></div></section><section class="carte"><h3>Effort perçu (Borg, ${E.borg.replace('-', ' à ')})</h3><div class="gra" data-g="${cleB()}"></div>${borgAutre(p) ? '<p class="pn">Les séances notées avec l’autre échelle de Borg ne sont pas converties : elles manquent sur cette courbe.</p>' : ''}</section></div>
  <details class="carte"><summary>Voir les valeurs en tableau</summary><table class="tbl esp"><thead><tr><th scope="col">Séance</th><th scope="col">EVA avant, après</th><th scope="col">Borg avant, après</th><th scope="col">Exercices faits</th></tr></thead><tbody>${l.toReversed().map(s => `<tr><td>${dc(s.date)} ${s.lieu === 'c' ? lieuS(s) : LIEU.m}</td><td>${s.av.eva == null ? '–' : n1(s.av.eva)}, ${s.ap.eva == null ? '–' : n1(s.ap.eva)}</td><td>${s.av[cleB()] ?? '–'}, ${s.ap[cleB()] ?? '–'}</td><td>${taux([s])} %</td></tr>`).join('')}</tbody></table></details>` : '<p class="carte">Les courbes apparaîtront après la première séance terminée.</p>'}`;
}
V['suivi-patient'] = () => { const p = pat(), o = onglets('suivi-patient'), msgs = p.seances.filter(s => s.msg || s.com).slice(-6).reverse();
  return `${o}${vAlertes(p)}${blocSuivi(p)}<section class="carte"><h3>Messages et commentaires</h3>${msgs.map(s => `<p><b>${dl(s.date)}</b> ${s.msg ? `💬 ${esc(s.msg)}` : ''} ${s.com ? `🩺 ${esc(s.com)}` : ''}</p>`).join('') || '<p>Aucun message.</p>'}</section><p class="pn">Repères des alertes, à valider avec Thaïs : douleur au-dessus de la limite du dossier, hausse de 2 points ou plus pendant une séance, moins de la moitié du travail à la maison fait sur 14 jours.</p><div class="ligne">${lien('echelles', '🌡️ Échelles EVA et Borg')}</div>`; };
V['suivi-maison'] = () => { haut('🏠 Suivi entre les séances', 'Les 14 derniers jours', 'accueil', 'Accueil'); const d14 = plus(jour(), -14);
  return E.patients.map((p, i) => { const t = taux(p.seances.filter(s => s.lieu === 'm' && s.date < jour() && s.date >= d14)); return `<section class="carte"><h3>${esc(p.nom)}</h3>${t == null ? '<p>Pas de travail à la maison sur cette période.</p>' : `<p>Travail à la maison fait : <b>${t} %</b></p>${jauge(t, t + ' % fait')}`}${vAlertes(p)}<div class="ligne gauche">${btn('retoursDe', i, '🔧 Voir et réadapter', 'btn small fort')}${btn('suiviDe', i, '📈 Courbes', 'btn small')}</div></section>`; }).join(''); };
V.echelles = () => { const pt = E.role === 'patient'; haut('🌡️ Échelles EVA et Borg', 'À consulter à chaque séance', E.f.retour || (pt ? 'p-accueil' : 'accueil'), 'Retour'); const L = BORG[E.borg];
  return `<div class="deux"><section class="carte"><h2>Douleur : l’EVA</h2><p>« Évaluez votre douleur ou montrez le visage qui décrit ce que vous ressentez. »</p>${visages()}<ul class="pt esp"><li>Elle se note avant et après chaque séance. Les chiffres entre deux visages sont possibles.</li><li>Il n’y a pas de bonne réponse : c’est votre ressenti qui compte.</li><li>Une douleur forte, nouvelle ou qui augmente : arrêter l’exercice et prévenir votre praticien.</li></ul></section>
  <section class="carte"><h2>Effort : l’échelle de Borg</h2><p>« À quel point cet effort vous paraît-il difficile ? »</p><div class="esp">${choixB()}</div><ol class="bl${L.length === 11 ? ' esc' : ''}">${L.toReversed().map((x, i) => `<li style="${coul(x)};--i:${L.length - 1 - i}"><b>${x[0]}</b><span>${x[1]}</span>${L.length === 15 && i % 2 === 0 ? `<em>${MAQ.visage([5, 5, 4, 3, 2, 1, 1, 0][i / 2])}</em>` : ''}</li>`).join('')}</ol><p class="pn">Les deux versions restent disponibles à chaque séance. Une note n’est jamais convertie d’une version à l’autre.</p></section></div>`; };

/* ---------- Entre deux séances : ce que la personne a fait, puis réadapter ---------- */
const resumeF = f => `${f.e ? esc(exo(f.e)?.nom || '') : esc(f.txt)}${f.q ? `, ${esc(f.q)} ${f.u}` : ''}`;
const carteF = (f, prat) => `<div class="fa"><b>${resumeF(f)}</b><span>${quand(f.date)}${f.eva != null ? ` · EVA ${n1(f.eva)}` : ''}${f[cleB()] != null ? ` · Borg ${f[cleB()]}` : ''}</span>${f.msg ? `<p>💬 ${esc(f.msg)}</p>` : ''}${prat ? '' : btn('supFait', f.id, 'Supprimer', 'suppr')}</div>`;
const avenir = (p, e) => p.seances.filter(s => s.lieu === 'm' && !s.fait && s.date >= jour()).flatMap(s => s.blocs.flat().filter(l => l.e === e));
const CONSEIL = { facile: 'Peut progresser', bien: 'Dose adaptée', dur: 'À alléger ?', mal: 'À alléger ou remplacer ?' };
V.retours = () => { const p = pat(), o = onglets('retours'), { c, d0, S, F } = periode(p), m = new Map();
  for (const s of S) for (const l of s.blocs.flat()) { const x = m.get(l.e) || { a: 0, b: 0, av: '' }; x.a += l.f.filter(Boolean).length; x.b += l.s; x.av = l.av || x.av; m.set(l.e, x); }
  const n = nouveaux(p), dispo = [...E.exos, ...MAQ.EXOS].filter(x => x.lieux.includes('m'));
  return `${o}<section class="carte fiche"><div><h2>Entre deux séances</h2><p>${c ? `Depuis la séance avec le praticien du ${dl(c.date)}` : 'Sur les 14 derniers jours'}</p><p>${S.filter(s => s.fait).length} séance${S.filter(s => s.fait).length > 1 ? 's' : ''} à la maison faite${S.filter(s => s.fait).length > 1 ? 's' : ''} sur ${S.length}, ${pl(F.length, 'activité')} en plus.</p></div><div>${n ? btn('vuTout', '', '✓ J’ai tout regardé', 'btn fort') : tag('haut', '✓ Tout est regardé')}</div></section>
  <section class="carte"><h3>Exercices prévus : réadapter la suite</h3>${[...m].map(([e, x]) => { const ex = exo(e), av = avenir(p, e), l = av[0]; if (!ex) return ''; return `<article class="ex">${dessin(ex)}<div class="ex-c"><b>${esc(ex.nom)}</b><span>${x.a} série${x.a > 1 ? 's' : ''} faite${x.a > 1 ? 's' : ''} sur ${x.b}</span>${x.av ? `<span>${avis(x.av)} ${CONSEIL[x.av]}</span>` : '<span>Pas d’avis donné</span>'}${l ? `<span><b>Prochaine fois : ${qte(l)}</b>${l.ad ? ` · ↪ ${esc(l.ad)}` : ''}</span><div class="ligne gauche">${btn('moins', e, '➖ Alléger', 'btn small')}${btn('plusD', e, '➕ Progresser', 'btn small')}${btn('retirer', e, 'Retirer', 'suppr')}</div><details><summary>🔁 Remplacer par un autre</summary><div class="aj">${liste(`id="rp-${e}"`, 'Exercice à la maison', dispo.filter(y => y.id !== e).map(y => [y.id, `${y.nom}${conflits(p, y).length ? ' ⚠️' : ''}`]), dispo.find(y => y.id !== e && y.dom === ex.dom && !conflits(p, y).length)?.id)}${btn('remplacer', e, 'Remplacer', 'btn')}</div></details>` : '<span>N’est plus prévu à la maison.</span>'}</div></article>`; }).join('') || '<p>Aucune séance à la maison sur cette période.</p>'}<p class="pn">Un changement s’applique à toutes les prochaines séances à la maison. La personne le voit dans son espace.</p></section>
  <section class="carte"><h3>Activités signalées en plus</h3>${F.map(f => carteF(f, true)).join('') || '<p>Rien de signalé.</p>'}</section>
  ${S.some(s => s.msg) ? `<section class="carte"><h3>Messages</h3>${S.filter(s => s.msg).map(s => `<p><b>${quand(s.date)}</b> 💬 ${esc(s.msg)}</p>`).join('')}</section>` : ''}
  ${p.adapt.length ? `<section class="carte"><h3>Dernières adaptations</h3><ul class="pt">${p.adapt.slice(-6).reverse().map(a => `<li>${dc(a.date)} : ${esc(a.txt)}</li>`).join('')}</ul></section>` : ''}<div class="ligne">${prochaine(p, 'c') ? btn('ouvrirS', prochaine(p, 'c').id, '📅 Ouvrir la prochaine séance avec le praticien') : ''}</div>`; };
V['p-signaler'] = () => { const p = pat(), f = E.f.si ??= { date: jour(), e: '', u: 'min' }; hautPt('✍️ Dire ce que j’ai fait'); const mes = [...new Set(p.seances.flatMap(s => s.blocs.flat().map(l => l.e)))].map(exo).filter(Boolean);
  return `<div class="tel"><form class="carte saisie"><h3>Un exercice ou une activité en plus</h3><div class="champs une">${liste('data-f="si.e" data-r id="si-e"', 'Qu’avez-vous fait ?', [['', 'Une autre activité'], ...mes.map(x => [x.id, x.nom])], f.e)}${f.e ? '' : champ('data-f="si.txt" id="si-txt" placeholder="Marche, jardinage, vélo"', 'Laquelle ?', 't', f.txt)}${champ('data-f="si.date" id="si-date"', 'Quel jour ?', 'd', f.date, `max="${jour()}"`)}</div><div class="champs duo">${champ('data-f="si.q" id="si-q"', 'Combien ?', 'n', f.q)}${liste('data-f="si.u" id="si-u"', 'Unité', [['min', 'minutes'], ['séries', 'séries'], ['km', 'km']], f.u)}</div></form>
  <section class="carte ress"><h3>Votre ressenti</h3>${eva({ si: f }, 'si')}${borg({ si: f }, 'si')}</section><section class="carte">${champ('data-f="si.msg" id="si-msg"', 'Un mot pour votre praticien (facultatif)', 'z', f.msg)}<p id="err" class="err" role="alert"></p>${btn('envoyer', '', '📤 Envoyer à mon praticien', 'btn fort')}</section>
  ${p.faits.length ? `<section class="carte"><h3>Déjà signalé</h3>${p.faits.slice(-5).reverse().map(x => carteF(x)).join('')}</section>` : ''}</div>`; };

/* ---------- Banque d'exercices ---------- */
V.exercices = () => { haut('🏋️ Banque d’exercices', pl(E.exos.length + MAQ.EXOS.length, 'exercice'), 'accueil', 'Accueil'); const q = E.f.dom || '';
  return `${`<p class="pn">${MAQ.EXOS.filter(x => x.thais).length} exercices viennent des séances « Renfo » de Thaïs. Les autres sont des exemples provisoires. Les photos sont provisoires aussi : de vraies photos, faites avec Thaïs, les remplaceront. Les zones à surveiller restent à vérifier avec Thaïs.</p>`}<div class="filtres">${puce('domE', '', 'Tous', !q)}${C.DOMAINES.map(([, n, i]) => puce('domE', n, `${i} ${n}`, q === n)).join('')}</div><div class="ligne gauche esp">${lien('exercice-nouveau', '➕ Ajouter un exercice', 'btn fort')}</div><div class="grille esp">${[...E.exos, ...MAQ.EXOS].filter(x => !q || x.dom === q).map(x => `<details class="carte fe"><summary>${dessin(x)}<span><b>${esc(x.nom)}</b><small>${esc(x.dom)}${x.thais ? ' · Thaïs' : x.perso ? '' : ' · provisoire'}</small></span></summary>${x.but ? `<p><b>Objectif :</b> ${esc(x.but)}<br><b>Muscles ciblés :</b> ${esc(x.muscles)}</p>` : ''}<p>${esc(x.txt)}</p><p><b>Plus facile :</b> ${esc(x.facile)}<br><b>Plus difficile :</b> ${esc(x.dur)}<br><b>Matériel :</b> ${esc(x.mat)}<br><b>Lieu :</b> ${[...x.lieux].map(l => LIEU[l]).join(', ')}<br><b>Dose de départ :</b> ${x.s} × ${n1(x.r)} ${esc(x.u)}</p>${x.zones.length ? `<p>${x.zones.map(z => tag('bas', '⚠️ ' + ZONES.find(y => y[0] === z)[1])).join(' ')}</p>` : ''}${x.perso ? `<p class="pn">Ajouté le ${dl(x.perso)}</p>${btn('supExo', x.id, 'Supprimer', 'suppr')}` : ''}</details>`).join('')}</div>`; };
V['exercice-nouveau'] = () => { haut('➕ Nouvel exercice', 'Il rejoint la banque', 'exercices', 'Banque'); const f = E.f.ex ??= { dom: C.DOMAINES[0][1], u: 'rép.', s: '3', r: '10', lieux: 'cm', zones: [] };
  return `<form class="carte"><div class="champs">${champ('data-f="ex.nom" id="ex-nom"', 'Nom de l’exercice', 't', f.nom)}${liste('data-f="ex.dom" id="ex-dom"', 'Qualité travaillée', C.DOMAINES.map(d => [d[1], d[1]]), f.dom)}${champ('data-f="ex.mat" id="ex-mat"', 'Matériel', 't', f.mat)}${liste('data-f="ex.lieux" id="ex-lieux"', 'Lieu', [['cm', 'Partout'], ['c', 'Avec le praticien'], ['m', 'Seul à la maison']], f.lieux)}${champ('data-f="ex.s" id="ex-s"', 'Séries', 'n', f.s)}${champ('data-f="ex.r" id="ex-r"', 'Quantité par série', 'n', f.r)}${liste('data-f="ex.u" id="ex-u"', 'Unité', [['rép.', 'Répétitions'], ['s', 'Secondes'], ['min', 'Minutes'], ['pas', 'Pas']], f.u)}${champ('data-f="ex.txt" id="ex-txt"', 'Consigne pour la personne', 'z', f.txt)}${champ('data-f="ex.facile" id="ex-facile"', 'Variante plus facile', 't', f.facile)}${champ('data-f="ex.dur" id="ex-dur"', 'Variante plus difficile', 't', f.dur)}</div><fieldset class="esp"><legend>À surveiller si la personne a</legend><div class="chips">${ZONES.map(([k, l]) => puce('exZone', k, l, f.zones.includes(k))).join('')}</div></fieldset><p class="pn">Les images et vidéos se joindront ici dans l’appli définitive.</p><p id="err" class="err" role="alert"></p>${btn('addExo', '', '💾 Ajouter à la banque', 'btn fort')}</form>`; };
V.partages = () => { haut('🤝 Partages et réunions', 'Seul le référent voit le dossier, sauf accès donné ici', 'accueil', 'Accueil'); const R = [['', 'Aucun accès'], ['r', 'Lecture'], ['rw', 'Lecture et écriture']];
  return E.patients.map((p, i) => { const ok = p.consent?.partage, a = p.obj.map(o => [o, avance(p, o)]), f = p.seances.filter(s => s.fait); return `<section class="carte"><h3>${esc(p.nom)}</h3>${ok ? `<div class="champs">${COLLEGUES.map((c, j) => liste(`data-acc="${i}|${j}" id="acc-${i}-${j}"`, c, R, p.acces[c] || '')).join('')}</div>${Object.values(p.acces).some(Boolean) ? `<details><summary>Résumé pour la réunion</summary><p>${p.age} ans, ${esc((p.d.patho || 'pathologie non renseignée').toLowerCase())}. ${pl(f.length, 'séance faite', 'séances faites')}${f.at(-1)?.ap.eva != null ? `, douleur ${n1(f.at(-1).ap.eva)} sur 10 après la dernière` : ''}.</p><ul class="pt">${a.map(([o, x]) => `<li>${esc(o.txt)} : ${Math.round(x.pc)} % du chemin</li>`).join('')}</ul>${vAlertes(p)}</details>` : ''}` : '<p>🔒 La personne n’a pas donné son accord pour le partage. Le consentement se note dans son dossier.</p>'}</section>`; }).join(''); };

/* ---------- Espace patient : seulement ses propres données ---------- */
const hautPt = (t, v = 'p-accueil') => haut(t, pat().nom, v, 'Accueil');
V['p-accueil'] = () => { const p = pat(); haut(`Bonjour ${p.nom.split(' ')[0]}`, 'Espace patient'); const s = prochaine(p, 'm'), c = prochaine(p, 'c');
  return `<div class="accueil">${logo()}${roles('patient')}<div class="filtres"><span class="muet">Vu par :</span>${E.patients.map((x, i) => puce('patientDe', i, esc(x.nom), i === E.actif)).join('')}</div>
  <a class="jour" href="#p-jour"><strong>${s ? (s.date === jour() ? 'Exercices du jour' : 'Prochains exercices : ' + quand(s.date).toLowerCase()) : 'Rien à la maison'}</strong>${c ? `<span>Avec votre praticien : ${quand(c.date).toLowerCase()} ${esc(c.h)}, ${lieuS(c, true)}</span>` : ''}</a>
  ${p.fc.date ? '' : `<a class="carte invite" href="#p-contact"><b>📋 Fiche de premier contact</b><span>À remplir avant la première séance</span></a>`}<nav class="tuiles cinq" aria-label="Menu">${tuile('p-jour', '🏠', '1 · Mes exercices', s ? pl(s.blocs.flat().length, 'exercice') : 'Aucun', 1)}${tuile('p-signaler', '✍️', '2 · J’ai fait autre chose', 'Le dire à mon praticien', 2)}${tuile('p-programme', '🗓️', '3 · Mon programme', pl(p.seances.filter(x => x.date >= jour()).length, 'séance') + ' à venir', 5)}${tuile('p-objectifs', '🎯', '4 · Mes objectifs', pl(p.obj.length, 'objectif'), 3)}${tuile('p-suivi', '📈', '5 · Mon suivi', 'Douleur et effort', 6)}</nav><div class="ligne">${lien('echelles', '🌡️ Échelles EVA et Borg')}${p.fc.date ? lien('p-contact', '📋 Ma fiche de premier contact') : ''}${MAQ.partagees(p).length ? lien('p-factures', '🧾 Mes factures') : ''}${lien('installer', '📲 Installer l’appli')}</div></div>`; };
V['p-contact'] = () => { hautPt('📋 Premier contact'); return `<div class="tel">${ficheFC(pat(), true)}</div>`; };
V['p-jour'] = () => { const p = pat(), choisie = p.seances.find(x => x.id === E.ps && x.lieu === 'm'), s = choisie || prochaine(p, 'm'); hautPt('🏠 Mes exercices');
  if (!s) return '<p class="carte">Votre praticien n’a pas encore prévu d’exercices à la maison.</p>'; E.s = s.id; const [a, b] = series(s);
  if (s.fait) return `<section class="carte bravo"><h2>👏 Bravo, c’est noté !</h2><p>${quand(s.date)} : ${a} série${a > 1 ? 's' : ''} sur ${b}. Votre praticien le verra dans votre suivi.</p><div class="ligne">${btn('suivante', '', 'Voir les exercices suivants', 'btn fort')}${btn('rouvrir', '', 'Corriger')}</div></section>`;
  return `<div class="tel"><p class="carte"><b>${quand(s.date)}</b> · ${pl(s.blocs.flat().length, 'exercice')}. Touchez un numéro quand la série est faite, puis donnez votre avis.</p>${p.adapt.filter(a => a.date >= plus(jour(), -7)).map(a => `<p class="alerte" style="--n:var(--n-moyen)"><b aria-hidden="true">🔧</b><span>Adapté par votre praticien : ${esc(a.txt)}</span></p>`).join('')}${ressenti(s, 'av')}${s.blocs.map((l, bi) => l.length ? `<section class="carte"><h3>${BLOCS[bi]}</h3>${l.map((x, i) => ligneEx(p, x, bi, i, 'patient')).join('')}</section>` : '').join('')}${ressenti(s, 'ap')}<section class="carte">${champ('data-s="msg" id="s-msg"', 'Un commentaire ou une question pour votre praticien', 'z', s.msg)}<p id="err" class="err" role="alert"></p>${btn('finir', '', `💾 J’ai terminé (${a} sur ${b})`, 'btn fort')}</section></div>`; };
V['p-programme'] = () => { const p = pat(), P = p.plan; hautPt('🗓️ Mon programme'); const wj = P ? semDe(P, jour()) : -1, x = P && semaines(P)[wj];
  return `${x ? `<section class="carte cadre h${x.i % 5 + 1}"><h2>${esc(x.m.nom)}</h2><p>${esc(x.m.but)}</p><p>Semaine ${wj + 1} sur ${total(P)}</p>${jauge((wj + 1) / total(P) * 100, 'Avancée du programme')}</section>` : ''}<section class="carte"><h3>Mes prochaines séances</h3>${p.seances.filter(s => s.date >= jour()).slice(0, 8).map(s => s.lieu === 'm' ? ligneS(s, false) : `<div class="rs"><b>${quand(s.date)} ${esc(s.h)}</b><span>${lieuS(s, true)}</span><span>${s.fait ? tag('haut', '✓ Faite') : tag('info', 'Avec votre praticien')}</span></div>${trajet(p, s, true)}`).join('') || '<p>Aucune séance prévue.</p>'}</section>`; };
V['p-objectifs'] = () => { hautPt('🎯 Mes objectifs'); return `<div class="grille">${pat().obj.map(o => carteObj(pat(), o)).join('') || '<p class="carte">Vos objectifs seront fixés avec votre praticien.</p>'}</div>`; };
V['p-suivi'] = () => { hautPt('📈 Mon suivi'); return blocSuivi(pat()); };

/* ---------- Courbes ---------- */
function courbes() {
  for (const z of document.querySelectorAll('.gra')) {
    const k = z.dataset.g, b = k === 'eva' ? [0, 10] : k === 'b20' ? [6, 20] : [0, 10], l = pat().seances.filter(s => s.fait && s.ap[k] != null), pts = E.f.toutS ? l : l.slice(-12), W = z.clientWidth, H = 230, g = 30, bas = H - 26;
    if (!pts.length) { z.innerHTML = '<p>Aucune valeur sur cette échelle.</p>'; continue; }
    const X = i => pts.length < 2 ? W / 2 : g + 8 + i * (W - g - 26) / (pts.length - 1), Y = v => bas - (v - b[0]) / (b[1] - b[0]) * (bas - 14), pas = k === 'b20' ? [6, 9, 13, 17, 20] : [0, 5, 10], seuil = k === 'eva' ? num(pat().d.evamax) : null, dense = pts.length > 16;
    const tr = m => { const q = pts.map((s, i) => [X(i), s[m][k]]).filter(x => x[1] != null); return `<polyline class="${m}" points="${q.map(x => x[0] + ',' + Y(x[1])).join(' ')}"/>${dense ? '' : q.map(x => `<circle class="${m}" cx="${x[0]}" cy="${Y(x[1])}" r="5"/>`).join('')}`; };
    let dx = -99; const der = pts.at(-1).ap[k];
    z.innerHTML = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Avant et après chaque séance, valeurs dans le tableau plus bas">${pas.map(v => `<line class="gr" x1="${g}" x2="${W}" y1="${Y(v)}" y2="${Y(v)}"/><text x="${g - 8}" y="${Y(v) + 4}" text-anchor="end">${v}</text>`).join('')}${seuil != null ? `<line class="su" x1="${g}" x2="${W}" y1="${Y(seuil)}" y2="${Y(seuil)}"/><text x="${W - 4}" y="${Y(seuil) - 7}" text-anchor="end">Limite ${n1(seuil)}</text>` : ''}<line class="cur" y1="8" y2="${bas}" hidden/>${tr('av')}${tr('ap')}${pts.map((s, i) => { if (X(i) - dx < 52 || X(i) > W - 20 && i < pts.length - 1) return ''; dx = X(i); return `<text x="${X(i)}" y="${H - 6}" text-anchor="middle">${dc(s.date)}</text>`; }).join('')}</svg><div class="bulle" hidden></div>`;
    const cur = z.querySelector('.cur'), bu = z.querySelector('.bulle'), montre = e => { const x = e.clientX - z.getBoundingClientRect().left, i = pts.reduce((m, _, j) => Math.abs(X(j) - x) < Math.abs(X(m) - x) ? j : m, 0), s = pts[i], v = y => y == null ? '–' : n1(y); cur.setAttribute('x1', X(i)); cur.setAttribute('x2', X(i)); cur.removeAttribute('hidden'); bu.hidden = false; bu.innerHTML = `<b>${dc(s.date)}, ${s.lieu === 'c' ? 'cabinet' : 'maison'}</b><br>Avant : ${v(s.av[k])}<br>Après : ${v(s.ap[k])}`; bu.style.left = Math.max(0, Math.min(W - 150, X(i) - 75)) + 'px'; };
    z.onpointermove = z.onpointerdown = montre; z.onpointerleave = () => { cur.setAttribute('hidden', ''); bu.hidden = true; };
  }
}

/* ---------- Actions ---------- */
const bascule = (l, x) => l.includes(x) ? l.filter(y => y !== x) : [...l, x];
const erreur = t => { const e = $('#err'); if (e) { e.textContent = t; e.scrollIntoView({ block: 'center' }); } };
const aller = v => { if (vue() === v) rendre(); else location.hash = v; return true; };
const trier = p => p.seances.sort((a, b) => (a.date + a.h).localeCompare(b.date + b.h));
function generer(p, ws) {
  const P = p.plan, W = semaines(P), h = p.seances.find(s => s.h)?.h || '09:00'; let n = 0;
  for (const w of ws) for (const l of 'cm') for (const j of P.jours[l]) { const date = plus(dateSem(P, w), j); if (date < jour() || p.seances.some(s => s.date === date && s.lieu === l)) continue; const s = MAQ.seance(E, date, l, W[w].m.dom, W[w].ch, l === 'c' ? h : ''); if (l === 'c') s.ou = MAQ.ouJour(P.jours, j); p.seances.push(s); n++; }
  trier(p); toast(n ? pl(n, 'séance créée', 'séances créées') : 'Rien à créer : les séances existent déjà ou les dates sont passées.');
}
const domDu = d => { const P = pat().plan, x = P && semaines(P)[semDe(P, d)]; return x?.m.dom || 'effort'; };
const cible = m => m === 'si' ? E.f.si : S()[m];
const noter = t => pat().adapt.push({ date: jour(), txt: t }), futures = f => pat().seances.filter(s => s.lieu === 'm' && !s.fait && s.date >= jour()).forEach(f);
const adapter = (e, t, f) => avecRetour('Prochaines séances à la maison adaptées.', () => { const L = avenir(pat(), e); L.forEach(f); noter(`${exo(e).nom}, ${t} : ${qte(L[0])}`); });
const S = () => laSeance().s, L = k => { const [b, i] = k.split('|'); return S().blocs[b][i]; };
const A = {
  annuler() { const f = MAQ.defaire; MAQ.defaire = null; $('#toast').className = ''; $('#toast').innerHTML = ''; f?.(); },
  raz() { const av = JSON.stringify(E), pose = o => { for (const k in E) delete E[k]; Object.assign(E, o); MAQ.mettreAJour(E); }; pose(MAQ.modele()); toast('Les exemples de départ sont revenus.', () => pose(JSON.parse(av))); },
  role(v) { return aller(v === 'patient' ? 'p-accueil' : 'accueil'); },
  patientDe(v) { E.actif = +v; E.ps = null; },
  ouvrir(v) { E.actif = +v; E.f.ob = E.f.pl = undefined; return aller('patient'); }, retoursDe(v) { E.actif = +v; return aller('retours'); }, suiviDe(v) { E.actif = +v; return aller('suivi-patient'); },
  ouvrirS(v) { E.s = +v; E.actif = laSeance().i; E.f.mode = S().date > jour() ? 'prep' : 'faire'; return aller('seance'); }, ouvrirPS(v) { E.ps = +v; return aller('p-jour'); },
  suivante() { E.ps = null; }, rouvrir() { S().fait = false; E.ps = S().id; E.f.mode = 'faire'; }, lu() { S().lu = true; },
  nvZone(v) { E.f.nv.zones = bascule(E.f.nv.zones, v); }, exZone(v) { E.f.ex.zones = bascule(E.f.ex.zones, v); },
  zone(v) { pat().d.zones = bascule(pat().d.zones || [], v); }, cat(v) { pat().cat = bascule(pat().cat, v); }, consent(v) { const c = pat().consent ??= {}; c[v] = !c[v]; if (v === 'partage' && !c[v]) pat().acces = {}; },
  creerP() { const f = E.f.nv, t = num(f.taille), k = num(f.poids), a = f.naissance && f.naissance <= jour() ? ageDe(f.naissance) : -1;
    if (!f.nom?.trim()) return erreur('Indiquer un prénom ou un nom fictif.') ?? true; if (a < 5 || a > 110) return erreur('Indiquer une date de naissance correcte.') ?? true; if (!(t >= 80 && t <= 230) || !(k >= 15 && k <= 300)) return erreur('Indiquer une taille entre 80 et 230 cm et un poids entre 15 et 300 kg.') ?? true;
    E.patients.push({ nom: f.nom.trim(), age: a, sexe: f.sexe, taille: t, poids: k, cat: a >= 65 ? ['senior'] : [], hist: [], sf36: [], obj: [], seances: [], faits: [], adapt: [], fc: { r: {} }, acces: {}, consent: {}, plan: null, d: { naissance: f.naissance, patho: f.patho || '', ci: f.ci || '', zones: f.zones } }); E.actif = E.patients.length - 1; E.f = {}; toast('Dossier créé.'); return aller('patient'); },
  cal(v) { E.f.cal = +v; }, calJ(v) { const x = $('#j-' + v), d = x?.closest('details'); if (d) d.open = true; x?.scrollIntoView({ block: 'start', behavior: 'smooth' }); return true; },
  addLieu() { const f = E.f.li; if (!f.nom?.trim() || !f.adr?.trim()) return erreur('Indiquer le nom et l’adresse.') ?? true; E.lieux.push({ id: 'l' + ++E.n, ico: '📍', nom: f.nom.trim(), adr: f.adr.trim() }); E.f.li = undefined; toast('Lieu ajouté.'); },
  supLieu(v) { if (E.patients.some(p => p.seances.some(s => s.ou === v) || Object.values(p.plan?.jours.ou || {}).includes(v))) return toast('Ce lieu est utilisé par des séances : les déplacer d’abord.') ?? true; const av = E.lieux; E.lieux = av.filter(l => l.id !== v); toast('Lieu supprimé.', () => { E.lieux = av; }); },
  fcRep(v) { const [k, i, multi] = v.split('|'), r = pat().fc.r; if (+multi) r[k] = bascule(r[k] || [], +i).sort(); else if (r[k] === +i) delete r[k]; else r[k] = +i; },
  fcFinir(par) { const f = pat().fc; if (vides(f.r) === FC.length) return erreur('Répondre à au moins une question.') ?? true; Object.assign(f, { date: jour(), par, lu: par === 'praticien' }); toast(par === 'patient' ? 'Merci, votre fiche est envoyée.' : 'Fiche enregistrée dans le dossier.'); scrollTo(0, 0); },
  fcRouvrir() { pat().fc.date = null; scrollTo(0, 0); }, fcLu() { pat().fc.lu = true; toast('Fiche relue.'); },
  fcPrendre(v) { const r = pat().fc.r; if (v === 'but') { E.f.ob = { qui: 'patient', t: '', ech: pat().plan ? finP(pat().plan) : plus(jour(), 84), txt: r.but.trim() }; return aller('objectifs'); }
    avecRetour('Dossier complété.', () => { const d = pat().d; if (v === 'ci') d.ci = [d.ci, r.ciP.trim()].filter(Boolean).join('. '); else d.zones = [...(d.zones || []), 'chute']; }); },
  sf(b) { E.brouillons[E.actif + '|sf36'] ??= { date: jour(), r: {} }; E.brouillons[E.actif + '|sf36'].b = b; return aller('sf36-saisie'); },
  addObj() { const f = E.f.ob, d = num(f.dep), c = num(f.cible); if (!f.txt?.trim()) return erreur('Écrire l’objectif.') ?? true; if (d == null || c == null || d === c) return erreur('Indiquer une valeur de départ et une valeur à atteindre différentes.') ?? true; if (!f.ech) return erreur('Choisir une échéance.') ?? true;
    pat().obj.push({ id: ++E.n, txt: f.txt.trim(), qui: f.qui, t: f.t, ind: f.ind, u: f.u, dep: d, cur: f.t ? undefined : d, cible: c, ech: f.ech }); E.f.ob = undefined; toast('Objectif ajouté.'); },
  supObj(v) { avecRetour('Objectif supprimé.', () => { pat().obj = pat().obj.filter(o => o.id !== +v); }); },
  jourP(v) { const J = (pat().plan || E.f.pl).jours, l = v[0]; J[l] = bascule(J[l], +v[1]).sort(); },
  creerPlan() { const f = E.f.pl, n = +f.sem, a = Math.max(1, Math.round(n / 3)), z = Math.max(1, Math.round(n / 4)), m = n - a - z, mc = k => Array.from({ length: k }, (_, i) => i && i % 4 === 3 ? 1 : 2 + (i % 4 > 0)); if (!f.debut) return erreur('Choisir une date de début.') ?? true;
    pat().plan = { debut: lundi(f.debut), jours: f.jours, mesos: [['Reprendre le mouvement', 'effort', a, true], ['Se renforcer', 'force', m, false], ['Bouger en autonomie', 'autonomie', z, true]].map(([nom, dom, sem, bilan]) => ({ id: ++E.n, nom, dom, sem, bilan, but: '', micro: mc(sem) })) }; E.f.pl = undefined; toast('Planification proposée. Tout est modifiable, puis les séances se créent depuis chaque mésocycle.'); },
  voirSem(v) { (E.f.sem ??= {})[E.actif] = +v; if (vue() !== 'plan') return aller('plan'); }, voirMeso(v) { const W = semaines(pat().plan), wj = semDe(pat().plan, jour()); return A.voirSem(W[wj]?.i === +v ? wj : W.find(x => x.i === +v).w); },
  addMeso() { const P = pat().plan; P.mesos.push({ id: ++E.n, nom: 'Nouveau mésocycle', dom: 'force', sem: 3, bilan: false, but: '', micro: [2, 3, 2] }); A.voirSem(total(P) - 3); },
  duree(v) { const [i, d] = v.split('|').map(Number), P = pat().plan, m = P.mesos[i]; if (m.sem + d < 1) return; m.sem += d; if (d > 0) m.micro.push(2); else m.micro.pop(); const f = semaines(P).filter(x => x.i === i), w = E.f.sem?.[E.actif] ?? semDe(P, jour()); if (!f.some(x => x.w === w)) A.voirSem(f.at(-1).w); },
  bilanM(v) { const m = pat().plan.mesos[v]; m.bilan = !m.bilan; }, charge(v) { const [i, j, c] = v.split('|').map(Number); pat().plan.mesos[i].micro[j] = c; },
  supMeso(v) { avecRetour('Mésocycle supprimé. Ses séances restent dans la liste.', () => { pat().plan.mesos.splice(v, 1); }); },
  genSem(v) { generer(pat(), [+v]); }, genMeso(v) { generer(pat(), semaines(pat().plan).filter(x => x.i === +v).map(x => x.w)); },
  tout() { E.f.tout = !E.f.tout; }, toutS(v) { E.f.toutS = !!v; }, domE(v) { E.f.dom = v; }, echB(v) { E.borg = v; }, mode(v) { E.f.mode = v; },
  addSea() { const f = E.f.se; if (!f.date) return toast('Choisir une date.') ?? true; const seul = f.ou === 'm', k = seul ? undefined : MAQ.CIRCUITS.find(c => c[0] === f.dom)?.[0], s = MAQ.seance(E, f.date, seul ? 'm' : 'c', MAQ.CIRCUITS.some(c => c[0] === f.dom) ? 'force' : f.dom === 'vide' ? domDu(f.date) : f.dom, 2, seul ? '' : f.h || '', k); if (!seul) s.ou = f.ou || 'cab'; if (f.dom === 'vide') { s.blocs = [[], [], []]; delete s.circuit; } pat().seances.push(s); trier(pat()); E.s = s.id; E.f.mode = 'prep'; return aller('seance'); },
  avis(v) { const [b, i, a] = v.split('|'), l = L(b + '|' + i); l.av = l.av === a ? '' : a; },
  serie(v) { const [b, i, j] = v.split('|'), l = L(b + '|' + i); l.f[j] = !l.f[j]; for (let q = 0; q < l.f.length; q++) l.f[q] = !!l.f[q]; },
  toutes() { S().blocs.flat().forEach(l => { l.f = Array(l.s).fill(true); }); },
  pas(v) { const [b, i, k, d] = v.split('|'), l = L(b + '|' + i); if (k === 's') { l.s = Math.max(1, Math.min(10, l.s + +d)); l.f = l.f.slice(0, l.s); } else if (k === 'b') l.b = Math.max(6, Math.min(20, l.b + +d)); else l.r = Math.max(1, l.r + d * (exo(l.e).u === 's' ? 5 : 1)); },
  supEx(v) { const [b, i] = v.split('|'); E.actif = laSeance().i; avecRetour('Exercice retiré.', () => { S().blocs[b].splice(i, 1); }); },
  pioche(v) { E.f.pick = v; E.f.pickS = v === '' ? null : S().id; E.f.pq = ''; if (v !== '') setTimeout(() => $('#ban')?.scrollIntoView({ block: 'start', behavior: 'smooth' })); }, pq(v) { E.f.pq = v; },
  choisir(v) { const [b, i] = String(E.f.pick).split('|'), B = S().blocs[b], n = MAQ.ligne(E, v), nom = exo(v).nom; E.actif = laSeance().i; if (i === undefined) { B.push(n); return void toast(`${nom} ajouté à la séance.`); }
    const a = B[i]; avecRetour(`Remplacé par ${nom}.`, () => { n.com = [a.com, `Remplace ${exo(a.e)?.nom}`].filter(Boolean).join('. '); S().blocs[b][i] = n; }); E.f.pick = ''; E.f.pickS = null; },
  monter(v) { const [b, i] = v.split('|').map(Number), B = S().blocs[b]; [B[i - 1], B[i]] = [B[i], B[i - 1]]; }, ajuster(v) { E.f.aju = v; },
  reprendre() { const c = laSeance(), t = resumePrec(c.p, c.s).txt; c.s.prec = [c.s.prec?.trim(), t].filter(Boolean).join('\n'); }, ideeO(t) { const s = S(); s.objS = [s.objS?.trim(), t].filter(Boolean).join('\n'); },
  copierS() { const c = laSeance(), a = MAQ.precedente(c.p, c.s); E.actif = c.i; avecRetour(`Exercices de la séance du ${dl(a.date)} repris.`, () => { const s = S(); s.blocs = a.blocs.map(B => B.map(({ e, s, r, p, b, c, ad }) => ({ e, s, r, p, b, c, ad, f: [] }))); s.circuit = a.circuit; }); },
  supSea() { E.actif = laSeance().i; avecRetour('Séance supprimée.', () => { pat().seances = pat().seances.filter(s => s.id !== E.s); }); return aller('seances'); },
  evaV(v) { const [m, n] = v.split('|'); cible(m).eva = +n; }, borg(v) { const [m, n] = v.split('|'), o = cible(m); o[cleB()] = +n; delete o[cleB() === 'b20' ? 'b10' : 'b20']; },
  finir() { const s = S(), k = cleB(), abs = [['av', 'avant'], ['ap', 'après']].flatMap(([m, t]) => [s[m].eva == null ? `la douleur ${t} la séance` : '', s[m][k] == null ? `l’effort ${t} la séance` : '']).filter(Boolean); if (abs.length) return erreur(`Il reste à noter : ${abs.join(', ')}.`) ?? true; if (!series(s)[0]) return erreur('Cocher au moins une série faite.') ?? true;
    s.fait = true; E.ps = s.id; toast('Séance enregistrée dans le suivi.'); scrollTo(0, 0); },
  async voirOrd(v) { const src = await MAQ.photos.lire(v), d = $('#vue-photo'); if (!src) return; d.querySelector('img').src = src; d.querySelector('.vp').className = 'vp'; d.showModal(); },
  supOrd(v) { const i = E.actif, av = JSON.stringify(E.patients[i].ords), lu = MAQ.photos.lire(v); pat().ords = pat().ords.filter(o => o.id !== v); lu.then(() => MAQ.photos.oter(v)); toast('Photo supprimée.', () => { E.patients[i].ords = JSON.parse(av); lu.then(src => src && MAQ.photos.garder(v, src)); }); },
  supFait(v) { avecRetour('Activité supprimée.', () => { pat().faits = pat().faits.filter(f => f.id !== +v); }); },
  envoyer() { const f = E.f.si; if (!f.e && !f.txt?.trim()) return erreur('Dire quelle activité vous avez faite.') ?? true; if (!f.date || f.date > jour()) return erreur('Choisir un jour, au plus tard aujourd’hui.') ?? true; const q = num(f.q); if (f.q && !(q > 0)) return erreur('Écrire la quantité en chiffres.') ?? true; if (f.eva == null) return erreur('Il reste à noter la douleur.') ?? true; if (f[cleB()] == null) return erreur('Il reste à noter l’effort.') ?? true;
    pat().faits.push({ ...f, id: ++E.n, q: q ? n1(q) : '' }); pat().faits.sort((a, b) => a.date.localeCompare(b.date)); E.f.si = undefined; toast('Envoyé à votre praticien.'); return aller('p-accueil'); },
  vuTout() { const { S, F } = periode(pat()); [...S.filter(s => s.fait), ...F].forEach(x => { x.vu = true; x.lu = true; }); },
  moins(e) { adapter(e, 'allégé', l => { if (l.s > 1) l.s--; else l.r = Math.max(1, Math.round(l.r * .8)); }); },
  plusD(e) { adapter(e, 'progression', l => { const u = exo(e).u; l.r += u === 's' ? 5 : u === 'min' ? 1 : 2; }); },
  retirer(e) { avecRetour('Retiré des prochaines séances à la maison.', () => { noter(exo(e).nom + ', retiré'); futures(s => { s.blocs = s.blocs.map(b => b.filter(l => l.e !== e)); }); }); },
  remplacer(e) { const n = $('#rp-' + e).value; avecRetour(`Remplacé par : ${exo(n).nom}.`, () => { noter(`${exo(e).nom}, remplacé par ${exo(n).nom}`); futures(s => { s.blocs = s.blocs.map(b => b.map(l => l.e === e ? MAQ.ligne(E, n) : l)); }); }); },
  addExo() { const f = E.f.ex, s = num(f.s), r = num(f.r); if (!f.nom?.trim() || !f.txt?.trim()) return erreur('Indiquer au moins le nom et la consigne.') ?? true; if (!(s >= 1 && s <= 10 && s % 1 === 0) || !(r > 0)) return erreur('Indiquer entre 1 et 10 séries, et une quantité.') ?? true;
    E.exos.unshift({ id: 'p' + ++E.n, nom: f.nom.trim(), dom: f.dom, mat: f.mat || 'Aucun', lieux: f.lieux, txt: f.txt, facile: f.facile || 'À préciser', dur: f.dur || 'À préciser', zones: f.zones, s, r, u: f.u, p: 60, b: 12, perso: jour() }); E.f.ex = undefined; toast('Exercice ajouté à la banque.'); return aller('exercices'); },
  supExo(v) { if (E.patients.some(p => p.seances.some(s => s.blocs.flat().some(l => l.e === v)))) return toast('Cet exercice est utilisé dans une séance : le retirer d’abord des séances.') ?? true; const av = E.exos; E.exos = av.filter(x => x.id !== v); toast('Exercice supprimé.', () => { E.exos = av; }); }
};
document.addEventListener('click', e => {
  const b = e.target.closest('[data-a]'); if (!b) return; const a = b.dataset.a, v = b.dataset.v;
  if (a !== 'annuler') perime(); const res = A[a](v); if (res !== true && !(res instanceof Promise)) { rendre(); const m = [...document.querySelectorAll(`[data-a="${a}"]`)].find(x => x.dataset.v === v); (m || $('#main')).focus({ preventScroll: true }); }
  garder();
});
/* Un « Annuler » ne vaut que pour la dernière action : il disparaît dès que l'on change autre chose. */
function perime() { if (MAQ.defaire) { MAQ.defaire = null; $('#toast').className = ''; $('#toast').innerHTML = ''; } }
/* Champs : data-f = brouillon de formulaire, data-m = dossier du patient, data-s = séance ouverte, data-x = ligne d'exercice, data-e = EVA. */
const nEva = el => { const v = +el.value; cible(el.dataset.e).eva = v; el.classList.remove('vide'); $('#' + el.id + '-o').textContent = txtE(v); };
document.addEventListener('input', e => {
  const el = e.target, d = el.dataset; perime(); if (d.f) chemin(E.f, d.f, el.value); else if (d.reg) chemin(E, d.reg, el.value); else if (d.e) nEva(el); else if (d.s) S()[d.s] = el.value; else if ('q' in d) { const q = el.value.trim().toLowerCase(); document.querySelectorAll('.ban-c').forEach(c => { c.hidden = !c.dataset.nom.includes(q); }); return; }
  else if (d.mes) { const K = d.mes.split('|'), c = laSeance(), o = K[0][0] === 'B' ? ((c.s.mes ??= {})[K[0].slice(1)] ??= {}) : L(K[0] + '|' + K[1]); o[K.at(-1)] = el.value; const z = $('#m-' + K.slice(0, -1).join('-') + '-al'); if (z) z.textContent = alerteM(c.p, o); }
  else if (d.li) { const [i, k] = d.li.split('|'); if (k === 'adr' || el.value.trim()) E.lieux[i][k] = el.value; } else if (d.x) { const [b, i, k] = d.x.split('|'); L(b + '|' + i)[k] = el.value; }
  else if (d.m) { if (d.n) { const x = num(el.value), [a, b] = d.n.split(',').map(Number), ok = x >= a && x <= b; el.setAttribute('aria-invalid', !ok); if (!ok) return; chemin(pat(), d.m, x); } else if (d.m === 'd.naissance') { const a = el.value && el.value <= jour() ? ageDe(el.value) : -1; if (a < 5 || a > 110) return; pat().d.naissance = el.value; pat().age = a; } else if (d.m !== 'nom' || el.value.trim()) chemin(pat(), d.m, el.value); }
  else return; garder();
});
document.addEventListener('change', e => {
  const el = e.target, d = el.dataset;
  if ('ord' in d) return ajouterOrd(el);
  if (d.f === 'ob.t') { const m = el.value && mesures(pat(), el.value).at(-1); if (m) E.f.ob.dep = String(m.r.val).replace('.', ','); }
  if (d.rv) { if (d.rv === 'date' && !el.value) el.value = S().date; S()[d.rv] = el.value; trier(pat()); }
  else if (d.ouj) { const P = pat().plan, J = (P || E.f.pl).jours, av = MAQ.ouJour(J, d.ouj); if (P) avecRetour('Lieu changé, séances à venir comprises.', () => { (J.ou ??= {})[d.ouj] = el.value; pat().seances.forEach(s => { if (s.lieu === 'c' && !s.fait && s.date >= jour() && rangJ(s.date) === +d.ouj && s.ou === av) s.ou = el.value; }); }); else (J.ou ??= {})[d.ouj] = el.value; }
  else if (d.li) { /* affichage de l'itinéraire à jour */ }
  else if (d.o) { const x = num(el.value); if (x != null) pat().obj.find(o => o.id === +d.o).cur = x; } else if (d.acc) { const [i, j] = d.acc.split('|'); E.patients[i].acces[COLLEGUES[j]] = el.value; } else if (d.a2 === 'debut') { if (el.value) pat().plan.debut = lundi(el.value); } else if (!('r' in d)) return;
  garder(); const id = el.id; rendre(); $('#' + id)?.focus({ preventScroll: true });
});
document.addEventListener('pointerup', e => { if (e.target.dataset?.e && e.target.classList.contains('vide')) { nEva(e.target); garder(); } });
document.addEventListener('submit', e => e.preventDefault());

/* ---------- Navigation ---------- */
let avant = '';
function rendre() {
  const v = vue(), t = MAQ.tests; if (v.startsWith('p-') || v === 'accueil') E.role = v.startsWith('p-') ? 'patient' : 'praticien';
  if (v === 'echelles' && avant !== 'echelles') E.f.retour = avant; document.body.dataset.role = E.role; avant = v;
  if (t.gere(v)) t.rendre(); else { const x = $('.frise-s')?.scrollLeft; $('#main').innerHTML = (V[v] || V.accueil)(); courbes(); poserPhotos(); const f = $('.frise-s'), c = f?.querySelector('.on.we,.auj'); if (f) f.scrollLeft = x ?? (c ? c.offsetLeft - f.clientWidth / 2 : 0); $('.onglets [aria-current]')?.scrollIntoView({ block: 'nearest', inline: 'center' }); }
  garder();
}
MAQ.rendre = rendre; Object.assign(MAQ, { V, A, haut, btn, lien, esc, toast, pat, onglets, tuile, tag, champ, liste, puce, dl, pl, num, avecRetour, hautPt, erreur, aller, chemin, lieuS });
MAQ.demarrer = () => {
  addEventListener('hashchange', () => { MAQ.tests.oublier(); rendre(); scrollTo(0, 0); $('#main').focus({ preventScroll: true }); });
  const vp = $('#vue-photo'); vp.addEventListener('click', e => { if (e.target === vp || e.target.id === 'vp-fermer') vp.close(); else if (e.target.tagName === 'IMG') e.target.parentNode.classList.toggle('grand'); });
  MAQ.photos.purger(new Set(E.patients.flatMap(p => (p.ords || []).map(o => o.id))));
  let l = 0; const ro = new ResizeObserver(() => { const w = $('#main').clientWidth; if (w !== l) { l = w; courbes(); } }); ro.observe($('#main')); rendre();
};
}
