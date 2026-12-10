// Fiche de héros : classe, niveau, apparence, familier, attributs, série, records.
// Le personnage équipable (calques SVG, inventaire) arrive à l'étape 6.

import { esc } from '../lib/dom.js';
import { dateLongue } from '../lib/dates.js';
import {
  CLASSES, PALIERS, niveau, palier, familier, peutChangerClasse, prochainChangementClasse,
  SERIE_FAMILIER, SERIE_BOUCLIER, BOUCLIERS_MAX,
} from '../lib/rpg.js';
import { emblemeClasse, htmlAttributs, flamme, piece, bouclier } from '../lib/ui-heros.js';

export const TITRE = 'Héros';

export function afficher(ecran, ctx) {
  const s = ctx.sauvegarde;
  const h = s.heros;
  const c = CLASSES[h.classe];
  const nv = niveau(h.xp);
  const p = palier(nv.niveau);
  const fam = familier(h);
  const changer = peutChangerClasse(h);

  ecran.innerHTML = `
    <h1>${esc(s.joueur.prenom)}</h1>

    <section class="carte heros-tete">
      ${emblemeClasse(h.classe, 72)}
      <div>
        <p class="heros-tete__classe">${esc(c.nom)} · niveau ${nv.niveau}</p>
        <p class="texte-2 petit">${esc(c.style)} · titre ultime : « ${esc(c.titre)} »</p>
        <div class="jauge jauge--or jauge--fine">
          <div class="jauge__barre"><div class="jauge__remplissage" style="width:${Math.round((nv.dansNiveau / nv.pourSuivant) * 100)}%"></div></div>
        </div>
        <p class="texte-2 petit">${nv.dansNiveau} / ${nv.pourSuivant} XP avant le niveau ${nv.niveau + 1} · ${h.xp} XP au total</p>
      </div>
    </section>

    <section class="carte">
      <h2>Apparence : ${esc(p.nom)}</h2>
      <p>${esc(p.texte)}</p>
      <ol class="paliers">
        ${PALIERS.map((x) => `<li class="${nv.niveau >= x.niveau ? 'palier--atteint' : ''}"><span>Niveau ${x.niveau}</span><span>${esc(x.nom)}</span></li>`).join('')}
      </ol>
      <p class="texte-2 petit">Le personnage dessiné et l'équipement arrivent avec la prochaine grande mise à jour.</p>
    </section>

    <section class="carte">
      <h2>Familier : ${esc(fam.nom)}</h2>
      <p>${fam.evolue
        ? 'Il a atteint sa forme ultime grâce à ta série de 30 jours. Respect.'
        : `Il deviendra <strong>${esc(fam.prochaine)}</strong> quand tu atteindras une série de ${SERIE_FAMILIER} jours (record actuel : ${h.serie.record}).`}</p>
    </section>

    <section class="carte">
      <h2>Attributs</h2>
      ${htmlAttributs(h)}
    </section>

    <section class="carte">
      <h2>Trésor et série</h2>
      <ul class="liste-statuts">
        <li>${flamme()}<span>Série : <strong>${h.serie.actuelle}</strong> jour${h.serie.actuelle > 1 ? 's' : ''} (record ${h.serie.record})</span></li>
        <li>${bouclier()}<span>Boucliers de série : <strong>${h.boucliers}</strong> / ${BOUCLIERS_MAX}</span></li>
        <li>${piece()}<span>Écus : <strong>${h.ecus}</strong></span></li>
      </ul>
      <p class="texte-2 petit">Un bouclier protège ta série si tu manques un jour. Tu en gagnes un tous les ${SERIE_BOUCLIER} jours de série.</p>
    </section>

    <section class="carte">
      <h2>Records</h2>
      <ul class="liste-statuts">
        <li><span>Meilleur combo : <strong>×${h.records.comboMax}</strong></span></li>
        <li><span>Gardiens vaincus : <strong>${h.records.gardiens}</strong></span></li>
        <li><span>Boss héroïques vaincus : <strong>${h.records.heroiques}</strong></span></li>
      </ul>
    </section>

    <section class="carte">
      <h2>Ta voie</h2>
      ${changer
        ? '<a class="bouton" href="#/voie">Changer de classe</a>'
        : `<p class="texte-2 petit">Prochain changement de classe possible le ${esc(dateLongue(prochainChangementClasse(h)))}.</p>`}
    </section>`;
}
