// Éléments d'interface partagés : messages brefs, boîtes de dialogue, portraits.

import { esc } from './dom.js';
import { typoArbre } from './typo.js';
import { trouverZone, chargerGrimoire } from './donnees.js';
import { htmlGrimoire } from './grimoire.js';

let minuteurToast = null;

export function toast(message, { erreur = false, duree = 3200 } = {}) {
  const el = document.getElementById('toast');
  el.textContent = message;
  el.classList.toggle('toast--erreur', erreur);
  typoArbre(el);
  el.hidden = false;
  clearTimeout(minuteurToast);
  minuteurToast = setTimeout(() => { el.hidden = true; }, duree);
}

/**
 * Boîte de confirmation. Renvoie une promesse : true si le joueur confirme.
 * Avec `motCle`, il faut taper ce mot pour pouvoir confirmer (actions graves).
 */
export function confirmer({ titre, message, ok = 'Confirmer', annuler = 'Annuler', danger = false, motCle = null }) {
  const dlg = document.getElementById('dialogue');
  dlg.innerHTML = `
    <form method="dialog" class="dialogue__corps">
      <h2>${esc(titre)}</h2>
      <p>${message}</p>
      ${motCle ? `
        <label class="champ">
          <span class="champ__libelle">Tape ${esc(motCle)} pour confirmer</span>
          <input type="text" name="mot" autocomplete="off" autocapitalize="characters" spellcheck="false">
        </label>` : ''}
      <div class="dialogue__actions">
        <button type="submit" value="non" class="bouton bouton--discret">${esc(annuler)}</button>
        <button type="submit" value="oui" class="bouton ${danger ? 'bouton--danger' : 'bouton--or'}" ${motCle ? 'disabled' : ''}>${esc(ok)}</button>
      </div>
    </form>`;
  typoArbre(dlg);
  if (motCle) {
    const champ = dlg.querySelector('input[name="mot"]');
    const bouton = dlg.querySelector('button[value="oui"]');
    champ.addEventListener('input', () => {
      bouton.disabled = champ.value.trim().toUpperCase() !== motCle;
    });
  }
  return new Promise((resoudre) => {
    dlg.addEventListener('close', () => resoudre(dlg.returnValue === 'oui'), { once: true });
    dlg.returnValue = '';
    dlg.showModal();
  });
}

let compteurSvg = 0;

/** Portrait d'Orla, la chouette archiviste. */
export function portraitOrla(classe = 'bulle__portrait') {
  const id = `orla${++compteurSvg}`;
  return `
  <svg class="${classe}" viewBox="0 0 64 64" aria-hidden="true">
    <defs>
      <radialGradient id="${id}-corps" cx=".5" cy=".35" r=".7">
        <stop offset="0" stop-color="#6E5AA8"/><stop offset="1" stop-color="#2A2150"/>
      </radialGradient>
      <radialGradient id="${id}-oeil" cx=".5" cy=".5" r=".5">
        <stop offset="0" stop-color="#DFFFF9"/><stop offset=".45" stop-color="#3FC1B0"/><stop offset="1" stop-color="#145A52"/>
      </radialGradient>
      <filter id="${id}-lueur" x="-50%" y="-50%" width="200%" height="200%">
        <feGaussianBlur stdDeviation="1.6"/>
      </filter>
    </defs>
    <circle cx="32" cy="32" r="31" fill="#14122B" stroke="#3A3470" stroke-width="2"/>
    <path d="M14 22 L18 8 L25 17 Q32 14 39 17 L46 8 L50 22 Q56 34 50 46 Q44 58 32 58 Q20 58 14 46 Q8 34 14 22Z" fill="url(#${id}-corps)"/>
    <path d="M22 44 Q32 52 42 44 Q40 54 32 56 Q24 54 22 44Z" fill="#B58CFF" opacity=".35"/>
    <path d="M24 47 q2 2 4 0 M30 49 q2 2 4 0 M36 47 q2 2 4 0" stroke="#F5EFE0" stroke-opacity=".35" stroke-width="1" fill="none"/>
    <circle cx="24" cy="29" r="8.5" fill="#F5EFE0" opacity=".12"/>
    <circle cx="40" cy="29" r="8.5" fill="#F5EFE0" opacity=".12"/>
    <circle cx="24" cy="29" r="5.5" fill="#3FC1B0" filter="url(#${id}-lueur)" opacity=".8"/>
    <circle cx="40" cy="29" r="5.5" fill="#3FC1B0" filter="url(#${id}-lueur)" opacity=".8"/>
    <circle cx="24" cy="29" r="5" fill="url(#${id}-oeil)"/>
    <circle cx="40" cy="29" r="5" fill="url(#${id}-oeil)"/>
    <circle cx="24" cy="29" r="2" fill="#0E0C1C"/><circle cx="40" cy="29" r="2" fill="#0E0C1C"/>
    <circle cx="25" cy="27.8" r=".8" fill="#fff"/><circle cx="41" cy="27.8" r=".8" fill="#fff"/>
    <!-- lunettes d'archiviste -->
    <circle cx="24" cy="29" r="7.2" fill="none" stroke="#F2B84B" stroke-width="1.4"/>
    <circle cx="40" cy="29" r="7.2" fill="none" stroke="#F2B84B" stroke-width="1.4"/>
    <path d="M31.2 28.5 Q32 27.4 32.8 28.5" stroke="#F2B84B" stroke-width="1.4" fill="none"/>
    <path d="M30 35 L32 39 L34 35 Z" fill="#FF8A4C"/>
  </svg>`;
}

