// Installation du service worker et bandeau « Nouvelle mise à jour ».

let travailleurEnAttente = null;
let rechargementDemande = false;
let avantMiseAJour = null;

/**
 * Un écran peut demander confirmation avant d'appliquer la mise à jour
 * (la page se recharge : une session en cours serait perdue).
 * `fn` renvoie une promesse de booléen ; null pour retirer la demande.
 */
export function definirAvantMiseAJour(fn) {
  avantMiseAJour = fn;
}

function montrerBandeau(travailleur) {
  travailleurEnAttente = travailleur;
  document.getElementById('bandeau-maj').hidden = false;
}

export function initMisesAJour() {
  if (!('serviceWorker' in navigator)) return;

  document.getElementById('bouton-maj').addEventListener('click', async () => {
    if (!travailleurEnAttente || rechargementDemande) return;
    if (avantMiseAJour && !(await avantMiseAJour())) return;
    rechargementDemande = true;
    document.getElementById('bouton-maj').disabled = true;
    travailleurEnAttente.postMessage({ type: 'APPLIQUER_MAJ' });
  });

  // Quand la nouvelle version prend la main, on recharge la page une fois.
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (!rechargementDemande) return;
    rechargementDemande = false;
    location.reload();
  });

  navigator.serviceWorker
    .register('./sw.js', { scope: './', updateViaCache: 'none' })
    .then((reg) => {
      // Une mise à jour déjà téléchargée attend peut-être.
      if (reg.waiting && navigator.serviceWorker.controller) montrerBandeau(reg.waiting);

      reg.addEventListener('updatefound', () => {
        const nouveau = reg.installing;
        if (!nouveau) return;
        nouveau.addEventListener('statechange', () => {
          // `controller` absent = toute première installation : pas de bandeau.
          if (nouveau.state === 'installed' && navigator.serviceWorker.controller) {
            montrerBandeau(nouveau);
          }
        });
      });

      // On vérifie à chaque retour dans l'app, et toutes les heures.
      const verifier = () => reg.update().catch(() => {});
      document.addEventListener('visibilitychange', () => {
        if (document.visibilityState === 'visible') verifier();
      });
      setInterval(verifier, 60 * 60 * 1000);
    })
    .catch((e) => console.warn('Service worker non installé :', e));
}
