// Paramètres : prénom, dates, sauvegarde/restauration, réinitialisation.

import { esc } from '../lib/dom.js';
import { confirmer } from '../lib/ui.js';
import { typoArbre } from '../lib/typo.js';
import { dateLongue, sprintParDefaut, depuisIso, aujourdhui, reglerDecalage } from '../lib/dates.js';
import { nouvelleSauvegarde, stockageEstPersistant, demanderStockagePersistant } from '../lib/store.js';
import { telecharger, partager, partageDisponible, lireFichier } from '../lib/fichier-sauvegarde.js';

export const TITRE = 'Paramètres';

/** Restaure une sauvegarde depuis le fichier choisi dans `champFichier`. */
export async function restaurerDepuisFichier(ctx, champFichier) {
  const fichier = champFichier.files && champFichier.files[0];
  champFichier.value = '';
  if (!fichier) return;
  let sauvegarde;
  try {
    sauvegarde = await lireFichier(fichier);
  } catch (e) {
    ctx.toast(e.message, { erreur: true, duree: 6000 });
    return;
  }
  const prenom = sauvegarde.joueur.prenom || 'sans prénom';
  const ok = await confirmer({
    titre: 'Restaurer cette sauvegarde ?',
    message: `Sauvegarde de <strong>${esc(prenom)}</strong>, modifiée le ${esc(new Date(sauvegarde.modifieLe).toLocaleDateString('fr-FR'))}. Elle remplacera la progression actuelle de ce téléphone.`,
    ok: 'Restaurer',
  });
  if (!ok) return;
  await ctx.remplacer(sauvegarde);
  demanderStockagePersistant();
  ctx.toast('Sauvegarde restaurée !');
  ctx.naviguer('qg');
}

