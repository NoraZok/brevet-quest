// Écran « Préparer la session » d'une zone : état, notions, conseil d'Orla, modes.

import { esc } from '../lib/dom.js';
import { typoArbre } from '../lib/typo.js';
import { portraitOrla, htmlPastilles, htmlEtoiles, htmlEtat } from '../lib/ui.js';
import { trouverZone, chargerQuestions } from '../lib/donnees.js';
import { aujourdhui, ecartJours, dateLongue } from '../lib/dates.js';
import {
  ETATS, etatZone, etoiles, maitrise, estVue, notionsFragiles, MAITRISE_MAX, MAITRISE_GARDIEN,
} from '../lib/progression.js';
import { MODES, nombreQuestions } from '../lib/session.js';

export const TITRE = 'Préparer la session';
export const ONGLET = 'carte';

function conseil(s, zone, etat) {
  const z = s.zones[zone.id] || {};
  const fragiles = zone.notions.filter((n) => maitrise(s, n.id) < MAITRISE_GARDIEN);
  switch (etat) {
    case 'brouillard':
      return 'Cette zone n’a pas encore été vue en classe. Tu peux l’explorer en avance, ou attendre que ton professeur l’aborde et la marquer « Vu en classe ».';
    case 'vue':
      return 'Commence par une session Rapide ou Standard pour faire connaissance avec la zone. Le Grimoire résume tout le cours.';
    case 'en-cours':
      return fragiles.length
        ? `Une pastille se gagne au plus une fois par jour et par notion. Reviens demain pour renforcer : ${fragiles.map((n) => `« ${n.nom} »`).slice(0, 2).join(' et ')}${fragiles.length > 2 ? '…' : '.'}`
        : 'Encore un peu d’entraînement et le gardien se montrera.';
    case 'gardien':
      return 'Toutes tes notions sont solides. Le gardien t’attend : 3 cœurs, 8 bonnes réponses sur 10 et la zone est à toi.';
    case 'conquise': {
      const j = ecartJours(aujourdhui(), z.revision);
      return `Zone conquise ! Elle restera sûre encore ${j} jour${j > 1 ? 's' : ''}. Pour gagner une étoile de plus, monte toutes les notions à ${MAITRISE_MAX} pastilles.`;
    }
    case 'menacee':
      return 'Le brouillard revient sur cette zone. Défends-la avec une session réussie (8 bonnes réponses sur 10) : elle sera protégée plus longtemps.';
    default:
      return '';
  }
}

function boutonMode(zone, mode, { desactive = false, raison = '', or = false, detail = null } = {}) {
  const m = MODES[mode];
  if (desactive) {
    return `
      <div class="mode mode--desactive" aria-disabled="true">
        <span class="mode__nom">${esc(m.nom)}</span>
        <span class="mode__detail">${esc(raison)}</span>
      </div>`;
  }
  return `
    <a class="mode${or ? ' mode--or' : ''}" href="#/session/${esc(zone.id)}/${mode}">
      <span class="mode__nom">${esc(m.nom)}</span>
      <span class="mode__detail">${esc(detail ?? m.detail)}</span>
    </a>`;
}

