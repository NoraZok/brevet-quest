// Fiche de héros. Version « socle » : personnage et équipement arrivent à l'étape 6.

import { esc } from '../lib/dom.js';

export const TITRE = 'Héros';

export function afficher(ecran, ctx) {
  ecran.innerHTML = `
    <h1>${esc(ctx.sauvegarde.joueur.prenom)}</h1>
    <div class="carte">
      <h2>Niveau 1</h2>
      <p>Tenue actuelle : un caleçon à cœurs, pieds nus, et une brindille en guise d'arme. Tout le monde commence comme ça.</p>
      <p class="texte-2 petit">La fiche de héros complète (équipement, familier, trophées) arrive dans une prochaine mise à jour.</p>
    </div>`;
}
