// Écran de session : enchaîne les questions, corrige, puis affiche le bilan.

import { esc, riche } from '../lib/dom.js';
import { typoArbre } from '../lib/typo.js';
import { confirmer, portraitOrla, portraitBram, ouvrirGrimoire, htmlPastilles } from '../lib/ui.js';
import { trouverZone, chargerQuestions, chargerRoyaumesOuverts, chargerEquipement, chargerButin } from '../lib/donnees.js';
import { attribuerRecompenses } from '../lib/butin.js';
import { definirAvantMiseAJour } from '../lib/mises-a-jour.js';
import { estZoneSprint, preparerSprint } from '../lib/sprint.js';
import { svgObjet } from '../lib/personnage.js';
import { svgCuriosite } from '../lib/ui-heros.js';
import { RARETES } from '../lib/equipement.js';
import {
  construireSession, noterReponse, terminerQuestion, enregistrerSession, ECLAIR_SECONDES, MODES, BOSS,
} from '../lib/session.js';
import { etatZone, maitrise, notionsFragiles, jauges, noterJauges, SEUIL_REUSSITE, SEUIL_HEROIQUE } from '../lib/progression.js';
import { niveau, CLASSES, familier } from '../lib/rpg.js';

export const TITRE = 'Session';
export const PLEIN_ECRAN = true;
export const ONGLET = 'carte';

const LETTRES = 'ABCDEFGH';

function formaterDuree(secondes) {
  const m = Math.floor(secondes / 60);
  const s = String(secondes % 60).padStart(2, '0');
  return `${m}:${s}`;
}

export function afficher(ecran, ctx, params) {
  const zoneId = params[0];
  const mode = estZoneSprint(params[0]) ? 'sprint' : MODES[params[1]] ? params[1] : 'standard';
  const minuteurs = new Set();
  let actif = true;
  // Écran quitté (autre écran affiché) : le bilan ne doit plus s'afficher ici.
  const nav = { quitte: false, avant: ctx.hashPrecedent };
  const nettoyer = () => {
    actif = false;
    for (const id of minuteurs) clearInterval(id);
    minuteurs.clear();
  };

  ecran.innerHTML = '<p class="chargement">Préparation de la session…</p>';

  const chargement = estZoneSprint(zoneId)
    ? preparerSprint(ctx.sauvegarde, zoneId.slice('sprint-'.length)).then(({ royaume, zone, questions }) => [{ royaume, zone }, questions])
    : trouverZone(zoneId).then(async (trouve) => {
      if (!trouve) throw new Error(`Zone inconnue : ${zoneId}`);
      return [trouve, await chargerQuestions(zoneId)];
    });
  chargement
    .then(([trouve, questions]) => {
      if (!actif) return;   // le joueur a déjà quitté l'écran
      lancer(ecran, ctx, trouve, questions, mode, minuteurs, nettoyer, nav);
    })
    .catch((e) => {
      console.warn(e);
      ecran.innerHTML = `
        <div class="carte"><h1>Zone introuvable</h1>
        <p>Cette zone n'existe pas ou n'a pas pu être chargée.</p>
        <a class="bouton" href="#/carte">Retour à la carte</a></div>`;
      typoArbre(ecran);
    });

  return () => { nav.quitte = true; nettoyer(); };
}

/**
 * Protège la session contre le bouton « Retour » du téléphone.
 *
 * L'historique devient : [écran d'avant] [session] [garde]. « Retour » retire
 * la garde sans changer d'adresse : pendant les questions, on demande
 * confirmation ; après le bilan, on va à la zone. L'entrée « session » est
 * marquée : y revenir plus tard ne relance pas les questions (voir app.js).
 */
