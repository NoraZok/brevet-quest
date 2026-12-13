// Progression : maîtrise des notions, états des zones, révision espacée, jauges.
// Tout est calculé à partir de la sauvegarde ; rien ne dépend de l'affichage.

import { aujourdhui, ajouterJours } from './dates.js';

export const MAITRISE_MAX = 3;
/** Maîtrise à atteindre sur chaque notion pour pouvoir affronter le gardien. */
export const MAITRISE_GARDIEN = 2;
/** Part de bonnes réponses pour vaincre le gardien ou défendre une zone menacée. */
export const SEUIL_REUSSITE = 0.8;
/** Part de bonnes réponses pour vaincre le boss héroïque. */
export const SEUIL_HEROIQUE = 0.9;
/** Jours avant qu'une zone conquise soit menacée, selon son palier de révision. */
export const INTERVALLES = [3, 7, 21, 60];

export const ETATS = {
  brouillard: { nom: 'Brouillard', aide: 'Pas encore vue en classe. Tu peux l’explorer en avance.' },
  vue: { nom: 'Vue en classe', aide: 'Prête à être explorée.' },
  'en-cours': { nom: 'En cours', aide: 'Chaque notion se renforce sur des jours différents.' },
  gardien: { nom: 'Gardien prêt', aide: 'Toutes les notions sont solides : affronte le gardien pour conquérir la zone.' },
  conquise: { nom: 'Conquise', aide: 'Zone conquise. Elle sera à défendre plus tard.' },
  menacee: { nom: 'Menacée', aide: 'Il est temps de la défendre : une session réussie la protège plus longtemps.' },
};

/** Les zones de 5e et de 4e sont considérées comme vues en classe, sauf indication contraire. */
export function estVue(s, zone) {
  const z = s.zones[zone.id];
  if (z && typeof z.vu === 'boolean') return z.vu;
  return zone.niveau !== '3e';
}

export function maitrise(s, notionId) {
  return s.notions[notionId]?.m || 0;
}

export function etatZone(s, zone) {
  const z = s.zones[zone.id] || {};
  if (z.conquiseLe) return aujourdhui() >= z.revision ? 'menacee' : 'conquise';
  const m = zone.notions.map((n) => maitrise(s, n.id));
  if (m.every((v) => v >= MAITRISE_GARDIEN)) return 'gardien';
  if (z.jouee || m.some((v) => v > 0)) return 'en-cours';
  return estVue(s, zone) ? 'vue' : 'brouillard';
}

/** 0 à 3 étoiles : 1 à la conquête, 2 si toutes les notions sont au maximum, 3 avec le boss héroïque. */
export function etoiles(s, zone) {
  const z = s.zones[zone.id] || {};
  if (!z.conquiseLe) return 0;
  if (z.heroique) return 3;
  return zone.notions.every((n) => maitrise(s, n.id) >= MAITRISE_MAX) ? 2 : 1;
}

/** Maîtrise moyenne de la zone, entre 0 et 1. */
export function maitriseZone(s, zone) {
  const total = zone.notions.reduce((acc, n) => acc + maitrise(s, n.id), 0);
  return total / (zone.notions.length * MAITRISE_MAX);
}

/** Notions fragiles (maîtrise < 2), ou à défaut celles qui ne sont pas au maximum. */
export function notionsFragiles(s, zone) {
  const fragiles = zone.notions.filter((n) => maitrise(s, n.id) < MAITRISE_GARDIEN);
  return fragiles.length ? fragiles : zone.notions.filter((n) => maitrise(s, n.id) < MAITRISE_MAX);
}

/**
 * Les deux jauges, en pourcentage.
 * - À jour : maîtrise des notions des zones vues en classe.
 * - Prêt pour le brevet : maîtrise sur tout le programme ouvert ; une zone menacée compte pour moitié.
 */
