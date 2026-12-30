/* Maquette APA – photos d'ordonnance. Réduites puis gardées dans ce navigateur (IndexedDB), à part des autres données ; rien n'est envoyé.
   L'appli définitive les stockera chiffrées chez l'hébergeur de données de santé. */
'use strict';
{
const cache = new Map(); let base;
const ouvrir = () => base ??= new Promise((ok, non) => { const r = indexedDB.open('apa-maquette-photos', 1); r.onupgradeneeded = () => r.result.createObjectStore('p'); r.onsuccess = () => ok(r.result); r.onerror = r.onblocked = () => non(r.error); });
const agir = async (mode, f) => { const d = await ouvrir(); return new Promise((ok, non) => { const t = d.transaction('p', mode), r = f(t.objectStore('p')); t.oncomplete = () => ok(r?.result); t.onerror = t.onabort = () => non(t.error); }); };
/* Au plus 1 600 px de côté : lisible, et léger. */
async function reduire(fichier) {
  const url = URL.createObjectURL(fichier);
  try { const i = new Image(); i.src = url; await i.decode(); const k = Math.min(1, 1600 / Math.max(i.naturalWidth, i.naturalHeight)), c = document.createElement('canvas'); c.width = Math.round(i.naturalWidth * k); c.height = Math.round(i.naturalHeight * k); const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(i, 0, 0, c.width, c.height); return c.toDataURL('image/jpeg', .8); }
  finally { URL.revokeObjectURL(url); }
}
MAQ.photos = {
  reduire,
  /* Renvoie false si le navigateur refuse de garder l'image : elle reste alors visible jusqu'à la fermeture de la page. */
  async garder(id, src) { cache.set(id, src); try { await agir('readwrite', s => s.put(src, id)); return true; } catch { return false; } },
  async lire(id) { if (!cache.has(id)) { let v; try { v = await agir('readonly', s => s.get(id)); } catch { /* indisponible */ } if (v) cache.set(id, v); } return cache.get(id); },
  async oter(id) { try { await agir('readwrite', s => s.delete(id)); } catch { /* idem */ } },
  async purger(utiles) { try { const l = await agir('readonly', s => s.getAllKeys()); for (const id of l) if (!utiles.has(id)) await MAQ.photos.oter(id); } catch { /* idem */ } }
};
}