function protegerHistorique(ctx, nav, destRetour) {
  const hashSession = location.hash;
  history.replaceState({ bq: 'session' }, '');
  history.pushState({ bq: 'garde' }, '');
  let sortie = null;
  let enConfirmation = false;

  definirAvantMiseAJour(() => (nav.fini ? Promise.resolve(true) : confirmer({
    titre: 'Mettre à jour maintenant ?',
    message: 'L’app va redémarrer : les réponses de cette session ne seront pas enregistrées. Tu peux aussi finir la session d’abord.',
    ok: 'Mettre à jour',
    annuler: 'Finir la session',
  })));

  // Nous sommes sur l'entrée « session » : on la remplace par la destination,
  // ou on recule si la destination est justement l'écran d'avant.
  const sortir = (dest) => {
    if (nav.avant && nav.avant === `#/${dest}`) history.back();
    else ctx.remplacerRoute(dest);
  };
  // Depuis l'entrée « garde » : on la retire d'abord.
  nav.quitterVers = (dest) => {
    sortie = dest;
    history.back();
  };

  ctx.surRetour(async () => {
    if (location.hash !== hashSession || !history.state || history.state.bq !== 'session') return;
    if (sortie !== null) {
      const dest = sortie;
      sortie = null;
      sortir(dest);
      return;
    }
    if (nav.fini) {
      sortir(destRetour);
      return;
    }
    // Pendant les questions : on remet la garde et on demande.
    history.pushState({ bq: 'garde' }, '');
    if (enConfirmation) return;
    enConfirmation = true;
    const ok = await confirmer({
      titre: 'Quitter la session ?',
      message: 'Les réponses de cette session ne seront pas enregistrées.',
      ok: 'Quitter',
      annuler: 'Continuer',
    });
    enConfirmation = false;
    if (ok && !nav.fini && !nav.quitte) nav.quitterVers(destRetour);
  });
}

/** Options de tirage selon le mode et la maîtrise actuelle. */
function optionsSession(s, zone, mode) {
  // Sprint : on mélange d'abord, pour que les notions à égalité viennent de toute la carte.
  const notions = zone.sprint ? [...zone.notions].sort(() => Math.random() - 0.5) : [...zone.notions];
  const priorite = notions
    .sort((a, b) => maitrise(s, a.id) - maitrise(s, b.id))
    .map((n) => n.id);
  const options = { mode, priorite };
  if (mode === 'points-faibles') {
    const fragiles = new Set(notionsFragiles(s, zone).map((n) => n.id));
    options.filtre = (q) => fragiles.has(q.notion);
    options.fragiles = fragiles.size;
  } else if (mode === 'revanche') {
    const ratees = new Set(s.revanche.filter((r) => r.zone === zone.id).map((r) => r.q));
    options.filtre = (q) => ratees.has(q.id);
  }
  return options;
}

