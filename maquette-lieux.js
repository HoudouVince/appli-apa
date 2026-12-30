/* Maquette APA – lieux des séances : cabinet, centre de rééducation, domicile. Adresses et liens d'itinéraire.
   Adresses d'essai : des places publiques, pour pouvoir tester Waze et Maps sans adresse de personne. */
'use strict';
{
const { rangJ } = MAQ.dates;
const base = () => [{ id: 'cab', ico: '🏥', nom: 'Cabinet', adr: 'Place Royale, 44000 Nantes' }, { id: 'centre', ico: '🏢', nom: 'Centre de rééducation', adr: 'Place Graslin, 44000 Nantes' }];
/* Lieu habituel par jour (0 = lundi) des patients fictifs, en suivant leurs jours de séance. */
const EX = { 'Jeanne (fictive)': [['cab', 'dom'], 'Place du Commerce, 44000 Nantes'], 'Marc (fictif)': [['centre', 'centre'], 'Place Viarme, 44000 Nantes'], 'Lina (fictive)': [['cab', 'cab'], 'Place Canclaux, 44000 Nantes'] };
MAQ.DOM = { id: 'dom', ico: '🚗', nom: 'Domicile de la personne' };
MAQ.lieuDe = (E, id) => id === 'dom' ? MAQ.DOM : E.lieux.find(l => l.id === id) || E.lieux[0];
MAQ.ouJour = (J, j) => J?.ou?.[j] || 'cab';
const maj = MAQ.mettreAJour;
MAQ.mettreAJour = E => {
  maj(E); E.lieux ??= base();
  for (const p of E.patients) {
    const x = !E.majL && EX[p.nom]; if (p.plan) { p.plan.jours = structuredClone(p.plan.jours); p.plan.jours.ou ??= x ? Object.fromEntries(p.plan.jours.c.map((j, i) => [j, x[0][i] || 'cab'])) : {}; }
    if (x) p.d.adresse ??= x[1];
    for (const s of p.seances) if (s.lieu === 'c') s.ou ??= MAQ.ouJour(p.plan?.jours, rangJ(s.date));
  }
  E.majL = 1; return E;
};
/* Liens officiels : ils ouvrent l'appli si le téléphone l'a, sinon le site. Seule l'adresse est transmise. */
const u = encodeURIComponent, pomme = /iPhone|iPad|Macintosh/.test(navigator.userAgent);
MAQ.itineraires = a => [['Waze', `https://waze.com/ul?q=${u(a)}&navigate=yes`], ['Google Maps', `https://www.google.com/maps/dir/?api=1&destination=${u(a)}`], ...(pomme ? [['Plans', `https://maps.apple.com/?daddr=${u(a)}`]] : [])];
}
