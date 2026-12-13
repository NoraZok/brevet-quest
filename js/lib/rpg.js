// RPG : classes, XP et niveaux, écus, série de jours, bouclier, familier, records.
// Tout est calculé à partir de la sauvegarde ; rien ne dépend de l'affichage.
// Rappel : les bonus orientent la façon de gagner de l'XP, ils ne rendent
// jamais les questions plus faciles.

import { aujourdhui, ajouterJours, ecartJours } from './dates.js';

/** Nombre de jours avant de pouvoir changer de classe. */
export const DELAI_CHANGEMENT_CLASSE = 30;
/** Série (en jours) qui fait évoluer le familier. */
export const SERIE_FAMILIER = 30;
/** Boucliers de série : on en gagne un tous les 7 jours de série, 2 au plus. */
export const SERIE_BOUCLIER = 7;
export const BOUCLIERS_MAX = 2;

export const CLASSES = {
  assassin: {
    nom: 'Assassin',
    style: 'Vitesse',
    bonus: 'XP bonus sur les rafales Éclair et les sessions Rapide.',
    butin: 'Dagues, masques, capes d’ombre',
    familier: ['Chat d’ombre', 'Panthère d’ombre'],
    titre: 'Lame silencieuse',
    couleur: 'violet',
  },
  guerrier: {
    nom: 'Guerrier',
    style: 'Endurance',
    bonus: 'XP bonus avec les longues séries de jours et les sessions « Tout revoir » ; écus doublés sur les gardiens et les boss.',
    butin: 'Armures, boucliers, haches',
    familier: ['Louveteau', 'Loup de guerre'],
    titre: 'Briseur de boss',
    couleur: 'braise',
  },
  mage: {
    nom: 'Mage',
    style: 'Maîtrise',
    bonus: 'XP bonus sur les combos et les sessions sans faute.',
    butin: 'Bâtons, capuches runiques, orbes',
    familier: ['Braise, le dragonnet', 'Braise, dragon d’obsidienne'],
    titre: 'Archimage des Nombres',
    couleur: 'turquoise',
  },
  vagabond: {
    nom: 'Vagabond',
    style: 'Exploration',
    bonus: 'XP bonus en explorant les zones en avance et sur les quêtes d’Éclaireur.',
    butin: 'Chapeaux, lanternes, cartes rares',
    familier: ['Renardeau', 'Renard des brumes'],
    titre: 'Arpenteur des royaumes',
    couleur: 'or',
  },
};

/** Classes jouables dans cette version (décision du parent : Mage seul en V1). */
export const CLASSES_DISPONIBLES = ['mage'];

/** Attribut du héros associé à chaque royaume. */
export const ATTRIBUTS = {
  maths: 'Arcane',
  francais: 'Éloquence',
  histoire: 'Sagesse',
  sciences: 'Alchimie',
};

/** Paliers d'apparence (le visuel arrive avec la fiche de héros complète). */
export const PALIERS = [
  { niveau: 1, nom: 'En slip', texte: 'Caleçon à cœurs, pieds nus et une brindille. Tout le monde commence ainsi.' },
  { niveau: 5, nom: 'Apprenti', texte: 'Une tunique, des sandales et un vrai bâton.' },
  { niveau: 12, nom: 'Forme de classe', texte: 'La tenue de ta classe.' },
  { niveau: 30, nom: 'Forme légendaire', texte: 'La forme ultime de ta classe.' },
];

export function nouveauHeros() {
  return {
    classe: null,           // id de CLASSES, choisi au premier lancement
    classeLe: null,         // jour du dernier choix de classe
    xp: 0,
    xpRoyaume: {},          // { maths: 120, ... } : base des attributs
    ecus: 0,
    boucliers: 1,
    serie: { actuelle: 0, record: 0, dernierJour: null, boucliersUtilises: 0 },
    records: { comboMax: 0, gardiens: 0, heroiques: 0 },
    inventaire: [],         // identifiants des objets obtenus (hors objets débloqués par niveau)
    equipement: {},         // { casque: id, ..., bague1, bague2, mainG, mainD, deuxMains }
    modeArmes: 'deux-mains', // 'une-main' (main gauche + main droite) ou 'deux-mains'
    curiosites: {},         // Cabinet de curiosités : { idObjet: jour d'obtention }
    sansButin: 0,           // sessions réussies d'affilée sans butin (garantie à 5)
  };
}

// ---------- Niveaux ----------

/** XP nécessaire pour passer du niveau n au niveau n + 1. */
export function xpPourNiveau(n) {
  return 80 + 20 * (n - 1);
}