function lancer(ecran, ctx, { royaume, zone }, questions, mode, minuteurs, nettoyer, nav) {
  const etatAvant = etatZone(ctx.sauvegarde, zone);
  const session = construireSession(zone, questions, optionsSession(ctx.sauvegarde, zone, mode));
  const total = session.questions.length;
  const boss = BOSS[mode] || null;
  // Points de vie du boss : le nombre de bonnes réponses qu'il faut pour le vaincre.
  const pvBoss = Math.ceil(total * (mode === 'heroique' ? SEUIL_HEROIQUE : SEUIL_REUSSITE));
  if (!total) {
    nettoyer();
    ecran.innerHTML = `
      <div class="carte"><h1>Rien à revoir</h1>
      <p>${zone.sprint ? 'Aucune zone de ce royaume n’est encore marquée « Vu en classe ».' : 'Il n\'y a plus de question dans ce mode pour cette zone. Bravo !'}</p>
      <a class="bouton bouton--or" href="#/${zone.sprint ? `carte/${esc(zone.royaume)}` : `zone/${esc(zone.id)}`}">Retour</a></div>`;
    typoArbre(ecran);
    return;
  }

  const destRetour = zone.sprint ? `carte/${zone.royaume}` : `zone/${zone.id}`;
  protegerHistorique(ctx, nav, destRetour);

  ecran.innerHTML = `
    <div class="session">
      <header class="session__tete">
        <button type="button" class="bouton-icone" id="bouton-quitter" aria-label="Quitter la session">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg>
        </button>
        <div class="session__progression" role="progressbar" aria-label="Progression" aria-valuemin="0" aria-valuemax="${total}" aria-valuenow="0">
          <div class="session__progression-barre"></div>
        </div>
        <span class="session__chrono" aria-label="Temps écoulé">0:00</span>
      </header>
      <p class="session__mode">${esc(zone.nom)} · ${esc(MODES[mode].nom)}</p>
      ${boss ? `
        <section class="boss" aria-label="Combat">
          <div class="boss__ligne">
            <span class="boss__nom">${esc(nomBoss(zone, mode))}</span>
            <span class="boss__coeurs" id="boss-coeurs"></span>
          </div>
          <div class="boss__vie" role="meter" aria-label="Vie du boss" aria-valuemin="0" aria-valuemax="${pvBoss}" aria-valuenow="${pvBoss}">
            <div class="boss__vie-barre"></div>
          </div>
        </section>` : ''}
      <p class="session__infos"><span id="session-compteur"></span><span id="session-combo" class="session__combo" aria-live="polite"></span></p>
      <section id="zone-question" aria-live="polite"></section>
    </div>`;

  const elChrono = ecran.querySelector('.session__chrono');
  const limite = boss?.secondes;
  if (limite) {
    elChrono.setAttribute('aria-label', 'Temps restant');
    elChrono.textContent = formaterDuree(limite);
    elChrono.classList.add('session__chrono--compte');
  }
  const idChrono = setInterval(() => {
    const ecoule = Math.round((Date.now() - session.debut) / 1000);
    if (!limite) {
      elChrono.textContent = formaterDuree(ecoule);
      return;
    }
    const reste = Math.max(0, limite - ecoule);
    elChrono.textContent = formaterDuree(reste);
    elChrono.classList.toggle('session__chrono--urgent', reste <= 30);
    if (reste === 0 && session.index < total) {
      session.defaite = true;
      session.tempsEcoule = true;
      session.index = total;
      nettoyer();
      terminer(ecran, ctx, session, zone, etatAvant, nav);
    }
  }, 1000);
  minuteurs.add(idChrono);

  ecran.querySelector('#bouton-quitter').addEventListener('click', async () => {
    const ok = await confirmer({
      titre: 'Quitter la session ?',
      message: 'Les réponses de cette session ne seront pas enregistrées.',
      ok: 'Quitter',
      annuler: 'Continuer',
    });
    if (ok && !nav.fini && !nav.quitte) nav.quitterVers(destRetour);
  });

  const zoneQ = ecran.querySelector('#zone-question');

  const majEntete = () => {
    const barre = ecran.querySelector('.session__progression');
    barre.setAttribute('aria-valuenow', String(session.index));
    barre.firstElementChild.style.width = `${(session.index / total) * 100}%`;
    ecran.querySelector('#session-compteur').textContent = `Question ${Math.min(session.index + 1, total)} sur ${total}`;
    ecran.querySelector('#session-combo').textContent = session.combo >= 2 ? `Combo ×${session.combo}` : '';
    if (boss) {
      const coeurs = ecran.querySelector('#boss-coeurs');
      coeurs.innerHTML = Array.from({ length: boss.coeurs }, (_, i) => htmlCoeur(i < session.coeurs)).join('');
      coeurs.setAttribute('aria-label', `${session.coeurs} cœur${session.coeurs > 1 ? 's' : ''} sur ${boss.coeurs}`);
      const touches = session.resultats.filter((r) => r.ok).length;
      const pv = Math.max(0, pvBoss - touches);
      const vie = ecran.querySelector('.boss__vie');
      vie.setAttribute('aria-valuenow', String(pv));
      vie.firstElementChild.style.width = `${(pv / pvBoss) * 100}%`;
    }
  };

  const suivante = () => {
    if (session.index >= total) return;   // protection contre un double appui
    session.index += 1;
    if (session.defaite) session.index = total;
    if (session.index >= total) {
      nettoyer();
      terminer(ecran, ctx, session, zone, etatAvant, nav);
      return;
    }
    afficherQuestion();
  };

  const outils = { session, zone, ctx, minuteurs, majEntete, suivante, estDerniere: () => session.index === total - 1 || session.defaite };

  function afficherQuestion() {
    majEntete();
    const q = session.questions[session.index];
    zoneQ.innerHTML = '';
    const rendu = { qcm: rendreQcm, erreur: rendreErreur, eclair: rendreEclair, ordre: rendreOrdre }[q.format];
    rendu(zoneQ, q, outils);
    typoArbre(zoneQ);
    window.scrollTo(0, 0);
  }

  afficherQuestion();
}

function nomBoss(zone, mode) {
  return mode === 'heroique' ? `Gardien héroïque · ${zone.nom}` : `Gardien · ${zone.nom}`;
}

function htmlCoeur(plein) {
  return `<svg class="coeur${plein ? '' : ' coeur--vide'}" viewBox="0 0 24 24" aria-hidden="true">
    <path d="M12 20.5s-7.5-4.6-9.2-9.3C1.6 7.8 3.7 4.5 7 4.5c2.1 0 3.6 1.2 5 3 1.4-1.8 2.9-3 5-3 3.3 0 5.4 3.3 4.2 6.7-1.7 4.7-9.2 9.3-9.2 9.3z"/>
  </svg>`;
}

// ---------- Correction commune ----------