/** Blason du jeu (écran d'accueil). */
export function blason(classe = 'bienvenue__blason') {
  const id = `blason${++compteurSvg}`;
  return `
  <svg class="${classe}" viewBox="0 0 140 140" aria-hidden="true">
    <defs>
      <linearGradient id="${id}-or" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#FFE2A3"/><stop offset=".5" stop-color="#F2B84B"/><stop offset="1" stop-color="#A8681A"/>
      </linearGradient>
      <linearGradient id="${id}-fond" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#2B2160"/><stop offset="1" stop-color="#14122B"/>
      </linearGradient>
      <linearGradient id="${id}-flamme" x1="0" y1="1" x2="0" y2="0">
        <stop offset="0" stop-color="#FF6B2C"/><stop offset=".6" stop-color="#FF8A4C"/><stop offset="1" stop-color="#FFE2A3"/>
      </linearGradient>
      <filter id="${id}-lueur" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="6"/></filter>
    </defs>
    <ellipse cx="70" cy="74" rx="44" ry="50" fill="#3FC1B0" opacity=".25" filter="url(#${id}-lueur)"/>
    <path d="M70 10 L118 26 Q120 84 70 130 Q20 84 22 26 Z" fill="url(#${id}-fond)" stroke="url(#${id}-or)" stroke-width="5" stroke-linejoin="round"/>
    <path d="M70 22 L106 34 Q107 80 70 116 Q33 80 34 34 Z" fill="none" stroke="#F2B84B" stroke-opacity=".35" stroke-width="1.5"/>
    <ellipse cx="70" cy="80" rx="16" ry="22" fill="#FF8A4C" opacity=".55" filter="url(#${id}-lueur)"/>
    <path d="M70 40 C78 54 90 62 86 82 C84 94 76 100 70 100 C64 100 56 94 54 82 C52 70 60 64 62 54 C66 60 66 66 70 68 C70 58 66 50 70 40Z" fill="url(#${id}-flamme)"/>
    <path d="M70 66 C74 74 78 78 76 87 C75 92 72 95 70 95 C68 95 65 92 64 87 C63 81 67 78 70 66Z" fill="#FFF4D6" opacity=".85"/>
  </svg>`;
}

