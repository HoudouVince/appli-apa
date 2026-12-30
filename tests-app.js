/* Appli APA – écrans du module Tests. Démonstration : les données restent dans ce navigateur. */
'use strict';
{
const C = window.CATALOGUE, Q = window.SF36, { nb } = APA, $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const CLE = 'apa-tests-demo-1', LIB = { alerte: 'À surveiller', bas: 'Fragile', moyen: 'Moyen', haut: 'Bon', info: 'Sans barème' };
const jour = () => { const d = new Date(); return [d.getFullYear(), d.getMonth() + 1, d.getDate()].map(x => String(x).padStart(2, '0')).join('-'); };
const dateFr = s => s.split('-').reverse().join('/');
const modele = () => ({ actif: 0, brouillons: {}, patients: [
  { nom: 'Jeanne (fictive)', age: 72, sexe: 'F', taille: 160, poids: 62, cat: ['senior'], hist: [
    { t: 'tm6', date: '2026-09-14', v: { d: '298', borg: '14' } }, { t: 'tm6', date: '2026-10-26', v: { d: '335', borg: '13' } }, { t: 'tm6', date: '2026-12-07', v: { d: '372', borg: '13' } },
    { t: 'tug', date: '2026-09-14', v: { t: '12,8' } }, { t: 'tug', date: '2026-12-07', v: { t: '10,1' } }, { t: 'assis-debout', date: '2026-09-14', v: { n: '8' } }, { t: 'assis-debout', date: '2026-12-07', v: { n: '11' } }] },
  { nom: 'Marc (fictif)', age: 45, sexe: 'H', taille: 178, poids: 84, cat: ['lombalgie'], hist: [
    { t: 'sorensen', date: '2026-10-05', v: { t: '48', arr: 'f' } }, { t: 'sorensen', date: '2026-11-30', v: { t: '86', arr: 'f' } }, { t: 'doigts-sol', date: '2026-10-05', v: { d: '24', lim: 'r' } }, { t: 'doigts-sol', date: '2026-11-30', v: { d: '15', lim: 'r' } }] },
  { nom: 'Lina (fictive)', age: 24, sexe: 'F', taille: 168, poids: 60, cat: ['sportif'], hist: [{ t: 'cooper', date: '2026-11-18', v: { d: '2450' } }] }] });

/* Exemple fictif de Jeanne : réponses aux 36 questions, dans l’ordre. */
const suite = s => Object.fromEntries([...s].map((c, i) => [i + 1, +c]));
const exempleSF = () => [['initial', '2026-09-14', '441121221223111212234354535433233424'], ['inter', '2026-10-26', '331221222233121222224244534543344334'], ['final', '2026-12-07', '321232322333221222223235623542444343']].map(([b, date, r], i) => ({ id: i + 1, b, date, r: suite(r) }));

const E = MAQ.E, garder = MAQ.garder;

const pat = () => E.patients[E.actif], cleB = t => E.actif + '|' + t.id;
const brouillon = t => E.brouillons[cleB(t)] ??= {};
const vue = () => location.hash.slice(1);
const test = () => C.LISTE.find(t => t.id === vue());
const profil = h => h?.p || pat();
const resultat = (t, h) => C.evaluer(t, h.v, profil(h)).res;
const passes = (t, serie) => pat().hist.map((h, i) => ({ h, i, r: h.t === t.id ? resultat(t, h) : null })).filter(x => x.r && !x.r.err && !ancienne(x.h) && (!t.serie || serie == null || t.serie(lu(t, x.h.v)) === serie)).sort((a, b) => a.h.date.localeCompare(b.h.date) || a.i - b.i);
const lu = (t, brut) => C.evaluer(t, brut, pat()).v;
/* Pompes saisies avant le 29/12/2026 dans une variante abandonnée : non comparables. */
const ancienne = h => h.t === 'pompes' && h.v.var != null && h.v.var !== (profil(h).sexe === 'H' ? 'p' : 'g');
const seuil = (t, v) => typeof t.seuil === 'function' ? t.seuil(v) : t.seuil;
const val = r => nb(r.val, r.dec || 0) + (r.unite ? ' ' + r.unite : '');
let annuler = null;

/* ---------- Barre du haut et ligne de profil, comme dans l'appli de la fleuriste ---------- */
const domaine = id => C.DOMAINES.find(d => d[0] === id);
const ligneP = p => `${p.sexe === 'H' ? 'Homme' : 'Femme'}, ${p.age} ans, ${p.taille} cm, ${nb(p.poids, p.poids % 1 ? 1 : 0)} kg`;
const catsP = p => p.cat.map(c => C.CATS.find(x => x[0] === c)[1]).join(', ');
function haut(titre, sous, vers, lib) {
  $('#tb-titre').textContent = titre; $('#tb-sous').textContent = sous;
  $('#tb-droite').innerHTML = vers == null ? '' : `<a class="btn small" href="#${vers || 'tests'}">← ${esc(vers ? lib : 'Tests')}</a>`;
}
const choixP = () => `<div class="filtres" role="group" aria-label="Profil"><span class="muet">Profil :</span>${E.patients.map((x, i) => `<button type="button" class="puce${i === E.actif ? ' on' : ''}" aria-pressed="${i === E.actif}" data-p="${i}">${esc(x.nom)}</button>`).join('')}</div>`;
const derniers = () => C.LISTE.map(t => ({ t, x: passes(t).at(-1) })).filter(o => o.x);
const etiquette = niv => `<span class="tag" style="--n:var(--n-${niv})">${LIB[niv]}</span>`;

function vueAccueil() {
  haut('🧪 Tests et évaluations', pat().nom, 'patient', 'Fiche');
  const p = pat(), d = derniers();
  $('#main').innerHTML = `<div class="accueil">
  <a class="jour" href="#suivi"><strong>${esc(p.nom)}</strong><span>${ligneP(p)}${p.cat.length ? ' · ' + catsP(p) : ''}</span>
  <span class="comptes">${d.length ? ['alerte', 'bas', 'moyen', 'haut', 'info'].map(k => [k, d.filter(o => o.x.r.niv === k).length]).filter(x => x[1]).map(([k, n]) => `<i style="--n:var(--n-${k})">${LIB[k]} : ${n}</i>`).join('') : '<i style="--n:var(--n-info)">Aucun test enregistré</i>'}</span><small>📋 Toucher pour voir les derniers résultats</small></a>
  ${choixP()}
  <nav class="tuiles" aria-label="Catégories de tests">${C.DOMAINES.map(([id, nom, ico], i) => { const l = C.duDomaine(nom).length; return `<a class="tuile h${i + 1}" href="#${id}"><span class="ico" aria-hidden="true">${ico}</span><b>${i + 1} · ${nom}</b><small>${l} test${l > 1 ? 's' : ''}</small></a>`; }).join('')}<a class="tuile large" href="#sf36"><span class="ico" aria-hidden="true">📝</span><b>Bilans · Questionnaire SF-36</b><small>${bilans().length ? esc(resumeBilans()) : 'Initial, intermédiaire, final'}</small></a></nav>
  <div class="ligne"><a class="btn" href="#tous">🔎 Tous les tests</a><a class="btn" href="#suivi">📋 Derniers résultats</a><a class="btn gris" href="#dossier">👤 Dossier</a></div></div>`;
}

/* ---------- Questionnaire SF-36 des bilans ---------- */
const bilans = () => pat().sf36.toSorted((a, b) => a.date.localeCompare(b.date) || a.id - b.id);
const nomB = b => Q.BILANS.find(x => x[0] === b)[1];
const resumeBilans = () => { const l = bilans(); return `${l.length} bilan${l.length > 1 ? 's' : ''}, le dernier le ${dateFr(l.at(-1).date)}`; };
const suivant = () => { const b = bilans().at(-1)?.b; return !b || b === 'final' ? 'initial' : 'inter'; };
const brSF = () => E.brouillons[E.actif + '|sf36'] ??= { b: suivant(), date: jour(), r: {} };
const vides = () => Q.QUESTIONS.filter(x => !brSF().r[x[0]]).map(x => x[0]);
const pt = x => x == null ? '–' : nb(x, 0);
const signe = d => (Math.round(d) > 0 ? '+' : Math.round(d) < 0 ? '−' : '') + nb(Math.abs(d), 0);
const sousP = () => `${pat().nom} · ${pat().sexe === 'H' ? 'Homme' : 'Femme'}, ${pat().age} ans`;
const creditSF = `<p class="pn">Questionnaire tiré du RAND 36-Item Health Survey 1.0, développé par RAND dans le cadre de la Medical Outcomes Study. Traduction française et adaptation faites pour cette appli : elles ne viennent pas de RAND et ne sont pas validées.</p>`;

function vueSF() {
  haut('📝 Bilans SF‑36', sousP(), '', 'Accueil');
  const l = bilans(), br = E.brouillons[E.actif + '|sf36'], faits = br ? Object.keys(br.r).length : 0;
  $('#main').innerHTML = `${choixP()}<div class="carte tete" style="--h:var(--h6)"><h2>Qualité de vie aux bilans</h2><p>36 questions sur la santé ressentie, à remplir au bilan initial, aux bilans intermédiaires et au bilan final. L’appli calcule huit scores de 0 à 100 : plus le score est haut, mieux la personne se sent.</p>
  <div class="ligne gauche"><a class="btn fort" href="#sf36-saisie">${faits ? `✏️ Reprendre (${faits} sur 36)` : '✏️ Remplir un questionnaire'}</a></div></div>
  <section class="carte" id="sf-comp"></section><section class="carte" id="sf-liste"></section>
  <section class="carte"><h3>Lire les scores</h3><ul class="pt"><li>Il n’y a pas de note globale : chaque score se lit séparément.</li><li>La comparaison part du dernier bilan initial. « Mieux » ou « Moins bien » s’affiche quand l’écart atteint le seuil indiqué, sinon « Stable ».</li><li>Ces seuils viennent d’un groupe d’experts sur la BPCO et d’une version voisine du questionnaire : ce sont des repères.</li><li>Aucune norme française par âge n’a pu être vérifiée. Les moyennes du tableau viennent de patients américains et ne servent pas à classer la personne.</li><li>Ce questionnaire ne pose pas de diagnostic. Si le moral paraît très bas, en parler avec la personne et l’orienter vers son médecin.</li></ul>
  <div class="scroll"><table class="tbl"><caption>Repères par score</caption><thead><tr><th scope="col">Score</th><th scope="col">Questions</th><th scope="col">Seuil de changement</th><th scope="col">Moyenne RAND (écart-type)</th></tr></thead><tbody>${Q.ECHELLES.map(e => `<tr><td>${e.nom}</td><td>${e.q.length}</td><td>${nb(e.seuil, e.seuil % 1 ? 1 : 0)} points</td><td>${nb(e.moy, 0)} (${nb(e.et, 0)})</td></tr>`).join('')}</tbody></table></div></section>
  <section class="carte"><h3>📚 Sources et droits</h3>${creditSF}<ul class="pt src">${Q.SOURCES.map(([t, u]) => `<li><a href="${u}" target="_blank" rel="noopener">${esc(t)}</a></li>`).join('')}</ul></section>`;
  vueSFbas();
}
function vueSFbas() {
  const l = bilans(), S = l.map(x => Q.scores(x.r)), der = l.length - 1;
  let dep = l.findLastIndex(x => x.b === 'initial'); if (dep < 0) dep = 0;
  const montre = l.map((x, i) => i).filter(i => i >= dep), comp = der > dep;
  $('#sf-comp').innerHTML = `<h3>${comp ? 'Comparaison des bilans' : 'Scores'}</h3>${l.length ? `<p class="pn">${comp ? `Évolution entre le ${nomB(l[dep].b).toLowerCase()} du ${dateFr(l[dep].date)} et le ${nomB(l[der].b).toLowerCase()} du ${dateFr(l[der].date)}.` : `${nomB(l[der].b)} du ${dateFr(l[der].date)}. L’évolution s’affichera au prochain bilan.`}</p>
  <div class="sf">${Q.ECHELLES.map(e => { const ev = comp && Q.evolution(e, S[dep][e.id].val, S[der][e.id].val); return `<div class="sf-e"><div class="sf-n"><b>${e.nom}</b><small>${e.aide}</small>${ev ? `<span class="tag" style="--n:var(--n-${ev.niv})">${ev.txt} (${signe(ev.d)})</span>` : ''}</div><div class="sf-b">${montre.map(i => { const x = S[i][e.id]; return `<div class="barre${i === der ? ' fin' : ''}"><span>${nomB(l[i].b).slice(6)} ${dateFr(l[i].date).slice(0, 5)}</span><i><u style="width:${x.val ?? 0}%"></u></i><b>${pt(x.val)}</b>${x.n < x.sur ? `<small>${x.n} réponse${x.n > 1 ? 's' : ''} sur ${x.sur}</small>` : ''}</div>`; }).join('')}</div></div>`; }).join('')}</div>
  ${l[der].r[2] ? `<p>Santé comparée à il y a un an, au dernier bilan : <b>${esc(Q.QUESTIONS[1][2][l[der].r[2] - 1].toLowerCase())}</b>.</p>` : ''}` : '<p>Aucun questionnaire enregistré pour ce profil.</p>'}`;
  $('#sf-liste').innerHTML = `<h3>Bilans enregistrés</h3>${l.length ? l.map(x => `<div class="sf-l"><b>${nomB(x.b)}</b><span>${dateFr(x.date)}, ${Object.keys(x.r).length} réponses sur 36</span><button type="button" class="suppr" data-sf-mod="${x.id}" aria-label="Modifier le ${nomB(x.b).toLowerCase()} du ${dateFr(x.date)}">Modifier</button><button type="button" class="suppr" data-sf-sup="${x.id}" aria-label="Supprimer le ${nomB(x.b).toLowerCase()} du ${dateFr(x.date)}">Supprimer</button></div>`).reverse().join('') : '<p>Aucun bilan.</p>'}
  ${annuler?.sf && annuler.pat === E.actif ? '<div class="annule"><span>Bilan supprimé.</span><button type="button" id="annuler" data-sf-annuler>Annuler</button></div>' : ''}`;
}
function vueSaisieSF() {
  const d = brSF();
  haut(d.id ? 'Modifier le bilan' : 'Remplir le SF‑36', sousP(), 'sf36', 'Bilans');
  $('#main').innerHTML = `${choixP()}<form id="sf-form" novalidate><div class="carte saisie"><h3>Quel bilan ?</h3><div class="chips" role="radiogroup" aria-label="Type de bilan">${Q.BILANS.map(([k, n]) => `<label class="chip"><input type="radio" name="sf-b" value="${k}"${d.b === k ? ' checked' : ''}><span>${n}</span></label>`).join('')}</div>
  <label class="sf-d">Date du bilan<input id="sf-date" type="date" value="${d.date}" max="${jour()}"></label><p class="pn">La personne répond selon son ressenti. Il n’y a ni bonne ni mauvaise réponse, et elle peut laisser une question vide.</p></div>
  ${Q.BLOCS.map(([t, c, qs]) => `<section class="carte"><h3>${t}</h3>${c ? `<p class="consigne">${c}</p>` : ''}${qs.map(([n, q, o]) => `<fieldset class="q" id="q${n}" tabindex="-1"><legend>${n}. ${esc(q)}</legend><div class="chips">${o.map((x, i) => `<label class="chip"><input type="radio" name="q${n}" value="${i + 1}"${d.r[n] === i + 1 ? ' checked' : ''}><span>${x}</span></label>`).join('')}</div></fieldset>`).join('')}</section>`).join('')}
  <div id="sf-prog"><progress max="36" aria-label="Questions répondues"></progress><span></span></div>
  <div class="carte saisie"><div id="sf-err" role="alert"></div><div class="act"><button type="button" class="btn fort" id="sf-enreg">💾 Enregistrer le bilan</button><button type="button" class="btn gris" id="sf-vider">${d.id ? 'Abandonner les changements' : 'Tout effacer'}</button></div>${creditSF}</div></form>`;
  progSF();
}
function progSF() { const n = 36 - vides().length; $('#sf-prog progress').value = n; $('#sf-prog span').textContent = `${n} sur 36`; }
function saisirSF(el) {
  const d = brSF();
  if (el.name === 'sf-b') d.b = el.value; else if (el.id === 'sf-date') d.date = el.value; else d.r[+el.name.slice(1)] = +el.value;
  $('#sf-err').innerHTML = ''; garder(); progSF();
}
function enregistrerSF(force) {
  const d = brSF(), v = vides(), err = $('#sf-err');
  if (!d.date || d.date > jour()) { err.innerHTML = '<p class="al">Choisir une date de bilan, au plus tard aujourd’hui.</p>'; $('#sf-date').focus(); return; }
  if (v.length === 36) { err.innerHTML = '<p class="al">Répondre à au moins une question avant d’enregistrer.</p>'; return; }
  if (v.length && !force) {
    err.innerHTML = `<p class="al">${v.length > 1 ? `${v.length} questions sont restées vides` : 'Une question est restée vide'}. Toucher un numéro pour y aller.</p><div class="chips">${v.map(n => `<button type="button" class="puce" data-q="${n}">${n}</button>`).join('')}</div><p>Les scores seront calculés avec les réponses données.</p><button type="button" class="btn" id="sf-force">Enregistrer quand même</button>`; return;
  }
  const h = pat().sf36, i = h.findIndex(x => x.id === d.id), x = { id: i < 0 ? Math.max(0, ...h.map(y => y.id)) + 1 : d.id, b: d.b, date: d.date, r: d.r };
  if (i < 0) h.push(x); else h[i] = x;
  delete E.brouillons[E.actif + '|sf36']; annuler = null; garder(); location.hash = 'sf36';
}
$('#main').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b || !vue().startsWith('sf36')) return;
  const D = b.dataset, h = pat().sf36, cle = E.actif + '|sf36';
  if (b.id === 'sf-enreg') enregistrerSF(); else if (b.id === 'sf-force') enregistrerSF(true);
  else if (b.id === 'sf-vider') { const ed = brSF().id; delete E.brouillons[cle]; garder(); if (ed) location.hash = 'sf36'; else { vueSaisieSF(); scrollTo(0, 0); } }
  else if (D.q) { const f = $('#q' + D.q); f.scrollIntoView({ block: 'center' }); f.querySelector('input').focus({ preventScroll: true }); }
  else if (D.sfMod) { E.brouillons[cle] = structuredClone(h.find(x => x.id === +D.sfMod)); garder(); location.hash = 'sf36-saisie'; }
  else if (D.sfSup) { const i = h.findIndex(x => x.id === +D.sfSup); if (E.brouillons[cle]?.id === +D.sfSup) delete E.brouillons[cle]; annuler = { sf: h.splice(i, 1)[0], pat: E.actif }; garder(); vueSF(); $('#annuler').focus(); }
  else if ('sfAnnuler' in D) { h.push(annuler.sf); annuler = null; garder(); vueSF(); }
});

