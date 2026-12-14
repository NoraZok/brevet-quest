# Brevet Quest – cahier des charges pour Claude Code

Ce fichier décrit l'application à construire dans ce dépôt. Lis-le en entier avant de commencer, et relis la section concernée avant chaque étape.

## 1. Contexte

- **Pour qui** : un élève de 3e en France qui prépare le brevet (DNB). Il adore les jeux vidéo.
- **Commanditaire** : son parent, qui n'est pas développeur. Explique-lui ce que tu fais en français simple, sans jargon, et demande-lui avant tout choix structurant.
- **But** : des révisions **gamifiées** (univers RPG dark fantasy) qui donnent l'impression de jouer, tout en faisant vraiment progresser sur le **programme officiel**.
- **Nom provisoire** : Brevet Quest. Prénom du joueur : saisi au premier lancement (dans la maquette : « Hugo », c'est un exemple).

## 2. Contraintes techniques (non négociables)

- **PWA installable sur Android** (Chrome → « Installer l'application »). iOS n'est pas une cible.
- **Hébergement : GitHub Pages**, dans le sous-chemin `/brevet-quest/`. Tous les chemins doivent être **relatifs** et le service worker doit avoir le bon scope.
- **100 % hors ligne** après la première ouverture : service worker qui met en cache l'app, les données et les polices.
- **Aucune IA, aucun serveur, aucune requête réseau** à l'exécution (hors mise à jour de l'app elle-même). Pas de pub, pas de traqueur, pas de compte.
- **Pas d'étape de build obligatoire** : HTML, CSS et JavaScript (modules ES) servis tels quels. Pas de framework lourd. Une petite bibliothèque est acceptable seulement si elle est copiée dans le dépôt (aucun CDN).
- **Polices** : Cinzel (titres) et Nunito (texte), toutes deux sous licence SIL OFL, **auto-hébergées** dans `assets/fonts/`, avec des polices de secours.
- **Sauvegarde locale** : IndexedDB (ou localStorage pour un petit volume), avec un **schéma versionné** et des **migrations**, pour qu'une mise à jour ne fasse jamais perdre la progression.
- **Sauvegarde / restauration** : bouton qui exporte un fichier (ou un code) et le réimporte. Indispensable en cas de changement de téléphone.
- **Mises à jour** : quand une nouvelle version est détectée, afficher « Nouvelle mise à jour : nouvelles zones débloquées ! » avec un bouton pour l'appliquer tout de suite.
- **Accessibilité** : zones tactiles d'au moins 44 px, contrastes lisibles, `prefers-reduced-motion` respecté (coupe les animations de rareté, les rayons, etc.).
- **Typographie française** : apostrophe ’, guillemets « », espaces avant ? ! : selon l'usage.

## 3. Direction artistique

- **Ton** : ado, pas enfantin. Dark fantasy lumineuse : nuits violettes, aurores turquoise, braises orange, or pour le prestige.
- **Palette** (à définir en variables CSS) :
  - fond `#0E0C1C` / `#14122B`, surfaces `#1C1934` / `#221E45`, bordures `#2E2A55` / `#3A3470`
  - texte `#F5EFE0`, texte secondaire `#B8B2D6`
  - or `#F2B84B`, turquoise `#3FC1B0`, braise `#FF8A4C`, danger `#FF6B5B`, violet `#B58CFF`
- **Couleurs de rareté** : Commun `#8C86B0`, Rare `#4AA3FF`, Épique `#B58CFF`, Légendaire `#F2B84B`.
- **Effets de rareté** : Commun aucun ; Rare liseré lumineux ; Épique halo qui pulse ; Légendaire lueur dorée qui respire + éclat qui balaie la carte + particules.
- **Illustrations** : SVG dessinés à la main, avec dégradés, volumes et lueurs (pas d'icônes plates). Les objets historiques doivent être **exacts** (ex. : le char Mark I n'a pas de tourelle, ses canons sont sur les côtés).
- Une **maquette** de 17 écrans existe (canevas privé du parent). Elle est décrite en section 5 ; si le parent te fournit des captures, prends-les comme référence visuelle.

## 4. Systèmes de jeu

### 4.1 Univers

- Chaque matière est un **royaume** et un **attribut** du héros :
  - Maths → Royaume des Nombres → Arcane
  - Français → Forêt des Mots → Éloquence
  - Histoire-géo-EMC → Terres des Chroniques → Sagesse
  - Sciences (physique-chimie, SVT, technologie) → Tour des Alchimistes → Alchimie
- Chaque chapitre du programme est une **zone** du royaume.
- PNJ : **Orla**, chouette archiviste (guide, conseils) ; **Grimbold**, marchand ; **Bram**, apprenti qui fait des erreurs (exercice « Trouve l'erreur »).

### 4.2 Classes (choix au premier lancement)

On peut changer de classe **une fois par mois**. Le bonus oriente la façon de gagner de l'XP, il ne rend **jamais** les questions plus faciles.

| Classe | Style | Bonus d'XP | Butin typique | Familier (évolue avec la série) | Titre ultime |
|---|---|---|---|---|---|
| Assassin | Vitesse | réponses rapides, rafales Éclair | dagues, masques, capes d'ombre | chat d'ombre → panthère | Lame silencieuse |
| Guerrier | Endurance | longues séries, sessions « Tout revoir », butin ×2 sur les boss | armures, boucliers, haches | louveteau → loup de guerre | Briseur de boss |
| Mage | Maîtrise | combos, sessions sans faute | bâtons, capuches runiques, orbes | Braise, dragonnet → dragon d'obsidienne | Archimage des Nombres |
| Vagabond | Exploration | zones explorées en avance, quêtes d'éclaireur | chapeaux, lanternes, cartes rares | renardeau → renard des brumes | Arpenteur des royaumes |

### 4.3 Progression du héros

- **Niveau 1 : en slip** (caleçon à cœurs), pieds nus, une brindille. Tout le monde commence ainsi : c'est voulu et drôle.
- Paliers d'apparence de base : niveau 1 (en slip), 5 (apprenti), 12 (forme de classe), 30 (forme légendaire). L'équipement porté s'affiche par-dessus.
- **XP** → niveaux. **Écus** → boutique cosmétique.
- **Série de jours** (flamme) + **bouclier de série** : protège la série un jour manqué.
- **Familier** qui évolue à 30 jours de série.

### 4.4 Équipement (fiche de héros)

- Emplacements : **Casque, Torse, Cape, Ceinture, Pantalon, Bague 1, Bague 2, Bottes, Armes**.
- Armes : **soit 2 armes à une main** (main gauche + main droite), **soit 1 arme à deux mains**. Un sélecteur bascule entre les deux modes.
- Toucher un emplacement ouvre l'inventaire de cet emplacement ; choisir un objet **met à jour le visuel du personnage immédiatement**.
- Le personnage est un **assemblage de calques SVG** alignés sur un même repère (`viewBox` commun) : cape (derrière), arme à deux mains, corps, pantalon (ou slip si vide), torse, bottes, ceinture, fermoir de cape, mains, visage, casque, bagues, armes à une main.
- Un même objet unique (ex. : Bague « Mark I ») ne peut pas être porté sur les deux bagues.
- Les objets non obtenus sont visibles, grisés, « Pas encore obtenu ».
- **Tout l'équipement est cosmétique** : aucun avantage sur les questions.

### 4.5 Rareté et récompenses

**Récompenses méritées** (garanties, la rareté suit l'effort réel) :

| Rareté | Condition |
|---|---|
| Commun | quêtes du jour |
| Rare | conquérir une zone |
| Épique | battre un boss, ou réussir un « Tout revoir » sans faute |
| Légendaire | boss héroïque, série de 30 jours, royaume entièrement conquis |

**Butin surprise** (bonus aléatoire) :
- Après une session réussie, chance d'obtenir un objet **lié au thème révisé**, avec un **nom rigolo** et une **anecdote vraie** (moyen mnémotechnique). Exemples : Bague « Mark I » (14-18), Taxi de la Marne miniature, Casque Adrian légèrement cabossé, Pigeon « Vaillant » (Verdun 1916), Chaussettes 3-4-5 (Pythagore), Lunettes de Thalès, Dé à 7 faces certifié louche (probabilités), Gomme anti-« ils ont mangés ».
- La chance augmente avec la performance (sans faute, combo). Le butin surprise est surtout commun ou rare ; l'épique et le légendaire restent réservés à l'effort.
- **Garantie** : au moins un butin toutes les 5 sessions réussies.
- **Interdits** : acheter ou relancer un tirage avec des écus, toute mécanique de casino.
- L'humour porte sur les objets, **jamais** sur les drames (guerres, victimes) ; l'anecdote reste respectueuse.
- Les objets trouvés vont dans le **Cabinet de curiosités** (collection par royaume, cases « ? » qui indiquent comment les obtenir). Certains se portent (bagues, casques).

**Boutique de Grimbold** : uniquement cosmétique (tenues, familiers alternatifs, thèmes de carte, bouclier de série). Certains titres ne s'achètent pas : ils se gagnent.

### 4.6 Zones, maîtrise et répétition espacée

- États d'une zone : **brouillard** (pas encore vue en classe, explorable en avance) → **vue en classe** → **en cours** → **boss prêt** → **conquise** (1 à 3 étoiles) → **menacée** (révision due).
- **Aucune progression nationale n'est imposée** : l'élève (ou le parent) marque lui-même « Vu en classe » sur la carte. Orla le lui rappelle chaque semaine.
- Les zones **acquises en 5e/4e** (le brevet porte sur tout le cycle 4) sont ouvertes dès le départ.
- Chaque zone est découpée en **4 à 6 notions**. Chaque notion a une maîtrise de 0 à 3 (pastilles).
- **Conquête** : chaque notion réussie plusieurs fois **sur des jours différents**, puis le boss battu. Ça prend naturellement 3 ou 4 sessions étalées.
- **Répétition espacée** : une zone conquise devient « menacée » après un intervalle croissant (par exemple 3 jours, 1 semaine, 3 semaines, 2 mois). La défendre allonge l'intervalle ; une erreur le raccourcit. Une patrouille apparaît dans le journal de quêtes.
- **Boss héroïque** : après la conquête, plus dur et chronométré, il donne la 3e étoile et une récompense rare.
- Rejouer une zone maîtrisée rapporte moins d'XP (anti-farming).

### 4.7 Les deux jauges

- **À jour** : maîtrise des notions des chapitres déjà vus en classe. C'est la jauge principale pendant l'année.
- **Prêt pour le brevet** : maîtrise sur tout le programme, en ne comptant que ce qui est **encore su** (une zone menacée compte moins).

### 4.8 Sessions

Écran « Préparer la session » d'une zone : état de la zone, notions avec pastilles, conseil d'Orla, choix du mode :

| Mode | Questions |
|---|---|
| Rapide | 5 (≈ 3 min) |
| Points faibles | 6 à 12, uniquement les notions fragiles |
| Standard | 10 (≈ 6 min) |
| Tout revoir | toutes les notions, environ 15 à 25 |

Le mode ne fait que fixer la durée ; il ne valide rien.

### 4.9 Formats d'exercices (tous corrigés sans IA)

- **QCM** (avec explication propre à chaque mauvaise réponse)
- **Trouve l'erreur** : Bram propose une solution fausse, l'élève touche la ligne fautive
- **Éclair** : vrai/faux en rafale, chronométré
- **Remise en ordre** : chronologies, étapes d'une démonstration (l'élève touche les éléments dans l'ordre)
- Plus tard : paires, estimation, chaîne de calcul

**Habillage** : beaucoup de questions mises en scène dans l'univers (échelle contre une tour, coffre de gemmes, forgeron…). Progressivement, les boss et surtout le **Sprint brevet** passent au **format officiel**, sans habillage (« épreuves du Conseil »).

**Après chaque réponse** :
1. Pourquoi c'est juste ou faux (explication spécifique à la réponse choisie)
2. **La règle** à appliquer, et son application au cas présent
3. Un lien vers le **Grimoire** (page de cours de la zone)
4. Une question ratée part dans la quête « Revanche »

### 4.10 Grimoire

Une page de cours par zone : règles, méthode en étapes, exemple, piège classique, bouton « S'entraîner sur cette zone ».

### 4.11 Quêtes et calendrier

- Journal de quêtes quotidien : **Quête du jour** (souvent la revanche sur les erreurs), **Patrouille** (défendre une zone menacée), **Éclaireur** (facultatif : explorer en avance, récompensé par un coffre).
- **Sprint brevet** : à partir d'une date réglable (par défaut avril), toute la carte se mélange et les épreuves passent au format officiel.
- Compte à rebours jusqu'au brevet : date **réglable** dans les paramètres (ne pas la coder en dur).

### 4.12 Registre (statistiques)

Période Semaine / Mois / Année : temps de jeu, questions, taux de réussite, sessions ; graphique d'activité ; courbes des deux jauges ; toutes les zones par royaume avec leur état ; forces et points à renforcer (liens vers une session) ; records (série, combo, boss).

Optionnel : bouton « Rapport pour les parents » qui génère un court résumé texte à partager.

## 5. Écrans (d'après la maquette)

1. **Choisis ta voie** (premier lancement) : 4 classes avec portraits, bonus, butin, familier, titre
2. **QG** (accueil) : avatar, niveau, XP, série, écus, bouclier ; bulle d'Orla ; jauges À jour et Prêt brevet ; journal de quêtes ; attributs ; menu QG / Carte / Héros / Marchand
3. **Carte du royaume** : onglets des royaumes, zones avec état, bouton « Vu en classe », bannière Sprint brevet
4. **Préparer la session** : état de la zone (dont « menacée »), notions, conseil, 4 modes, boss héroïque
5. **Quiz** (QCM) : progression, combo, chrono, question, réponses, correction avec règle et lien Grimoire
6. **Trouve l'erreur**, 7. **Éclair**, 8. **Remise en ordre**
9. **Boss** : cœurs du joueur, barre de vie du boss, correction avec règle
10. **Récompenses** de fin de session : étoiles, XP, écus, combo, badge, question à revoir, évolution de la jauge
11. **Butin surprise** : objet qui apparaît avec rayons et lueur de rareté, nom rigolo, anecdote, raison du butin
12. **Cabinet de curiosités**
13. **Grimoire**
14. **Fiche de héros** : personnage équipable (section 4.4), familier, attributs, trophées, lien vers le Registre
15. **Échoppe de Grimbold**
16. **De zéro à légende** : paliers d'apparence et légende des raretés
17. **Registre** (statistiques)
+ **Paramètres** : prénom, date du brevet, date du Sprint, sauvegarde/restauration, réinitialisation (avec confirmation).

## 6. Contenu pédagogique

### 6.1 Règles impératives

- **Avant d'écrire la moindre question, vérifier le programme officiel en vigueur pour l'année scolaire en cours** (sources : eduscol.education.fr, education.gouv.fr, Bulletin officiel). Les programmes du collège sont en cours de renouvellement et les règles du brevet ont été réformées : ne pas se fier à sa mémoire. Faire un résumé de ce qui a été vérifié au parent avant de rédiger.
- Le brevet porte sur **tout le cycle 4** (5e, 4e, 3e).
- Questions **originales** : ne pas recopier d'annales ni de manuels.
- **Chaque fait, date, calcul et anecdote doit être exact.** En cas de doute, ne pas l'inclure.
- Niveau et vocabulaire adaptés à un élève de 3e.

### 6.2 Volume

- V1 : **25 à 30 questions par zone** pour commencer, réparties sur les notions, avec plusieurs formats ; une page de Grimoire par zone.
- Viser ensuite 30 à 50 questions par zone, en priorité là où l'élève revient souvent.

### 6.3 Format des données

Données dans `data/` en JSON, séparées du code (pour ajouter du contenu sans toucher à l'app). Proposer au parent un schéma comme :

- `data/royaumes/maths.json` : zones, notions, niveau d'origine (5e/4e/3e), boss
- `data/questions/maths-pythagore.json` : questions avec `id`, `notion`, `format` (qcm, erreur, eclair, ordre), `enonce`, `habillage` (oui/non), `choix`, `bonne_reponse`, `explications` par choix, `regle`, `application`
- `data/grimoire/maths-pythagore.json`
- `data/butin/*.json` : objets avec `id`, `nom`, `rarete`, `emplacement` (ou `collection`), `zone_liee`, `phrase_rigolote`, `anecdote`, `source_obtention`
- `data/equipement/*.json` : objets portables et identifiant de leur calque SVG

Écrire un petit script de validation (exécutable avec Node, hors de l'app) qui vérifie les JSON : identifiants uniques, bonne réponse présente, notion existante, etc.

### 6.4 Programme vérifié (décembre 2026, année scolaire 2026-2027)

Vérifié sur les textes officiels (programme du cycle 4 de 2020, repères annuels de progression Eduscol en maths et en français) et, pour le brevet, sur des extraits du Bulletin officiel recoupés par recherche (pages du BO non lisibles directement).

- **L'élève de 3e en 2026-2027 suit le programme de 2020** (BO n° 31 du 30 juillet 2020) en maths et en français. Le nouveau programme du cycle 4 (BO n° 10 du 5 mars 2026) s'applique en 5e en 2026, en 4e en 2027 et en 3e seulement en 2028.
- **Brevet 2027** : sujets sur les programmes de 3e s'ils existent, sinon sur le programme du cycle 4. Pour maths et français, c'est donc tout le cycle 4 ; priorité aux notions de 3e. Écrits les 24, 25 et 28 juin 2027. Note finale : 60 % épreuves, 40 % contrôle continu.
- **Maths (2 h, /20)** : partie 1 « automatismes » 20 min sans calculatrice (6 points) ; partie 2 raisonnement et résolution de problèmes (14 points). Les formats Éclair et Rapide préparent la partie 1.
- **Français (3 h, /100 ramené sur 20)** : texte littéraire (grammaire, compétences linguistiques, compréhension) 50 points ; dictée 10 ; rédaction 40. À partir de 2027, moins de QCM et de réponses courtes. L'app ne corrige pas de rédaction (pas d'IA) : elle entraîne la langue (grammaire, conjugaison, accords, orthographe, lexique) et donne des conseils de méthode.
- Toujours s'appuyer sur les **repères annuels** pour situer une notion (5e, 4e ou 3e). Exemple : Thalès « triangles emboîtés » en 4e, « papillon » en 3e ; Pythagore et sa réciproque en 4e ; trigonométrie en 3e.
- Les PDF officiels sont lisibles depuis l'environnement « brevet-quest » (sites eduscol et education.gouv.fr autorisés).

## 7. Périmètre de la V1

- **Matières** : maths et français. Histoire-géo-EMC (V2) et sciences (V3) apparaissent comme royaumes « scellés ».
- **Tous les systèmes** des sections 4.2 à 4.12.
- **Visuels** : décision du parent (décembre 2026) : **seule la classe Mage est réalisée** en V1 (tous emplacements, raretés commun à épique, apparences niveaux 1/5/12/30, familier Braise). Les 3 autres classes sont affichées « Bientôt disponible » et ne peuvent pas être choisies (`CLASSES_DISPONIBLES` dans `js/lib/rpg.js`) ; le bouton « Changer de classe » est masqué tant qu'il n'y a qu'une classe ouverte.
- **Butin surprise** : au moins 3 à 5 objets thématiques par zone de maths et de français.

## 8. Ordre de construction

Faire un commit à chaque étape. Décision du parent (décembre 2026) : les tests sur téléphone sont regroupés en 3 séries, avec une pull request par série : **étapes 3 + 4**, puis **5 + 6**, puis **7**.

1. **Socle** : structure du dépôt, PWA (manifest, icônes, service worker, hors ligne), styles de base, polices, navigation entre écrans, sauvegarde versionnée + export/import, écran Paramètres, message de mise à jour. Déploiement GitHub Pages et test d'installation sur Android.
2. **Moteur de questions** : formats QCM, Trouve l'erreur, Éclair, Remise en ordre ; correction (explication + règle + Grimoire) ; écran de récompenses.
3. **Progression** : zones, notions, maîtrise, conquête, répétition espacée, zones menacées, « Vu en classe », deux jauges, modes de session, quêtes du jour.
4. **Contenu V1** : vérification du programme (résumé au parent), puis zones, questions et Grimoire de maths et de français, et script de validation.
5. **RPG** : classes, XP, niveaux, écus, série, bouclier, boss et boss héroïques, familier.
6. **Héros et butin** : personnage en calques, équipement, rareté et effets, boutique, butin surprise, Cabinet de curiosités.
7. **Registre** et finitions : statistiques, Sprint brevet, accessibilité, `prefers-reduced-motion`, performance.

## 9. Comment travailler avec le parent

- Il n'est pas développeur : explique chaque étape simplement, dis-lui comment tester, et quoi faire sur GitHub (fusionner la pull request, vérifier GitHub Pages).
- Avant toute décision structurante, propose 2 options au maximum avec ta recommandation.
- S'il te demande quelque chose qui contredit ce document, signale-le et demande s'il faut mettre ce fichier à jour.
- **Tiens ce fichier à jour** quand une décision change.

## 10. Décisions prises et repères techniques

Validé par le parent :

- **Sauvegarde** : IndexedDB (base `brevet-quest`, magasin `sauvegarde`). Le schéma porte un numéro (`schemaVersion`) ; les migrations sont dans `js/lib/store.js`. Avant chaque migration, une copie de l'ancienne sauvegarde est gardée.
- **Publication** : GitHub Pages publie directement la branche `main`, à la racine, sans GitHub Action.

Repères pour les prochaines étapes :

- **Navigation** : routage par ancre (`#/qg`, `#/carte`…), ce qui évite toute page 404 sur GitHub Pages.
- **Version de l'app** : un seul endroit, `js/version.js`. **À augmenter à chaque publication**, sinon les téléphones ne verront pas la mise à jour.
- **Fichiers hors ligne** : tout fichier servi par l'app doit figurer dans la liste `FICHIERS` de `sw.js`. Le script `node tools/verifier.mjs` signale les oublis.
- **Typographie** : `js/lib/typo.js` pose automatiquement les espaces insécables avant ? ! ; : et dans « ». On peut donc écrire le texte avec des espaces normales.
- **Polices** : Cinzel 700/900 et Nunito 400/700/800, sous-ensemble latin (issues de Fontsource), licences OFL dans `assets/fonts/`.

Étape 2 (moteur de questions), validé par le parent :

- **Éclair** : rafales de 6 affirmations, **10 secondes par affirmation** ; sans réponse, c'est compté faux et corrigé.
- **Formats de données** (`data/`) : `royaumes/<matiere>.json` (zones, notions, niveau), `questions/<zone>.json`, `grimoire/<zone>.json`. Les chemins se déduisent de l'identifiant de zone, qui commence par l'id du royaume (ex. `maths-pythagore`). Champs par format :
  - commun : `id`, `notion`, `format`, `habillage` (true/false), `enonce`, `regle`, `application` (facultatif pour l'Éclair) ;
  - `qcm` : `choix`, `bonne_reponse` (indice), `explications` (une par choix) ;
  - `erreur` : `lignes`, `bonne_reponse` (indice de la première ligne fausse), `explications` (une par ligne) ;
  - `eclair` : `affirmations` [{ `texte`, `vrai`, `explication` }] (au moins 4, 6 tirées par rafale) ;
  - `ordre` : `elements` dans le bon ordre (l'app les mélange), `explication` ;
  - `**gras**` est autorisé dans les textes.
- **Sessions** : chaque session contient au moins un exercice de chaque format disponible. Une affirmation d'Éclair compte comme une réponse pour le score et le combo.
- **Sauvegarde v2** : `revanche` (questions ratées, retirées une fois réussies) et `historique` (sessions terminées, avec le résultat de chaque réponse par notion : base pour la maîtrise de l'étape 3).
- **Écrans plein écran** : un écran peut exporter `PLEIN_ECRAN`, `ONGLET` (onglet du menu à mettre en valeur) et renvoyer une fonction de nettoyage (chronomètres).
- `node tools/verifier.mjs` vérifie aussi tout le contenu (`tools/verifier-contenu.mjs`).

Étapes 3 et 4 (progression et contenu), validé par le parent :

- **Maîtrise** (0 à 3 pastilles par notion) : une pastille par jour au plus, si ce jour-là la notion a au moins 2 bonnes réponses et au plus 1 erreur ; une pastille perdue (au plus une par jour) si au moins 2 erreurs et plus d'erreurs que de bonnes réponses. Logique dans `js/lib/progression.js`.
- **États d'une zone** : brouillard (zone de 3e non marquée) → vue en classe (5e/4e par défaut) → en cours → gardien prêt (toutes les notions ≥ 2) → conquise → menacée.
- **Épreuve du gardien** (boss provisoire, habillage de combat à l'étape 5) : 10 questions sans Éclair, 80 % pour conquérir. Étoiles : 1 à la conquête, 2 quand toutes les notions sont à 3, 3 avec le boss héroïque (étape 5).
- **Révision espacée** : menacée au bout de 3, 7, 21 puis 60 jours. Défense réussie (80 %) → palier suivant ; ratée → palier précédent, la zone reste menacée.
- **Jauges** : À jour = maîtrise des zones vues en classe ; Prêt pour le brevet = tout le programme ouvert, zone menacée comptée pour moitié.
- **Quêtes du jour** (`js/lib/quetes.js`) : Revanche, sinon gardien, sinon zone la plus fragile ; Patrouille (zone menacée) ; Éclaireur (zone en brouillard, facultatif).
- **Modes** : Rapide 5, Standard 10, Points faibles 6 à 12, Tout revoir 15 à 25, Revanche (12 max), Gardien. Une rafale Éclair au plus par tranche de 5 questions.
- **Outils de test** (Paramètres, repliés) : « +1 jour », « +7 jours » ; `parametres.decalageJours` décale la date de l'app.
- **Sauvegarde v3** : `notions`, `zones`, `quetes`, `rappelVuLe`, et `jour`/`mode` dans l'historique (maîtrise reconstruite depuis l'historique à la migration).
- **Contenu** : la liste des zones est dans `data/royaumes/` (24 en maths, 19 en français) ; consignes de rédaction des questions détaillées en section 6.

Étape 5 (RPG), décembre 2026 :

- **Logique** dans `js/lib/rpg.js` (classes, XP, niveaux, écus, série, bouclier, familier) ; affichage commun dans `js/lib/ui-heros.js` ; écran « Choisis ta voie » : `js/screens/voie.js` (après le prénom, et pour les anciennes sauvegardes sans classe).
- **XP** : 10 par bonne réponse, +30 sans faute (5 questions au moins), +100 conquête, +40 défense, +150 boss héroïque, +20 exploration d'une zone en brouillard. Zone conquise avec toutes les notions à 3 : XP et écus divisés par 2 (hors défense et boss héroïque).
- **Niveaux** : passer du niveau n à n + 1 coûte 80 + 20 × (n − 1) XP (niveau 30 ≈ 10 400 XP, 70 à 80 sessions ; accéléré à la demande du parent).
- **Bonus de classe** (XP seulement) : Assassin +5 par affirmation Éclair juste et +30 % en Rapide ; Guerrier +1 % par jour de série (30 % au plus) et +30 % en Tout revoir, écus ×2 sur conquête et boss héroïque ; Mage +3 × combo (combo ≥ 3) et +30 sans faute ; Vagabond +50 % en zone de brouillard et +40 pour une quête d'Éclaireur.
- **Écus** : 2 par bonne réponse, +10 par quête, +30 conquête, +10 défense, +60 boss héroïque.
- **Série** : un jour compte s'il y a au moins une session terminée. Bouclier : 1 au départ, +1 tous les 7 jours de série, 2 au plus ; chaque bouclier couvre un jour manqué (vérifié à l'ouverture du QG).
- **Familier** : évolue quand le record de série atteint 30 jours. Visuel du familier et du personnage : étape 6.
- **Attributs** : 1 + 1 point par tranche de 150 XP gagnée dans le royaume.
- **Boss** : gardien = 3 cœurs (3e erreur = défaite, cohérent avec 8/10) ; boss héroïque (zone conquise, non menacée) = 10 questions sans Éclair, 2 cœurs, 4 minutes, 9/10 pour la 3e étoile. La barre de vie du boss = bonnes réponses nécessaires.
- **Changement de classe** : 30 jours après le dernier choix.
- **Sauvegarde v4** : `heros` (classe, classeLe, xp, xpRoyaume, ecus, boucliers, serie, records), reconstitué depuis l'historique à la migration (sans bonus de classe).

Étape 6, découpée en 4 morceaux (décision du parent) : 6.1 personnage et équipement, 6.2 rareté, récompenses, butin surprise et Cabinet, 6.3 échoppe de Grimbold, 6.4 contenu du butin (3 à 5 objets par zone). Décision du parent : une première pull request avec l'étape 5 et le morceau 6.1, puis une seconde avec 6.2. **L'échoppe de Grimbold (6.3) est mise de côté** (décision du parent, décembre 2026) : l'onglet Marchand reste un écran d'attente ; les écus s'accumulent sans usage et les boucliers de série se gagnent seulement avec la série.

Étape 6.1 (personnage et équipement) :

- **Dessin** : `js/lib/personnage.js` (repère commun `viewBox 0 0 200 260`, calques dans l'ordre de la section 4.4, tenue de base selon le palier : 1 slip et brindille, 5 apprenti, 12 robe de mage, 30 forme légendaire avec aura ; familier `svgFamilierMage`). Le module ne touche pas au DOM : le vérificateur l'importe pour contrôler que chaque `calque` existe.
- **Données** : `data/equipement/mage.json` (27 objets : 3 par type, commun / rare / épique). Champs : `id`, `nom`, `emplacement` (casque, torse, cape, ceinture, pantalon, bottes, bague, arme-1m, arme-2m), `rarete`, `calque`, `obtention` ({ type: niveau, niveau } ou { type: recompense, texte }), `description`.
- **Obtention** : les objets communs se débloquent par niveau (2 à 6) ; les rares et épiques seront donnés par les récompenses de l'étape 6.2 (`heros.inventaire`).
- **Logique** : `js/lib/equipement.js` (emplacements bague1/bague2, mainG/mainD, deuxMains ; un objet porté sur l'emplacement jumeau y est retiré ; choisir une arme bascule le mode d'armes).
- **Sauvegarde v5** : `heros.inventaire`, `heros.equipement`, `heros.modeArmes`.
- **Effets de rareté** (CSS) : rare liseré, épique halo qui pulse, légendaire lueur qui respire + éclat qui balaie ; coupés par `prefers-reduced-motion`.

Étape 6.2 (récompenses, butin surprise, Cabinet) :

- **Logique** : `js/lib/butin.js` (`attribuerRecompenses`, appelée dans le bilan de session). Écran : `js/screens/cabinet.js` (`#/cabinet`, lien depuis la fiche de héros).
- **Récompenses méritées** : quête du jour ou d'Éclaireur accomplie → curiosité commune (coffre) ; zone conquise (gardien) → équipement rare ; boss héroïque vaincu ou « Tout revoir » sans faute (15 questions au moins) → équipement épique. Si tout est déjà obtenu dans cette rareté : écus (15 / 40 / 80).
- **Légendaire** (série de 30 jours, royaume conquis) : pas encore d'objet légendaire dessiné ; à prévoir (le familier évolue déjà à 30 jours).
- **Butin surprise** : session réussie = au moins 5 réponses et 70 % ; chance 20 %, +15 % sans faute, +10 % combo ≥ 5 ; garanti à la 5e session réussie sans butin (`heros.sansButin`). Curiosité de la zone en priorité, sinon du royaume ; communes 3 fois plus fréquentes que rares. Pas d'achat, pas de relance.
- **Données** : `data/butin/<royaume>.json` : `id`, `nom`, `rarete` (commun ou rare seulement), `zone_liee`, `phrase_rigolote`, `anecdote`. V1 : 1 objet par zone (43) ; 6.4 complètera à 3 à 5 par zone. Le vérificateur contrôle zone, rareté et textes, et signale les zones sans butin.
- **Visuel des curiosités** : médaillon générique teinté par la rareté (π pour les maths, plume pour le français), `svgCuriosite` dans `js/lib/ui-heros.js`. Des dessins propres à chaque objet pourront venir plus tard.
- **Sauvegarde v6** : `heros.curiosites` ({ id: jour }) et `heros.sansButin`.

Étape 7, découpée en 3 parties : 7.1 Registre, 7.2 Sprint brevet, 7.3 finitions (accessibilité, performance).

Étape 7.1 (Registre) :

- **Écran** `js/screens/registre.js` (`#/registre/semaine|mois|annee`, lien depuis la fiche de héros) ; calculs dans `js/lib/stats.js`.
- Contenu : minutes, réponses, taux de réussite, sessions ; graphique d'activité (réponses par jour, ou par mois sur l'année ; toucher une barre affiche le détail) ; courbes des deux jauges (avec tableau des valeurs) ; forces (≥ 80 %, 5 réponses au moins) et points à renforcer (< 70 %, 4 réponses au moins, lien vers une session Points faibles) ; records ; zones par royaume avec leur état ; rapport texte pour les parents (copier ou partager).
- **Couleurs des graphiques** : À jour `#2FA597` (trait plein), Prêt `#C98A22` (pointillés), validées sur la surface `#1C1934` (contraste et daltonisme).
- **Sauvegarde v7** : `suiviJauges` ([{ jour, aJour, pret }], une entrée par jour, notée à l'ouverture du QG et en fin de session). Les courbes commencent à la mise à jour : pas de reconstitution du passé.

Étape 7.2 (Sprint brevet) :

- **Logique** : `js/lib/sprint.js`. Début = `parametres.dateSprint`, sinon le 1er avril avant le brevet. Avant cette date, la carte affiche « Sprint brevet à partir du … » ; ensuite, une bannière « Lancer une épreuve du Conseil » par royaume.
- **Épreuve du Conseil** (`#/session/sprint-<royaume>/sprint`) : 15 questions mélangées de toutes les zones vues en classe (ou déjà jouées) du royaume, sans habillage de préférence. Les notions comptent pour la maîtrise et la Revanche (chaque question garde sa vraie zone) ; l'état des zones (conquête, défense) n'est pas modifié.

Étape 7.3 (finitions) :

- Contrôles automatiques (Playwright) sur tous les écrans : zones tactiles ≥ 44 px, contraste du texte (4,5:1, ou 3:1 pour les grands titres), aucune animation en boucle quand `prefers-reduced-motion` est actif. Corrigé : royaumes et attributs scellés trop pâles, « + » des emplacements vides.
- Poids : environ 3 Mo mis en cache une seule fois. Les icônes PNG ne sont pas recompressées (bandes visibles dans le dégradé).

Bouton « Retour » du téléphone (décembre 2026) :

- Une session ne se relance **jamais** par « Retour », « Suivant » ou un rechargement. L'écran de session marque son entrée d'historique (`history.state.bq`) et ajoute une entrée « garde » : « Retour » pendant les questions demande confirmation ; après le bilan, il mène à la zone. Une entrée de session marquée est redirigée vers la zone (`js/app.js`).
- `ctx.remplacerRoute(route)` change d'écran sans empiler d'entrée (utilisé après le prénom et le choix de la voie) ; `ctx.surRetour(fn)` réagit à « Retour » sur la même adresse.
- « Mettre à jour » pendant une session demande confirmation (la page redémarre).
