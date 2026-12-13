// Fiche de héros : personnage équipable, familier, attributs, série, records.

import { esc } from '../lib/dom.js';
import { typoArbre } from '../lib/typo.js';
import { dateLongue } from '../lib/dates.js';
import { chargerEquipement } from '../lib/donnees.js';
import {
  CLASSES, CLASSES_DISPONIBLES, PALIERS, niveau, palier, familier, peutChangerClasse, prochainChangementClasse,
  SERIE_FAMILIER, SERIE_BOUCLIER, BOUCLIERS_MAX,
} from '../lib/rpg.js';
import { EMPLACEMENTS, RARETES, estObtenu, commentObtenir, equiper, calquesPortes } from '../lib/equipement.js';
import { svgPersonnage, svgObjet, svgFamilierMage } from '../lib/personnage.js';
import { emblemeClasse, htmlAttributs, flamme, piece, bouclier } from '../lib/ui-heros.js';

export const TITRE = 'Héros';

/** Classe dont les objets sont dessinés dans cette version (décision du parent : Mage seul en V1). */
const CLASSE_OBJETS = 'mage';

function htmlFamilier(h) {
  const fam = familier(h);
  const dessin = h.classe === 'mage' ? svgFamilierMage(fam.evolue) : '';
  return `
    <section class="carte familier-carte">
      ${dessin}
      <div>
        <h2>Familier : ${esc(fam.nom)}</h2>
        <p>${fam.evolue
          ? 'Il a atteint sa forme ultime grâce à ta série de 30 jours. Respect.'
          : `Il deviendra <strong>${esc(fam.prochaine)}</strong> quand tu atteindras une série de ${SERIE_FAMILIER} jours (record actuel : ${h.serie.record}).`}</p>
      </div>
    </section>`;
}

function slotsVisibles(h) {
  const armes = h.modeArmes === 'une-main' ? ['mainG', 'mainD'] : ['deuxMains'];
  return ['casque', 'torse', 'cape', 'ceinture', 'pantalon', 'bottes', 'bague1', 'bague2', ...armes];
}

function htmlSlot(h, emp, parId) {
  const o = parId.get(h.equipement[emp]);
  const porte = o && estObtenu(h, o) ? o : null;
  return `
    <button type="button" class="slot${porte ? ` slot--${porte.rarete}` : ''}" data-emplacement="${emp}">
      <span class="slot__vignette">${porte ? svgObjet(porte.emplacement, porte.calque, `s${emp}`) : '<span class="slot__vide" aria-hidden="true">+</span>'}</span>
      <span class="slot__nom">${esc(EMPLACEMENTS[emp].nom)}</span>
      <span class="slot__objet">${porte ? esc(porte.nom) : 'Vide'}</span>
    </button>`;
}

export function afficher(ecran, ctx) {
  const s = ctx.sauvegarde;
  const h = s.heros;
  const c = CLASSES[h.classe];
  const nv = niveau(h.xp);
  const p = palier(nv.niveau);
  // Changement possible seulement vers une autre classe ouverte (aujourd'hui : Mage seul).
  const autreClasse = CLASSES_DISPONIBLES.some((id) => id !== h.classe);
  const changer = autreClasse && peutChangerClasse(h);
  let actif = true;
  let objets = [];

  ecran.innerHTML = `
    <h1>${esc(s.joueur.prenom)}</h1>

    <section class="carte heros-tete">
      ${emblemeClasse(h.classe, 56)}
      <div>
        <p class="heros-tete__classe">${esc(c.nom)} · niveau ${nv.niveau}</p>
        <p class="texte-2 petit">${esc(p.nom)} · titre ultime : « ${esc(c.titre)} »</p>
        <div class="jauge jauge--or jauge--fine">
          <div class="jauge__barre"><div class="jauge__remplissage" style="width:${Math.round((nv.dansNiveau / nv.pourSuivant) * 100)}%"></div></div>
        </div>
        <p class="texte-2 petit">${nv.dansNiveau} / ${nv.pourSuivant} XP avant le niveau ${nv.niveau + 1}</p>
      </div>
    </section>

    <section class="carte equipement">
      <h2>Équipement</h2>
      <div class="equipement__scene" id="heros-dessin"></div>
      <div class="bascule" role="group" aria-label="Mode des armes">
        <button type="button" class="bascule__choix" data-mode="une-main" aria-pressed="${h.modeArmes === 'une-main'}">2 armes à une main</button>
        <button type="button" class="bascule__choix" data-mode="deux-mains" aria-pressed="${h.modeArmes === 'deux-mains'}">1 arme à deux mains</button>
      </div>
      <div class="slots" id="heros-slots"><p class="chargement">Ouverture du coffre…</p></div>
      <p class="texte-2 petit">Tout l'équipement est cosmétique : il ne change rien aux questions.</p>
    </section>

    <a class="carte lien-cabinet" href="#/registre">
      <span><strong>Registre</strong><br><span class="texte-2 petit">Statistiques, courbes et rapport pour les parents</span></span>
      <span aria-hidden="true">→</span>
    </a>
    <a class="carte lien-cabinet" href="#/cabinet">
      <span><strong>Cabinet de curiosités</strong><br><span class="texte-2 petit">${Object.keys(h.curiosites).length} objet${Object.keys(h.curiosites).length > 1 ? 's' : ''} trouvé${Object.keys(h.curiosites).length > 1 ? 's' : ''}</span></span>
      <span aria-hidden="true">→</span>
    </a>

    ${htmlFamilier(h)}

    <section class="carte">
      <h2>De zéro à légende</h2>
      <ol class="paliers">
        ${PALIERS.map((x) => `<li class="${nv.niveau >= x.niveau ? 'palier--atteint' : ''}"><span>Niveau ${x.niveau}</span><span>${esc(x.nom)}</span></li>`).join('')}
      </ol>
      <p class="texte-2 petit">${esc(p.texte)} Les objets portés s'affichent par-dessus.</p>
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

    ${autreClasse ? `
    <section class="carte">
      <h2>Ta voie</h2>
      ${changer
        ? '<a class="bouton" href="#/voie">Changer de classe</a>'
        : `<p class="texte-2 petit">Prochain changement de classe possible le ${esc(dateLongue(prochainChangementClasse(h)))}.</p>`}
    </section>` : ''}`;

  const dessin = ecran.querySelector('#heros-dessin');
  const slots = ecran.querySelector('#heros-slots');

  const redessiner = () => {
    const heros = ctx.sauvegarde.heros;
    const parId = new Map(objets.map((o) => [o.id, o]));
    dessin.innerHTML = svgPersonnage({
      calques: calquesPortes(heros, objets), modeArmes: heros.modeArmes, niveau: niveau(heros.xp).niveau, prefixe: 'hf',
    });
    slots.innerHTML = slotsVisibles(heros).map((emp) => htmlSlot(heros, emp, parId)).join('');
    ecran.querySelectorAll('.bascule__choix').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.mode === heros.modeArmes)));
    typoArbre(slots);
  };

  ecran.querySelector('.bascule').addEventListener('click', async (ev) => {
    const b = ev.target.closest('[data-mode]');
    if (!b || b.dataset.mode === ctx.sauvegarde.heros.modeArmes) return;
    await ctx.modifier((sv) => { sv.heros.modeArmes = b.dataset.mode; });
    redessiner();
  });

  slots.addEventListener('click', (ev) => {
    const b = ev.target.closest('[data-emplacement]');
    if (b) ouvrirInventaire(ctx, b.dataset.emplacement, objets, redessiner);
  });

  // Avant le chargement des objets : le personnage avec sa tenue de base.
  dessin.innerHTML = svgPersonnage({ niveau: nv.niveau, modeArmes: h.modeArmes, prefixe: 'hf' });
  chargerEquipement(CLASSE_OBJETS)
    .then((liste) => {
      if (!actif) return;
      objets = liste;
      redessiner();
    })
    .catch((e) => {
      console.warn(e);
      if (actif) slots.innerHTML = '<p class="texte-2">Le coffre n’a pas pu être ouvert.</p>';
    });
  return () => { actif = false; };
}