const plat = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
let q = '';
function vueCat() {
  const d = domaine(vue());
  haut(d ? `${d[2]} ${d[1]}` : '🔎 Tous les tests', `${pat().nom} · ${pat().sexe === 'H' ? 'Homme' : 'Femme'}, ${pat().age} ans`, '', 'Accueil');
  $('#main').innerHTML = `${choixP()}<nav class="filtres" aria-label="Catégories"><a class="puce${d ? '' : ' on'}" href="#tous"${d ? '' : ' aria-current="page"'}>Tous ${C.LISTE.length}</a>${C.DOMAINES.map(x => `<a class="puce${x === d ? ' on' : ''}" href="#${x[0]}"${x === d ? ' aria-current="page"' : ''}>${x[2]} ${x[1]} ${C.duDomaine(x[1]).length}</a>`).join('')}</nav>
  <input id="cherche" type="search" aria-label="Chercher un test" placeholder="🔎 Chercher un test" autocomplete="off" value="${esc(q)}"><div id="cartes"></div>`;
  vueCartes();
}
function vueCartes() {
  const d = domaine(vue()), k = plat(q.trim()), l = (d ? C.duDomaine(d[1]) : C.LISTE).filter(t => !k || plat([t.nom, t.abr, t.dom, t.aussi || '', t.but].join(' ')).includes(k));
  $('#cartes').innerHTML = l.length ? l.map(t => {
    const x = passes(t).at(-1), i = C.DOMAINES.findIndex(y => y[1] === (d ? d[1] : t.dom)) + 1, autre = d && t.aussi ? (t.dom === d[1] ? t.aussi : t.dom) : '';
    return `<a class="carte-t" href="#${t.id}" style="--h:var(--h${i})"><b>${esc(t.nom)}</b><span>${esc(t.but)}</span>${autre ? `<small>Aussi dans ${esc(autre)}</small>` : ''}${x ? `<span class="der">${etiquette(x.r.niv)} ${esc(val(x.r))}, le ${dateFr(x.h.date)}</span>` : ''}</a>`; }).join('') : '<p class="carte">Aucun test ne correspond dans cette catégorie.</p>';
}

