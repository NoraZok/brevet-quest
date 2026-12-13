// Éléments d'interface du héros : emblèmes de classe, bandeau de statut.

import { esc } from './dom.js';
import { CLASSES, ATTRIBUTS, niveau, palier, familier, attribut } from './rpg.js';

let compteur = 0;

/** Emblème SVG d'une classe (dague, hache, bâton, lanterne). */
export function emblemeClasse(classe, taille = 64) {
  const id = `emb${++compteur}`;
  const corps = {
    assassin: `
      <defs><linearGradient id="${id}l" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#E8E4FF"/><stop offset="1" stop-color="#8C86B0"/></linearGradient></defs>
      <path d="M44 8 L50 14 L28 40 L22 36 Z" fill="url(#${id}l)" stroke="#F5EFE0" stroke-width="1"/>
      <path d="M44 8 L50 14 L36 31 Z" fill="#fff" opacity=".35"/>
      <rect x="15" y="35" width="16" height="5" rx="2" transform="rotate(-48 23 37)" fill="#B58CFF"/>
      <path d="M22 42 L12 52" stroke="#5B3A8F" stroke-width="5" stroke-linecap="round"/>
      <circle cx="11" cy="53" r="3.5" fill="#B58CFF"/>`,
    guerrier: `
      <defs><linearGradient id="${id}l" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#F5EFE0"/><stop offset="1" stop-color="#9A94BC"/></linearGradient></defs>
      <path d="M31 10 L33 10 L33 56 L31 56 Z" fill="#8A5A2B"/>
      <rect x="29.5" y="8" width="5" height="50" rx="2.5" fill="#7A4E24"/>
      <path d="M34 12 C46 10 54 18 54 28 C48 25 42 26 34 30 Z" fill="url(#${id}l)" stroke="#FF8A4C" stroke-width="1.2"/>
      <path d="M30 12 C18 10 10 18 10 28 C16 25 22 26 30 30 Z" fill="url(#${id}l)" stroke="#FF8A4C" stroke-width="1.2"/>
      <circle cx="32" cy="20" r="3" fill="#FF8A4C"/>`,
    mage: `
      <defs><radialGradient id="${id}o"><stop offset="0" stop-color="#E6FFFB"/><stop offset=".5" stop-color="#3FC1B0"/><stop offset="1" stop-color="#3FC1B0" stop-opacity="0"/></radialGradient></defs>
      <path d="M30 22 L34 22 L37 58 L27 58 Z" fill="#6B4A2E"/>
      <path d="M24 22 C24 12 40 12 40 22 C36 18 28 18 24 22 Z" fill="#8C6A3F"/>
      <circle cx="32" cy="14" r="13" fill="url(#${id}o)"/>
      <circle cx="32" cy="14" r="5" fill="#E6FFFB"/>`,
    vagabond: `
      <defs><radialGradient id="${id}f"><stop offset="0" stop-color="#FFF4D0"/><stop offset=".6" stop-color="#F2B84B"/><stop offset="1" stop-color="#F2B84B" stop-opacity="0"/></radialGradient></defs>
      <path d="M26 8 C26 4 38 4 38 8 L38 12 L26 12 Z" fill="#8C86B0"/>
      <circle cx="32" cy="34" r="22" fill="url(#${id}f)" opacity=".7"/>
      <path d="M22 14 L42 14 L44 50 L20 50 Z" fill="#2E2A55" stroke="#F2B84B" stroke-width="2"/>
      <path d="M26 18 L38 18 L39 46 L25 46 Z" fill="#FFD98A" opacity=".85"/>
      <path d="M32 26 C36 32 35 38 32 41 C29 38 28 32 32 26 Z" fill="#FF8A4C"/>
      <rect x="18" y="50" width="28" height="5" rx="2" fill="#8C86B0"/>`,
  }[classe] || '';
  return `<svg class="embleme embleme--${esc(classe)}" viewBox="0 0 64 64" width="${taille}" height="${taille}" aria-hidden="true">${corps}</svg>`;
}

/** Petite flamme de série. */
export function flamme() {
  return `<svg class="icone-statut" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2c1 4 6 6 6 12a6 6 0 0 1-12 0c0-3 2-5 3-6 0 2 1 3 2 3 0-4-1-6 1-9z" fill="#FF8A4C"/><path d="M12 12c1.5 1.5 3 3 3 5a3 3 0 0 1-6 0c0-2 1.5-3 3-5z" fill="#FFD98A"/></svg>`;
}

export function piece() {
  return `<svg class="icone-statut" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9" fill="#F2B84B"/><circle cx="12" cy="12" r="6.5" fill="none" stroke="#B9822A" stroke-width="1.5"/><path d="M12 8v8M10 10h4" stroke="#B9822A" stroke-width="1.6" stroke-linecap="round"/></svg>`;
}

