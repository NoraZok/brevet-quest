// Logique d'une session de questions, indépendante de l'affichage.

import { melanger } from './dom.js';

export const NB_QUESTIONS_ESSAI = 10;
export const ECLAIR_NB_AFFIRMATIONS = 6;
export const ECLAIR_SECONDES = 10;

/**
 * Ordonne les questions pour éviter deux formats identiques d'affilée
 * quand c'est possible.
 */
function varierFormats(questions) {
  const reste = [...questions];
  const resultat = [];
  while (reste.length) {
    const dernier = resultat.at(-1)?.format;
    const i = reste.findIndex((q) => q.format !== dernier);
    resultat.push(reste.splice(i === -1 ? 0 : i, 1)[0]);
  }
  return resultat;
}

/** Prépare une question pour l'affichage (choix et éléments mélangés). */
function preparer(q, hasard) {
  const p = { ...q };
  if (q.format === 'qcm') {
    p.ordreChoix = melanger(q.choix.map((_, i) => i), hasard);
  } else if (q.format === 'eclair') {
    p.affirmationsJouees = melanger(q.affirmations, hasard).slice(0, ECLAIR_NB_AFFIRMATIONS);
  } else if (q.format === 'ordre') {
    let ordre;
    let essais = 0;
    // On évite de proposer les éléments déjà dans le bon ordre.
    do {
      ordre = melanger(q.elements.map((_, i) => i), hasard);
      essais++;
    } while (ordre.every((v, i) => v === i) && essais < 10);
    p.ordreElements = ordre;
  }
  return p;
}

/**
 * Tire `nombre` questions au hasard, en garantissant au moins une question
 * de chaque format disponible dans la zone.
 */
function tirer(questions, nombre, hasard) {
  const melangees = melanger(questions, hasard);
  const choisies = [];
  for (const format of new Set(melangees.map((q) => q.format))) {
    if (choisies.length < nombre) choisies.push(melangees.find((q) => q.format === format));
  }
  for (const q of melangees) {
    if (choisies.length >= nombre) break;
    if (!choisies.includes(q)) choisies.push(q);
  }
  return melanger(choisies, hasard);
}

export function construireSession(zone, questions, { nombre = NB_QUESTIONS_ESSAI, hasard = Math.random } = {}) {
  const choisies = tirer(questions, nombre, hasard);
  return {
    zone,
    questions: varierFormats(choisies).map((q) => preparer(q, hasard)),
    index: 0,
    combo: 0,
    comboMax: 0,
    resultats: [],   // un élément par réponse : { q, n, ok }
    ratees: new Set(),
    reussies: new Set(),
    debut: Date.now(),
  };
}

/** Enregistre une réponse élémentaire (une affirmation d'Éclair compte pour une). */
export function noterReponse(session, question, ok) {
  session.resultats.push({ q: question.id, n: question.notion, ok });
  if (ok) {
    session.combo += 1;
    session.comboMax = Math.max(session.comboMax, session.combo);
  } else {
    session.combo = 0;
  }
}

/** Marque une question entière comme réussie ou ratée (pour la Revanche). */
export function terminerQuestion(session, question, ok) {
  (ok ? session.reussies : session.ratees).add(question.id);
}

export function bilan(session) {
  const total = session.resultats.length;
  const justes = session.resultats.filter((r) => r.ok).length;
  return {
    total,
    justes,
    taux: total ? Math.round((justes / total) * 100) : 0,
    comboMax: session.comboMax,
    duree: Math.round((Date.now() - session.debut) / 1000),
    ratees: session.questions.filter((q) => session.ratees.has(q.id)),
  };
}

/** Met à jour la sauvegarde à la fin d'une session. */
export function enregistrerSession(sauvegarde, session) {
  const b = bilan(session);
  sauvegarde.historique.push({
    date: new Date().toISOString(),
    zone: session.zone.id,
    duree: b.duree,
    comboMax: b.comboMax,
    resultats: session.resultats,
  });
  // Revanche : on ajoute les questions ratées, on retire celles réussies.
  const deja = new Set(sauvegarde.revanche.map((r) => r.q));
  for (const id of session.ratees) {
    if (!deja.has(id)) sauvegarde.revanche.push({ q: id, zone: session.zone.id, depuis: new Date().toISOString() });
  }
  sauvegarde.revanche = sauvegarde.revanche.filter((r) => !session.reussies.has(r.q));
  return b;
}
