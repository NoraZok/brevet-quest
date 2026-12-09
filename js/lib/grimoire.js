// Mise en page d'une page de Grimoire (utilisée par l'écran Grimoire
// et par la fenêtre ouverte pendant une session).

import { esc, riche } from './dom.js';

export function htmlGrimoire(page, zone) {
  return `
    <article class="grimoire">
      <p class="grimoire__zone">${esc(zone.nom)} · ${esc(zone.niveau)}</p>
      <h1 class="grimoire__titre">${riche(page.titre)}</h1>
      ${page.regles.map((r) => `
        <section class="grimoire__regle">
          <h2>${riche(r.titre)}</h2>
          <p>${riche(r.texte)}</p>
        </section>`).join('')}
      <section class="grimoire__bloc">
        <h2>Méthode</h2>
        <ol class="grimoire__methode">${page.methode.map((m) => `<li>${riche(m)}</li>`).join('')}</ol>
      </section>
      <section class="grimoire__bloc">
        <h2>Exemple</h2>
        <p><strong>${riche(page.exemple.enonce)}</strong></p>
        ${page.exemple.solution.map((l) => `<p class="grimoire__solution">${riche(l)}</p>`).join('')}
      </section>
      <section class="grimoire__bloc grimoire__piege">
        <h2>Piège classique</h2>
        <p>${riche(page.piege)}</p>
      </section>
    </article>`;
}
