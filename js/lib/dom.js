// Petits outils pour fabriquer les écrans.

/** Protège un texte saisi par l'utilisateur avant de l'insérer dans du HTML. */
export function esc(valeur) {
  return String(valeur ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export const $ = (selecteur, racine = document) => racine.querySelector(selecteur);
