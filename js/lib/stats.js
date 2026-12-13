// Statistiques du Registre, calculées à partir de l'historique des sessions.

import { aujourdhui, ajouterJours } from './dates.js';

export const PERIODES = {
  semaine: { nom: 'Semaine', jours: 7 },
  mois: { nom: 'Mois', jours: 30 },
  annee: { nom: 'Année', jours: 365 },
};

/** Sessions des `jours` derniers jours (aujourd'hui compris). */
export function sessionsDeLaPeriode(historique, jours, jour = aujourdhui()) {
  const debut = ajouterJours(jour, -(jours - 1));
  return historique.filter((h) => h.jour >= debut && h.jour <= jour);
}

export function resume(sessions) {
  let questions = 0;
  let justes = 0;
  let duree = 0;
  for (const h of sessions) {
    questions += h.resultats.length;
    justes += h.resultats.filter((r) => r.ok).length;
    duree += h.duree || 0;
  }
  return {
    sessions: sessions.length,
    questions,
    justes,
    taux: questions ? Math.round((justes / questions) * 100) : 0,
    minutes: Math.round(duree / 60),
    jours: new Set(sessions.map((h) => h.jour)).size,
  };
}

/**
 * Activité (nombre de réponses) : une barre par jour pour la semaine et le mois,
 * une barre par mois pour l'année. Renvoie [{ cle, etiquette, valeur }].
 */
export function activite(historique, periode, jour = aujourdhui()) {
  const parJour = new Map();
  for (const h of historique) parJour.set(h.jour, (parJour.get(h.jour) || 0) + h.resultats.length);
  if (periode === 'annee') {
    const mois = [];
    const [a, m] = jour.split('-').map(Number);
    for (let i = 11; i >= 0; i--) {
      const d = new Date(a, m - 1 - i, 1);
      const cle = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
      let valeur = 0;
      for (const [j, v] of parJour) if (j.startsWith(cle)) valeur += v;
      mois.push({ cle, etiquette: d.toLocaleDateString('fr-FR', { month: 'short' }), valeur });
    }
    return mois;
  }
  const n = PERIODES[periode].jours;
  return Array.from({ length: n }, (_, i) => {
    const j = ajouterJours(jour, -(n - 1 - i));
    const d = new Date(`${j}T12:00:00`);
    return { cle: j, etiquette: periode === 'semaine' ? d.toLocaleDateString('fr-FR', { weekday: 'short' }) : String(d.getDate()), valeur: parJour.get(j) || 0 };
  });
}

/** Réussite par notion sur des sessions : Map notionId → { ok, ko, taux }. */
export function parNotion(sessions) {
  const m = new Map();
  for (const h of sessions) {
    for (const r of h.resultats) {
      const e = m.get(r.n) || { ok: 0, ko: 0 };
      if (r.ok) e.ok += 1; else e.ko += 1;
      m.set(r.n, e);
    }
  }
  for (const e of m.values()) e.taux = Math.round((e.ok / (e.ok + e.ko)) * 100);
  return m;
}

/** Forces (≥ 80 %, au moins 5 réponses) et points à renforcer (< 70 %, au moins 4 réponses). */
export function forcesEtFaiblesses(sessions) {
  const liste = [...parNotion(sessions).entries()].map(([id, e]) => ({ id, ...e, total: e.ok + e.ko }));
  const forces = liste.filter((e) => e.total >= 5 && e.taux >= 80).sort((a, b) => b.taux - a.taux || b.total - a.total).slice(0, 3);
  const faibles = liste.filter((e) => e.total >= 4 && e.taux < 70).sort((a, b) => a.taux - b.taux || b.total - a.total).slice(0, 3);
  return { forces, faibles };
}
