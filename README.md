# Brevet Quest

Révisions du brevet (DNB) façon jeu de rôle, sous forme d'application installable sur Android.
Fonctionne entièrement hors connexion, sans compte, sans publicité, sans serveur.

Le cahier des charges complet est dans [CLAUDE.md](CLAUDE.md).

## Installer l'app sur le téléphone

1. Ouvrir https://norazok.github.io/brevet-quest/ dans **Chrome** sur Android.
2. Menu ⋮ → **Installer l'application** (ou « Ajouter à l'écran d'accueil »).
3. L'icône Brevet Quest apparaît sur l'écran d'accueil. L'app marche ensuite sans connexion.

## Publier (une seule fois)

Sur GitHub : **Settings → Pages → Build and deployment**
- Source : **Deploy from a branch**
- Branch : **main**, dossier **/ (root)** → **Save**

Ensuite, chaque fusion dans `main` met le site à jour en une à deux minutes.

## Changer de téléphone

Paramètres (roue dentée) → **Exporter dans un fichier**, puis sur le nouveau téléphone :
**Restaurer une sauvegarde** (dès l'écran d'accueil) ou Paramètres → **Restaurer depuis un fichier**.

## Ajouter du contenu

Tout le contenu est dans `data/`, séparé du code :
- `data/royaumes/<matière>.json` : zones (chapitres), notions, niveau (5e, 4e, 3e) ;
- `data/questions/<zone>.json` : questions de la zone ;
- `data/grimoire/<zone>.json` : page de cours de la zone.

Les champs de chaque format sont décrits dans CLAUDE.md (section 10). Après une modification,
lancer `node tools/verifier.mjs` : il signale les erreurs (identifiant en double, bonne réponse absente…).

## Pour les développeurs

- HTML, CSS et JavaScript (modules ES) servis tels quels : pas d'étape de build.
- Avant chaque publication :
  1. augmenter la version dans `js/version.js` (sinon les téléphones ne verront pas la mise à jour) ;
  2. lancer `node tools/verifier.mjs` (liste hors ligne complète, chemins relatifs, manifeste).
- Essai local : depuis le dossier **parent** du dépôt, `python3 -m http.server 8000`, puis ouvrir
  http://localhost:8000/brevet-quest/ (même sous-chemin que GitHub Pages).
- Icônes : modifier `assets/icons/icon.svg`, puis `node tools/generer-icones.mjs` (nécessite Playwright).

Polices Cinzel et Nunito : SIL Open Font License 1.1 (voir `assets/fonts/`).
