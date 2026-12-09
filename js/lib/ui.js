// Éléments d'interface partagés : messages brefs, boîtes de dialogue, portraits.

import { esc } from './dom.js';
import { typoArbre } from './typo.js';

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