function afficherCorrection(conteneur, q, ok, explication, outils, complement = '') {
  const { zone, estDerniere, suivante, majEntete } = outils;
  majEntete();
  const bloc = document.createElement('div');
  bloc.className = `correction correction--${ok ? 'juste' : 'faux'}`;
  bloc.tabIndex = -1;
  bloc.innerHTML = `
    <p class="correction__verdict">${ok ? '✓ Juste !' : '✗ Pas tout à fait…'}</p>
    ${explication ? `<p>${riche(explication)}</p>` : ''}
    ${complement}
    <div class="regle">
      <p class="regle__titre">La règle</p>
      <p>${riche(q.regle)}</p>
      ${q.application ? `<p class="regle__titre">Ici</p><p>${riche(q.application)}</p>` : ''}
    </div>
    <div class="correction__actions">
      <button type="button" class="bouton" data-action="grimoire">Ouvrir le Grimoire</button>
      <button type="button" class="bouton bouton--or" data-action="suivante">${estDerniere() ? 'Voir le bilan' : 'Question suivante'}</button>
    </div>`;
  conteneur.append(bloc);
  typoArbre(bloc);
  bloc.querySelector('[data-action="grimoire"]').addEventListener('click', () => ouvrirGrimoire(q.zone || zone.id));
  bloc.querySelector('[data-action="suivante"]').addEventListener('click', (ev) => {
    ev.currentTarget.disabled = true;
    suivante();
  }, { once: true });
  bloc.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  bloc.focus({ preventScroll: true });
}

function enonceHtml(q) {
  return `
    ${q.habillage ? '<p class="question__habillage">Quête</p>' : ''}
    <p class="question__enonce">${riche(q.enonce)}</p>`;
}

// ---------- QCM ----------

function rendreQcm(conteneur, q, outils) {
  conteneur.innerHTML = `
    <div class="question">
      ${enonceHtml(q)}
      <div class="choix" role="group" aria-label="Réponses possibles">
        ${q.ordreChoix.map((i, k) => `
          <button type="button" class="choix__bouton" data-i="${i}">
            <span class="choix__lettre" aria-hidden="true">${LETTRES[k]}</span>
            <span class="choix__texte">${riche(q.choix[i])}</span>
          </button>`).join('')}
      </div>
    </div>`;
  conteneur.querySelectorAll('.choix__bouton').forEach((bouton) => {
    bouton.addEventListener('click', () => {
      const i = Number(bouton.dataset.i);
      const ok = i === q.bonne_reponse;
      conteneur.querySelectorAll('.choix__bouton').forEach((b) => {
        b.disabled = true;
        const j = Number(b.dataset.i);
        if (j === q.bonne_reponse) b.classList.add('choix__bouton--juste');
        else if (j === i) b.classList.add('choix__bouton--faux');
      });
      bouton.classList.add('choix__bouton--choisi');
      noterReponse(outils.session, q, ok);
      terminerQuestion(outils.session, q, ok);
      afficherCorrection(conteneur, q, ok, q.explications[i], outils);
    });
  });
}

// ---------- Trouve l'erreur ----------

function rendreErreur(conteneur, q, outils) {
  conteneur.innerHTML = `
    <div class="question">
      ${q.habillage ? '<p class="question__habillage">Quête</p>' : ''}
      <div class="bulle">
        ${portraitBram()}
        <p class="bulle__texte"><span class="bulle__nom">Bram, l'apprenti</span>${riche(q.enonce)}</p>
      </div>
      <ol class="lignes" aria-label="Solution de Bram">
        ${q.lignes.map((l, i) => `
          <li><button type="button" class="ligne" data-i="${i}">
            <span class="ligne__num" aria-hidden="true">${i + 1}</span>
            <span>${riche(l)}</span>
          </button></li>`).join('')}
      </ol>
    </div>`;
  conteneur.querySelectorAll('.ligne').forEach((bouton) => {
    bouton.addEventListener('click', () => {
      const i = Number(bouton.dataset.i);
      const ok = i === q.bonne_reponse;
      conteneur.querySelectorAll('.ligne').forEach((b) => {
        b.disabled = true;
        const j = Number(b.dataset.i);
        if (j === q.bonne_reponse) b.classList.add('ligne--fautive');
        else if (j === i) b.classList.add('ligne--choisie');
      });
      noterReponse(outils.session, q, ok);
      terminerQuestion(outils.session, q, ok);
      const complement = ok ? '' : `<p><strong>La ligne fautive était la ligne ${q.bonne_reponse + 1}.</strong> ${riche(q.explications[q.bonne_reponse])}</p>`;
      afficherCorrection(conteneur, q, ok, q.explications[i], outils, complement);
    });
  });
}

// ---------- Éclair ----------

