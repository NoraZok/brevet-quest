// Récompenses de fin de session : objets mérités (garantis) et butin surprise.
// Rien ne s'achète et rien ne se relance : pas de mécanique de casino.
//
// Récompenses méritées (la rareté suit l'effort réel) :
// - quête du jour ou d'Éclaireur accomplie → une curiosité commune (coffre) ;
// - zone conquise (gardien vaincu) → un objet d'équipement rare ;
// - boss héroïque vaincu, ou « Tout revoir » sans faute → un objet d'équipement épique.
// Butin surprise : après une session réussie, une chance d'obtenir une curiosité
// liée à la zone, plus forte avec un sans-faute ou un beau combo ; garantie au plus
// tard à la 5e session réussie sans butin.

import { aujourdhui } from './dates.js';

/** Part de bonnes réponses pour qu'une session compte comme « réussie ». */
export const SEUIL_REUSSIE = 70;
/** Nombre de sessions réussies au bout duquel un butin est garanti. */
export const GARANTIE = 5;
/** Écus donnés quand tous les objets d'une rareté sont déjà obtenus. */
const ECUS_DE_REMPLACEMENT = { commun: 15, rare: 40, epique: 80 };

export function chanceButin({ justes, total, comboMax }) {
  let chance = 0.2;
  if (total >= 5 && justes === total) chance += 0.15;
  if (comboMax >= 5) chance += 0.1;
  return chance;
}

function tirerPondere(liste, hasard) {
  // Les objets communs sortent trois fois plus souvent que les rares.
  const poids = (o) => (o.rarete === 'rare' ? 1 : 3);
  const total = liste.reduce((t, o) => t + poids(o), 0);
  let r = hasard() * total;
  for (const o of liste) {
    r -= poids(o);
    if (r < 0) return o;
  }
  return liste.at(-1);
}

/** Curiosité pas encore obtenue : de la zone en priorité, sinon du royaume. */
export function tirerCuriosite(heros, butin, zoneId, hasard = Math.random, { communSeulement = false } = {}) {
  const libres = butin.filter((o) => !heros.curiosites[o.id] && (!communSeulement || o.rarete === 'commun'));
  const deLaZone = libres.filter((o) => o.zone_liee === zoneId);
  const liste = deLaZone.length ? deLaZone : libres;
  return liste.length ? tirerPondere(liste, hasard) : null;
}

/** Objet d'équipement à gagner (pas débloqué par niveau) d'une rareté donnée, pas encore obtenu. */
export function tirerEquipement(heros, equipement, rarete, hasard = Math.random) {
  const libres = equipement.filter((o) => o.rarete === rarete && o.obtention?.type === 'recompense' && !heros.inventaire.includes(o.id));
  return libres.length ? libres[Math.floor(hasard() * libres.length)] : null;
}

/**
 * Attribue les récompenses d'une session terminée. Modifie le héros.
 * `b` : bilan renvoyé par enregistrerSession (evenement, quetes, justes, total, comboMax, taux).
 * Renvoie la liste des récompenses : { type: 'equipement' | 'curiosite' | 'ecus', objet?, ecus?, rarete, raison, surprise? }.
 */
export function attribuerRecompenses(heros, b, { zoneId, mode, equipement = [], butin = [], hasard = Math.random, jour = aujourdhui() }) {
  const recompenses = [];
  const donnerEquipement = (rarete, raison) => {
    const o = tirerEquipement(heros, equipement, rarete, hasard);
    if (o) {
      heros.inventaire.push(o.id);
      recompenses.push({ type: 'equipement', objet: o, rarete, raison });
    } else {
      heros.ecus += ECUS_DE_REMPLACEMENT[rarete];
      recompenses.push({ type: 'ecus', ecus: ECUS_DE_REMPLACEMENT[rarete], rarete, raison: `${raison} (tu as déjà tous les objets de cette rareté)` });
    }
  };
  const donnerCuriosite = (o, raison, surprise) => {
    heros.curiosites[o.id] = jour;
    recompenses.push({ type: 'curiosite', objet: o, rarete: o.rarete, raison, surprise });
  };

  if (b.evenement === 'conquete') donnerEquipement('rare', 'Zone conquise');
  if (b.evenement === 'heroique') donnerEquipement('epique', 'Boss héroïque vaincu');
  if (mode === 'tout' && b.total >= 15 && b.justes === b.total) donnerEquipement('epique', '« Tout revoir » sans faute');

  // Coffre de quête : une curiosité commune.
  const quete = b.quetes.find((q) => q.type === 'jour' || q.type === 'eclaireur');
  let curiositeDonnee = false;
  if (quete) {
    const o = tirerCuriosite(heros, butin, zoneId, hasard, { communSeulement: true });
    const raison = quete.type === 'eclaireur' ? 'Coffre d’Éclaireur' : 'Quête du jour accomplie';
    if (o) { donnerCuriosite(o, raison, false); curiositeDonnee = true; } else {
      heros.ecus += ECUS_DE_REMPLACEMENT.commun;
      recompenses.push({ type: 'ecus', ecus: ECUS_DE_REMPLACEMENT.commun, rarete: 'commun', raison });
    }
  }

  // Butin surprise.
  const reussie = b.total >= 5 && b.taux >= SEUIL_REUSSIE;
  if (reussie && !curiositeDonnee) {
    heros.sansButin += 1;
    const garanti = heros.sansButin >= GARANTIE;
    if (garanti || hasard() < chanceButin(b)) {
      const o = tirerCuriosite(heros, butin, zoneId, hasard);
      if (o) {
        const raison = garanti ? `Garantie : ${GARANTIE} sessions réussies`
          : b.justes === b.total ? 'Sans faute !'
            : b.comboMax >= 5 ? `Combo ×${b.comboMax}`
              : 'Belle session';
        donnerCuriosite(o, raison, true);
        curiositeDonnee = true;
      }
    }
  }
  if (curiositeDonnee) heros.sansButin = 0;
  return recompenses;
}
