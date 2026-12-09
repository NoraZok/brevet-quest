// Point d'entrée de Brevet Quest : charge la sauvegarde et affiche les écrans.

import { charger, enregistrer, estEnModeMemoire } from './lib/store.js';
import { initMisesAJour } from './lib/mises-a-jour.js';
import { typoArbre } from './lib/typo.js';
import { toast } from './lib/ui.js';
import { esc } from './lib/dom.js';

import * as bienvenue from './screens/bienvenue.js';
import * as qg from './screens/qg.js';
import * as carte from './screens/carte.js';
import * as heros from './screens/heros.js';
import * as marchand from './screens/marchand.js';
import * as parametres from './screens/parametres.js';

const ROUTES = { qg, carte, heros, marchand, parametres };
const ROUTE_PAR_DEFAUT = 'qg';

const etat = { sauvegarde: null, dejaAffiche: false };

/** Ce que chaque écran reçoit pour lire et modifier la partie. */
const ctx = {
  get sauvegarde() { return etat.sauvegarde; },
  /** Modifie la sauvegarde puis l'enregistre. */
  async modifier(changement) {
    changement(etat.sauvegarde);
    await enregistrer(etat.sauvegarde);
  },
  /** Remplace toute la sauvegarde (restauration, réinitialisation). */
  async remplacer(nouvelle) {
    etat.sauvegarde = nouvelle;
    await enregistrer(nouvelle);
  },
  naviguer(route) {
    const cible = `#/${route}`;
    if (location.hash === cible) afficher();
    else location.hash = cible;
  },
  rafraichir: () => afficher(),
  toast,
};

function routeCourante() {
  const nom = location.hash.replace(/^#\/?/, '').split('/')[0];
  return ROUTES[nom] ? nom : ROUTE_PAR_DEFAUT;
}

function afficher() {
  const ecran = document.getElementById('ecran');
  const premierLancement = !etat.sauvegarde.joueur.prenom;
  const route = premierLancement ? 'bienvenue' : routeCourante();
  const module = premierLancement ? bienvenue : ROUTES[route];

  document.getElementById('barre-haut').hidden = premierLancement;
  document.getElementById('nav-bas').hidden = premierLancement;
  ecran.className = premierLancement ? 'ecran ecran--plein' : 'ecran';

  ecran.innerHTML = '';
  module.afficher(ecran, ctx);
  typoArbre(ecran);

  for (const lien of document.querySelectorAll('#nav-bas a, #lien-parametres')) {
    const cible = lien.getAttribute('href').slice(2);
    if (cible === route) lien.setAttribute('aria-current', 'page');
    else lien.removeAttribute('aria-current');
  }
  document.title = module.TITRE ? `${module.TITRE} · Brevet Quest` : 'Brevet Quest';
  window.scrollTo(0, 0);
  // Pour les lecteurs d'écran : on place le focus sur le nouvel écran.
  if (etat.dejaAffiche) ecran.focus({ preventScroll: true });
  etat.dejaAffiche = true;
}

async function demarrer() {
  initMisesAJour();
  const app = document.getElementById('app');
  try {
    etat.sauvegarde = await charger();
  } catch (e) {
    console.error(e);
    document.getElementById('ecran').innerHTML = `
      <div class="carte">
        <h1>Oups</h1>
        <p>La sauvegarde n'a pas pu être chargée.</p>
        <p class="texte-2 petit">${esc(e.message)}</p>
      </div>`;
    app.removeAttribute('aria-busy');
    return;
  }
  window.addEventListener('hashchange', afficher);
  afficher();
  app.removeAttribute('aria-busy');
  if (estEnModeMemoire()) {
    toast('Attention : ce navigateur ne garde pas la progression. Ouvre l’app dans Chrome.', { erreur: true, duree: 8000 });
  }
}

demarrer();
