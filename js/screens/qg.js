// QG (accueil) : conseil d'Orla, compte à rebours, jauges et journal de quêtes.

import { esc } from '../lib/dom.js';
import { typoArbre } from '../lib/typo.js';
import { portraitOrla } from '../lib/ui.js';
import { joursJusqua, dateLongue, aujourdhui, ecartJours } from '../lib/dates.js';
import { chargerRoyaumesOuverts } from '../lib/donnees.js';
import { jauges, etatZone, noterJauges } from '../lib/progression.js';
import { preparerQuetes, decrireQuete } from '../lib/quetes.js';
import { MODES } from '../lib/session.js';
import { verifierSerie, niveau } from '../lib/rpg.js';
import { chargerEquipement } from '../lib/donnees.js';
import { calquesPortes } from '../lib/equipement.js';
import { svgPersonnage } from '../lib/personnage.js';
import { htmlStatutHeros, htmlAttributs } from '../lib/ui-heros.js';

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

/** Orla rappelle chaque semaine de marquer les chapitres vus en classe. */
function rappelDu(s) {
  return !s.rappelVuLe || ecartJours(s.rappelVuLe, aujourdhui()) >= 7;
}

function messageOrla(s, zones) {
  const prenom = esc(s.joueur.prenom);
  const menacees = zones.filter((z) => etatZone(s, z) === 'menacee').length;
  if (!s.historique.length) {
    return `Bienvenue au QG, ${prenom}. Choisis une zone sur la Carte et lance ta première session. Les zones de 5e et de 4e sont déjà ouvertes.`;
  }
  if (menacees) {
    return `Le brouillard revient sur ${menacees} zone${menacees > 1 ? 's' : ''}. Une patrouille t'attend dans le journal de quêtes.`;
  }
  if (s.revanche.length) {
    return `Tu as ${s.revanche.length} question${s.revanche.length > 1 ? 's' : ''} en attente de revanche. C'est souvent là qu'on progresse le plus.`;
  }
  return `Content de te revoir, ${prenom}. Un peu chaque jour vaut mieux que beaucoup une fois : les pastilles se gagnent sur des jours différents.`;
}

function htmlJauges(j) {
  return `
    <div class="carte">
      <h2>Jauges</h2>
      <div class="jauge">
        <div class="jauge__tete"><span>À jour</span><span>${j.aJour} %</span></div>
        <div class="jauge__barre"><div class="jauge__remplissage" style="width:${j.aJour}%"></div></div>
      </div>
      <p class="texte-2 petit">Ta maîtrise des chapitres déjà vus en classe.</p>
      <div class="jauge jauge--or">
        <div class="jauge__tete"><span>Prêt pour le brevet</span><span>${j.pret} %</span></div>
        <div class="jauge__barre"><div class="jauge__remplissage" style="width:${j.pret}%"></div></div>
      </div>
      <p class="texte-2 petit">Tout le programme de maths et de français. Une zone menacée compte pour moitié.</p>
    </div>`;
}

function htmlQuetes(s, zones) {
  const liste = s.quetes.liste;
  if (!liste.length) {
    return `
      <div class="carte">
        <h2>Journal de quêtes</h2>
        <p class="texte-2">Aucune quête aujourd'hui. Explore la Carte librement !</p>
      </div>`;
  }
  return `
    <div class="carte">
      <h2>Journal de quêtes</h2>
      <ul class="quetes">
        ${liste.map((q) => {
          const zone = zones.find((z) => z.id === q.zone);
          const d = decrireQuete(q, zone);
          return `
            <li class="quete quete--${q.type}${q.faite ? ' quete--faite' : ''}">
              <a class="quete__lien" href="#/session/${esc(q.zone)}/${esc(q.mode)}" ${q.faite ? 'aria-label="Quête accomplie, rejouer"' : ''}>
                <span class="quete__case" aria-hidden="true">${q.faite ? '✓' : ''}</span>
                <span class="quete__texte">
                  <span class="quete__titre">${esc(d.titre)}${q.faite ? ' · accomplie' : ''}</span>
                  <span class="quete__detail">${esc(d.texte)} <span class="texte-2">(${esc(MODES[q.mode].nom)})</span></span>
                </span>
              </a>
            </li>`;
        }).join('')}
      </ul>
    </div>`;
}

