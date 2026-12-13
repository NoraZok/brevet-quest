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
  './js/lib/progression.js',
  './js/lib/quetes.js',
  './js/lib/rpg.js',
  './js/lib/ui-heros.js',
  './js/lib/personnage.js',
  './js/lib/equipement.js',
  './js/lib/butin.js',
  './js/lib/stats.js',
  './js/lib/sprint.js',
  './js/screens/bienvenue.js',
  './js/screens/qg.js',
  './js/screens/carte.js',
  './js/screens/heros.js',
  './js/screens/marchand.js',
  './js/screens/parametres.js',
  './js/screens/session.js',
  './js/screens/grimoire.js',
  './js/screens/zone.js',
  './js/screens/voie.js',
  './js/screens/cabinet.js',
  './js/screens/registre.js',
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
  './data/equipement/mage.json',
  './data/butin/maths.json',
  './data/butin/francais.json',
  './data/questions/maths-relatifs.json',
  './data/questions/maths-fractions.json',
  './data/questions/maths-puissances.json',
  './data/questions/maths-arithmetique.json',
  './data/questions/maths-calcul-litteral.json',
  './data/questions/maths-developper-factoriser.json',
  './data/questions/maths-equations.json',
  './data/questions/maths-proportionnalite.json',
  './data/questions/maths-evolutions.json',
  './data/questions/maths-fonctions.json',
  './data/questions/maths-fonctions-affines.json',
  './data/questions/maths-statistiques.json',
  './data/questions/maths-probabilites.json',
  './data/questions/maths-grandeurs.json',
  './data/questions/maths-aires-volumes.json',
  './data/questions/maths-angles.json',
  './data/questions/maths-quadrilateres.json',
  './data/questions/maths-pythagore.json',
  './data/questions/maths-thales.json',
  './data/questions/maths-semblables.json',
  './data/questions/maths-trigonometrie.json',
  './data/questions/maths-transformations.json',
  './data/questions/maths-espace.json',
  './data/questions/maths-scratch.json',
  './data/questions/francais-classes-mots.json',
  './data/questions/francais-fonctions.json',
  './data/questions/francais-circonstanciels.json',
  './data/questions/francais-phrase-complexe.json',
  './data/questions/francais-subordonnees.json',
  './data/questions/francais-types-formes.json',
  './data/questions/francais-accords-gn.json',
  './data/questions/francais-sujet-verbe.json',
  './data/questions/francais-participe-passe.json',
  './data/questions/francais-temps-simples.json',
  './data/questions/francais-temps-composes.json',
  './data/questions/francais-modes.json',
  './data/questions/francais-valeurs-temps.json',
  './data/questions/francais-homophones.json',
  './data/questions/francais-lexique.json',
  './data/questions/francais-figures.json',
  './data/questions/francais-discours.json',
  './data/questions/francais-lire-recit.json',
  './data/questions/francais-argumenter.json',
  './data/grimoire/maths-relatifs.json',
  './data/grimoire/maths-fractions.json',
  './data/grimoire/maths-puissances.json',
  './data/grimoire/maths-arithmetique.json',
  './data/grimoire/maths-calcul-litteral.json',
  './data/grimoire/maths-developper-factoriser.json',
  './data/grimoire/maths-equations.json',
  './data/grimoire/maths-proportionnalite.json',
  './data/grimoire/maths-evolutions.json',
  './data/grimoire/maths-fonctions.json',
  './data/grimoire/maths-fonctions-affines.json',
  './data/grimoire/maths-statistiques.json',
  './data/grimoire/maths-probabilites.json',
  './data/grimoire/maths-grandeurs.json',
  './data/grimoire/maths-aires-volumes.json',
  './data/grimoire/maths-angles.json',
  './data/grimoire/maths-quadrilateres.json',
  './data/grimoire/maths-pythagore.json',
  './data/grimoire/maths-thales.json',
  './data/grimoire/maths-semblables.json',
  './data/grimoire/maths-trigonometrie.json',
  './data/grimoire/maths-transformations.json',
  './data/grimoire/maths-espace.json',
  './data/grimoire/maths-scratch.json',
  './data/grimoire/francais-classes-mots.json',
  './data/grimoire/francais-fonctions.json',
  './data/grimoire/francais-circonstanciels.json',
  './data/grimoire/francais-phrase-complexe.json',
  './data/grimoire/francais-subordonnees.json',
  './data/grimoire/francais-types-formes.json',
  './data/grimoire/francais-accords-gn.json',
  './data/grimoire/francais-sujet-verbe.json',
  './data/grimoire/francais-participe-passe.json',
  './data/grimoire/francais-temps-simples.json',
  './data/grimoire/francais-temps-composes.json',
  './data/grimoire/francais-modes.json',
  './data/grimoire/francais-valeurs-temps.json',
  './data/grimoire/francais-homophones.json',
  './data/grimoire/francais-lexique.json',
  './data/grimoire/francais-figures.json',
  './data/grimoire/francais-discours.json',
  './data/grimoire/francais-lire-recit.json',
  './data/grimoire/francais-argumenter.json',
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
