// Carte des royaumes : onglets par matière, zones avec leur état.

import { esc } from '../lib/dom.js';
import { typoArbre } from '../lib/typo.js';
import { chargerRoyaume } from '../lib/donnees.js';
import { htmlEtoiles, htmlEtat } from '../lib/ui.js';
import { ETATS, etatZone, etoiles, maitriseZone } from '../lib/progression.js';
import { sprintActif, debutSprint } from '../lib/sprint.js';
import { dateLongue } from '../lib/dates.js';

export const TITRE = 'Carte';

const ROYAUMES = [
  { id: 'maths', nom: 'Royaume des Nombres', matiere: 'Mathématiques', attribut: 'Arcane', etat: 'ouvert', embleme: 'nombres' },
  { id: 'francais', nom: 'Forêt des Mots', matiere: 'Français', attribut: 'Éloquence', etat: 'ouvert', embleme: 'mots' },
  { id: 'histoire', nom: 'Terres des Chroniques', matiere: 'Histoire-géo-EMC', attribut: 'Sagesse', etat: 'scelle', embleme: 'chroniques' },
  { id: 'sciences', nom: 'Tour des Alchimistes', matiere: 'Sciences', attribut: 'Alchimie', etat: 'scelle', embleme: 'alchimistes' },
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

const NIVEAUX = ['5e', '4e', '3e'];

function htmlZone(s, zone) {
  const etat = etatZone(s, zone);
  const nbEtoiles = etoiles(s, zone);
  const pct = Math.round(maitriseZone(s, zone) * 100);
  return `
    <li class="zone zone--${etat}">
      <a class="zone__lien" href="#/zone/${esc(zone.id)}">
        <span class="zone__ligne">
          <span class="zone__nom">${esc(zone.nom)}</span>
          ${nbEtoiles ? htmlEtoiles(nbEtoiles) : ''}
        </span>
        <span class="zone__chapitre">${esc(zone.chapitre)}</span>
        <span class="zone__ligne">
          ${htmlEtat(etat, ETATS[etat].nom)}
          <span class="zone__maitrise" role="img" aria-label="Maîtrise ${pct} %"><span style="width:${pct}%"></span></span>
        </span>
      </a>
      ${etat === 'brouillard' ? `<button type="button" class="bouton bouton--petit" data-vu="${esc(zone.id)}">Vu en classe</button>` : ''}
    </li>`;
}

function htmlRoyaume(s, royaume) {
  const conquises = royaume.zones.filter((z) => ['conquise', 'menacee'].includes(etatZone(s, z))).length;
  const menacees = royaume.zones.filter((z) => etatZone(s, z) === 'menacee').length;
  return `
    <p class="texte-2 petit">${conquises} zone${conquises > 1 ? 's' : ''} conquise${conquises > 1 ? 's' : ''} sur ${royaume.zones.length}${menacees ? ` · <strong class="texte-braise">${menacees} menacée${menacees > 1 ? 's' : ''}</strong>` : ''}.
    Les zones de 5e et de 4e sont ouvertes ; marque celles de 3e « Vu en classe » au fil de l'année.</p>
    ${NIVEAUX.map((niv) => {
      const zones = royaume.zones.filter((z) => z.niveau === niv);
      if (!zones.length) return '';
      return `
        <h2 class="carte-niveau">Programme de ${niv}</h2>
        <ul class="zones">${zones.map((z) => htmlZone(s, z)).join('')}</ul>`;
    }).join('')}`;
}

/** Bannière du Sprint brevet : active à partir de la date réglée dans les Paramètres. */
function htmlSprint(s, royaume) {
  if (!sprintActif(s)) {
    return `<p class="texte-2 petit sprint-annonce">Sprint brevet à partir du ${esc(dateLongue(debutSprint(s)))} : toute la carte se mélangera dans des épreuves au format du brevet.</p>`;
  }
  return `
    <section class="carte banniere-sprint">
      <h2>Sprint brevet</h2>
      <p>Toute la carte se mélange : 15 questions tirées de toutes les zones vues en classe, au format du brevet.</p>
      <a class="bouton bouton--or bouton--plein" href="#/session/sprint-${esc(royaume.id)}/sprint">Lancer une épreuve du Conseil</a>
    </section>`;
}

export function afficher(ecran, ctx, params) {
  const choisi = ROYAUMES.find((r) => r.id === params[0]) || ROYAUMES[0];
  ecran.innerHTML = `
    <h1>Carte des royaumes</h1>
    <nav class="onglets" aria-label="Royaumes">
      ${ROYAUMES.map((r) => `
        <a class="onglet ${r.etat === 'scelle' ? 'onglet--scelle' : ''}" href="#/carte/${r.id}"
           ${r === choisi ? 'aria-current="page"' : ''}>
          ${EMBLEMES[r.embleme]}<span>${esc(r.matiere)}</span>
        </a>`).join('')}
    </nav>
    <article class="carte ${choisi.etat === 'scelle' ? 'royaume--scelle' : ''}">
      <div class="royaume">
        ${EMBLEMES[choisi.embleme]}
        <div>
          <h2 style="margin-bottom:2px">${choisi.nom}</h2>
          <p class="texte-2 petit" style="margin-bottom:6px">${choisi.matiere} · attribut ${choisi.attribut}</p>
          ${choisi.etat === 'scelle' ? '<span class="etiquette etiquette--scelle">Scellé</span>' : ''}
        </div>
      </div>
    </article>
    ${choisi.etat === 'scelle' ? '' : htmlSprint(ctx.sauvegarde, choisi)}
    <div id="royaume-zones">${choisi.etat === 'scelle'
      ? '<p class="texte-2">Ce royaume est encore scellé. Il s\'ouvrira dans une prochaine version.</p>'
      : '<p class="chargement" style="margin-top:20px">Chargement des zones…</p>'}</div>`;

  if (choisi.etat === 'scelle') return undefined;
  let actif = true;
  const conteneur = ecran.querySelector('#royaume-zones');
  chargerRoyaume(choisi.id)
    .then((royaume) => {
      if (!actif) return;
      conteneur.innerHTML = htmlRoyaume(ctx.sauvegarde, royaume);
      typoArbre(conteneur);
      conteneur.addEventListener('click', async (ev) => {
        const b = ev.target.closest('[data-vu]');
        if (!b) return;
        await ctx.modifier((s) => {
          (s.zones[b.dataset.vu] || (s.zones[b.dataset.vu] = {})).vu = true;
        });
        ctx.toast('Zone marquée « Vu en classe ».');
        ctx.rafraichir();
      });
    })
    .catch((e) => {
      console.warn(e);
      if (actif) conteneur.innerHTML = '<p class="texte-2">Zones indisponibles.</p>';
    });
  return () => { actif = false; };
}