function rendreEclair(conteneur, q, outils) {
  const affirmations = q.affirmationsJouees;
  let index = 0;
  let justes = 0;
  let minuteur = null;

  conteneur.innerHTML = `
    <div class="question eclair">
      <p class="question__enonce"><span class="eclair__titre">Éclair</span> ${riche(q.enonce)}</p>
      <div id="eclair-corps"></div>
    </div>`;
  const corps = conteneur.querySelector('#eclair-corps');

  const arreter = () => {
    if (minuteur) { clearInterval(minuteur); outils.minuteurs.delete(minuteur); minuteur = null; }
  };

  function repondre(reponse) {
    arreter();
    const a = affirmations[index];
    const ok = reponse === a.vrai;
    if (ok) justes += 1;
    noterReponse(outils.session, q, ok);
    outils.majEntete();
    corps.querySelectorAll('.eclair__bouton').forEach((b) => { b.disabled = true; });
    const derniere = index === affirmations.length - 1;
    const verdict = reponse === null ? '⏱ Temps écoulé' : ok ? '✓ Juste' : '✗ Faux';
    const retour = document.createElement('div');
    retour.className = `eclair__retour eclair__retour--${ok ? 'juste' : 'faux'}`;
    retour.innerHTML = `
      <p><strong>${verdict}.</strong> ${riche(a.explication)}</p>
      <button type="button" class="bouton bouton--or bouton--plein">${derniere ? 'Voir la règle' : 'Affirmation suivante'}</button>`;
    corps.append(retour);
    typoArbre(retour);
    const bouton = retour.querySelector('button');
    bouton.focus();
    bouton.addEventListener('click', () => {
      if (!derniere) {
        index += 1;
        poser();
        return;
      }
      const tout = justes === affirmations.length;
      terminerQuestion(outils.session, q, tout);
      corps.innerHTML = `<p class="eclair__score">Rafale terminée : ${justes} sur ${affirmations.length}.</p>`;
      afficherCorrection(conteneur, q, tout, tout ? 'Sans faute !' : 'Relis la règle pour les affirmations manquées.', outils);
    });
  }

  function poser() {
    const a = affirmations[index];
    corps.innerHTML = `
      <p class="eclair__compteur">${index + 1} / ${affirmations.length}</p>
      <div class="eclair__temps" role="timer" aria-label="Temps restant">
        <div class="eclair__temps-barre"></div>
      </div>
      <p class="eclair__secondes"><span>${ECLAIR_SECONDES}</span> s</p>
      <p class="eclair__affirmation">${riche(a.texte)}</p>
      <div class="eclair__boutons">
        <button type="button" class="bouton eclair__bouton eclair__bouton--vrai" data-r="1">Vrai</button>
        <button type="button" class="bouton eclair__bouton eclair__bouton--faux" data-r="0">Faux</button>
      </div>`;
    typoArbre(corps);
    corps.querySelectorAll('.eclair__bouton').forEach((b) => {
      b.addEventListener('click', () => repondre(b.dataset.r === '1'));
    });
    const barre = corps.querySelector('.eclair__temps-barre');
    const secondes = corps.querySelector('.eclair__secondes span');
    const debut = Date.now();
    const duree = ECLAIR_SECONDES * 1000;
    minuteur = setInterval(() => {
      const reste = Math.max(0, duree - (Date.now() - debut));
      barre.style.width = `${(reste / duree) * 100}%`;
      secondes.textContent = String(Math.ceil(reste / 1000));
      if (reste <= 0) repondre(null);
    }, 100);
    outils.minuteurs.add(minuteur);
  }

  poser();
}

// ---------- Remise en ordre ----------