function vueSuivi() {
  haut('📋 Derniers résultats', `${pat().nom} · ${pat().sexe === 'H' ? 'Homme' : 'Femme'}, ${pat().age} ans`, '', 'Accueil');
  const d = derniers();
  const l = bilans(), sf = l.length ? `<section class="carte"><h3>📝 Questionnaire SF-36</h3><a class="rang deuxc" href="#sf36"><b>${nomB(l.at(-1).b)}</b><span>${resumeBilans()}. Voir les scores</span></a></section>` : '';
  $('#main').innerHTML = choixP() + sf + (d.length ? C.DOMAINES.map(([, nom, ico]) => { const l = d.filter(o => o.t.dom === nom); return l.length ? `<section class="carte"><h3>${ico} ${nom}</h3>${l.map(({ t, x }) => `<a class="rang" href="#${t.id}"><b>${esc(t.nom)}</b><span>${esc(val(x.r))}</span><span>${esc(x.r.titre)}</span>${etiquette(x.r.niv)}<small>${dateFr(x.h.date)}</small></a>`).join('')}</section>` : ''; }).join('') : '<p class="carte">Aucun test enregistré pour ce profil. Choisir un test depuis l’accueil.</p>');
}

function vueProfil() {
  haut('👤 Profil', 'Âge, sexe et catégories servent aux barèmes', '', 'Accueil');
  const p = pat();
  $('#main').innerHTML = `<div class="filtres" role="group" aria-label="Profil">${E.patients.map((x, i) => `<button type="button" class="puce${i === E.actif ? ' on' : ''}" aria-pressed="${i === E.actif}" data-p="${i}">${esc(x.nom)}</button>`).join('')}</div>
  <form id="p-form" class="carte"><h3>${esc(p.nom)}</h3><div class="champs">
  <label>Âge (ans)<input id="p-age" inputmode="numeric" value="${p.age}"></label>
  <label>Sexe (pour les barèmes)<select id="p-sexe"><option value="F"${p.sexe === 'F' ? ' selected' : ''}>Femme</option><option value="H"${p.sexe === 'H' ? ' selected' : ''}>Homme</option></select></label>
  <label>Taille (cm)<input id="p-taille" inputmode="numeric" value="${p.taille}"></label>
  <label>Poids (kg)<input id="p-poids" inputmode="decimal" value="${String(p.poids).replace('.', ',')}"></label></div>
  <fieldset><legend>Catégories</legend><div class="chips">${C.CATS.map(([k, l]) => `<label class="chip"><input type="checkbox" id="p-c-${k}" value="${k}"${p.cat.includes(k) ? ' checked' : ''}><span>${l}</span></label>`).join('')}</div></fieldset>
  <p id="p-err" role="alert"></p><p class="pn">Chaque changement est gardé aussitôt.</p></form>`;
}
function saisirProfil(el) {
  const p = pat();
  if (el.type === 'checkbox') p.cat = C.CATS.map(c => c[0]).filter(k => $('#p-c-' + k).checked);
  else if (el.id === 'p-sexe') p.sexe = el.value;
  else {
    const [k, a, b, n] = { 'p-age': ['age', 5, 110, 'L’âge'], 'p-taille': ['taille', 80, 230, 'La taille'], 'p-poids': ['poids', 15, 300, 'Le poids'] }[el.id], x = Number(el.value.replace(',', '.'));
    if (!x || x < a || x > b || (k !== 'poids' && x % 1)) { $('#p-err').textContent = `${n} doit être entre ${a} et ${b}. La dernière valeur correcte reste utilisée.`; return; }
    p[k] = x;
  }
  $('#p-err').textContent = ''; garder();
}