export function afficher(ecran, ctx) {
  const { joueur, parametres, modifieLe } = ctx.sauvegarde;
  const sprintDefaut = sprintParDefaut(parametres.dateBrevet);
  const peutPartager = partageDisponible();

  ecran.innerHTML = `
    <h1>Paramètres</h1>

    <form class="carte" id="form-reglages" novalidate>
      <h2>Profil et calendrier</h2>
      <label class="champ">
        <span class="champ__libelle">Prénom</span>
        <input type="text" name="prenom" maxlength="20" autocomplete="given-name" autocapitalize="words" value="${esc(joueur.prenom)}" required>
      </label>
      <label class="champ">
        <span class="champ__libelle">Date du brevet</span>
        <input type="date" name="dateBrevet" value="${esc(parametres.dateBrevet || '')}">
        <span class="champ__aide">La date officielle est publiée par le ministère de l'Éducation nationale.</span>
      </label>
      <label class="champ">
        <span class="champ__libelle">Début du Sprint brevet</span>
        <input type="date" name="dateSprint" value="${esc(parametres.dateSprint || '')}">
        <span class="champ__aide">Laisse vide pour la date par défaut : ${esc(dateLongue(sprintDefaut))}.</span>
      </label>
      <button type="submit" class="bouton bouton--or bouton--plein">Enregistrer</button>
    </form>

    <section class="carte">
      <h2>Sauvegarde</h2>
      <p class="texte-2 petit">Ta progression est enregistrée sur ce téléphone. Pour la transférer sur un autre téléphone, exporte-la dans un fichier, puis restaure ce fichier sur le nouveau.</p>
      <p class="texte-2 petit">Dernière modification : ${esc(new Date(modifieLe).toLocaleString('fr-FR', { dateStyle: 'long', timeStyle: 'short' }))}</p>
      <div class="pile">
        <button type="button" class="bouton bouton--turquoise bouton--plein" id="bouton-exporter">Exporter dans un fichier</button>
        ${peutPartager ? '<button type="button" class="bouton bouton--plein" id="bouton-partager">Envoyer la sauvegarde (Drive, e-mail…)</button>' : ''}
        <button type="button" class="bouton bouton--plein" id="bouton-restaurer">Restaurer depuis un fichier</button>
        <input type="file" id="fichier-restaurer" accept=".json,application/json" hidden>
      </div>
    </section>

    <section class="carte">
      <h2>Recommencer à zéro</h2>
      <p class="texte-2 petit">Efface toute la progression de ce téléphone. Pense à exporter une sauvegarde avant.</p>
      <button type="button" class="bouton bouton--danger bouton--plein" id="bouton-reinitialiser">Réinitialiser la partie</button>
    </section>

    <details class="carte outils-test">
      <summary><h2>Outils de test (parents)</h2></summary>
      <p class="texte-2 petit">Pour vérifier la révision espacée sans attendre : l'app fait comme si on était plus tard. Pense à revenir à aujourd'hui après le test.</p>
      <p class="petit">Date de l'app : <strong id="date-test">${esc(dateLongue(aujourdhui()))}</strong>${parametres.decalageJours ? ` (+${parametres.decalageJours} jour${parametres.decalageJours > 1 ? 's' : ''})` : ''}</p>
      <div class="rangee">
        <button type="button" class="bouton" data-jours="1">+1 jour</button>
        <button type="button" class="bouton" data-jours="7">+7 jours</button>
        <button type="button" class="bouton bouton--discret" data-jours="0" ${parametres.decalageJours ? '' : 'disabled'}>Revenir à aujourd'hui</button>
      </div>
    </details>

    <section class="carte">
      <h2>À propos</h2>
      <p class="petit">Brevet Quest, version ${esc(self.APP_VERSION)}</p>
      <p class="petit" id="info-stockage">Protection de la sauvegarde : vérification…</p>
      <p class="texte-2 petit">Fonctionne sans connexion. Aucune publicité, aucun compte, aucune donnée envoyée sur Internet.</p>
    </section>`;

  // --- Profil et calendrier ---
  const form = ecran.querySelector('#form-reglages');
  form.addEventListener('submit', async (ev) => {
    ev.preventDefault();
    const prenom = form.prenom.value.trim();
    if (!prenom) {
      ctx.toast('Le prénom ne peut pas être vide.', { erreur: true });
      form.prenom.focus();
      return;
    }
    const dateBrevet = depuisIso(form.dateBrevet.value) ? form.dateBrevet.value : null;
    const dateSprint = depuisIso(form.dateSprint.value) ? form.dateSprint.value : null;
    if (dateBrevet && dateSprint && dateSprint >= dateBrevet) {
      ctx.toast('Le Sprint doit commencer avant le brevet.', { erreur: true });
      return;
    }
    await ctx.modifier((s) => {
      s.joueur.prenom = prenom;
      s.parametres.dateBrevet = dateBrevet;
      s.parametres.dateSprint = dateSprint;
    });
    ctx.toast('Paramètres enregistrés.');
    ctx.rafraichir();
  });

  // --- Sauvegarde ---
  ecran.querySelector('#bouton-exporter').addEventListener('click', () => {
    const nom = telecharger(ctx.sauvegarde);
    ctx.toast(`Fichier « ${nom} » enregistré dans Téléchargements.`, { duree: 5000 });
  });
  const boutonPartager = ecran.querySelector('#bouton-partager');
  if (boutonPartager) {
    boutonPartager.addEventListener('click', async () => {
      try {
        await partager(ctx.sauvegarde);
      } catch (e) {
        if (e.name !== 'AbortError') ctx.toast('Le partage n\'a pas fonctionné. Utilise « Exporter ».', { erreur: true });
      }
    });
  }
  const champFichier = ecran.querySelector('#fichier-restaurer');
  ecran.querySelector('#bouton-restaurer').addEventListener('click', () => champFichier.click());
  champFichier.addEventListener('change', () => restaurerDepuisFichier(ctx, champFichier));

  // --- Réinitialisation ---
  ecran.querySelector('#bouton-reinitialiser').addEventListener('click', async () => {
    const ok = await confirmer({
      titre: 'Tout effacer ?',
      message: 'Toute la progression de ce téléphone sera perdue. Ce n\'est pas annulable.',
      ok: 'Tout effacer',
      danger: true,
      motCle: 'EFFACER',
    });
    if (!ok) return;
    await ctx.remplacer(nouvelleSauvegarde());
    ctx.toast('La partie a été réinitialisée.');
    ctx.naviguer('qg');
  });

  // --- Outils de test ---
  ecran.querySelectorAll('[data-jours]').forEach((b) => b.addEventListener('click', async () => {
    const n = Number(b.dataset.jours);
    await ctx.modifier((sv) => {
      sv.parametres.decalageJours = n ? sv.parametres.decalageJours + n : 0;
    });
    reglerDecalage(ctx.sauvegarde.parametres.decalageJours);
    ctx.toast(n ? `L'app avance de ${n} jour${n > 1 ? 's' : ''}.` : 'L\'app est revenue à la date du jour.');
    ctx.rafraichir();
    const details = document.querySelector('.outils-test');
    if (details) details.open = true;
  }));

  // --- Infos de stockage ---
  stockageEstPersistant().then((persistant) => {
    const el = ecran.querySelector('#info-stockage');
    if (!el) return;
    el.textContent = persistant
      ? 'Protection de la sauvegarde : activée (le téléphone ne l\'effacera pas pour faire de la place).'
      : 'Protection de la sauvegarde : pas encore accordée par le téléphone. Installer l\'app aide à l\'obtenir. Exporte régulièrement ta sauvegarde.';
    typoArbre(el);
  });
}
