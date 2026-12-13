// Cabinet de curiosités : les objets trouvés, rangés par royaume.
// Les cases « ? » indiquent où chercher.

import { esc } from '../lib/dom.js';
import { typoArbre } from '../lib/typo.js';
import { dateLongue } from '../lib/dates.js';
import { chargerRoyaumesOuverts, chargerButin } from '../lib/donnees.js';
import { RARETES } from '../lib/equipement.js';
import { svgCuriosite } from '../lib/ui-heros.js';

export const TITRE = 'Cabinet de curiosités';
export const ONGLET = 'heros';

export function afficher(ecran, ctx) {
  let actif = true;
  ecran.innerHTML = `
    <a class="lien-retour" href="#/heros">← Héros</a>
    <h1>Cabinet de curiosités</h1>
    <p class="texte-2">Chaque objet cache une anecdote vraie. On les trouve en réussissant des sessions dans la zone indiquée, ou dans les coffres de quête.</p>
    <div id="cabinet-contenu"><p class="chargement">Ouverture des vitrines…</p></div>`;

  chargerRoyaumesOuverts()
    .then((royaumes) => Promise.all(royaumes.map(async (r) => ({ royaume: r, objets: await chargerButin(r.id).catch(() => []) }))))
    .then((vitrines) => {
      if (!actif) return;
      const h = ctx.sauvegarde.heros;
      const conteneur = ecran.querySelector('#cabinet-contenu');
      const tousObjets = new Map();
      conteneur.innerHTML = vitrines.map(({ royaume, objets }) => {
        const zones = new Map(royaume.zones.map((z) => [z.id, z.nom]));
        const trouves = objets.filter((o) => h.curiosites[o.id]).length;
        return `
          <section class="carte vitrine">
            <h2>${esc(royaume.nom)} <span class="texte-2 petit">${trouves} / ${objets.length}</span></h2>
            <ul class="vitrine__cases">
              ${objets.map((o) => {
                tousObjets.set(o.id, { o, zone: zones.get(o.zone_liee) });
                const trouve = !!h.curiosites[o.id];
                return trouve ? `
                  <li><button type="button" class="case case--${o.rarete}" data-objet="${esc(o.id)}">
                    ${svgCuriosite(royaume.id, o.rarete)}
                    <span class="case__nom">${esc(o.nom)}</span>
                  </button></li>` : `
                  <li><div class="case case--inconnue">
                    ${svgCuriosite(royaume.id, o.rarete, true)}
                    <span class="case__nom">Se trouve dans : ${esc(zones.get(o.zone_liee) || 'une zone')}</span>
                  </div></li>`;
              }).join('')}
            </ul>
          </section>`;
      }).join('');
      typoArbre(conteneur);

      conteneur.addEventListener('click', (ev) => {
        const b = ev.target.closest('[data-objet]');
        if (!b) return;
        const { o, zone } = tousObjets.get(b.dataset.objet);
        const dlg = document.getElementById('dialogue');
        dlg.innerHTML = `
          <form method="dialog" class="dialogue__corps fiche-curiosite">
            <div class="fiche-curiosite__visuel">${svgCuriosite(o.zone_liee.split('-')[0], o.rarete)}</div>
            <h2>${esc(o.nom)}</h2>
            <p class="rarete--${o.rarete} petit"><strong>${esc(RARETES[o.rarete].nom)}</strong> · ${esc(zone || '')} · trouvé le ${esc(dateLongue(h.curiosites[o.id]))}</p>
            <p><em>${esc(o.phrase_rigolote)}</em></p>
            <p><strong>Le savais-tu ?</strong> ${esc(o.anecdote)}</p>
            <div class="dialogue__actions"><button class="bouton bouton--or">Fermer</button></div>
          </form>`;
        typoArbre(dlg);
        dlg.showModal();
      });
    })
    .catch((e) => {
      console.warn(e);
      if (actif) ecran.querySelector('#cabinet-contenu').innerHTML = '<p class="texte-2">Le Cabinet n’a pas pu être ouvert.</p>';
    });
  return () => { actif = false; };
}