/** Niveau atteint avec `xp` points, et avancement dans le niveau. */
export function niveau(xp) {
  let n = 1;
  let reste = xp;
  while (reste >= xpPourNiveau(n)) {
    reste -= xpPourNiveau(n);
    n += 1;
  }
  return { niveau: n, dansNiveau: reste, pourSuivant: xpPourNiveau(n) };
}

export function palier(niv) {
  return [...PALIERS].reverse().find((p) => niv >= p.niveau);
}

/** Valeur d'un attribut (1 + 1 point par tranche de 150 XP gagnée dans le royaume). */
export function attribut(heros, royaumeId) {
  return 1 + Math.floor((heros.xpRoyaume[royaumeId] || 0) / 150);
}

// ---------- Classe ----------

export function peutChangerClasse(heros, jour = aujourdhui()) {
  if (!heros.classe || !heros.classeLe) return true;
  return ecartJours(heros.classeLe, jour) >= DELAI_CHANGEMENT_CLASSE;
}

export function prochainChangementClasse(heros) {
  return heros.classeLe ? ajouterJours(heros.classeLe, DELAI_CHANGEMENT_CLASSE) : null;
}

export function choisirClasse(heros, classe, jour = aujourdhui()) {
  if (!CLASSES[classe]) throw new Error(`Classe inconnue : ${classe}`);
  heros.classe = classe;
  heros.classeLe = jour;
}

// ---------- Familier ----------

export function familier(heros) {
  const c = CLASSES[heros.classe];
  if (!c) return null;
  const evolue = heros.serie.record >= SERIE_FAMILIER;
  return { nom: c.familier[evolue ? 1 : 0], evolue, prochaine: c.familier[1] };
}

// ---------- Série de jours ----------

/**
 * Met la série à jour en tenant compte des jours manqués (à appeler à l'ouverture
 * et avant d'enregistrer une session). Un bouclier protège un jour manqué.
 * Renvoie { brisee, boucliersUtilises } pour informer le joueur.
 */
export function verifierSerie(heros, jour = aujourdhui()) {
  const serie = heros.serie;
  if (!serie.dernierJour || serie.actuelle === 0) return { brisee: false, boucliersUtilises: 0 };
  const manques = ecartJours(serie.dernierJour, jour) - 1;
  if (manques <= 0) return { brisee: false, boucliersUtilises: 0 };
  if (manques <= heros.boucliers) {
    // Les boucliers couvrent les jours manqués : la série est intacte.
    heros.boucliers -= manques;
    serie.dernierJour = ajouterJours(jour, -1);
    serie.boucliersUtilises += manques;
    return { brisee: false, boucliersUtilises: manques };
  }
  serie.actuelle = 0;
  return { brisee: true, boucliersUtilises: 0 };
}

/** Compte le jour d'une session terminée dans la série. Renvoie true si la série augmente. */
export function compterJour(heros, jour = aujourdhui()) {
  verifierSerie(heros, jour);
  const serie = heros.serie;
  if (serie.dernierJour === jour) return false;
  serie.actuelle += 1;
  serie.dernierJour = jour;
  serie.record = Math.max(serie.record, serie.actuelle);
  if (serie.actuelle % SERIE_BOUCLIER === 0 && heros.boucliers < BOUCLIERS_MAX) heros.boucliers += 1;
  return true;
}

// ---------- Gains de fin de session ----------

/** Points d'XP par bonne réponse. */
export const XP_REPONSE = 10;

/**
 * Calcule l'XP et les écus d'une session terminée.
 * `contexte` : { classe, mode, etatAvant, evenement, justes, total, comboMax, resultats,
 *                formats (format de chaque réponse), serie, maitrisee, quetes }
 * Renvoie { xp, ecus, details: [{ texte, xp?, ecus? }] }.
 */
