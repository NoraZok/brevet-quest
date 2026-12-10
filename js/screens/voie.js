// « Choisis ta voie » : choix de la classe (premier lancement, puis une fois par mois).

import { esc } from '../lib/dom.js';
import { typoArbre } from '../lib/typo.js';
import { portraitOrla, confirmer } from '../lib/ui.js';
import { emblemeClasse } from '../lib/ui-heros.js';
import { CLASSES, choisirClasse, peutChangerClasse, prochainChangementClasse, DELAI_CHANGEMENT_CLASSE } from '../lib/rpg.js';
import { dateLongue } from '../lib/dates.js';

export const TITRE = 'Choisis ta voie';
export const PLEIN_ECRAN = true;
export const ONGLET = 'heros';

export function afficher(ecran, ctx) {
  const h = ctx.sauvegarde.heros;
  const premier = !h.classe;
  if (!premier && !peutChangerClasse(h)) {
    ecran.innerHTML = `
      <div class="carte">
        <h1>Patience…</h1>
        <p>Tu pourras changer de voie à partir du ${esc(dateLongue(prochainChangementClasse(h)))}.</p>
        <a class="bouton bouton--or" href="#/heros">Retour au héros</a>
      </div>`;
    typoArbre(ecran);
    return;
  }

  ecran.innerHTML = `
    <section class="voie">
      ${premier ? '' : '<a class="lien-retour" href="#/heros">← Héros</a>'}
      <h1>Choisis ta voie</h1>
      <div class="carte bulle">
        ${portraitOrla()}
        <p class="bulle__texte"><span class="bulle__nom">Orla</span>
          ${premier ? `Chaque héros a sa manière de progresser, ${esc(ctx.sauvegarde.joueur.prenom)}.` : 'Une nouvelle voie t’appelle ?'}
          Ta classe change la façon de gagner de l'XP et ton butin, jamais la difficulté des questions.
          Tu pourras en changer une fois tous les ${DELAI_CHANGEMENT_CLASSE} jours.</p>
      </div>
      <ul class="classes">
        ${Object.entries(CLASSES).map(([id, c]) => `
          <li>
            <button type="button" class="classe classe--${c.couleur}${id === h.classe ? ' classe--actuelle' : ''}" data-classe="${id}" ${id === h.classe ? 'disabled' : ''}>
              ${emblemeClasse(id, 64)}
              <span class="classe__texte">
                <span class="classe__nom">${esc(c.nom)} <span class="classe__style">· ${esc(c.style)}</span></span>
                <span class="classe__ligne"><strong>Bonus :</strong> ${esc(c.bonus)}</span>
                <span class="classe__ligne"><strong>Butin :</strong> ${esc(c.butin)}</span>
                <span class="classe__ligne"><strong>Familier :</strong> ${esc(c.familier[0])} → ${esc(c.familier[1])}</span>
                <span class="classe__ligne"><strong>Titre ultime :</strong> ${esc(c.titre)}</span>
                ${id === h.classe ? '<span class="classe__ligne texte-turquoise">Ta classe actuelle</span>' : ''}
              </span>
            </button>
          </li>`).join('')}
      </ul>
    </section>`;
  typoArbre(ecran);

  ecran.querySelector('.classes').addEventListener('click', async (ev) => {
    const b = ev.target.closest('[data-classe]');
    if (!b || b.disabled) return;
    const id = b.dataset.classe;
    const ok = await confirmer({
      titre: `Devenir ${CLASSES[id].nom} ?`,
      message: `Tu pourras changer à nouveau dans ${DELAI_CHANGEMENT_CLASSE} jours. Ton niveau, tes XP et tes écus sont conservés.`,
      ok: 'Choisir cette voie',
      annuler: 'Réfléchir encore',
    });
    if (!ok) return;
    await ctx.modifier((s) => choisirClasse(s.heros, id));
    ctx.toast(`Te voilà ${CLASSES[id].nom} !`);
    ctx.naviguer(premier ? 'qg' : 'heros');
  });
}
