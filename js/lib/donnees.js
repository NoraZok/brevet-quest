// Chargement du contenu pédagogique (dossier data/).
// Les fichiers sont mis en cache par le service worker : tout marche hors ligne.

// Royaumes ouverts dans cette version. Les autres sont « scellés ».
export const ROYAUMES_OUVERTS = ['maths', 'francais'];

const cache = new Map();

function chargerJson(chemin) {
  if (!cache.has(chemin)) {
    const promesse = fetch(chemin)
      .then((rep) => {
        if (!rep.ok) throw new Error(`Fichier introuvable : ${chemin}`);
        return rep.json();
      })
      .catch((e) => {
        cache.delete(chemin);
        throw e;
      });
    cache.set(chemin, promesse);
  }
  return cache.get(chemin);
}

export const chargerRoyaume = (id) => chargerJson(`data/royaumes/${id}.json`);
export const chargerQuestions = (zoneId) => chargerJson(`data/questions/${zoneId}.json`).then((f) => f.questions);
export const chargerGrimoire = (zoneId) => chargerJson(`data/grimoire/${zoneId}.json`);

export async function chargerRoyaumesOuverts() {
  return Promise.all(ROYAUMES_OUVERTS.map(chargerRoyaume));
}

/** Renvoie { royaume, zone } pour un identifiant de zone, ou null. */
export async function trouverZone(zoneId) {
  for (const royaume of await chargerRoyaumesOuverts()) {
    const zone = royaume.zones.find((z) => z.id === zoneId);
    if (zone) return { royaume, zone };
  }
  return null;
}

/** Objets portables d'une classe (data/equipement/<classe>.json). */
export const chargerEquipement = (classe) => chargerJson(`data/equipement/${classe}.json`).then((f) => f.objets);

/** Objets du butin surprise d'un royaume (data/butin/<royaume>.json). */
export const chargerButin = (royaume) => chargerJson(`data/butin/${royaume}.json`).then((f) => f.objets);