function rendreOrdre(conteneur, q, outils) {
  const choisis = [];   // indices d'éléments, dans l'ordre touché

  conteneur.innerHTML = `
    <div class="question">
      ${enonceHtml(q)}
      <p class="texte-2 petit">Touche les étapes dans l'ordre. Touche une étape déjà placée pour la retirer.</p>
      <ol class="ordre__reponse" aria-label="Ton ordre"></ol>
      <div class="ordre__reserve" role="group" aria-label="Étapes à placer"></div>
      <div class="rangee">
        <button type="button" class="bouton bouton--or" id="ordre-valider" disabled>Valider</button>
      </div>
    </div>`;
  const elReponse = conteneur.querySelector('.ordre__reponse');
  const elReserve = conteneur.querySelector('.ordre__reserve');
  const valider = conteneur.querySelector('#ordre-valider');

  function dessiner() {
    elReponse.innerHTML = choisis.map((i, k) => `
      <li><button type="button" class="ordre__element ordre__element--place" data-i="${i}">
        <span class="ligne__num" aria-hidden="true">${k + 1}</span><span>${riche(q.elements[i])}</span>
      </button></li>`).join('');
    elReserve.innerHTML = q.ordreElements.filter((i) => !choisis.includes(i)).map((i) => `
      <button type="button" class="ordre__element" data-i="${i}"><span>${riche(q.elements[i])}</span></button>`).join('');
    valider.disabled = choisis.length !== q.elements.length;
    typoArbre(elReponse);
    typoArbre(elReserve);
  }

  conteneur.addEventListener('click', (ev) => {
    const b = ev.target.closest('.ordre__element');
    if (!b || b.disabled) return;
    const i = Number(b.dataset.i);
    const pos = choisis.indexOf(i);
    if (pos === -1) choisis.push(i);
    else choisis.splice(pos, 1);
    dessiner();
  });

  valider.addEventListener('click', () => {
    const ok = choisis.every((v, k) => v === k);
    valider.disabled = true;
    conteneur.querySelectorAll('.ordre__element').forEach((b) => { b.disabled = true; });
    elReponse.querySelectorAll('li').forEach((li, k) => {
      li.firstElementChild.classList.add(choisis[k] === k ? 'ordre__element--juste' : 'ordre__element--faux');
    });
    noterReponse(outils.session, q, ok);
    terminerQuestion(outils.session, q, ok);
    const complement = ok ? '' : `
      <p class="regle__titre">Le bon ordre</p>
      <ol class="ordre__solution">${q.elements.map((e) => `<li>${riche(e)}</li>`).join('')}</ol>`;
    afficherCorrection(conteneur, q, ok, q.explication, outils, complement);
  });

  dessiner();
}

// ---------- Bilan ----------

const EVENEMENTS = {
  conquete: { titre: 'Zone conquise !', texte: 'Le gardien est vaincu : la zone est à toi. Pense à la défendre quand elle sera menacée.', classe: 'or' },
  'gardien-rate': { titre: 'Le gardien résiste', texte: `Il faut ${Math.round(SEUIL_REUSSITE * 10)} bonnes réponses sur 10. Revois les points ratés et retente ta chance.`, classe: 'braise' },
  defendue: { titre: 'Zone défendue !', texte: 'Elle est protégée plus longtemps avant la prochaine révision.', classe: 'turquoise' },
  heroique: { titre: 'Boss héroïque vaincu !', texte: 'La 3e étoile brille sur cette zone. Un exploit digne des légendes.', classe: 'or' },
  'heroique-rate': { titre: 'Le gardien héroïque tient bon', texte: 'Il faut 9 bonnes réponses sur 10, avec 2 cœurs et 4 minutes. Entraîne-toi encore un peu et reviens le défier.', classe: 'braise' },
  'defense-ratee': { titre: 'Défense fragile', texte: 'La zone reste menacée et sa protection raccourcit. Revois le Grimoire puis retente.', classe: 'braise' },
};

/** Carte d'une récompense : rayons et lueur selon la rareté (coupés par prefers-reduced-motion). */
function htmlRecompense(r, i) {
  const rarete = RARETES[r.rarete]?.nom || '';
  if (r.type === 'ecus') {
    return `<section class="carte recompense"><p class="recompense__raison">${esc(r.raison)}</p>
      <p class="recompense__nom texte-or">+${r.ecus} écus</p></section>`;
  }
  const o = r.objet;
  const visuel = r.type === 'equipement'
    ? svgObjet(o.emplacement, o.calque, `rec${i}`)
    : svgCuriosite(o.zone_liee.split('-')[0], o.rarete);
  return `
    <section class="carte recompense recompense--${r.rarete}">
      <p class="recompense__titre">${r.surprise ? 'Butin surprise !' : r.type === 'equipement' ? 'Nouvel équipement !' : 'Coffre ouvert !'}</p>
      <div class="recompense__scene">
        <span class="recompense__rayons" aria-hidden="true"></span>
        <span class="recompense__objet">${visuel}</span>
      </div>
      <p class="recompense__nom">${esc(o.nom)}</p>
      <p class="recompense__rarete rarete--${r.rarete}">${esc(rarete)} · ${esc(r.raison)}</p>
      ${r.type === 'curiosite' ? `
        <p class="recompense__phrase">${esc(o.phrase_rigolote)}</p>
        <p class="recompense__anecdote"><strong>Le savais-tu ?</strong> ${esc(o.anecdote)}</p>
        <a class="bouton bouton--petit" href="#/cabinet">Voir le Cabinet de curiosités</a>`
        : `<p class="recompense__phrase">${esc(o.description)}</p>
        <a class="bouton bouton--petit" href="#/heros">L’équiper</a>`}
    </section>`;
}

