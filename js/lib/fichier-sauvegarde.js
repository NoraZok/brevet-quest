// Export et import de la sauvegarde dans un fichier (changement de téléphone).

import { migrer, SauvegardeInvalide } from './store.js';
import { aujourdhui } from './dates.js';

const FORMAT = 'brevet-quest-sauvegarde';

function fabriquerFichier(sauvegarde) {
  const contenu = {
    format: FORMAT,
    versionApp: self.APP_VERSION,
    exporteLe: new Date().toISOString(),
    sauvegarde,
  };
  const prenom = (sauvegarde.joueur.prenom || 'heros')
    .normalize('NFD').replace(/[̀-ͯ]/g, '')
    .replace(/[^A-Za-z0-9-]+/g, '-').toLowerCase();
  const nom = `brevet-quest-${prenom}-${aujourdhui()}.json`;
  return new File([JSON.stringify(contenu, null, 2)], nom, { type: 'application/json' });
}

/** Télécharge le fichier de sauvegarde (il arrive dans « Téléchargements »). */
export function telecharger(sauvegarde) {
  const fichier = fabriquerFichier(sauvegarde);
  const url = URL.createObjectURL(fichier);
  const lien = document.createElement('a');
  lien.href = url;
  lien.download = fichier.name;
  document.body.append(lien);
  lien.click();
  lien.remove();
  setTimeout(() => URL.revokeObjectURL(url), 10000);
  return fichier.name;
}

export function partageDisponible() {
  try {
    const test = new File(['{}'], 'test.json', { type: 'application/json' });
    return !!(navigator.canShare && navigator.canShare({ files: [test] }));
  } catch {
    return false;
  }
}

/** Ouvre le menu de partage d'Android (e-mail, Drive, messagerie…). */
export async function partager(sauvegarde) {
  const fichier = fabriquerFichier(sauvegarde);
  await navigator.share({ files: [fichier], title: 'Sauvegarde Brevet Quest' });
}

/** Lit un fichier choisi par l'utilisateur et renvoie la sauvegarde migrée. */
export async function lireFichier(fichier) {
  let donnees;
  try {
    donnees = JSON.parse(await fichier.text());
  } catch {
    throw new SauvegardeInvalide('Ce fichier n\'est pas lisible. Choisis le fichier .json exporté par Brevet Quest.');
  }
  if (!donnees || donnees.format !== FORMAT) {
    throw new SauvegardeInvalide('Ce fichier ne contient pas de sauvegarde Brevet Quest.');
  }
  return migrer(donnees.sauvegarde);
}
