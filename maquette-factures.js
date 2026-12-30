/* Maquette APA – facturation des patients suivis en libéral. Les patients de l'hôpital ou du centre ne sont pas facturés ici.
   Émetteur, tarifs et TVA fictifs, à régler. Une facture validée ne se modifie plus : elle s'annule par un avoir.
   Aucune maladie n'apparaît sur la facture. */
'use strict';
{
const { E, V, A, dates: { jour, plus, ecart }, haut, btn, lien, esc, toast, pat, onglets, tag, champ, liste, puce, dl, pl, num, avecRetour, hautPt, erreur, aller } = MAQ;
const r2 = x => Math.round(x * 100) / 100, eur = x => x.toLocaleString('fr-FR', { style: 'currency', currency: 'EUR' });
const TVA = {
  franchise: ['Franchise en base, pas de TVA', 'TVA non applicable, art. 293 B du code général des impôts'],
  soins: ['Exonérée : APA prescrite par un médecin', 'Exonération de TVA, art. 261, 4, 1° du code général des impôts'],
  20: ['TVA à 20 %, comprise dans le prix', '']
};
const MODES = ['Carte', 'Virement', 'Espèces', 'Chèque'];
const cleOu = o => o === 'cab' || o === 'dom' || E.lieux.some(l => l.id === o) ? o : 'cab';
const tarif = o => num(E.fac.tarifs[cleOu(o)] ?? E.fac.tarifs.cab) || 0;
const lib = p => p.mode !== 'hop', toutes = () => E.patients.flatMap((p, i) => (p.factures || []).map(f => ({ p, i, f })));
const aFacturer = p => p.seances.filter(s => s.lieu === 'c' && s.fait && !s.fac);
const total = l => r2(l.reduce((a, x) => a + x.pu, 0));
const numero = date => { const a = date.slice(0, 4), n = toutes().filter(x => x.f.num.startsWith('F' + a)).reduce((m, x) => Math.max(m, +x.f.num.slice(6)), 0); return `F${a}-${String(n + 1).padStart(4, '0')}`; };
const libelle = s => `Séance d’activité physique adaptée ${s.ou === 'dom' ? 'à domicile' : s.ou === 'cab' ? 'au cabinet' : '(' + MAQ.lieuDe(E, s.ou).nom + ')'}`;
/* Tout est recopié : une facture garde son contenu même si le dossier ou les tarifs changent ensuite. */
function preparer(p, S, date) {
  const f = E.fac, l = S.map(s => ({ s: s.id, date: s.date, lib: libelle(s), pu: tarif(s.ou) })), ttc = total(l), ht = f.tva === '20' ? r2(ttc / 1.2) : ttc;
  return { type: 'facture', num: '', date, client: { nom: p.nom, adr: p.d.adresse || '' }, de: { nom: f.nom, adr: f.adr, siren: f.siren, bas: f.bas }, presc: p.d.ordDate || '', l, ht, tva: r2(ttc - ht), ttc, mention: TVA[f.tva][1], paye: null };
}
function emettre(p, f) { f.num = numero(f.date); (p.factures ??= []).push(f); const ids = new Set(f.l.map(x => x.s)); p.seances.forEach(s => { if (ids.has(s.id)) s.fac = f.num; }); return f; }
const etat = f => f.type === 'avoir' ? tag('info', 'Avoir') : f.avoir ? tag('info', 'Annulée') : f.paye ? tag('haut', '✓ Payée') : ecart(f.date, jour()) > 30 ? tag('alerte', 'En retard') : tag('bas', 'À payer');
const attente = () => toutes().filter(({ f }) => f.type === 'facture' && !f.paye && !f.avoir);
MAQ.partagees = p => (p.factures || []).filter(f => f.partage);
MAQ.resumeFact = () => { const n = E.patients.filter(lib).reduce((a, p) => a + aFacturer(p).length, 0), a = attente().length; return n || a ? [n && `${pl(n, 'séance')} à facturer`, a && `${pl(a, 'facture')} à encaisser`].filter(Boolean).join(', ') : 'Tout est à jour'; };

/* ---------- Réglages et exemples ---------- */
const initier = () => {
  E.fac ??= { nom: 'Thaïs Exemple EI (fictif)', adr: '1 rue de l’Exemple, 44000 Nantes', siren: '000 000 000', tva: 'franchise', tarifs: { cab: '45', centre: '45', dom: '55' }, bas: 'Paiement à réception de la facture. Escompte pour paiement anticipé : néant.' };
  if (!E.majF) { E.majF = 1;
    for (const p of E.patients) if (p.nom === 'Marc (fictif)') p.mode ??= 'hop';
    const p = E.patients.find(x => x.nom === 'Jeanne (fictive)'), m0 = jour().slice(0, 7);
    if (p && !p.factures) { const S = aFacturer(p).filter(s => s.date.slice(0, 7) < m0), mois = [...new Set(S.map(s => s.date.slice(0, 7)))];
      mois.forEach((m, i) => { const l = S.filter(s => s.date.startsWith(m)), f = emettre(p, preparer(p, l, l.at(-1).date)); f.partage = f.date; if (i < mois.length - 1) f.paye = { date: plus(f.date, 4), mode: 'Virement' }; }); }
  }
  for (const p of E.patients) { p.mode ??= 'lib'; p.factures ??= []; }
};
/* Les données peuvent être remplacées (exemples remis, retour arrière) : on complète à chaque affichage. */
initier(); const avant = f => (...a) => { initier(); return f(...a); };
for (const v of ['accueil', 'p-accueil']) V[v] = avant(V[v]);

/* ---------- Facture à l'écran ---------- */
const papier = f => `<article class="papier"><div class="pa-h"><div><b>${esc(f.de.nom)}</b><br>${esc(f.de.adr)}<br>SIREN ${esc(f.de.siren)}</div><div><small>${f.type === 'avoir' ? 'Avoir pour' : 'Facturé à'}</small><br><b>${esc(f.client.nom)}</b><br>${esc(f.client.adr) || '<i>Adresse à compléter dans le dossier</i>'}</div></div>
  <h2>${f.type === 'avoir' ? 'Avoir' : 'Facture'} ${f.num ? 'n° ' + f.num : '(aperçu)'}</h2><p>Date : ${dl(f.date)}${f.ref ? `<br>Annule la facture n° ${f.ref}` : ''}${f.presc ? `<br>Sur prescription médicale du ${dl(f.presc)}` : ''}</p>
  <table class="tbl"><thead><tr><th scope="col">Date</th><th scope="col">Prestation</th><th scope="col">Prix</th></tr></thead><tbody>${f.l.map(x => `<tr><td>${dl(x.date)}</td><td>${esc(x.lib)}</td><td>${eur(x.pu)}</td></tr>`).join('')}</tbody></table>
  <div class="pa-t">${f.tva ? `<p>Total HT <b>${eur(f.ht)}</b></p><p>TVA 20 % <b>${eur(f.tva)}</b></p>` : ''}<p class="gros">Total${f.tva ? ' TTC' : ''} <b>${eur(f.ttc)}</b></p></div>${f.mention ? `<p>${esc(f.mention)}</p>` : ''}${f.type === 'avoir' ? '' : `<p>${esc(f.de.bas)}</p>`}${f.paye ? `<p><b>Payée le ${dl(f.paye.date)}, ${f.paye.mode.toLowerCase()}.</b></p>` : ''}</article>`;
const ligneF = ({ i, f }, qui, pt) => btn(pt ? 'pVoirF' : 'voirF', i + '|' + f.num, `<b>${f.num}</b><span>${qui ? esc(E.patients[i].nom) + ' · ' : ''}${dl(f.date)} · ${eur(f.ttc)}</span><span>${etat(f)}</span>`, 'rs');
const prov = '<p class="prov">🧩 <span><b>Exemple provisoire.</b> Nom, SIREN, tarifs et TVA sont fictifs. Le régime de TVA et les mentions sont à valider avec un comptable.</span></p>';

V.facturation = () => { initier(); haut('🧾 Facturation', 'Patients suivis en libéral', 'accueil', 'Accueil'); const L = E.patients.map((p, i) => ({ p, i })), P = L.filter(x => lib(x.p)), H = L.filter(x => !lib(x.p)), a = attente(), an = jour().slice(0, 4), enc = r2(toutes().filter(({ f }) => f.paye && !f.avoir && f.paye.date.startsWith(an)).reduce((t, { f }) => t + f.ttc, 0)), S = P.flatMap(x => aFacturer(x.p)), F = toutes().sort((x, y) => y.f.num.localeCompare(x.f.num)), q = E.f.fq || '';
  const G = F.filter(({ f }) => !q || (q === 'attente' ? f.type === 'facture' && !f.paye && !f.avoir : f.paye && !f.avoir));
  return `${prov}<div class="chif eur"><div><b>${eur(r2(S.reduce((t, s) => t + tarif(s.ou), 0)))}</b><span>à facturer, ${pl(S.length, 'séance')}</span></div><div><b>${eur(r2(a.reduce((t, { f }) => t + f.ttc, 0)))}</b><span>en attente de paiement, ${pl(a.length, 'facture')}</span></div><div><b>${eur(enc)}</b><span>encaissé en ${an}</span></div></div>
  <section class="carte"><h3>Séances à facturer</h3>${P.map(({ p, i }) => { const n = aFacturer(p).length; return `<div class="fa-l"><span><b>${esc(p.nom)}</b><br>${n ? `${pl(n, 'séance')}, ${eur(r2(aFacturer(p).reduce((t, s) => t + tarif(s.ou), 0)))}` : 'Rien à facturer'}</span>${btn('facturesDe', i, n ? '🧾 Préparer la facture' : 'Voir ses factures', 'btn small' + (n ? ' fort' : ''))}</div>`; }).join('') || '<p>Aucun patient en libéral.</p>'}${H.length ? `<p class="pn">Suivis par l’hôpital ou le centre, non facturés ici : ${H.map(x => esc(x.p.nom)).join(', ')}.</p>` : ''}</section>
  <section class="carte"><h3>Factures</h3><div class="filtres">${puce('fq', '', 'Toutes', !q)}${puce('fq', 'attente', 'À payer', q === 'attente')}${puce('fq', 'payees', 'Payées', q === 'payees')}</div>${G.map(x => ligneF(x, true)).join('') || '<p>Aucune facture.</p>'}</section>
  <details class="carte" id="fa-reg"><summary>⚙️ Mes informations, tarifs et TVA</summary><div class="champs esp">${champ('data-reg="fac.nom" id="fr-nom"', 'Nom de la facture (avec « EI » si besoin)', 't', E.fac.nom)}${champ('data-reg="fac.adr" id="fr-adr"', 'Adresse professionnelle', 't', E.fac.adr)}${champ('data-reg="fac.siren" id="fr-siren"', 'SIREN', 't', E.fac.siren)}${liste('data-reg="fac.tva" id="fr-tva"', 'TVA', Object.entries(TVA).map(([k, v]) => [k, v[0]]), E.fac.tva)}${[...E.lieux, MAQ.DOM].map(l => champ(`data-reg="fac.tarifs.${l.id}" id="fr-t-${l.id}"`, `Séance, ${l.id === 'dom' ? 'à domicile' : esc(l.nom.toLowerCase())} (€)`, 'n', E.fac.tarifs[l.id] ?? E.fac.tarifs.cab)).join('')}${champ('data-reg="fac.bas" id="fr-bas"', 'Conditions de paiement', 'z', E.fac.bas)}</div><p class="pn">Un changement vaut pour les prochaines factures. L’exonération suppose une activité prescrite et un diplôme reconnu : à vérifier avec un comptable.</p></details>`; };

V.factures = () => { initier(); const p = pat(), o = onglets('factures'), mode = `<section class="carte"><h3>Qui prend en charge les séances ?</h3><div class="chips">${puce('modeP', 'lib', 'Suivi en libéral, facturé ici', lib(p))}${puce('modeP', 'hop', 'Hôpital ou centre, non facturé ici', !lib(p))}</div></section>`, F = p.factures.map(f => ({ p, i: E.actif, f })).reverse(), S = aFacturer(p), ex = E.f.exc || [], n = S.filter(s => !ex.includes(s.id));
  const liF = F.length ? `<section class="carte"><h3>Ses factures</h3>${F.map(x => ligneF(x)).join('')}</section>` : '';
  if (!lib(p)) return `${o}${mode}<p class="carte">Ces séances ne sont pas facturées dans l’appli.</p>${liF}`;
  return `${o}${mode}<section class="carte"><h3>Séances faites, à facturer</h3>${S.length ? `<p>Toucher une séance pour la retirer de la facture ou la remettre.</p><div class="chips">${S.map(s => puce('facS', s.id, `${dl(s.date)} · ${MAQ.lieuS(s)} · ${eur(tarif(s.ou))}`, !ex.includes(s.id))).join('')}</div><p class="gros">Total : <b>${eur(r2(n.reduce((t, s) => t + tarif(s.ou), 0)))}</b></p><p id="err" class="err" role="alert"></p>${btn('facApercu', '', '🧾 Voir l’aperçu de la facture', 'btn fort')}` : '<p>Rien à facturer. Une séance avec le praticien apparaît ici dès qu’elle est terminée.</p>'}</section>${liF}<div class="ligne">${lien('facturation', '🧾 Toute la facturation')}</div>`; };

const courante = () => (pat().factures || []).find(f => f.num === E.f.fa), brouillon = () => { const p = pat(), ex = E.f.exc || []; return preparer(p, aFacturer(p).filter(s => !ex.includes(s.id)), jour()); };
V.facture = () => { initier(); const p = pat(); if (E.f.fa === 'br') { const b = brouillon(); if (!b.l.length) return V.factures(); haut('🧾 Aperçu', p.nom, 'factures', 'Factures'); return `${papier(b)}<section class="carte">${E.fac.tva === 'soins' && !b.presc ? '<p class="alerte" style="--n:var(--n-bas)"><b aria-hidden="true">⚠️</b><span>Aucune date d’ordonnance dans le dossier. L’exonération suppose une prescription.</span></p>' : ''}<p>Une fois validée, la facture reçoit son numéro et ne se modifie plus. Elle s’annule par un avoir.</p><div class="ligne gauche">${btn('facValider', '', '✓ Valider la facture', 'btn fort')}${lien('factures', 'Revenir')}</div></section>`; }
  const f = courante(); if (!f) return V.factures(); haut(`🧾 ${f.num}`, p.nom, 'factures', 'Factures');
  return `<p>${etat(f)}${f.partage ? ' ' + tag('info', `Envoyée le ${dl(f.partage)}`) : ''}</p>${papier(f)}<section class="carte"><div class="ligne gauche">${btn('pdfF', f.num, '⬇️ Enregistrer le PDF', 'btn')}${f.partage ? '' : btn('partagerF', f.num, '📤 Envoyer dans l’espace patient', 'btn fort')}</div>
  ${f.type === 'facture' && !f.avoir ? `${f.paye ? btn('payerF', '', 'Annuler le paiement', 'suppr') : `<fieldset class="esp"><legend>Paiement reçu aujourd’hui</legend><div class="chips">${MODES.map(m => btn('payerF', m, m, 'puce')).join('')}</div></fieldset>`}<div class="esp">${btn('avoirF', f.num, 'Annuler la facture par un avoir', 'suppr')}</div>` : f.avoir ? `<p>Annulée par l’avoir ${f.avoir}. Ses séances peuvent être facturées à nouveau.</p>` : ''}</section>`; };

/* ---------- Espace patient ---------- */
V['p-factures'] = () => { initier(); const p = pat(); hautPt('🧾 Mes factures'); const F = MAQ.partagees(p).map(f => ({ p, i: E.actif, f })).reverse(); return `<section class="carte"><h3>Factures reçues</h3>${F.map(x => ligneF(x, false, true)).join('') || '<p>Aucune facture.</p>'}</section><section class="carte"><h3>Et ma mutuelle ?</h3><p>Certaines mutuelles remboursent une partie des séances d’activité physique adaptée. Cela dépend du contrat : demandez à la vôtre ce qu’elle prend en charge et les papiers à fournir.</p><p>Elle demande souvent la facture et l’ordonnance du médecin. Ouvrez une facture pour obtenir les deux dans un seul PDF, à lui transmettre vous-même.</p></section>`; };
V['p-facture'] = () => { const p = pat(), f = MAQ.partagees(p).find(x => x.num === E.f.fa); if (!f) return V['p-factures'](); haut(`🧾 ${f.num}`, p.nom, 'p-factures', 'Mes factures'); const n = p.ords?.length || 0;
  return `<p>${etat(f)}</p>${papier(f)}<section class="carte"><div class="ligne gauche">${btn('pdfF', f.num, '⬇️ Enregistrer la facture', 'btn')}${n && f.type === 'facture' && !f.avoir ? btn('pdfM', f.num, '⬇️ Facture et ordonnance pour ma mutuelle', 'btn fort') : ''}</div>${n ? '<p class="pn">L’ordonnance peut indiquer votre maladie. C’est vous qui choisissez de la transmettre.</p>' : '<p class="pn">Votre ordonnance n’est pas dans l’appli : joignez-la vous-même si votre mutuelle la demande.</p>'}</section>`; };

/* ---------- PDF, fabriqué sur l'appareil ---------- */
const charger = () => window.PDFLib ? Promise.resolve() : new Promise((ok, non) => { const s = document.createElement('script'); s.src = 'lib/pdf-lib.min.js'; s.onload = ok; s.onerror = () => non(new Error('pdf')); document.head.append(s); });
MAQ.pdf = async (f, ords = []) => {
  await charger(); const { PDFDocument, StandardFonts, rgb } = window.PDFLib, doc = await PDFDocument.create(), N = await doc.embedFont(StandardFonts.Helvetica), G = await doc.embedFont(StandardFonts.HelveticaBold), ok = new Set(N.getCharacterSet());
  const net = t => [...String(t).replace(/[\u202f\u00a0]/g, ' ')].filter(c => ok.has(c.codePointAt(0))).join('').trim(), vert = rgb(.055, .486, .482), gris = rgb(.75, .8, .82); let pg, y;
  const page = () => { pg = doc.addPage([595, 842]); y = 790; }, ec = (t, x, o = {}) => { const s = o.s || 10, F = o.g ? G : N, u = net(t); pg.drawText(u, { x: o.d ? x - F.widthOfTextAtSize(u, s) : x, y: o.y ?? y, size: s, font: F, color: o.c || rgb(.07, .2, .29) }); };
  const coupe = (t, l, s = 10) => { const r = ['']; for (const m of net(t).split(/\s+/)) { const e = (r.at(-1) + ' ' + m).trim(); if (N.widthOfTextAtSize(e, s) > l && r.at(-1)) r.push(m); else r[r.length - 1] = e; } return r; }, para = (t, x, l) => coupe(t, l).forEach(u => { ec(u, x); y -= 14; });
  page(); doc.setTitle(`${f.type === 'avoir' ? 'Avoir' : 'Facture'} ${f.num}`); doc.setLanguage('fr-FR');
  ec(f.de.nom, 50, { g: 1, s: 12 }); y -= 16; para(f.de.adr, 50, 230); para('SIREN ' + f.de.siren, 50, 230); const y1 = y; y = 790; ec(f.type === 'avoir' ? 'Avoir pour' : 'Facturé à', 330, { s: 9 }); y -= 15; ec(f.client.nom, 330, { g: 1, s: 12 }); y -= 16; para(f.client.adr, 330, 215); y = Math.min(y, y1) - 30;
  ec(`${f.type === 'avoir' ? 'Avoir' : 'Facture'} n° ${f.num}`, 50, { g: 1, s: 18, c: vert }); y -= 22; ec('Date : ' + dl(f.date), 50); y -= 14; if (f.ref) { ec('Annule la facture n° ' + f.ref, 50); y -= 14; } if (f.presc) { ec('Sur prescription médicale du ' + dl(f.presc), 50); y -= 14; } y -= 14;
  const tete = () => { ec('Date', 50, { g: 1 }); ec('Prestation', 130, { g: 1 }); ec('Prix', 545, { g: 1, d: 1 }); y -= 6; pg.drawLine({ start: { x: 50, y }, end: { x: 545, y }, thickness: 1.2, color: vert }); y -= 15; }; tete();
  for (const x of f.l) { const c = coupe(x.lib, 330); if (y - 14 * c.length < 60) { page(); tete(); } ec(dl(x.date), 50); ec(eur(x.pu), 545, { d: 1 }); c.forEach(u => { ec(u, 130); y -= 14; }); y += 8; pg.drawLine({ start: { x: 50, y }, end: { x: 545, y }, thickness: .5, color: gris }); y -= 15; }
  if (y < 190) page(); y -= 6; const T = (l, v, g) => { ec(l, 400, { g, s: g ? 13 : 10 }); ec(v, 545, { g, d: 1, s: g ? 13 : 10 }); y -= g ? 24 : 15; }; if (f.tva) { T('Total HT', eur(f.ht)); T('TVA 20 %', eur(f.tva)); y -= 4; } T(f.tva ? 'Total TTC' : 'Total', eur(f.ttc), 1);
  if (f.mention) para(f.mention, 50, 495); if (f.type !== 'avoir') para(f.de.bas, 50, 495); if (f.paye) ec(`Payée le ${dl(f.paye.date)}, ${f.paye.mode.toLowerCase()}.`, 50, { g: 1 });
  for (const src of ords) { const im = await doc.embedJpg(src), q = doc.addPage([595, 842]), k = Math.min(535 / im.width, 782 / im.height); q.drawImage(im, { x: (595 - im.width * k) / 2, y: (842 - im.height * k) / 2, width: im.width * k, height: im.height * k }); }
  return doc.save();
};
async function enregistrer(nom, faire) {
  toast('Préparation du PDF…'); let data; try { data = await faire(); } catch { return toast('Le PDF n’a pas pu être créé.'); }
  if (window.claude?.use) { const d = await window.claude.use('downloads'); if (!d) return toast('L’enregistrement n’est pas possible dans cet affichage.'); try { await d.save({ filename: nom, data }); toast('PDF enregistré.'); } catch (e) { toast(e?.code === 'declined' ? 'Enregistrement annulé.' : 'Le PDF n’a pas pu être enregistré ici. Essayer depuis un ordinateur.'); } return; }
  /* iPhone, appli installée : la feuille de partage permet d'enregistrer dans Fichiers, d'imprimer ou d'envoyer. */
  const pdf = new File([data], nom, { type: 'application/pdf' }); if (navigator.standalone && navigator.canShare?.({ files: [pdf] })) { try { await navigator.share({ files: [pdf] }); return toast('PDF prêt.'); } catch (e) { if (e.name === 'AbortError') return toast('Enregistrement annulé.'); } }
  const u = URL.createObjectURL(new Blob([data], { type: 'application/pdf' })), a = document.createElement('a'); a.href = u; a.download = nom; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 6e4); toast('PDF enregistré.');
}
const parNum = n => pat().factures.find(f => f.num === n);
Object.assign(A, {
  fq(v) { E.f.fq = v; }, modeP(v) { pat().mode = v; }, facturesDe(v) { E.actif = +v; E.f.exc = []; return aller('factures'); },
  facS(v) { const l = E.f.exc ||= [], i = l.indexOf(+v); if (i < 0) l.push(+v); else l.splice(i, 1); },
  facApercu() { if (!brouillon().l.length) return erreur('Garder au moins une séance.') ?? true; if (!pat().d.adresse?.trim()) return erreur('Ajouter d’abord l’adresse de la personne dans son dossier : elle est obligatoire sur la facture.') ?? true; if (!(brouillon().ttc > 0)) return erreur('Vérifier les tarifs dans les réglages de facturation.') ?? true; E.f.fa = 'br'; return aller('facture'); },
  facValider() { const f = emettre(pat(), brouillon()); E.f.fa = f.num; E.f.exc = []; toast(`Facture ${f.num} créée.`); scrollTo(0, 0); },
  voirF(v) { const [i, n] = v.split('|'); E.actif = +i; E.f.fa = n; return aller('facture'); }, pVoirF(v) { E.f.fa = v.split('|')[1]; return aller('p-facture'); },
  partagerF(v) { avecRetour('Facture visible dans l’espace patient.', () => { parNum(v).partage = jour(); }); },
  payerF(m) { const n = E.f.fa; avecRetour(m ? 'Paiement noté.' : 'Paiement annulé.', () => { parNum(n).paye = m ? { date: jour(), mode: m } : null; }); },
  avoirF(v) { avecRetour('Facture annulée par un avoir.', () => { const p = pat(), f = parNum(v), a = { ...structuredClone(f), type: 'avoir', ref: f.num, date: jour(), paye: null }; if (!f.partage) delete a.partage; else a.partage = jour(); a.num = numero(a.date); p.factures.push(a); f.avoir = a.num; p.seances.forEach(s => { if (s.fac === f.num) delete s.fac; }); }); },
  pdfF(v) { const f = parNum(v); return enregistrer(`${f.type}-${f.num}.pdf`, () => MAQ.pdf(f)); },
  pdfM(v) { const f = parNum(v), o = pat().ords; return enregistrer(`mutuelle-${f.num}.pdf`, async () => MAQ.pdf(f, (await Promise.all(o.map(x => MAQ.photos.lire(x.id)))).filter(Boolean))); }
});
}
