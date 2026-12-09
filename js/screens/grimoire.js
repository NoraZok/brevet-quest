// Écran Grimoire : page de cours d'une zone.

import { esc } from '../lib/dom.js';
import { typoArbre } from '../lib/typo.js';
import { trouverZone, chargerGrimoire } from '../lib/donnees.js';
import { htmlGrimoire } from '../lib/grimoire.js';

export const TITRE = 'Grimoire';
export const ONGLET = 'carte';

export function afficher(ecran, ctx, params) {
  const zoneId = params[0];
  ecran.innerHTML = '<p class="chargement">Ouverture du Grimoire…</p>';
  trouverZone(zoneId)
    .then(async (trouve) => {
      if (!trouve) throw new Error(`Zone inconnue : ${zoneId}`);
      return [trouve, await chargerGrimoire(zoneId)];
    })
    .then(([trouve, page]) => {
      ecran.innerHTML = `
        <a class="lien-retour" href="#/zone/${esc(zoneId)}">← ${esc(trouve.zone.nom)}</a>
        ${htmlGrimoire(page, trouve.zone)}
        <a class="bouton bouton--or bouton--plein" href="#/zone/${esc(zoneId)}">S'entraîner sur cette zone</a>`;
      typoArbre(ecran);
    })
    .catch((e) => {
      console.warn(e);
      ecran.innerHTML = `
        <div class="carte"><h1>Page introuvable</h1>
        <p>Cette page du Grimoire n'a pas pu être ouverte.</p>
        <a class="bouton" href="#/carte">Retour à la carte</a></div>`;
      typoArbre(ecran);
    });
}