/** Inventaire d'un emplacement : objets obtenus en premier, puis ceux à obtenir (grisés). */
function ouvrirInventaire(ctx, emp, objets, redessiner) {
  const h = ctx.sauvegarde.heros;
  const type = EMPLACEMENTS[emp].type;
  const liste = objets
    .filter((o) => o.emplacement === type)
    .sort((a, b) => (estObtenu(h, b) - estObtenu(h, a)) || (RARETES[a.rarete].ordre - RARETES[b.rarete].ordre));
  const actuel = h.equipement[emp];
  const dlg = document.getElementById('dialogue');
  dlg.innerHTML = `
    <div class="dialogue__corps">
      <h2>${esc(EMPLACEMENTS[emp].nom)}</h2>
      <ul class="inventaire">
        ${liste.map((o, i) => {
          const obtenu = estObtenu(h, o);
          const porteAilleurs = Object.entries(h.equipement).some(([e, id]) => id === o.id && e !== emp);
          return `
            <li>
              <button type="button" class="objet objet--${o.rarete}${obtenu ? '' : ' objet--verrouille'}${o.id === actuel ? ' objet--porte' : ''}"
                data-objet="${esc(o.id)}" ${obtenu ? '' : 'disabled'} aria-pressed="${o.id === actuel}">
                <span class="objet__vignette">${svgObjet(o.emplacement, o.calque, `inv${i}`)}</span>
                <span class="objet__texte">
                  <span class="objet__nom">${esc(o.nom)}</span>
                  <span class="objet__rarete rarete--${o.rarete}">${esc(RARETES[o.rarete].nom)}${o.id === actuel ? ' · porté' : porteAilleurs ? ' · porté sur l’autre emplacement' : ''}</span>
                  <span class="objet__desc">${obtenu ? esc(o.description) : `Pas encore obtenu · ${esc(commentObtenir(o))}`}</span>
                </span>
              </button>
            </li>`;
        }).join('')}
      </ul>
      <div class="dialogue__actions">
        ${actuel ? '<button type="button" class="bouton bouton--discret" data-retirer>Retirer</button>' : ''}
        <button type="button" class="bouton bouton--or" data-fermer>Fermer</button>
      </div>
    </div>`;
  typoArbre(dlg);
  const choisir = async (id) => {
    await ctx.modifier((sv) => equiper(sv.heros, emp, id));
    dlg.close();
    redessiner();
  };
  dlg.querySelector('.inventaire').addEventListener('click', (ev) => {
    const b = ev.target.closest('[data-objet]');
    if (b && !b.disabled) choisir(b.dataset.objet);
  });
  dlg.querySelector('[data-retirer]')?.addEventListener('click', () => choisir(null));
  dlg.querySelector('[data-fermer]').addEventListener('click', () => dlg.close());
  dlg.showModal();
}