function champ(t, c, v) {
  const id = 'c-' + c.id;
  if (c.opts) return `<fieldset data-c="${c.id}"><legend>${esc(c.lib)}</legend><div class="chips">${c.opts.map(([k, l], i) => `<label class="chip"><input type="radio" name="${id}" id="${id}-${i}" value="${esc(k)}"${(v[c.id] ?? (c.v ? null : c.opts[0][0])) === k ? ' checked' : ''}><span>${esc(l)}${c.grp ? ` (${k})` : ''}</span></label>`).join('')}</div></fieldset>`;
  return `<div class="f" data-c="${c.id}"><label for="${id}">${esc(c.lib)}${c.opt ? ' <em>(facultatif)</em>' : ''}</label><div class="u"><input id="${id}" inputmode="${c.pas || c.min < 0 ? 'text' : 'numeric'}" autocomplete="off" value="${esc(v[c.id] ?? (c.def != null ? String(c.def).replace('.', ',') : ''))}"><span>${c.unite}</span></div><small hidden></small></div>`;
}
function vueTest() {
  const m = test(), v = brouillon(m), p = pat(), d = C.DOMAINES.find(x => x[1] === m.dom);
  haut(m.nom, `${p.nom} · ${p.sexe === 'H' ? 'Homme' : 'Femme'}, ${p.age} ans`, d[0], m.dom === 'Endurance cardiorespiratoire' ? 'Endurance' : m.dom === 'Force musculaire' ? 'Force' : m.dom);
  for (const c of m.champs) if (c.def != null && v[c.id] == null) v[c.id] = String(c.def).replace('.', ',');
  let grp = '';
  $('#main').innerHTML = `${choixP()}<div class="carte tete" style="--h:var(--h${C.DOMAINES.indexOf(d) + 1})"><h2>${esc(m.nom)}</h2><p>${esc(m.but)}</p><div class="meta"><span>${d[2]} ${esc(m.dom)}${m.aussi ? ' et ' + esc(m.aussi.toLowerCase()) : ''}</span><span>Effort : ${m.effort.toLowerCase()}</span><span>Barème : ${C.FIAB[m.fiab][0].toLowerCase()}</span></div>${m.note ? `<p class="note">${esc(m.note)}</p>` : ''}</div>
  <div class="deux"><section class="carte saisie"><h3>✏️ Résultats</h3><form id="saisie" novalidate>${m.champs.map(c => { const g = c.grp && c.grp !== grp ? `<h4>${grp = c.grp}</h4>` : ''; return g + champ(m, c, v); }).join('')}</form>
  <div id="res" aria-live="polite"></div>
  <div class="act"><label for="r-date">Date du test<input id="r-date" type="date" value="${jour()}" max="${jour()}"></label><button type="button" class="btn fort" id="enreg">💾 Enregistrer</button><button type="button" class="btn gris" id="vider">Effacer</button></div></section>
  <section class="carte"><h3>📋 Protocole</h3><ol>${m.etapes.map(x => `<li>${esc(x)}</li>`).join('')}</ol>
  <h4>Matériel</h4><ul class="pt">${m.materiel.map(x => `<li>${esc(x)}</li>`).join('')}</ul>
  <h4>Précautions</h4><ul class="pt stop">${m.prudence.map(x => `<li>${esc(x)}</li>`).join('')}</ul></section></div>
  <section class="carte" id="evol"></section><section class="carte" id="bareme"></section>
  <section class="carte"><h3>📚 Sources</h3><ul class="pt src">${m.src.map(s => `<li><a href="${esc(C.SOURCES[s][1])}" target="_blank" rel="noopener">${esc(C.SOURCES[s][0])}</a></li>`).join('')}</ul><p class="pn">${esc(C.FIAB[m.fiab][1])}</p></section>`;
  visibles(); vueRes(); vueBas();
}
const courant = () => test();
function visibles() { const t = courant(), vis = C.visibles(t, brouillon(t)); t.champs.forEach(c => { $(`[data-c="${c.id}"]`).hidden = !vis.includes(c); }); }