/** Portrait de Bram, l'apprenti étourdi (exercice « Trouve l'erreur »). */
export function portraitBram(classe = 'bulle__portrait') {
  const id = `bram${++compteurSvg}`;
  return `
  <svg class="${classe}" viewBox="0 0 64 64" aria-hidden="true">
    <defs>
      <radialGradient id="${id}-peau" cx=".45" cy=".4" r=".65">
        <stop offset="0" stop-color="#F6D2B0"/><stop offset="1" stop-color="#C98F6A"/>
      </radialGradient>
      <linearGradient id="${id}-chapeau" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stop-color="#6A4FC0"/><stop offset="1" stop-color="#2B2160"/>
      </linearGradient>
    </defs>
    <circle cx="32" cy="32" r="31" fill="#14122B" stroke="#3A3470" stroke-width="2"/>
    <path d="M14 60 Q16 46 32 45 Q48 46 50 60 Z" fill="#3A2C80"/>
    <path d="M27 46 L32 52 L37 46" fill="none" stroke="#F2B84B" stroke-width="1.5"/>
    <ellipse cx="32" cy="34" rx="12" ry="13" fill="url(#${id}-peau)"/>
    <path d="M20 30 Q18 22 24 22 Q22 27 26 26 Q25 21 31 22 Q30 26 34 25" fill="#A8552A"/>
    <circle cx="27" cy="34" r="1.8" fill="#1C1934"/><circle cx="37" cy="34" r="1.8" fill="#1C1934"/>
    <circle cx="27.6" cy="33.4" r=".6" fill="#fff"/><circle cx="37.6" cy="33.4" r=".6" fill="#fff"/>
    <path d="M24 30 q3 -2 5 0 M35 29.5 q3 -1.5 5 .5" stroke="#7A3D1E" stroke-width="1.2" fill="none" stroke-linecap="round"/>
    <path d="M28 41 q4 2.5 8 -.5" stroke="#7A3D1E" stroke-width="1.4" fill="none" stroke-linecap="round"/>
    <circle cx="23.5" cy="38.5" r="2" fill="#FF8A4C" opacity=".35"/><circle cx="40.5" cy="38.5" r="2" fill="#FF8A4C" opacity=".35"/>
    <path d="M38 39 q2 1 1.5 3" stroke="#3A3470" stroke-width="2" stroke-linecap="round" opacity=".6"/>
    <!-- chapeau d'apprenti, de travers -->
    <path d="M17 25 Q32 18 47 23 L44 27 Q32 22 20 28 Z" fill="#2B2160"/>
    <path d="M21 24 Q30 6 48 3 Q40 12 44 23 Q32 19 21 24Z" fill="url(#${id}-chapeau)"/>
    <circle cx="48" cy="3.5" r="2.2" fill="#F2B84B"/>
    <path d="M30 16 l1 2 2 .3 -1.5 1.4 .4 2 -1.9 -1 -1.9 1 .4 -2 -1.5 -1.4 2 -.3z" fill="#F2B84B" opacity=".85"/>
  </svg>`;
}

/** Ouvre la page de Grimoire d'une zone dans une fenêtre, sans quitter l'écran. */
export async function ouvrirGrimoire(zoneId) {
  const dlg = document.getElementById('dialogue-grimoire');
  try {
    const [trouve, page] = await Promise.all([trouverZone(zoneId), chargerGrimoire(zoneId)]);
    dlg.innerHTML = `
      <div class="dialogue__corps">
        ${htmlGrimoire(page, trouve.zone)}
        <form method="dialog" class="dialogue__actions">
          <button type="submit" class="bouton bouton--or bouton--plein">Fermer le Grimoire</button>
        </form>
      </div>`;
  } catch (e) {
    console.error(e);
    dlg.innerHTML = `<form method="dialog" class="dialogue__corps"><p>Le Grimoire n'a pas pu être ouvert.</p>
      <div class="dialogue__actions"><button class="bouton">Fermer</button></div></form>`;
  }
  typoArbre(dlg);
  dlg.showModal();
  dlg.scrollTop = 0;
}

// ---------- Progression : pastilles, étoiles, états ----------

/** Pastilles de maîtrise d'une notion (0 à 3). */
export function htmlPastilles(m, max = 3) {
  return `<span class="pastilles" role="img" aria-label="Maîtrise ${m} sur ${max}">${
    Array.from({ length: max }, (_, i) => `<span class="pastille${i < m ? ' pastille--pleine' : ''}"></span>`).join('')
  }</span>`;
}

/** Étoiles d'une zone conquise (0 à 3). */
export function htmlEtoiles(n, max = 3) {
  return `<span class="etoiles" role="img" aria-label="${n} étoile${n > 1 ? 's' : ''} sur ${max}">${
    Array.from({ length: max }, (_, i) => `<svg class="etoile${i < n ? ' etoile--pleine' : ''}" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.5l2.9 6 6.6.8-4.9 4.6 1.3 6.5L12 17.2l-5.9 3.2 1.3-6.5L2.5 9.3l6.6-.8z"/></svg>`).join('')
  }</span>`;
}

/** Étiquette d'état d'une zone. */
export function htmlEtat(etat, nom) {
  return `<span class="etat etat--${esc(etat)}">${esc(nom)}</span>`;
}
