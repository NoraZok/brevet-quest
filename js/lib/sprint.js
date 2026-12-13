// Sprint brevet : à partir d'une date réglable (1er avril par défaut), toute la carte
// d'un royaume se mélange dans des épreuves au format officiel (« épreuves du Conseil »),
// c'est-à-dire sans habillage autant que possible.

import { aujourdhui, sprintParDefaut } from './dates.js';
import { chargerRoyaume, chargerQuestions } from './donnees.js';
import { estVue } from './progression.js';

export const PREFIXE_SPRINT = 'sprint-';
export const NB_QUESTIONS_SPRINT = 15;

export function debutSprint(s) {
  return s.parametres.dateSprint || sprintParDefaut(s.parametres.dateBrevet);
}

export function sprintActif(s, jour = aujourdhui()) {
  return jour >= debutSprint(s);
}

export const estZoneSprint = (id) => typeof id === 'string' && id.startsWith(PREFIXE_SPRINT);

/**
 * Prépare la « zone » d'un Sprint : toutes les zones vues en classe (ou déjà jouées) du royaume.
 * Chaque question garde l'identifiant de sa vraie zone (`zone`), pour la Revanche et le Grimoire.
 * Renvoie { royaume, zone, questions }.
 */
export async function preparerSprint(s, royaumeId) {
  const royaume = await chargerRoyaume(royaumeId);
  const zones = royaume.zones.filter((z) => estVue(s, z) || s.zones[z.id]?.jouee);
  const listes = await Promise.all(zones.map((z) => chargerQuestions(z.id)
    .then((qs) => qs.map((q) => ({ ...q, zone: z.id })))
    .catch(() => [])));
  const toutes = listes.flat();
  // Format officiel : les questions sans habillage d'abord ; on complète si besoin.
  const officielles = toutes.filter((q) => !q.habillage);
  const questions = officielles.length >= NB_QUESTIONS_SPRINT * 2 ? officielles : toutes;
  const zone = {
    id: `${PREFIXE_SPRINT}${royaume.id}`,
    nom: `Sprint brevet · ${royaume.matiere}`,
    royaume: royaume.id,
    sprint: true,
    notions: zones.flatMap((z) => z.notions),
  };
  return { royaume, zone, questions };
}
