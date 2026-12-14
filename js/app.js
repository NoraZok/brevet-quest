// Point d'entrée de Brevet Quest : charge la sauvegarde et affiche les écrans.

import { charger, enregistrer, estEnModeMemoire } from './lib/store.js';
import { initMisesAJour, definirAvantMiseAJour } from './lib/mises-a-jour.js';
import { typoArbre } from './lib/typo.js';
import { toast } from './lib/ui.js';
import { esc } from './lib/dom.js';
import { reglerDecalage } from './lib/dates.js';

import * as bienvenue from './screens/bienvenue.js';
import * as qg from './screens/qg.js';
import * as carte from './screens/carte.js';
import * as heros from './screens/heros.js';
import * as marchand from './screens/marchand.js';
import * as parametres from './screens/parametres.js';
import * as session from './screens/session.js';
import * as grimoire from './screens/grimoire.js';
import * as zone from './screens/zone.js';
import * as voie from './screens/voie.js';
import * as cabinet from './screens/cabinet.js';
import * as registre from './screens/registre.js';

const ROUTES = { qg, carte, heros, marchand, parametres, session, grimoire, zone, voie, cabinet, registre };
const ROUTE_PAR_DEFAUT = 'qg';

const etat = {
  sauvegarde: null, dejaAffiche: false, nettoyage: null,
  hash: null,            // adresse de l'écran affiché
  hashPrecedent: null,   // adresse de l'écran d'avant (entrée précédente de l'historique)
  remplacement: false,   // la prochaine adresse remplace l'entrée courante de l'historique
  surRetour: null,       // réaction d'un écran au bouton Retour (voir ctx.surRetour)
};

/**
 * Adresse de repli pour une session déjà jouée : on y renvoie le joueur au
 * lieu de relancer les questions quand il revient dessus avec « Retour ».
 */
function repliSession(params) {
  const id = params[0] || '';
  if (id.startsWith('sprint-')) return `carte/${id.slice('sprint-'.length)}`;
  return id ? `zone/${id}` : 'carte';
}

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
    if (location.hash === cible) { etat.remplacement = true; afficher(); }
    else location.hash = cible;
  },
  /** Comme naviguer, mais sans ajouter d'entrée à l'historique (« Retour » ne revient pas ici). */
  remplacerRoute(route) {
    history.replaceState(null, '', `#/${route}`);
    etat.remplacement = true;
    afficher();
  },
  /** Adresse de l'écran affiché juste avant celui-ci (null à l'ouverture de l'app). */
  get hashPrecedent() { return etat.hashPrecedent; },
  /**
   * Appelée quand « Retour » ramène sur la même adresse (entrée d'historique
   * ajoutée par l'écran avec history.pushState). Remise à zéro à chaque écran.
   */
  surRetour(fn) { etat.surRetour = fn; },
  rafraichir: () => afficher(),
  toast,
};

/** « #/session/maths-pythagore » → { nom: 'session', params: ['maths-pythagore'] } */
function routeCourante() {
  const [nom, ...params] = location.hash.replace(/^#\/?/, '').split('/').map(decodeURIComponent);
  return ROUTES[nom] ? { nom, params } : { nom: ROUTE_PAR_DEFAUT, params: [] };
}

function afficher() {
  const ecran = document.getElementById('ecran');
  const premierLancement = !etat.sauvegarde.joueur.prenom;
  // Pas encore de classe (nouveau joueur, ou sauvegarde d'avant le RPG) : choix de la voie.
  const sansClasse = !premierLancement && !etat.sauvegarde.heros.classe;
  let { nom, params } = premierLancement ? { nom: 'bienvenue', params: [] } : routeCourante();
  // Une session déjà lancée (entrée marquée par l'écran de session) ne se relance
  // jamais via « Retour », « Suivant » ou un rechargement : on va à la zone.
  if (nom === 'session' && history.state && history.state.bq) {
    history.replaceState(null, '', `#/${repliSession(params)}`);
    etat.remplacement = true;
    ({ nom, params } = routeCourante());
  }
  if (sansClasse) { nom = 'voie'; params = []; }
  const module = premierLancement ? bienvenue : ROUTES[nom];
  const pleinEcran = premierLancement || !!module.PLEIN_ECRAN;
  reglerDecalage(etat.sauvegarde.parametres.decalageJours);

  // L'écran précédent arrête ses chronomètres éventuels.
  if (etat.nettoyage) etat.nettoyage();
  etat.nettoyage = null;
  etat.surRetour = null;
  definirAvantMiseAJour(null);
  if (!etat.remplacement && location.hash !== etat.hash) etat.hashPrecedent = etat.hash;
  etat.remplacement = false;
  etat.hash = location.hash;

  document.getElementById('barre-haut').hidden = pleinEcran;
  document.getElementById('nav-bas').hidden = pleinEcran;
  ecran.className = pleinEcran ? 'ecran ecran--plein' : 'ecran';

  ecran.innerHTML = '';
  const nettoyage = module.afficher(ecran, ctx, params);
  if (typeof nettoyage === 'function') etat.nettoyage = nettoyage;
  typoArbre(ecran);

  const onglet = module.ONGLET || nom;
  for (const lien of document.querySelectorAll('#nav-bas a, #lien-parametres')) {
    const cible = lien.getAttribute('href').slice(2);
    if (cible === onglet) lien.setAttribute('aria-current', 'page');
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
  // « Retour » vers une entrée de même adresse : pas de hashchange, l'écran décide.
  window.addEventListener('popstate', () => {
    if (location.hash === etat.hash && etat.surRetour) etat.surRetour();
  });
  afficher();
  app.removeAttribute('aria-busy');
  if (estEnModeMemoire()) {
    toast('Attention : ce navigateur ne garde pas la progression. Ouvre l’app dans Chrome.', { erreur: true, duree: 8000 });
  }
}

demarrer();
