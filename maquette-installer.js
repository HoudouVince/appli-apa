/* Maquette APA – écran « Installer l'appli ».
   ACCORD = false : installation libre, pour les essais. L'accord de la créatrice, appareil par appareil, demande un serveur :
   il se branchera ici dans la version finale (un simple code dans la page se contournerait). */
'use strict';
{
const { V, A, E, haut, btn } = MAQ, ACCORD = false;
let invite = null; const installee = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
const enLigne = !!document.querySelector('link[rel=manifest]');
const refaire = () => { if (location.hash === '#installer') MAQ.rendre(); };
addEventListener('beforeinstallprompt', e => { e.preventDefault(); invite = e; refaire(); });
addEventListener('appinstalled', () => { invite = null; MAQ.toast('Appli installée.'); refaire(); });
if (enLigne && 'serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => { /* l'appli marche quand même, avec réseau */ });
A.installer = async () => { const i = invite; invite = null; await i?.prompt(); refaire(); };
V.installer = () => {
  haut('📲 Installer l’appli', 'Sur le téléphone ou la tablette', E.role === 'patient' ? 'p-accueil' : 'accueil', 'Accueil');
  const etat = installee() ? '<h2>✅ L’appli est installée</h2><p>Elle s’ouvre depuis l’écran d’accueil et fonctionne aussi sans réseau.</p>'
    : enLigne ? `<h2>Ajouter l’appli à l’écran d’accueil</h2><p>Elle s’ouvrira comme une appli, en plein écran, et fonctionnera aussi sans réseau.</p>${invite ? `<div class="ligne gauche">${btn('installer', '', '📲 Installer sur cet appareil', 'btn fort')}</div>` : ''}`
    : '<h2>Une version installable est prête</h2><p>Cette page-ci sert à regarder la maquette : elle ne peut pas s’installer. La version installable fonctionnera dès qu’elle aura son adresse sur Internet.</p>';
  return `<section class="carte">${etat}</section>${installee() ? '' : `<div class="deux"><section class="carte"><h3>Android</h3><ol class="etapes"><li>Ouvrir l’adresse de l’appli dans Chrome.</li><li>Toucher « Installer », ou le menu ⋮ puis « Ajouter à l’écran d’accueil ».</li></ol></section><section class="carte"><h3>iPhone et iPad</h3><ol class="etapes"><li>Ouvrir l’adresse de l’appli dans Safari.</li><li>Toucher Partager, puis « Sur l’écran d’accueil ».</li></ol></section></div>`}
  <section class="carte"><h3>🔓 Qui peut installer ?</h3>${ACCORD ? '' : '<p><b>Pendant les essais :</b> toute personne qui a l’adresse, sans code.</p><p><b>Dans la version finale :</b> chaque appareil fera une demande, et rien ne s’ouvrira avant l’accord de la créatrice. L’accord pourra être retiré.</p>'}</section>`;
};
}