export function jauges(s, royaumes) {
  let aJour = 0, nbAJour = 0, pret = 0, nbPret = 0;
  for (const r of royaumes) {
    for (const zone of r.zones) {
      const vue = estVue(s, zone);
      const facteur = etatZone(s, zone) === 'menacee' ? 0.5 : 1;
      for (const n of zone.notions) {
        const v = maitrise(s, n.id) / MAITRISE_MAX;
        pret += v * facteur;
        nbPret += 1;
        if (vue) { aJour += v; nbAJour += 1; }
      }
    }
  }
  return {
    aJour: nbAJour ? Math.round((aJour / nbAJour) * 100) : 0,
    pret: nbPret ? Math.round((pret / nbPret) * 100) : 0,
  };
}

/**
 * Applique les réponses d'une journée à la maîtrise des notions.
 * Une notion gagne au plus une pastille par jour : au moins 2 bonnes réponses
 * et au plus 1 erreur ce jour-là. Elle en perd une (au plus une par jour)
 * si, ce jour-là, il y a au moins 2 erreurs et plus d'erreurs que de bonnes réponses.
 * Renvoie { gagnees: [notionId], perdues: [notionId] }.
 */
export function appliquerResultats(notions, resultats, jour) {
  const gagnees = [];
  const perdues = [];
  const touchees = new Set();
  for (const r of resultats) {
    const n = notions[r.n] || (notions[r.n] = { m: 0 });
    if (n.jour !== jour) { n.jour = jour; n.ok = 0; n.ko = 0; }
    if (r.ok) n.ok += 1; else n.ko += 1;
    touchees.add(r.n);
  }
  for (const id of touchees) {
    const n = notions[id];
    if (n.ok >= 2 && n.ko <= 1 && n.gain !== jour && n.m < MAITRISE_MAX) {
      n.m += 1;
      n.gain = jour;
      gagnees.push(id);
    } else if (n.ko >= 2 && n.ko > n.ok && n.perte !== jour && n.gain !== jour && n.m > 0) {
      n.m -= 1;
      n.perte = jour;
      perdues.push(id);
    }
  }
  return { gagnees, perdues };
}

/**
 * Met à jour la zone après une session terminée (conquête, défense).
 * `etatAvant` est l'état de la zone au début de la session.
 * `defaite` : le joueur a perdu tous ses cœurs (ou le temps est écoulé).
 * Renvoie un événement : 'conquete', 'gardien-rate', 'defendue', 'defense-ratee',
 * 'heroique', 'heroique-rate' ou null.
 */
export function appliquerZone(s, zone, { mode, taux, etatAvant, defaite = false, jour = aujourdhui() }) {
  const z = s.zones[zone.id] || (s.zones[zone.id] = {});
  z.jouee = true;
  if (mode === 'heroique' && (etatAvant === 'conquise' || etatAvant === 'menacee')) {
    if (defaite || taux < SEUIL_HEROIQUE * 100) return 'heroique-rate';
    z.heroique = jour;
    return 'heroique';
  }
  const reussi = !defaite && taux >= SEUIL_REUSSITE * 100;
  if (mode === 'gardien' && etatAvant === 'gardien') {
    if (!reussi) return 'gardien-rate';
    z.conquiseLe = jour;
    z.palier = 0;
    z.revision = ajouterJours(jour, INTERVALLES[0]);
    return 'conquete';
  }
  if (etatAvant === 'menacee') {
    if (reussi) {
      z.palier = Math.min((z.palier || 0) + 1, INTERVALLES.length - 1);
      z.revision = ajouterJours(jour, INTERVALLES[z.palier]);
      return 'defendue';
    }
    z.palier = Math.max((z.palier || 0) - 1, 0);
    return 'defense-ratee';
  }
  return null;
}

/** Garde la valeur des deux jauges du jour (courbes du Registre). Une entrée par jour, 400 au plus. */
export function noterJauges(s, j, jour = aujourdhui()) {
  const liste = s.suiviJauges;
  const derniere = liste.at(-1);
  if (derniere && derniere.jour === jour) Object.assign(derniere, { aJour: j.aJour, pret: j.pret });
  else liste.push({ jour, aJour: j.aJour, pret: j.pret });
  if (liste.length > 400) liste.splice(0, liste.length - 400);
}