export function bouclier() {
  return `<svg class="icone-statut" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2l8 3v6c0 5-3.5 9-8 11-4.5-2-8-6-8-11V5z" fill="#3FC1B0"/><path d="M12 5l5 2v4c0 3.5-2.2 6.4-5 7.8z" fill="#7FE6D8"/></svg>`;
}

/** Bandeau du héros (QG) : classe, niveau, XP, série, écus, boucliers. */
export function htmlStatutHeros(s) {
  const h = s.heros;
  const c = CLASSES[h.classe];
  const nv = niveau(h.xp);
  const p = palier(nv.niveau);
  const fam = familier(h);
  return `
    <section class="carte statut-heros">
      <a class="statut-heros__portrait" href="#/heros" aria-label="Fiche de héros">${emblemeClasse(h.classe, 56)}</a>
      <div class="statut-heros__infos">
        <p class="statut-heros__nom">${c ? esc(c.nom) : 'Sans classe'} · niveau ${nv.niveau}</p>
        <p class="texte-2 petit">${esc(p.nom)}${fam ? ` · ${esc(fam.nom)}` : ''}</p>
        <div class="jauge jauge--or jauge--fine">
          <div class="jauge__barre" role="progressbar" aria-label="Expérience" aria-valuemin="0" aria-valuemax="${nv.pourSuivant}" aria-valuenow="${nv.dansNiveau}">
            <div class="jauge__remplissage" style="width:${Math.round((nv.dansNiveau / nv.pourSuivant) * 100)}%"></div>
          </div>
        </div>
        <p class="texte-2 petit">${nv.dansNiveau} / ${nv.pourSuivant} XP</p>
      </div>
      <ul class="statut-heros__compteurs">
        <li title="Série de jours">${flamme()}<span>${h.serie.actuelle}</span><span class="sr">jours de série</span></li>
        <li title="Écus">${piece()}<span>${h.ecus}</span><span class="sr">écus</span></li>
        <li title="Boucliers de série">${bouclier()}<span>${h.boucliers}</span><span class="sr">bouclier${h.boucliers > 1 ? 's' : ''} de série</span></li>
      </ul>
    </section>`;
}

/** Attributs du héros (un par royaume), nourris par l'XP gagnée dans chaque royaume. */
export function htmlAttributs(h) {
  const scelles = new Set(['histoire', 'sciences']);
  return `
    <ul class="attributs">
      ${Object.entries(ATTRIBUTS).map(([royaume, nom]) => `
        <li class="attribut${scelles.has(royaume) ? ' attribut--scelle' : ''}">
          <span class="attribut__nom">${esc(nom)}</span>
          <span class="attribut__valeur">${scelles.has(royaume) ? '—' : attribut(h, royaume)}</span>
        </li>`).join('')}
    </ul>`;
}

const COULEURS_RARETE = { commun: '#8C86B0', rare: '#4AA3FF', epique: '#B58CFF', legendaire: '#F2B84B' };
let compteurRelique = 0;

/** Relique du Cabinet : un médaillon teinté par la rareté, avec le symbole du royaume. */
export function svgCuriosite(royaume, rarete, inconnue = false) {
  const id = `rel${++compteurRelique}`;
  const c = inconnue ? '#3A3470' : COULEURS_RARETE[rarete] || COULEURS_RARETE.commun;
  const symbole = inconnue
    ? '<text x="32" y="41" text-anchor="middle" font-size="26" font-weight="900" fill="#8C86B0" font-family="serif">?</text>'
    : royaume === 'maths'
      ? '<text x="32" y="42" text-anchor="middle" font-size="26" font-weight="700" fill="#F5EFE0" font-family="serif">π</text>'
      : '<path d="M24 44 C30 30 38 22 44 18 C42 28 36 38 26 46 Z" fill="#F5EFE0"/><path d="M24 44 L20 50" stroke="#F5EFE0" stroke-width="2" stroke-linecap="round"/>';
  return `<svg class="relique" viewBox="0 0 64 64" aria-hidden="true">
    <defs>
      <radialGradient id="${id}f" cx="40%" cy="35%"><stop offset="0" stop-color="${c}" stop-opacity=".95"/><stop offset="1" stop-color="#14122B"/></radialGradient>
      <radialGradient id="${id}h"><stop offset=".55" stop-color="${c}" stop-opacity=".35"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient>
    </defs>
    ${inconnue ? '' : `<circle cx="32" cy="32" r="31" fill="url(#${id}h)"/>`}
    <circle cx="32" cy="32" r="22" fill="url(#${id}f)" stroke="${c}" stroke-width="2.5"/>
    <circle cx="32" cy="32" r="17" fill="none" stroke="#F5EFE0" stroke-opacity=".2" stroke-width="1"/>
    ${symbole}
  </svg>`;
}
