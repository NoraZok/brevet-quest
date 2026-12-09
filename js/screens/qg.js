// QG (accueil). Version « socle » : les vraies jauges et quêtes arrivent aux étapes 3 et 5.

import { esc } from '../lib/dom.js';
import { portraitOrla } from '../lib/ui.js';
import { joursJusqua, dateLongue } from '../lib/dates.js';

export const TITRE = 'QG';

function compteARebours(dateBrevet) {
  if (!dateBrevet) {
    return `
      <div class="carte">
        <h2>Compte à rebours</h2>
        <p class="texte-2">Indique la date du brevet pour lancer le compte à rebours.</p>
        <a class="bouton" href="#/parametres">Régler la date</a>
      </div>`;
  }
  const j = joursJusqua(dateBrevet);
  let texte;
  if (j > 1) texte = `<strong style="font-size:1.6rem;color:var(--or)">J-${j}</strong> avant le brevet`;
  else if (j === 1) texte = 'Le brevet, c\'est <strong>demain</strong> ! Repose-toi bien.';
  else if (j === 0) texte = 'C\'est le grand jour ! <strong>Bonne chance</strong> !';
  else texte = 'Le brevet est passé. Bravo pour tout ce travail !';
  return `
    <div class="carte">
      <h2>Compte à rebours</h2>
      <p>${texte}</p>
      <p class="texte-2 petit">${esc(dateLongue(dateBrevet))}</p>
    </div>`;
}

export function afficher(ecran, ctx) {
  const { joueur, parametres } = ctx.sauvegarde;
  ecran.innerHTML = `
    <h1>QG de ${esc(joueur.prenom)}</h1>

    <div class="carte bulle">
      ${portraitOrla()}
      <p class="bulle__texte">
        <span class="bulle__nom">Orla</span>
        Bienvenue au QG, ${esc(joueur.prenom)}. Deux zones d'essai t'attendent sur la Carte : les Remparts de Pythagore et le Gué des Accords. Les autres zones arrivent avec les prochaines mises à jour.
      </p>
    </div>

    ${compteARebours(parametres.dateBrevet)}

    <div class="carte">
      <h2>Jauges</h2>
      <div class="jauge">
        <div class="jauge__tete"><span>À jour</span><span>0 %</span></div>
        <div class="jauge__barre"><div class="jauge__remplissage" style="width:0%"></div></div>
      </div>
      <div class="jauge jauge--or">
        <div class="jauge__tete"><span>Prêt pour le brevet</span><span>0 %</span></div>
        <div class="jauge__barre"><div class="jauge__remplissage" style="width:0%"></div></div>
      </div>
      <p class="texte-2 petit">Elles se rempliront dès que tu pourras conquérir tes premières zones.</p>
    </div>

    <div class="carte">
      <h2>Journal de quêtes</h2>
      <p class="texte-2">Aucune quête pour l'instant. Les premières arrivent bientôt !</p>
    </div>`;
}
