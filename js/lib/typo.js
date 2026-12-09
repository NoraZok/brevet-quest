// Typographie française automatique.
// On écrit les textes avec des espaces normales (« Prêt ? »), et ce module
// pose les bonnes espaces insécables pour éviter qu'un « ? » se retrouve
// seul en début de ligne.

const FINE = ' ';   // espace fine insécable : avant ? ! ;
const INSEC = ' ';  // espace insécable : avant : et dans « »

export function typo(texte) {
  return texte
    .replace(/(\p{L})'(\p{L})/gu, '$1’$2')
    .replace(/«[   ]*/g, '«' + INSEC)
    .replace(/[   ]*»/g, INSEC + '»')
    .replace(/[  ]+([?!;])/g, FINE + '$1')
    .replace(/[  ]+:/g, INSEC + ':');
}

const A_IGNORER = new Set(['SCRIPT', 'STYLE', 'TEXTAREA', 'CODE', 'PRE']);

/** Applique `typo` à tous les textes affichés dans `racine`. */
export function typoArbre(racine) {
  const marcheur = document.createTreeWalker(racine, NodeFilter.SHOW_TEXT, {
    acceptNode(n) {
      return A_IGNORER.has(n.parentNode && n.parentNode.nodeName)
        ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT;
    },
  });
  for (let n = marcheur.nextNode(); n; n = marcheur.nextNode()) {
    const corrige = typo(n.nodeValue);
    if (corrige !== n.nodeValue) n.nodeValue = corrige;
  }
}
