// Premier lancement : prénom du joueur (puis choix de la classe, écran « voie »).

import { blason, portraitOrla } from '../lib/ui.js';
import { demanderStockagePersistant } from '../lib/store.js';
import { restaurerDepuisFichier } from './parametres.js';

export const TITRE = 'Bienvenue';

export function afficher(ecran, ctx) {
  ecran.innerHTML = `
    <section class="bienvenue">
      ${blason()}
      <h1>Brevet Quest</h1>
      <p class="texte-2">Révise le brevet comme dans un jeu de rôle.</p>

      <form class="carte" id="form-prenom" novalidate>
        <div class="bulle" style="margin-bottom:16px">
          ${portraitOrla()}
          <p class="bulle__texte">
            <span class="bulle__nom">Orla</span>
            Bienvenue, voyageur. Je suis Orla, archiviste des royaumes. Avant de partir à l'aventure, dis-moi ton prénom.
          </p>
        </div>
        <label class="champ">
          <span class="champ__libelle">Ton prénom</span>
          <input type="text" name="prenom" maxlength="20" autocomplete="given-name" autocapitalize="words" required>
        </label>
        <button type="submit" class="bouton bouton--or bouton--plein">Commencer l'aventure</button>
      </form>

      <div class="carte">
        <p class="texte-2" style="margin-bottom:10px">Tu changes de téléphone ?</p>
        <button type="button" class="bouton bouton--plein" id="bouton-restaurer">Restaurer une sauvegarde</button>
        <input type="file" id="fichier-restaurer" accept=".json,application/json" hidden>
      </div>
    </section>`;

  const form = ecran.querySelector('#form-prenom');
  form.addEventListener('submit', async (ev) => {
    ev.preventDefault();
    const prenom = form.prenom.value.trim();
    if (!prenom) {
      ctx.toast('Écris ton prénom pour commencer.', { erreur: true });
      form.prenom.focus();
      return;
    }
    await ctx.modifier((s) => { s.joueur.prenom = prenom; });
    demanderStockagePersistant();
    ctx.remplacerRoute('voie');
  });

  const champFichier = ecran.querySelector('#fichier-restaurer');
  ecran.querySelector('#bouton-restaurer').addEventListener('click', () => champFichier.click());
  champFichier.addEventListener('change', () => restaurerDepuisFichier(ctx, champFichier));
}
