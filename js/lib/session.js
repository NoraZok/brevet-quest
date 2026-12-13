// Logique d'une session de questions, indépendante de l'affichage.

import { melanger } from './dom.js';
import { aujourdhui } from './dates.js';
import { appliquerResultats, appliquerZone, maitrise, MAITRISE_MAX } from './progression.js';
import { validerQuetes } from './quetes.js';
import { calculerGains, appliquerGains, compterJour } from './rpg.js';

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

export const MODES = {
  rapide: { nom: 'Rapide', detail: '5 questions · environ 3 min' },
  'points-faibles': { nom: 'Points faibles', detail: '6 à 12 questions sur tes notions fragiles' },
  standard: { nom: 'Standard', detail: '10 questions · environ 6 min' },
  tout: { nom: 'Tout revoir', detail: 'Toutes les notions · 15 à 25 questions' },
  gardien: { nom: 'Épreuve du gardien', detail: '10 questions sur toutes les notions · 8 bonnes réponses pour conquérir la zone' },
  revanche: { nom: 'Revanche', detail: 'Les questions ratées de cette zone' },
  sprint: { nom: 'Épreuve du Conseil', detail: '15 questions mélangées sur tout le royaume, au format du brevet' },
  heroique: { nom: 'Boss héroïque', detail: '10 questions · 2 cœurs · 4 minutes · 9 bonnes réponses pour la 3e étoile' },
};

/** Combats de boss : cœurs du joueur et chrono éventuel (en secondes). */
export const BOSS = {
  gardien: { coeurs: 3, secondes: null },
  heroique: { coeurs: 2, secondes: 240 },
};

/** Nombre de questions d'une session selon le mode. */
export function nombreQuestions(mode, { disponibles, fragiles = 0 }) {
  const n = {
    rapide: 5,
    standard: 10,
    gardien: 10,
    heroique: 10,
    sprint: 15,
    'points-faibles': Math.min(12, Math.max(6, 3 * fragiles)),
    tout: Math.min(25, Math.max(15, disponibles)),
    revanche: 12,
  }[mode] ?? 10;
  return Math.min(n, disponibles);
}

/**
 * Tire `nombre` questions au hasard :
 * - au moins une question de chaque format disponible ;
 * - pas trop de rafales Éclair (une pour 5 questions) ;
 * - réparties sur les notions, en commençant par les moins maîtrisées
 *   (`priorite` donne l'ordre des notions).
 */
function tirer(questions, nombre, hasard, priorite = []) {
  const melangees = melanger(questions, hasard);
  const maxEclair = Math.max(1, Math.floor(nombre / 5));
  const choisies = [];
  const peutAjouter = (q) => !choisies.includes(q)
    && (q.format !== 'eclair' || choisies.filter((c) => c.format === 'eclair').length < maxEclair);
  const rang = (q) => {
    const i = priorite.indexOf(q.notion);
    return i === -1 ? priorite.length : i;
  };

  // 1. Un exemplaire de chaque format, de préférence sur une notion prioritaire.
  for (const format of new Set(melangees.map((q) => q.format))) {
    if (choisies.length >= nombre) break;
    const candidates = melangees.filter((q) => q.format === format).sort((a, b) => rang(a) - rang(b));
    choisies.push(candidates[0]);
  }
  // 2. Tour à tour sur chaque notion, dans l'ordre de priorité.
  const notions = [...new Set([...priorite, ...melangees.map((q) => q.notion)])];
  let ajout = true;
  while (choisies.length < nombre && ajout) {
    ajout = false;
    for (const n of notions) {
      if (choisies.length >= nombre) break;
      const q = melangees.find((x) => x.notion === n && peutAjouter(x));
      if (q) { choisies.push(q); ajout = true; }
    }
  }
  // 3. Complément éventuel (si la limite d'Éclair a bloqué le tirage).
  for (const q of melangees) {
    if (choisies.length >= nombre) break;
    if (!choisies.includes(q)) choisies.push(q);
  }
  return melanger(choisies, hasard);
}

/**
 * Construit une session.
 * `options.mode` : voir MODES. `options.priorite` : notions, de la plus fragile à la plus solide.
 * `options.filtre` : ne garder que certaines questions (points faibles, revanche).
 */
