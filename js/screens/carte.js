// Carte des royaumes. Version « étape 2 » : zones d'essai jouables.
// États des zones, « Vu en classe » et maîtrise arrivent à l'étape 3.

import { esc } from '../lib/dom.js';
import { typoArbre } from '../lib/typo.js';
import { chargerRoyaume } from '../lib/donnees.js';

export const TITRE = 'Carte';

const ROYAUMES = [
  { id: 'maths', nom: 'Royaume des Nombres', matiere: 'Mathématiques', attribut: 'Arcane', etat: 'ouvert', embleme: 'nombres' },
  { id: 'francais', nom: 'Forêt des Mots', matiere: 'Français', attribut: 'Éloquence', etat: 'ouvert', embleme: 'mots' },
  { nom: 'Terres des Chroniques', matiere: 'Histoire-géo-EMC', attribut: 'Sagesse', etat: 'scelle', embleme: 'chroniques' },
  { nom: 'Tour des Alchimistes', matiere: 'Sciences', attribut: 'Alchimie', etat: 'scelle', embleme: 'alchimistes' },
];

const EMBLEMES = {
  nombres: `
    <svg class="royaume__embleme" viewBox="0 0 56 56" aria-hidden="true">
      <defs>
        <radialGradient id="emb-n" cx=".5" cy=".4" r=".6"><stop offset="0" stop-color="#5A47A8"/><stop offset="1" stop-color="#1C1934"/></radialGradient>
        <filter id="emb-n-l" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="2"/></filter>
      </defs>
      <circle cx="28" cy="28" r="26" fill="url(#emb-n)" stroke="#B58CFF" stroke-width="2"/>
      <path d="M28 10 L44 38 H12 Z" fill="none" stroke="#B58CFF" stroke-width="3" filter="url(#emb-n-l)"/>
      <path d="M28 10 L44 38 H12 Z" fill="none" stroke="#E6D9FF" stroke-width="1.6" stroke-linejoin="round"/>
      <circle cx="28" cy="29" r="6" fill="none" stroke="#F2B84B" stroke-width="1.6"/>
      <text x="28" y="49" text-anchor="middle" font-family="Cinzel, serif" font-size="8" fill="#F2B84B">π</text>
    </svg>`,
  mots: `
    <svg class="royaume__embleme" viewBox="0 0 56 56" aria-hidden="true">
      <defs>
        <radialGradient id="emb-m" cx=".5" cy=".4" r=".6"><stop offset="0" stop-color="#1E6B5F"/><stop offset="1" stop-color="#14122B"/></radialGradient>
        <linearGradient id="emb-m-f" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7FE6D8"/><stop offset="1" stop-color="#2A9A8C"/></linearGradient>
      </defs>
      <circle cx="28" cy="28" r="26" fill="url(#emb-m)" stroke="#3FC1B0" stroke-width="2"/>
      <path d="M28 9 L38 24 H33 L41 35 H31 V44 H25 V35 H15 L23 24 H18 Z" fill="url(#emb-m-f)"/>
      <path d="M36 40 C41 33 45 26 46 15 C40 21 35 28 33 38 Z" fill="#F5EFE0" stroke="#F2B84B" stroke-width="1"/>
      <path d="M46 15 L33 40" stroke="#F2B84B" stroke-width="1"/>
    </svg>`,
  chroniques: `
    <svg class="royaume__embleme" viewBox="0 0 56 56" aria-hidden="true">
      <circle cx="28" cy="28" r="26" fill="#1C1934" stroke="#8C86B0" stroke-width="2"/>
      <path d="M14 18 h24 a4 4 0 0 1 0 8 v14 H18 a4 4 0 0 1 0-8 V18" fill="#3A3470" stroke="#B8B2D6" stroke-width="1.5"/>
      <path d="M20 24 h14 M20 29 h14 M20 34 h10" stroke="#B8B2D6" stroke-width="1.2"/>
      <circle cx="40" cy="38" r="6" fill="#8C86B0"/><path d="M40 35v6M37 38h6" stroke="#1C1934" stroke-width="1.5"/>
    </svg>`,
  alchimistes: `
    <svg class="royaume__embleme" viewBox="0 0 56 56" aria-hidden="true">
      <circle cx="28" cy="28" r="26" fill="#1C1934" stroke="#8C86B0" stroke-width="2"/>
      <path d="M23 12 h10 M25 12 v12 L15 40 a3 3 0 0 0 3 4 h20 a3 3 0 0 0 3-4 L31 24 V12" fill="#3A3470" stroke="#B8B2D6" stroke-width="1.5" stroke-linejoin="round"/>
      <path d="M19 36 h18 l3 5 H16 Z" fill="#8C86B0" opacity=".7"/>
      <circle cx="40" cy="38" r="6" fill="#8C86B0"/><path d="M40 35v6M37 38h6" stroke="#1C1934" stroke-width="1.5"/>
    </svg>`,
};

function htmlZones(royaume) {
  return royaume.zones.map((z) => `
    <div class="zone">
      <p class="zone__nom">${esc(z.nom)}</p>
      <p class="texte-2 petit">${esc(z.chapitre)} · ${esc(z.niveau)}</p>
      <div class="zone__actions">
        <a class="bouton bouton--or" href="#/session/${esc(z.id)}">Session d'essai</a>
        <a class="bouton" href="#/grimoire/${esc(z.id)}">Grimoire</a>
      </div>
    </div>`).join('');
}

export function afficher(ecran) {
  ecran.innerHTML = `
    <h1>Carte des royaumes</h1>
    <p class="texte-2">Chaque matière est un royaume, chaque chapitre une zone à conquérir.</p>
    ${ROYAUMES.map((r) => `
      <article class="carte ${r.etat === 'scelle' ? 'royaume--scelle' : ''}">
        <div class="royaume">
          ${EMBLEMES[r.embleme]}
          <div>
            <h2 style="margin-bottom:2px">${r.nom}</h2>
            <p class="texte-2 petit" style="margin-bottom:6px">${r.matiere} · attribut ${r.attribut}</p>
            ${r.etat === 'scelle'
              ? '<span class="etiquette etiquette--scelle">Scellé</span>'
              : '<span class="etiquette etiquette--bientot">Zone d\'essai ouverte</span>'}
          </div>
        </div>
        ${r.etat === 'ouvert' ? `<div class="royaume__zones" data-royaume="${r.id}"></div>` : ''}
      </article>`).join('')}`;

  for (const el of ecran.querySelectorAll('[data-royaume]')) {
    chargerRoyaume(el.dataset.royaume)
      .then((royaume) => { el.innerHTML = htmlZones(royaume); typoArbre(el); })
      .catch(() => { el.innerHTML = '<p class="texte-2 petit">Zones indisponibles.</p>'; });
  }
}