function vueRes() {
  const t = courant(), b = brouillon(t), e = C.evaluer(t, b, pat()), r = e.res;
  for (const c of t.champs) { const s = $(`[data-c="${c.id}"] small`); if (s) { const f = e.faux.includes(c); s.hidden = !f; s.textContent = f ? `Entre ${nb(c.min, c.min % 1 ? 1 : 0)} et ${nb(c.max)}${c.pas || c.unite ? '' : ', sans virgule'}` : ''; } }
  $('#enreg').disabled = !r || !!r.err;
  if (!r) { const n = e.manque.length; $('#res').innerHTML = `<div class="res" style="--n:var(--ligne)"><p>${e.faux.length ? 'Corriger la valeur signalée pour voir l’interprétation.' : t.champs.length > 12 ? `Encore ${n} ligne${n > 1 ? 's' : ''} à cocher.` : `À saisir : ${n > 3 ? n + ' valeurs' : e.manque.map(c => esc(c.lib.toLowerCase())).join(', ')}.`}</p></div>`; return; }
  if (r.err) { $('#res').innerHTML = `<div class="res" style="--n:var(--n-alerte)"><p class="t">Résultat non calculable</p><p>${esc(r.err)}</p></div>`; return; }
  const av = passes(t, t.serie?.(e.v)).at(-1), ev = av && APA.evolution(av.r.val, r.val, t.sens, seuil(t, e.v)), pops = pat().cat.map(c => t.pops[c]).filter(Boolean);
  $('#res').innerHTML = `<div class="res" style="--n:var(--n-${r.niv})"><div class="g"><b>${nb(r.val, r.dec || 0)}</b><span>${esc([r.unite, r.nom].filter(Boolean).join(' · '))}</span></div>
  ${r.niv === 'info' ? '' : `<div class="ech" role="img" aria-label="Niveau : ${LIB[r.niv]}">${['alerte', 'bas', 'moyen', 'haut'].map(k => `<i style="--c:var(--n-${k})"${k === r.niv ? ' class="on"' : ''}></i>`).join('')}</div>`}
  <p class="t">${esc(r.titre)}</p>${(r.alertes || []).map(x => `<p class="al">${esc(x)}</p>`).join('')}${r.lignes.map(x => `<p>${esc(x)}</p>`).join('')}<div id="pops"></div>
  ${ev ? `<p class="ev"><b>${esc(ev.txt)}</b> depuis le ${dateFr(av.h.date)} : ${ev.d > 0 ? '+' : ev.d < 0 ? '−' : ''}${nb(Math.abs(ev.d), r.dec || 0)} ${esc(r.unite)}.</p>` : ''}</div>`;
  vuePops();
}
function vuePops() { const d = $('#pops'); if (d) d.innerHTML = pat().cat.map(c => courant().pops[c]).filter(Boolean).map(x => `<p>${esc(x)}</p>`).join(''); }