export function calculerGains(c) {
  const details = [];
  const base = c.justes * XP_REPONSE;
  details.push({ texte: `${c.justes} bonne${c.justes > 1 ? 's' : ''} réponse${c.justes > 1 ? 's' : ''}`, xp: base });
  let xp = base;

  if (c.total && c.justes === c.total && c.total >= 5) {
    details.push({ texte: 'Sans faute', xp: 30 });
    xp += 30;
  }
  if (c.evenement === 'conquete') { details.push({ texte: 'Zone conquise', xp: 100 }); xp += 100; }
  if (c.evenement === 'defendue') { details.push({ texte: 'Zone défendue', xp: 40 }); xp += 40; }
  if (c.evenement === 'heroique') { details.push({ texte: 'Boss héroïque vaincu', xp: 150 }); xp += 150; }
  if (c.etatAvant === 'brouillard') { details.push({ texte: 'Exploration en avance', xp: 20 }); xp += 20; }

  // Bonus de classe.
  const bonus = bonusClasse(c);
  if (bonus.xp) {
    details.push({ texte: bonus.texte, xp: bonus.xp, classe: true });
    xp += bonus.xp;
  }

  // Anti-farming : une zone déjà maîtrisée rapporte moitié moins (hors défense).
  if (c.maitrisee && !['defendue', 'defense-ratee', 'heroique'].includes(c.evenement)) {
    const retrait = Math.floor(xp / 2);
    details.push({ texte: 'Zone déjà maîtrisée : XP divisée par 2', xp: -retrait });
    xp -= retrait;
  }

  // Écus : 2 par bonne réponse, plus les exploits.
  let ecus = c.justes * 2;
  if (c.evenement === 'conquete') ecus += 30;
  if (c.evenement === 'defendue') ecus += 10;
  if (c.evenement === 'heroique') ecus += 60;
  ecus += 10 * (c.quetes || 0);
  if (c.classe === 'guerrier' && ['conquete', 'heroique'].includes(c.evenement)) {
    ecus *= 2;
    details.push({ texte: 'Guerrier : écus doublés sur le boss', classe: true });
  }
  if (c.maitrisee && !['defendue', 'defense-ratee', 'heroique'].includes(c.evenement)) ecus = Math.floor(ecus / 2);

  return { xp: Math.max(0, xp), ecus, details };
}

function bonusClasse(c) {
  const justesFormat = (f) => c.resultats.filter((r, i) => r.ok && c.formats[i] === f).length;
  switch (c.classe) {
    case 'assassin': {
      const eclair = justesFormat('eclair') * 5;
      const rapide = c.mode === 'rapide' ? Math.round(c.justes * XP_REPONSE * 0.3) : 0;
      return { xp: eclair + rapide, texte: 'Assassin : vitesse (Éclair, Rapide)' };
    }
    case 'guerrier': {
      const serie = Math.min(c.serie, 30);
      const parSerie = Math.round(c.justes * XP_REPONSE * serie / 100);
      const tout = c.mode === 'tout' ? Math.round(c.justes * XP_REPONSE * 0.3) : 0;
      return { xp: parSerie + tout, texte: 'Guerrier : endurance (série, Tout revoir)' };
    }
    case 'mage': {
      const combo = c.comboMax >= 3 ? c.comboMax * 3 : 0;
      const sansFaute = c.total >= 5 && c.justes === c.total ? 30 : 0;
      return { xp: combo + sansFaute, texte: 'Mage : maîtrise (combo, sans faute)' };
    }
    case 'vagabond': {
      const avance = c.etatAvant === 'brouillard' ? Math.round(c.justes * XP_REPONSE * 0.5) : 0;
      const eclaireur = c.eclaireur ? 40 : 0;
      return { xp: avance + eclaireur, texte: 'Vagabond : exploration' };
    }
    default:
      return { xp: 0 };
  }
}

/** Applique les gains au héros. Renvoie { niveauAvant, niveauApres }. */
export function appliquerGains(heros, gains, royaumeId) {
  const avant = niveau(heros.xp).niveau;
  heros.xp += gains.xp;
  heros.xpRoyaume[royaumeId] = (heros.xpRoyaume[royaumeId] || 0) + gains.xp;
  heros.ecus += gains.ecus;
  return { niveauAvant: avant, niveauApres: niveau(heros.xp).niveau };
}

/**
 * Reconstitue XP, écus, série et records à partir de l'historique
 * (migration des sauvegardes d'avant le RPG). Base simple, sans bonus de classe.
 */
export function reconstruireHeros(historique) {
  const heros = nouveauHeros();
  const jours = [];
  for (const h of historique) {
    const justes = h.resultats.filter((r) => r.ok).length;
    const royaume = h.zone.split('-')[0];
    heros.xp += justes * XP_REPONSE;
    heros.xpRoyaume[royaume] = (heros.xpRoyaume[royaume] || 0) + justes * XP_REPONSE;
    heros.ecus += justes * 2;
    heros.records.comboMax = Math.max(heros.records.comboMax, h.comboMax || 0);
    if (h.jour && !jours.includes(h.jour)) jours.push(h.jour);
  }
  for (const j of jours.sort()) compterJour(heros, j);
  heros.boucliers = Math.max(heros.boucliers, 1);
  return heros;
}
