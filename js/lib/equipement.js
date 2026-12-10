// Équipement du héros : emplacements, objets obtenus, objets portés.
// Tout est cosmétique : aucun effet sur les questions.

import { niveau } from './rpg.js';

/** Emplacements de la fiche de héros et type d'objet accepté. */
export const EMPLACEMENTS = {
  casque: { nom: 'Casque', type: 'casque' },
  torse: { nom: 'Torse', type: 'torse' },
  cape: { nom: 'Cape', type: 'cape' },
  ceinture: { nom: 'Ceinture', type: 'ceinture' },
  pantalon: { nom: 'Pantalon', type: 'pantalon' },
  bottes: { nom: 'Bottes', type: 'bottes' },
  bague1: { nom: 'Bague 1', type: 'bague' },
  bague2: { nom: 'Bague 2', type: 'bague' },
  mainG: { nom: 'Main gauche', type: 'arme-1m' },
  mainD: { nom: 'Main droite', type: 'arme-1m' },
  deuxMains: { nom: 'Arme à deux mains', type: 'arme-2m' },
};

/** Emplacements qui acceptent le même type d'objet (un objet unique n'occupe qu'un seul d'entre eux). */
const JUMEAUX = { bague1: 'bague2', bague2: 'bague1', mainG: 'mainD', mainD: 'mainG' };

export const RARETES = {
  commun: { nom: 'Commun', ordre: 0 },
  rare: { nom: 'Rare', ordre: 1 },
  epique: { nom: 'Épique', ordre: 2 },
  legendaire: { nom: 'Légendaire', ordre: 3 },
};

export function estObtenu(heros, objet) {
  if (heros.inventaire.includes(objet.id)) return true;
  return objet.obtention?.type === 'niveau' && niveau(heros.xp).niveau >= objet.obtention.niveau;
}

/** Comment obtenir un objet (texte pour « Pas encore obtenu »). */
export function commentObtenir(objet) {
  if (objet.obtention?.type === 'niveau') return `Atteindre le niveau ${objet.obtention.niveau}`;
  return objet.obtention?.texte || 'Bientôt disponible';
}

/**
 * Équipe (ou retire avec `objetId` = null) un objet sur un emplacement.
 * Un objet déjà porté sur l'emplacement jumeau (autre bague, autre main) y est retiré.
 * Choisir une arme bascule automatiquement le mode d'armes.
 */
export function equiper(heros, emplacement, objetId) {
  if (!EMPLACEMENTS[emplacement]) throw new Error(`Emplacement inconnu : ${emplacement}`);
  const jumeau = JUMEAUX[emplacement];
  if (objetId && jumeau && heros.equipement[jumeau] === objetId) heros.equipement[jumeau] = null;
  heros.equipement[emplacement] = objetId || null;
  if (objetId && (emplacement === 'mainG' || emplacement === 'mainD')) heros.modeArmes = 'une-main';
  if (objetId && emplacement === 'deuxMains') heros.modeArmes = 'deux-mains';
}

/** Calques à dessiner : { emplacement: calque }, en ignorant les objets inconnus ou non obtenus. */
export function calquesPortes(heros, objets) {
  const parId = new Map(objets.map((o) => [o.id, o]));
  const calques = {};
  for (const [emp, id] of Object.entries(heros.equipement)) {
    const o = id && parId.get(id);
    if (o && o.emplacement === EMPLACEMENTS[emp]?.type && estObtenu(heros, o)) calques[emp] = o.calque;
  }
  return calques;
}