function vueBas() {
  const t = courant(), p = pat();
  $('#bareme').innerHTML = `<h3>Barème</h3><div class="tabs">${t.tables.map(tb => `<div><div class="scroll"><table class="tbl"><caption>${esc(tb.titre)}</caption><thead><tr>${tb.cols.map(c => `<th scope="col">${esc(c)}</th>`).join('')}</tr></thead><tbody>${tb.rows.map(r => {
    const moi = (r.a || r.cat) && (!r.s || r.s === p.sexe) && (!r.a || (p.age >= r.a[0] && p.age <= r.a[1])) && (!r.cat || p.cat.includes(r.cat));
    return `<tr${moi ? ' class="moi"' : ''}>${r.c.map(c => `<td>${esc(c)}</td>`).join('')}</tr>`; }).join('')}</tbody></table></div>${tb.note ? `<p class="pn">${esc(tb.note)}</p>` : ''}</div>`).join('')}</div>`;
  vueEvol();
}
function vueEvol() {
  const t = courant(), e = C.evaluer(t, brouillon(t), pat()), s = t.serie ? t.serie({ ...lu(t, brouillon(t)) }) : null, h = passes(t, s), sc = seuil(t, e.v);
  const nomS = t.serie ? t.champs.find(c => c.opts)?.opts.find(o => o[0] === s)?.[1] : '';
  $('#evol').innerHTML = `<h3>Évolution${nomS ? ` : ${esc(nomS.toLowerCase())}` : ''}</h3>${h.length ? `${h.length > 1 ? '<svg id="courbe" role="img" aria-label="Courbe des résultats dans le temps"></svg>' : ''}<div class="scroll"><table class="tbl"><thead><tr><th scope="col">Date</th><th scope="col">Résultat</th><th scope="col">Interprétation</th><th></th></tr></thead><tbody>${h.map(x => `<tr><td>${dateFr(x.h.date)}</td><td>${esc(val(x.r))}</td><td>${esc(x.r.titre)}</td><td><button type="button" class="suppr" data-i="${x.i}" aria-label="Supprimer le résultat du ${dateFr(x.h.date)}">Supprimer</button></td></tr>`).reverse().join('')}</tbody></table></div>` : '<p>Aucun résultat enregistré pour ce test.</p>'}
  ${annuler?.t === t.id && annuler.pat === E.actif ? '<div class="annule"><span>Résultat supprimé.</span><button type="button" id="annuler">Annuler</button></div>' : ''}
  ${t.seuilTxt && (sc != null) ? `<p class="pn">Un changement compte à partir de ${esc(t.seuilTxt)}.</p>` : ''}`;
  dessiner(h, t);
}
function dessiner(h, t) {
  const svg = $('#courbe'); if (!svg) return;
  const W = svg.clientWidth, H = 220, g = 34, vals = h.map(x => x.r.val), j = h.map(x => Date.parse(x.h.date + 'T12:00')), a = Math.min(...vals), b = Math.max(...vals), m = (b - a) * .25 || Math.abs(b) * .1 || 1;
  const X = i => g + (j.at(-1) === j[0] ? i / (h.length - 1) : (j[i] - j[0]) / (j.at(-1) - j[0])) * (W - 2 * g), Y = v => H - 38 - (v - a + m) / (b - a + 2 * m) * (H - 74);
  svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
  let dx = -99;
  svg.innerHTML = `<line x1="0" x2="${W}" y1="${H - 26}" y2="${H - 26}" stroke="var(--ligne)"/><polyline points="${h.map((x, i) => X(i) + ',' + Y(x.r.val)).join(' ')}" fill="none" stroke="var(--vert)" stroke-width="4" stroke-linejoin="round"/>` + h.map((x, i) => {
    const place = X(i) - dx > 62; if (place) dx = X(i);
    return `<circle cx="${X(i)}" cy="${Y(x.r.val)}" r="8" fill="var(--n-${x.r.niv})" stroke="var(--bg)" stroke-width="3"/>` + (place ? `<text x="${X(i)}" y="${Y(x.r.val) - 16}" text-anchor="middle">${nb(x.r.val, x.r.dec || 0)}</text><text x="${X(i)}" y="${H - 7}" text-anchor="middle">${dateFr(x.h.date).slice(0, 5)}</text>` : '');
  }).join('');
}
const saisir = e => {
  const t = courant();
  const c = e.target.closest('[data-c]').dataset.c; brouillon(t)[c] = e.target.value; garder();
  if (e.target.type === 'radio') { visibles(); vueEvol(); }
  vueRes();
};
$('#main').addEventListener('click', e => {
  const t = courant(), id = e.target.id; if (!t) return;
  if (id === 'enreg') {
    const p = pat(), date = $('#r-date').value; if (!date || date > jour()) { $('#r-date').focus(); return; }
    const vis = C.visibles(t, brouillon(t)).map(c => c.id);
    p.hist.push({ t: t.id, date, v: Object.fromEntries(Object.entries(brouillon(t)).filter(([k]) => vis.includes(k))), p: { age: p.age, sexe: p.sexe, taille: p.taille, poids: p.poids, cat: [...p.cat] } });
    const garde = Object.fromEntries(t.champs.filter(c => c.opts && !c.v).map(c => [c.id, brouillon(t)[c.id]]).filter(x => x[1] != null));
    E.brouillons[cleB(t)] = garde; annuler = null; garder(); vueTest();
    $('#res').innerHTML = '<div class="res" style="--n:var(--n-moyen)"><p class="t">Résultat enregistré</p><p>Il figure dans l’évolution, plus bas.</p></div>';
  } else if (id === 'vider') { E.brouillons[cleB(t)] = {}; garder(); vueTest(); }
  else if (e.target.dataset.i) { const i = +e.target.dataset.i; annuler = { t: t.id, pat: E.actif, h: pat().hist.splice(i, 1)[0], i }; garder(); vueEvol(); vueRes(); $('#annuler')?.focus(); }
  else if (id === 'annuler') { pat().hist.splice(annuler.i, 0, annuler.h); annuler = null; garder(); vueEvol(); vueRes(); }
});
$('#main').addEventListener('submit', e => e.preventDefault());
$('#main').addEventListener('input', e => {
  if (e.target.id === 'cherche') { q = e.target.value; vueCartes(); }
  else if (e.target.closest('#p-form')) saisirProfil(e.target);
  else if (e.target.closest('#saisie')) saisir(e);
  else if (e.target.closest('#sf-form')) saisirSF(e.target);
});
$('#main').addEventListener('click', e => {
  const b = e.target.closest('[data-p]'); if (!b) return;
  E.actif = +b.dataset.p; annuler = null; garder(); MAQ.rendre(); $(`[data-p="${E.actif}"]`).focus();
});

function rendre() {
  const v = vue();
  if (test()) vueTest(); else if (domaine(v) || v === 'tous') vueCat(); else if (v === 'suivi') vueSuivi(); else if (v === 'sf36') vueSF(); else if (v === 'sf36-saisie') vueSaisieSF(); else if (v === 'profil') vueProfil(); else vueAccueil();
}
MAQ.tests = { gere: v => v === 'tests' || v === 'tous' || v === 'suivi' || v === 'sf36' || v === 'sf36-saisie' || !!domaine(v) || !!test(), rendre, oublier() { annuler = null; q = ''; } };
const ro = new ResizeObserver(() => { const t = courant(); if (t && $('#courbe')) dessiner(passes(t, t.serie ? t.serie(lu(t, brouillon(t))) : null), t); });
ro.observe($('#main'));

}
