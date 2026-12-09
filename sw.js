/* Service worker de Brevet Quest.
 * Rôle : garder une copie de l'application sur le téléphone pour qu'elle
 * fonctionne sans connexion, et préparer les mises à jour.
 *
 * La version vient de js/version.js. Quand elle change, le navigateur
 * installe la nouvelle copie en arrière-plan ; elle ne remplace l'ancienne
 * que lorsque le joueur touche « Mettre à jour ».
 */
importScripts('./js/version.js');

const PREFIXE = 'brevet-quest-';
const CACHE = PREFIXE + self.APP_VERSION;

// Tous les fichiers de l'app. `node tools/verifier.mjs` signale les oublis.
const FICHIERS = [
  './',
  './index.html',
  './manifest.webmanifest',
  './js/version.js',
  './js/app.js',
  './js/lib/dom.js',
  './js/lib/typo.js',
  './js/lib/store.js',
  './js/lib/fichier-sauvegarde.js',
  './js/lib/mises-a-jour.js',
  './js/lib/ui.js',
  './js/lib/dates.js',
  './js/lib/donnees.js',
  './js/lib/session.js',
  './js/lib/grimoire.js',
  './js/screens/bienvenue.js',
  './js/screens/qg.js',
  './js/screens/carte.js',
  './js/screens/heros.js',
  './js/screens/marchand.js',
  './js/screens/parametres.js',
  './js/screens/session.js',
  './js/screens/grimoire.js',
  './css/fonts.css',
  './css/app.css',
  './assets/fonts/cinzel-latin-700-normal.woff2',
  './assets/fonts/cinzel-latin-900-normal.woff2',
  './assets/fonts/nunito-latin-400-normal.woff2',
  './assets/fonts/nunito-latin-700-normal.woff2',
  './assets/fonts/nunito-latin-800-normal.woff2',
  './assets/icons/icon.svg',
  './assets/icons/icon-192.png',
  './assets/icons/icon-512.png',
  './assets/icons/icon-maskable-512.png',
  // Contenu pédagogique
  './data/royaumes/maths.json',
  './data/royaumes/francais.json',
  './data/questions/maths-pythagore.json',
  './data/questions/francais-participe-passe.json',
  './data/grimoire/maths-pythagore.json',
  './data/grimoire/francais-participe-passe.json',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE).then((cache) =>
      // `reload` : on contourne le cache HTTP pour avoir les vrais nouveaux fichiers.
      cache.addAll(FICHIERS.map((url) => new Request(url, { cache: 'reload' })))
    )
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const noms = await caches.keys();
    await Promise.all(
      noms.filter((n) => n.startsWith(PREFIXE) && n !== CACHE).map((n) => caches.delete(n))
    );
    await self.clients.claim();
  })());
});

self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'APPLIQUER_MAJ') self.skipWaiting();
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  // Ouverture de l'app : toujours la page en cache (les écrans sont gérés par l'ancre #).
  if (req.mode === 'navigate') {
    event.respondWith(
      caches.open(CACHE)
        .then((cache) => cache.match('./index.html'))
        .then((rep) => rep || fetch(req))
    );
    return;
  }

  // Autres fichiers : d'abord la copie locale, sinon le réseau.
  event.respondWith(
    caches.open(CACHE).then(async (cache) => {
      const rep = await cache.match(req, { ignoreSearch: true });
      return rep || fetch(req);
    })
  );
});