function messageOrla(b) {
  if (b.taux === 100) return 'Sans faute ! Tes réponses sont solides comme les remparts.';
  if (b.taux >= 70) return 'Belle session ! Revois les quelques points ratés et ce sera parfait.';
  if (b.taux >= 40) return 'Tu progresses. Relis le Grimoire puis retente la zone : ça va rentrer.';
  return 'Pas de panique : commence par le Grimoire, puis reviens. Chaque erreur t\'apprend quelque chose.';
}

async function terminer(ecran, ctx, session, zone, etatAvant, nav) {
  // Une seule fois (fin du chrono et dernière réponse au même moment, par exemple).
  if (nav.fini) return;
  nav.fini = true;
  ecran.querySelector('#zone-question').innerHTML = '<p class="chargement">Calcul du bilan…</p>';
  const royaumeId = zone.royaume || zone.id.split('-')[0];
  const [royaumes, equipement, butin] = await Promise.all([
    chargerRoyaumesOuverts().catch(() => []),
    chargerEquipement('mage').catch(() => []),
    chargerButin(royaumeId).catch(() => []),
  ]);
  const avant = jauges(ctx.sauvegarde, royaumes);
  let b;
  let recompenses = [];
  await ctx.modifier((s) => {
    b = enregistrerSession(s, session, { etatAvant });
    recompenses = attribuerRecompenses(s.heros, b, { zoneId: zone.id, mode: session.mode, equipement, butin });
  });
  const apres = jauges(ctx.sauvegarde, royaumes);
  if (royaumes.length) await ctx.modifier((sv) => noterJauges(sv, apres));
  // Le joueur a quitté pendant le calcul : la session est enregistrée, rien à afficher.
  if (nav.quitte) return;
  const s = ctx.sauvegarde;
  const nomNotion = (id) => zone.notions.find((n) => n.id === id)?.nom || id;
  const evt = b.evenement && EVENEMENTS[b.evenement];
  const h = s.heros;
  const nv = niveau(h.xp);
  const fam = familier(h);
  const raisonDefaite = session.tempsEcoule ? 'Le temps est écoulé.' : b.defaite ? 'Tu n’as plus de cœur.' : '';

  const lignesNotions = [
    ...b.notions.gagnees.map((id) => `<li class="notion"><span class="notion__nom">+1 · ${esc(nomNotion(id))}</span>${htmlPastilles(maitrise(s, id))}</li>`),
    ...b.notions.perdues.map((id) => `<li class="notion notion--perte"><span class="notion__nom">−1 · ${esc(nomNotion(id))}</span>${htmlPastilles(maitrise(s, id))}</li>`),
  ];

  ecran.innerHTML = `
    <div class="bilan">
      <h1>Session terminée</h1>
      <p class="texte-2">${esc(zone.nom)} · ${esc(MODES[session.mode].nom)}</p>
      ${evt ? `
        <section class="carte evenement evenement--${evt.classe}">
          <h2>${esc(evt.titre)}</h2>
          <p>${esc(evt.texte)}</p>
        </section>` : ''}
      <div class="carte bulle">
        ${portraitOrla()}
        <p class="bulle__texte"><span class="bulle__nom">Orla</span>${esc(messageOrla(b))}</p>
      </div>
      ${raisonDefaite ? `<p class="texte-braise">${esc(raisonDefaite)}</p>` : ''}
      ${recompenses.map(htmlRecompense).join('')}
      ${b.niveaux.niveauApres > b.niveaux.niveauAvant ? `
        <section class="carte evenement evenement--or niveau-gagne">
          <h2>Niveau ${b.niveaux.niveauApres} !</h2>
          <p>Ton héros gagne en puissance.${[5, 12, 30].some((p) => b.niveaux.niveauAvant < p && b.niveaux.niveauApres >= p) ? ' Une nouvelle apparence est débloquée !' : ''}</p>
        </section>` : ''}
      <section class="carte gains">
        <h2>Butin de la session</h2>
        <div class="stats">
          <div class="stat"><span class="stat__valeur texte-or">+${b.gains.xp}</span><span class="stat__nom">XP</span></div>
          <div class="stat"><span class="stat__valeur texte-or">+${b.gains.ecus}</span><span class="stat__nom">écus</span></div>
          <div class="stat"><span class="stat__valeur texte-braise">${b.serie.apres}</span><span class="stat__nom">jour${b.serie.apres > 1 ? 's' : ''} de série</span></div>
        </div>
        <ul class="gains__details">
          ${b.gains.details.map((d) => `<li${d.classe ? ' class="gains__classe"' : ''}><span>${esc(d.texte)}</span>${d.xp ? `<span>${d.xp > 0 ? '+' : '−'}${Math.abs(d.xp)} XP</span>` : ''}</li>`).join('')}
        </ul>
        <div class="jauge jauge--or">
          <div class="jauge__tete"><span>Niveau ${nv.niveau}</span><span>${nv.dansNiveau} / ${nv.pourSuivant} XP</span></div>
          <div class="jauge__barre"><div class="jauge__remplissage" style="width:${Math.round((nv.dansNiveau / nv.pourSuivant) * 100)}%"></div></div>
        </div>
        ${b.serie.augmente ? `<p class="petit texte-braise">La flamme grandit : ${b.serie.apres} jour${b.serie.apres > 1 ? 's' : ''} d’affilée${fam && b.serie.apres === 30 ? ` · ${esc(fam.nom)} évolue !` : ''}.</p>` : ''}
        ${b.records.map((r) => `<p class="petit texte-turquoise">Nouveau record ! ${esc(r)}</p>`).join('')}
      </section>
      <div class="stats carte">
        <div class="stat"><span class="stat__valeur">${b.justes}/${b.total}</span><span class="stat__nom">réponses justes</span></div>
        <div class="stat"><span class="stat__valeur">×${b.comboMax}</span><span class="stat__nom">meilleur combo</span></div>
        <div class="stat"><span class="stat__valeur">${formaterDuree(b.duree)}</span><span class="stat__nom">durée</span></div>
      </div>
      <section class="carte">
        <h2>Progression</h2>
        ${lignesNotions.length
          ? `<ul class="notions">${lignesNotions.join('')}</ul>`
          : '<p class="texte-2 petit">Pas de nouvelle pastille cette fois. Une pastille se gagne au plus une fois par jour et par notion : au moins 2 bonnes réponses et au plus 1 erreur.</p>'}
        <p class="petit">Jauge À jour : ${avant.aJour} % → <strong>${apres.aJour} %</strong>
          · Prêt pour le brevet : ${avant.pret} % → <strong>${apres.pret} %</strong></p>
        ${b.quetes.length ? `<p class="petit texte-turquoise">✓ Quête accomplie : ${b.quetes.length > 1 ? `${b.quetes.length} quêtes` : 'bravo !'}</p>` : ''}
      </section>
      ${b.ratees.length ? `
        <section class="carte">
          <h2>À revoir</h2>
          <p class="texte-2 petit">Ces questions rejoignent ta liste « Revanche ».</p>
          ${b.ratees.map((q) => `
            <details class="a-revoir">
              <summary>${q.format === 'eclair' ? 'Rafale Éclair (vrai ou faux)' : riche(q.enonce)}</summary>
              <p><strong>La règle :</strong> ${riche(q.regle)}</p>
              ${q.application ? `<p><strong>Ici :</strong> ${riche(q.application)}</p>` : ''}
            </details>`).join('')}
        </section>` : ''}
      <div class="pile">
        ${zone.sprint ? `
        <a class="bouton bouton--or bouton--plein" href="#/session/${esc(zone.id)}/sprint">Nouvelle épreuve du Conseil</a>
        <a class="bouton bouton--plein" href="#/carte/${esc(zone.royaume)}">Retour à la carte</a>` : `
        <a class="bouton bouton--or bouton--plein" href="#/zone/${esc(zone.id)}">Retour à la zone</a>
        <a class="bouton bouton--plein" href="#/grimoire/${esc(zone.id)}">Ouvrir le Grimoire</a>`}
        <a class="bouton bouton--discret bouton--plein" href="#/qg">Retour au QG</a>
      </div>
    </div>`;
  typoArbre(ecran);
  window.scrollTo(0, 0);

  // Liens du bilan : on quitte proprement la session (la garde de l'historique
  // est retirée), pour que « Retour » ne ramène jamais sur ces questions.
  ecran.addEventListener('click', (ev) => {
    const lien = ev.target.closest('a[href^="#/"]');
    if (!lien || nav.quitte) return;
    ev.preventDefault();
    nav.quitterVers(lien.getAttribute('href').slice(2));
  });
}