export function construireSession(zone, questions, {
  mode = 'standard', nombre = null, hasard = Math.random, priorite = [], filtre = null, fragiles = 0,
} = {}) {
  let pool = filtre ? questions.filter(filtre) : questions;
  if (BOSS[mode]) pool = pool.filter((q) => q.format !== 'eclair');
  const n = nombre ?? nombreQuestions(mode, { disponibles: pool.length, fragiles });
  const choisies = tirer(pool, n, hasard, priorite);
  return {
    zone,
    mode,
    questions: varierFormats(choisies).map((q) => preparer(q, hasard)),
    index: 0,
    combo: 0,
    comboMax: 0,
    resultats: [],   // un élément par réponse : { q, n, ok }
    formats: [],     // format de la question de chaque réponse (bonus de classe)
    coeurs: BOSS[mode]?.coeurs ?? null,
    defaite: false,
    ratees: new Set(),
    reussies: new Set(),
    debut: Date.now(),
  };
}

/** Enregistre une réponse élémentaire (une affirmation d'Éclair compte pour une). */
export function noterReponse(session, question, ok) {
  session.resultats.push({ q: question.id, n: question.notion, ok });
  session.formats.push(question.format);
  if (!ok && session.coeurs !== null) {
    session.coeurs = Math.max(0, session.coeurs - 1);
    if (session.coeurs === 0) session.defaite = true;
  }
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

/**
 * Met à jour la sauvegarde à la fin d'une session : historique, Revanche,
 * maîtrise des notions, état de la zone et quêtes.
 * `etatAvant` : état de la zone au début de la session.
 */
export function enregistrerSession(sauvegarde, session, { etatAvant, jour = aujourdhui() } = {}) {
  const b = bilan(session);
  sauvegarde.historique.push({
    date: new Date().toISOString(),
    jour,
    zone: session.zone.id,
    mode: session.mode,
    duree: b.duree,
    comboMax: b.comboMax,
    resultats: session.resultats,
  });
  // Revanche : on ajoute les questions ratées, on retire celles réussies.
  // Dans un Sprint, chaque question garde sa vraie zone (q.zone).
  const zoneDe = (id) => session.questions.find((q) => q.id === id)?.zone || session.zone.id;
  const deja = new Set(sauvegarde.revanche.map((r) => r.q));
  for (const id of session.ratees) {
    if (!deja.has(id)) sauvegarde.revanche.push({ q: id, zone: zoneDe(id), depuis: new Date().toISOString() });
  }
  sauvegarde.revanche = sauvegarde.revanche.filter((r) => !session.reussies.has(r.q));

  const maitrisee = (etatAvant === 'conquise' || etatAvant === 'menacee')
    && session.zone.notions.every((n) => maitrise(sauvegarde, n.id) >= MAITRISE_MAX);
  const notions = appliquerResultats(sauvegarde.notions, session.resultats, jour);
  const evenement = session.zone.sprint ? null : appliquerZone(sauvegarde, session.zone, {
    mode: session.mode, taux: b.taux, etatAvant, defaite: session.defaite, jour,
  });
  const quetes = validerQuetes(sauvegarde, session.zone.id, session.mode);

  // RPG : série, XP, écus, records.
  const heros = sauvegarde.heros;
  const serieAvant = heros.serie.actuelle;
  const serieAugmente = compterJour(heros, jour);
  const gains = calculerGains({
    classe: heros.classe,
    mode: session.mode,
    etatAvant,
    evenement,
    justes: b.justes,
    total: b.total,
    comboMax: b.comboMax,
    resultats: session.resultats,
    formats: session.formats,
    serie: heros.serie.actuelle,
    maitrisee,
    quetes: quetes.length,
    eclaireur: quetes.some((q) => q.type === 'eclaireur'),
  });
  const niveaux = appliquerGains(heros, gains, session.zone.royaume || session.zone.id.split('-')[0]);
  const records = [];
  if (b.comboMax > heros.records.comboMax) {
    if (heros.records.comboMax > 0) records.push(`Meilleur combo : ×${b.comboMax}`);
    heros.records.comboMax = b.comboMax;
  }
  if (evenement === 'conquete') heros.records.gardiens += 1;
  if (evenement === 'heroique') heros.records.heroiques += 1;
  const serie = { avant: serieAvant, apres: heros.serie.actuelle, augmente: serieAugmente };
  return { ...b, notions, evenement, quetes, gains, niveaux, records, serie, defaite: session.defaite };
}