function rendre(ecran, ctx, { royaume, zone }, nbQuestions) {
  const s = ctx.sauvegarde;
  const etat = etatZone(s, zone);
  const z = s.zones[zone.id] || {};
  const vue = estVue(s, zone);
  const nbEtoiles = etoiles(s, zone);
  const revanche = s.revanche.filter((r) => r.zone === zone.id).length;
  const fragiles = notionsFragiles(s, zone);
  const tout = nbQuestions ? nombreQuestions('tout', { disponibles: nbQuestions }) : 0;

  let encartGardien = '';
  if (etat === 'gardien') {
    encartGardien = `
      <section class="carte carte--gardien">
        <h2>Le gardien de la zone</h2>
        <p class="texte-2 petit">Sans rafale Éclair. Les erreurs te renvoient simplement à l'entraînement.</p>
        ${boutonMode(zone, 'gardien', { or: true })}
      </section>`;
  } else if (etat === 'conquise' || etat === 'menacee') {
    const texte = z.heroique
      ? `Vaincu le ${esc(dateLongue(z.heroique))}. Tu peux le défier à nouveau pour l'honneur.`
      : 'Plus dur et chronométré : 2 cœurs, 4 minutes, 9 bonnes réponses sur 10. Il donne la 3e étoile.';
    encartGardien = `
      <section class="carte carte--gardien">
        <h2>Boss héroïque${z.heroique ? ' ✓' : ''}</h2>
        <p class="texte-2 petit">${texte}</p>
        ${etat === 'menacee'
          ? '<p class="texte-braise petit">Défends d’abord la zone menacée.</p>'
          : boutonMode(zone, 'heroique', { or: !z.heroique })}
      </section>`;
  }

  let infoRevision = '';
  if (z.conquiseLe) {
    infoRevision = etat === 'menacee'
      ? '<p class="texte-2 petit">Révision due : une session réussie (80 %) la protège plus longtemps.</p>'
      : `<p class="texte-2 petit">Prochaine révision le ${esc(dateLongue(z.revision))}.</p>`;
  }

  ecran.innerHTML = `
    <a class="lien-retour" href="#/carte/${esc(royaume.id)}">← ${esc(royaume.nom)}</a>
    <header class="zone-tete">
      <h1>${esc(zone.nom)}</h1>
      <p class="texte-2">${esc(zone.chapitre)} · ${esc(zone.niveau)}</p>
      <p class="zone-tete__etat">${htmlEtat(etat, ETATS[etat].nom)} ${nbEtoiles ? htmlEtoiles(nbEtoiles) : ''}</p>
      ${infoRevision}
    </header>

    <div class="carte bulle">
      ${portraitOrla()}
      <p class="bulle__texte"><span class="bulle__nom">Orla</span>${esc(conseil(s, zone, etat))}</p>
    </div>

    <section class="carte">
      <h2>Notions</h2>
      <ul class="notions">
        ${zone.notions.map((n) => `
          <li class="notion">
            <span class="notion__nom">${esc(n.nom)}</span>
            ${htmlPastilles(maitrise(s, n.id))}
          </li>`).join('')}
      </ul>
      <p class="texte-2 petit">Une pastille se gagne au plus une fois par jour : au moins 2 bonnes réponses et au plus 1 erreur sur la notion.</p>
    </section>

    ${encartGardien}

    <section class="carte">
      <h2>Choisis ton mode</h2>
      ${nbQuestions ? `
        <div class="modes">
          ${boutonMode(zone, 'rapide')}
          ${boutonMode(zone, 'points-faibles', fragiles.length ? {} : { desactive: true, raison: 'Toutes les notions sont au maximum : bravo !' })}
          ${boutonMode(zone, 'standard')}
          ${boutonMode(zone, 'tout', { detail: `Toutes les notions · ${tout} questions` })}
          ${revanche ? boutonMode(zone, 'revanche', { detail: `${revanche} question${revanche > 1 ? 's' : ''} ratée${revanche > 1 ? 's' : ''} à reprendre` }) : ''}
        </div>` : '<p class="texte-2">Les questions de cette zone arrivent avec une prochaine mise à jour.</p>'}
    </section>

    <section class="carte">
      <div class="rangee">
        <a class="bouton" href="#/grimoire/${esc(zone.id)}">Ouvrir le Grimoire</a>
        <button type="button" class="bouton ${vue ? 'bouton--discret' : 'bouton--turquoise'}" id="bouton-vu">
          ${vue ? '✓ Vu en classe' : 'Marquer « Vu en classe »'}
        </button>
      </div>
    </section>`;
  typoArbre(ecran);

  ecran.querySelector('#bouton-vu').addEventListener('click', async () => {
    await ctx.modifier((sv) => {
      (sv.zones[zone.id] || (sv.zones[zone.id] = {})).vu = !vue;
    });
    ctx.toast(vue ? 'Zone retirée des chapitres vus en classe.' : 'Zone marquée « Vu en classe ».');
    ctx.rafraichir();
  });
}

export function afficher(ecran, ctx, params) {
  const zoneId = params[0];
  let actif = true;
  ecran.innerHTML = '<p class="chargement">Ouverture de la zone…</p>';
  trouverZone(zoneId)
    .then(async (trouve) => {
      if (!trouve) throw new Error(`Zone inconnue : ${zoneId}`);
      const questions = await chargerQuestions(zoneId).catch(() => []);
      if (actif) rendre(ecran, ctx, trouve, questions.length);
    })
    .catch((e) => {
      console.warn(e);
      if (!actif) return;
      ecran.innerHTML = `
        <div class="carte"><h1>Zone introuvable</h1>
        <p>Cette zone n'existe pas ou n'a pas pu être chargée.</p>
        <a class="bouton" href="#/carte">Retour à la carte</a></div>`;
      typoArbre(ecran);
    });
  return () => { actif = false; };
}
