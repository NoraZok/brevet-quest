// Sauvegarde de la progression sur le téléphone (IndexedDB).
//
// Toute la progression tient dans un seul objet, la « sauvegarde ».
// Elle porte un numéro de schéma (`schemaVersion`). Quand une future version
// de l'app change la forme de la sauvegarde, on augmente SCHEMA_VERSION et
// on ajoute une migration ci-dessous : les anciennes sauvegardes sont alors
// converties automatiquement, sans rien perdre.

export const SCHEMA_VERSION = 2;

/**
 * MIGRATIONS[n] transforme une sauvegarde du schéma n en schéma n + 1.
 * Ne jamais modifier une migration déjà publiée : en ajouter une nouvelle.
 */
const MIGRATIONS = {
  // v0.2.0 : questions à revoir (quête « Revanche ») et historique des sessions.
  1: (s) => {
    s.revanche = [];
    s.historique = [];
    return s;
  },
};

const NOM_BASE = 'brevet-quest';
const MAGASIN = 'sauvegarde';
const CLE = 'principale';

export function nouvelleSauvegarde() {
  const maintenant = new Date().toISOString();
  return {
    schemaVersion: SCHEMA_VERSION,
    creeLe: maintenant,
    modifieLe: maintenant,
    joueur: { prenom: '' },
    parametres: {
      dateBrevet: null,   // AAAA-MM-JJ, réglée par le joueur
      dateSprint: null,   // null = par défaut (1er avril)
    },
    // Questions ratées : { q, zone, depuis } (q = identifiant de la question).
    revanche: [],
    // Sessions terminées : { date, zone, duree, resultats: [{ q, n, ok }], comboMax }.
    historique: [],
  };
}

export class SauvegardeTropRecente extends Error {}
export class SauvegardeInvalide extends Error {}

/** Vérifie la forme minimale d'une sauvegarde et l'amène au schéma actuel. */
export function migrer(sauvegarde) {
  if (!sauvegarde || typeof sauvegarde !== 'object' || !Number.isInteger(sauvegarde.schemaVersion)) {
    throw new SauvegardeInvalide('Ce fichier ne contient pas de sauvegarde Brevet Quest.');
  }
  if (sauvegarde.schemaVersion > SCHEMA_VERSION) {
    throw new SauvegardeTropRecente('Cette sauvegarde vient d\'une version plus récente de l\'app. Mets d\'abord l\'app à jour.');
  }
  let s = structuredClone(sauvegarde);
  while (s.schemaVersion < SCHEMA_VERSION) {
    const etape = MIGRATIONS[s.schemaVersion];
    if (!etape) throw new SauvegardeInvalide(`Migration manquante depuis le schéma ${s.schemaVersion}.`);
    s = etape(s);
    s.schemaVersion += 1;
  }
  // Complète les champs manquants avec les valeurs par défaut.
  const defaut = nouvelleSauvegarde();
  s.joueur = { ...defaut.joueur, ...(s.joueur || {}) };
  s.parametres = { ...defaut.parametres, ...(s.parametres || {}) };
  if (!Array.isArray(s.revanche)) s.revanche = [];
  if (!Array.isArray(s.historique)) s.historique = [];
  return s;
}

// ---------- Accès à IndexedDB ----------

let basePromesse = null;

function ouvrirBase() {
  if (!basePromesse) {
    basePromesse = new Promise((resoudre, rejeter) => {
      const req = indexedDB.open(NOM_BASE, 1);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(MAGASIN)) db.createObjectStore(MAGASIN);
      };
      req.onsuccess = () => resoudre(req.result);
      req.onerror = () => rejeter(req.error);
      req.onblocked = () => rejeter(new Error('Base bloquée'));
    });
  }
  return basePromesse;
}

async function operation(mode, action) {
  const db = await ouvrirBase();
  return new Promise((resoudre, rejeter) => {
    const tx = db.transaction(MAGASIN, mode);
    const req = action(tx.objectStore(MAGASIN));
    tx.oncomplete = () => resoudre(req && req.result);
    tx.onerror = () => rejeter(tx.error);
    tx.onabort = () => rejeter(tx.error);
  });
}

const lire = (cle) => operation('readonly', (m) => m.get(cle));
const ecrire = (cle, valeur) => operation('readwrite', (m) => m.put(valeur, cle));

// Repli si IndexedDB est indisponible : la partie marche mais n'est pas gardée.
let memoire = null;
let modeMemoire = false;

export function estEnModeMemoire() {
  return modeMemoire;
}

/** Charge la sauvegarde (ou en crée une), migrée au schéma actuel. */
export async function charger() {
  let brute;
  try {
    brute = await lire(CLE);
  } catch (e) {
    console.warn('IndexedDB indisponible, sauvegarde en mémoire seulement.', e);
    modeMemoire = true;
    memoire = memoire || nouvelleSauvegarde();
    return memoire;
  }
  if (!brute) {
    const neuve = nouvelleSauvegarde();
    await ecrire(CLE, neuve);
    return neuve;
  }
  if (brute.schemaVersion !== SCHEMA_VERSION) {
    // Filet de sécurité : on garde une copie de l'ancienne sauvegarde avant de la convertir.
    await ecrire(`avant-migration-v${brute.schemaVersion}`, brute);
  }
  const migree = migrer(brute);
  if (migree.schemaVersion !== brute.schemaVersion) await ecrire(CLE, migree);
  return migree;
}

export async function enregistrer(sauvegarde) {
  sauvegarde.modifieLe = new Date().toISOString();
  if (modeMemoire) {
    memoire = sauvegarde;
    return;
  }
  await ecrire(CLE, sauvegarde);
}

/** Demande au navigateur de ne jamais effacer la sauvegarde pour faire de la place. */
export async function demanderStockagePersistant() {
  if (!navigator.storage || !navigator.storage.persist) return false;
  if (await navigator.storage.persisted()) return true;
  try {
    return await navigator.storage.persist();
  } catch {
    return false;
  }
}

export async function stockageEstPersistant() {
  if (!navigator.storage || !navigator.storage.persisted) return false;
  return navigator.storage.persisted();
}