export function afficher(ecran, ctx) {
  const s = ctx.sauvegarde;
  let actif = true;
  // Jours manqués : un bouclier protège la série, sinon elle repart de zéro.
  const avantSerie = s.heros.serie.actuelle;
  const verif = verifierSerie(s.heros);
  if (verif.boucliersUtilises || verif.brisee) {
    ctx.modifier(() => {});
    if (verif.boucliersUtilises) {
      ctx.toast(`Ton bouclier a protégé ta série de ${avantSerie} jour${avantSerie > 1 ? 's' : ''} !`, { duree: 5000 });
    } else {
      ctx.toast(`Ta série de ${avantSerie} jour${avantSerie > 1 ? 's' : ''} s’est éteinte. Une session aujourd’hui la rallume !`, { duree: 5000 });
    }
  }
  ecran.innerHTML = `
    <h1>QG de ${esc(s.joueur.prenom)}</h1>
    ${htmlStatutHeros(s)}
    <div id="qg-orla"></div>
    ${compteARebours(s.parametres.dateBrevet)}
    <div id="qg-progression"><p class="chargement" style="margin-top:20px">Chargement…</p></div>`;

  // Avatar : le personnage équipé, cadré sur le buste.
  chargerEquipement('mage').then((objets) => {
    const cadre = actif && ecran.querySelector('.statut-heros__portrait');
    if (!cadre) return;
    cadre.innerHTML = svgPersonnage({
      calques: calquesPortes(s.heros, objets), modeArmes: s.heros.modeArmes,
      niveau: niveau(s.heros.xp).niveau, prefixe: 'qg', viewBox: '52 0 96 120',
    });
  }).catch(() => {});

  chargerRoyaumesOuverts()
    .then(async (royaumes) => {
      if (!actif) return;
      const valeurs = jauges(ctx.sauvegarde, royaumes);
      const quetesNeuves = preparerQuetes(ctx.sauvegarde, royaumes);
      const dernier = ctx.sauvegarde.suiviJauges.at(-1);
      const jaugesChangees = !dernier || dernier.jour !== aujourdhui() || dernier.aJour !== valeurs.aJour || dernier.pret !== valeurs.pret;
      if (quetesNeuves || jaugesChangees) await ctx.modifier((sv) => noterJauges(sv, valeurs));
      if (!actif) return;
      const zones = royaumes.flatMap((r) => r.zones);
      const orla = ecran.querySelector('#qg-orla');
      if (rappelDu(s)) {
        orla.innerHTML = `
          <div class="carte bulle">
            ${portraitOrla()}
            <div class="bulle__texte">
              <span class="bulle__nom">Orla</span>
              <p>As-tu commencé un nouveau chapitre en classe cette semaine ? Marque-le « Vu en classe » sur la Carte : ta jauge À jour en tiendra compte.</p>
              <div class="rangee">
                <a class="bouton bouton--petit bouton--turquoise" href="#/carte" data-rappel>Voir la carte</a>
                <button type="button" class="bouton bouton--petit bouton--discret" data-rappel>Rien de nouveau</button>
              </div>
            </div>
          </div>`;
        orla.querySelectorAll('[data-rappel]').forEach((el) => el.addEventListener('click', () => {
          ctx.modifier((sv) => { sv.rappelVuLe = aujourdhui(); });
          if (el.tagName === 'BUTTON') ctx.rafraichir();
        }));
      } else {
        orla.innerHTML = `
          <div class="carte bulle">
            ${portraitOrla()}
            <p class="bulle__texte"><span class="bulle__nom">Orla</span>${messageOrla(s, zones)}</p>
          </div>`;
      }
      ecran.querySelector('#qg-progression').innerHTML = htmlJauges(jauges(s, royaumes)) + htmlQuetes(s, zones)
        + `<div class="carte"><h2>Attributs</h2>${htmlAttributs(s.heros)}
           <p class="texte-2 petit">Chaque royaume nourrit un attribut : +1 tous les 150 XP gagnés dans ce royaume.</p></div>`;
      typoArbre(ecran);
    })
    .catch((e) => {
      console.warn(e);
      if (actif) ecran.querySelector('#qg-progression').innerHTML = '<p class="texte-2">Les zones n\'ont pas pu être chargées.</p>';
    });
  return () => { actif = false; };
}
