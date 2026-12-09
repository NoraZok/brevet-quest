// Dates « du calendrier » au format AAAA-MM-JJ, en heure locale du téléphone.

const pad = (n) => String(n).padStart(2, '0');

export function versIso(d) {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

export function depuisIso(iso) {
  if (typeof iso !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(iso)) return null;
  const [a, m, j] = iso.split('-').map(Number);
  const d = new Date(a, m - 1, j);
  return d.getMonth() === m - 1 ? d : null;
}

// Décalage en jours, réglable dans les outils de test des Paramètres
// (pour vérifier la révision espacée sans attendre).
let decalageJours = 0;

export function reglerDecalage(jours) {
  decalageJours = Number.isInteger(jours) ? jours : 0;
}

export function decalage() {
  return decalageJours;
}

export function aujourdhui() {
  const d = new Date();
  d.setDate(d.getDate() + decalageJours);
  return versIso(d);
}

/** `iso` + `jours` jours (AAAA-MM-JJ). */
export function ajouterJours(iso, jours) {
  const d = depuisIso(iso);
  d.setDate(d.getDate() + jours);
  return versIso(d);
}

/** Nombre de jours de `a` à `b` (positif si `b` est après `a`). */
export function ecartJours(a, b) {
  return Math.round((depuisIso(b) - depuisIso(a)) / 86400000);
}

/** Nombre de jours entre aujourd'hui et `iso` (négatif si la date est passée). */
export function joursJusqua(iso) {
  if (!depuisIso(iso)) return null;
  return ecartJours(aujourdhui(), iso);
}

const formatLong = new Intl.DateTimeFormat('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });

export function dateLongue(iso) {
  const d = depuisIso(iso);
  return d ? formatLong.format(d) : '';
}

/**
 * Début du Sprint brevet par défaut : le 1er avril de l'année du brevet.
 * Sans date de brevet, le 1er avril de l'année scolaire en cours.
 */
export function sprintParDefaut(dateBrevet) {
  const brevet = depuisIso(dateBrevet);
  if (brevet) return `${brevet.getFullYear()}-04-01`;
  const auj = new Date();
  const annee = auj.getMonth() >= 4 ? auj.getFullYear() + 1 : auj.getFullYear();
  return `${annee}-04-01`;
}
