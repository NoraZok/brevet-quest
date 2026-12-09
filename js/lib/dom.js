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

/** Texte de contenu : protégé, avec **gras** et retours à la ligne autorisés. */
export function riche(texte) {
  return esc(texte)
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/\n/g, '<br>');
}

/** Mélange un tableau (copie), algorithme de Fisher-Yates. */
export function melanger(tableau, hasard = Math.random) {
  const t = [...tableau];
  for (let i = t.length - 1; i > 0; i--) {
    const j = Math.floor(hasard() * (i + 1));
    [t[i], t[j]] = [t[j], t[i]];
  }
  return t;
}
