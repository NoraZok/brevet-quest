// Vérification du contenu pédagogique (dossier data/).
// Utilisé par tools/verifier.mjs ; peut aussi se lancer seul :
//   node tools/verifier-contenu.mjs

import { readFile, readdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const racine = fileURLToPath(new URL('..', import.meta.url));
const FORMATS = new Set(['qcm', 'erreur', 'eclair', 'ordre']);
const NIVEAUX = new Set(['5e', '4e', '3e']);

const texteOk = (t) => typeof t === 'string' && t.trim().length > 0;

async function lireJson(rel, erreurs) {
  try {
    return JSON.parse(await readFile(path.join(racine, rel), 'utf8'));
  } catch (e) {
    erreurs.push(`${rel} : illisible (${e.code === 'ENOENT' ? 'fichier absent' : e.message})`);
    return null;
  }
}

function verifierQuestion(q, zone, notions, ids, ou, erreurs) {
  const e = (m) => erreurs.push(`${ou} [${q.id ?? '?'}] : ${m}`);
  if (!texteOk(q.id)) e('identifiant manquant');
  else if (ids.has(q.id)) e('identifiant en double');
  else ids.add(q.id);
  if (!notions.has(q.notion)) e(`notion inconnue « ${q.notion} »`);
  if (!FORMATS.has(q.format)) e(`format inconnu « ${q.format} »`);
  if (typeof q.habillage !== 'boolean') e('« habillage » doit valoir true ou false');
  if (!texteOk(q.enonce)) e('énoncé manquant');
  if (!texteOk(q.regle)) e('règle manquante');
  if (q.format !== 'eclair' && !texteOk(q.application)) e('application de la règle manquante');

  if (q.format === 'qcm') {
    if (!Array.isArray(q.choix) || q.choix.length < 2) e('il faut au moins 2 choix');
    else {
      if (new Set(q.choix).size !== q.choix.length) e('deux choix identiques');
      if (!Number.isInteger(q.bonne_reponse) || q.bonne_reponse < 0 || q.bonne_reponse >= q.choix.length) e('bonne_reponse absente ou hors des choix');
      if (!Array.isArray(q.explications) || q.explications.length !== q.choix.length || !q.explications.every(texteOk)) e('il faut une explication par choix');
    }
  }
  if (q.format === 'erreur') {
    if (!Array.isArray(q.lignes) || q.lignes.length < 3) e('il faut au moins 3 lignes');
    else {
      if (!Number.isInteger(q.bonne_reponse) || q.bonne_reponse < 0 || q.bonne_reponse >= q.lignes.length) e('bonne_reponse (ligne fautive) absente ou hors des lignes');
      if (!Array.isArray(q.explications) || q.explications.length !== q.lignes.length || !q.explications.every(texteOk)) e('il faut une explication par ligne');
    }
  }
  if (q.format === 'eclair') {
    if (!Array.isArray(q.affirmations) || q.affirmations.length < 4) e('il faut au moins 4 affirmations');
    else q.affirmations.forEach((a, i) => {
      if (!texteOk(a.texte)) e(`affirmation ${i + 1} sans texte`);
      if (typeof a.vrai !== 'boolean') e(`affirmation ${i + 1} : « vrai » doit valoir true ou false`);
      if (!texteOk(a.explication)) e(`affirmation ${i + 1} sans explication`);
    });
  }
  if (q.format === 'ordre') {
    if (!Array.isArray(q.elements) || q.elements.length < 3) e('il faut au moins 3 éléments à ordonner');
    else if (new Set(q.elements).size !== q.elements.length) e('deux éléments identiques');
    if (!texteOk(q.explication)) e('explication manquante');
  }
  const gras = JSON.stringify(q).split('**').length - 1;
  if (gras % 2) e('« ** » non refermé');
}

const EMPLACEMENTS_OBJETS = new Set(['casque', 'torse', 'cape', 'ceinture', 'pantalon', 'bottes', 'bague', 'arme-1m', 'arme-2m']);
const RARETES = new Set(['commun', 'rare', 'epique', 'legendaire']);

/** Objets portables (data/equipement/) : identifiants uniques, calque dessiné, champs requis. */
async function verifierEquipement(erreurs) {
  const { CALQUES } = await import('../js/lib/personnage.js');
  const dossier = path.join(racine, 'data/equipement');
  const ids = new Set();
  for (const f of (await readdir(dossier)).filter((x) => x.endsWith('.json'))) {
    const rel = `data/equipement/${f}`;
    const fichier = await lireJson(rel, erreurs);
    if (!fichier) continue;
    if (!Array.isArray(fichier.objets)) { erreurs.push(`${rel} : liste « objets » manquante`); continue; }
    for (const o of fichier.objets) {
      const e = (m) => erreurs.push(`${rel} [${o.id ?? '?'}] : ${m}`);
      if (!texteOk(o.id)) e('identifiant manquant');
      else if (ids.has(o.id)) e('identifiant en double');
      else ids.add(o.id);
      if (!texteOk(o.nom)) e('nom manquant');
      if (!texteOk(o.description)) e('description manquante');
      if (!EMPLACEMENTS_OBJETS.has(o.emplacement)) e(`emplacement inconnu « ${o.emplacement} »`);
      if (!RARETES.has(o.rarete)) e(`rareté inconnue « ${o.rarete} »`);
      if (!CALQUES.has(o.calque)) e(`calque « ${o.calque} » non dessiné (js/lib/personnage.js)`);
      const ob = o.obtention;
      if (!ob || !((ob.type === 'niveau' && Number.isInteger(ob.niveau)) || (ob.type === 'recompense' && texteOk(ob.texte)))) e('« obtention » invalide');
    }
  }
  return ids.size;
}

/** Butin surprise (data/butin/) : identifiants uniques, zone existante, rareté commun ou rare, textes présents. */
async function verifierButin(erreurs, avertissements, idsZones) {
  const dossier = path.join(racine, 'data/butin');
  const ids = new Set();
  const parZone = new Map();
  for (const f of (await readdir(dossier)).filter((x) => x.endsWith('.json'))) {
    const rel = `data/butin/${f}`;
    const fichier = await lireJson(rel, erreurs);
    if (!fichier) continue;
    if (fichier.royaume !== f.replace('.json', '')) erreurs.push(`${rel} : « royaume » doit valoir « ${f.replace('.json', '')} »`);
    if (!Array.isArray(fichier.objets)) { erreurs.push(`${rel} : liste « objets » manquante`); continue; }
    for (const o of fichier.objets) {
      const e = (m) => erreurs.push(`${rel} [${o.id ?? '?'}] : ${m}`);
      if (!texteOk(o.id)) e('identifiant manquant');
      else if (ids.has(o.id)) e('identifiant en double');
      else ids.add(o.id);
      for (const champ of ['nom', 'phrase_rigolote', 'anecdote']) if (!texteOk(o[champ])) e(`« ${champ} » manquant`);
      // Le butin surprise est commun ou rare : l'épique et le légendaire sont réservés à l'effort.
      if (!['commun', 'rare'].includes(o.rarete)) e('rareté du butin surprise : commun ou rare');
      if (!idsZones.has(o.zone_liee)) e(`zone inconnue « ${o.zone_liee} »`);
      else if (!o.zone_liee.startsWith(`${fichier.royaume}-`)) e('la zone doit appartenir au royaume du fichier');
      parZone.set(o.zone_liee, (parZone.get(o.zone_liee) || 0) + 1);
    }
  }
  const sansButin = [...idsZones].filter((z) => !parZone.has(z));
  if (sansButin.length) avertissements.push(`${sansButin.length} zone(s) sans butin surprise : ${sansButin.join(', ')}`);
  return ids.size;
}

export async function verifierContenu() {
  const erreurs = [];
  const avertissements = [];
  const idsQuestions = new Set();
  const idsZones = new Set();
  const idsNotions = new Set();
  let nbQuestions = 0;

  const fichiers = (await readdir(path.join(racine, 'data/royaumes'))).filter((f) => f.endsWith('.json'));
  for (const f of fichiers) {
    const rel = `data/royaumes/${f}`;
    const royaume = await lireJson(rel, erreurs);
    if (!royaume) continue;
    if (royaume.id !== f.replace('.json', '')) erreurs.push(`${rel} : l'id doit être « ${f.replace('.json', '')} »`);
    for (const champ of ['nom', 'matiere', 'attribut']) if (!texteOk(royaume[champ])) erreurs.push(`${rel} : « ${champ} » manquant`);

    for (const zone of royaume.zones || []) {
      const ou = `${rel} › ${zone.id}`;
      if (idsZones.has(zone.id)) erreurs.push(`${ou} : zone en double`);
      idsZones.add(zone.id);
      if (!zone.id?.startsWith(`${royaume.id}-`)) erreurs.push(`${ou} : l'id de zone doit commencer par « ${royaume.id}- »`);
      if (!NIVEAUX.has(zone.niveau)) erreurs.push(`${ou} : niveau invalide (5e, 4e ou 3e)`);
      for (const champ of ['nom', 'chapitre']) if (!texteOk(zone[champ])) erreurs.push(`${ou} : « ${champ} » manquant`);
      const notions = new Set();
      for (const n of zone.notions || []) {
        if (idsNotions.has(n.id)) erreurs.push(`${ou} : notion « ${n.id} » en double`);
        idsNotions.add(n.id);
        notions.add(n.id);
        if (!texteOk(n.nom)) erreurs.push(`${ou} : notion « ${n.id} » sans nom`);
      }
      if (notions.size < 4 || notions.size > 6) avertissements.push(`${ou} : ${notions.size} notions (le cahier des charges en prévoit 4 à 6)`);

      // Questions de la zone
      const relQ = `data/questions/${zone.id}.json`;
      const fq = await lireJson(relQ, erreurs);
      if (fq) {
        if (fq.zone !== zone.id) erreurs.push(`${relQ} : « zone » doit valoir « ${zone.id} »`);
        const vues = new Set();
        for (const q of fq.questions || []) {
          verifierQuestion(q, zone, notions, idsQuestions, relQ, erreurs);
          vues.add(q.notion);
        }
        nbQuestions += (fq.questions || []).length;
        const parNotion = new Map();
        for (const q of fq.questions || []) parNotion.set(q.notion, (parNotion.get(q.notion) || 0) + 1);
        for (const n of notions) {
          if (!vues.has(n)) avertissements.push(`${relQ} : aucune question pour la notion « ${n} »`);
          else if (parNotion.get(n) < 4) avertissements.push(`${relQ} : seulement ${parNotion.get(n)} question(s) pour la notion « ${n} »`);
        }
        const nb = (fq.questions || []).length;
        if (nb < 25) avertissements.push(`${relQ} : ${nb} questions (25 à 30 prévues)`);
        const formats = new Set((fq.questions || []).map((q) => q.format));
        for (const fmt of FORMATS) if (!formats.has(fmt)) avertissements.push(`${relQ} : aucun exercice au format « ${fmt} »`);
      }

      // Grimoire de la zone
      const relG = `data/grimoire/${zone.id}.json`;
      const g = await lireJson(relG, erreurs);
      if (g) {
        if (g.zone !== zone.id) erreurs.push(`${relG} : « zone » doit valoir « ${zone.id} »`);
        if (!texteOk(g.titre)) erreurs.push(`${relG} : titre manquant`);
        if (!Array.isArray(g.regles) || !g.regles.length || !g.regles.every((r) => texteOk(r.titre) && texteOk(r.texte))) erreurs.push(`${relG} : règles manquantes ou incomplètes`);
        if (!Array.isArray(g.methode) || !g.methode.length || !g.methode.every(texteOk)) erreurs.push(`${relG} : méthode manquante`);
        if (!texteOk(g.exemple?.enonce) || !Array.isArray(g.exemple?.solution) || !g.exemple.solution.length) erreurs.push(`${relG} : exemple incomplet`);
        if (!texteOk(g.piege)) erreurs.push(`${relG} : piège classique manquant`);
      }
    }
  }
  const nbObjets = await verifierEquipement(erreurs);
  const nbButin = await verifierButin(erreurs, avertissements, idsZones);
  return { erreurs, avertissements, resume: `${idsZones.size} zone(s), ${nbQuestions} question(s), ${nbObjets} objet(s) d'équipement, ${nbButin} curiosité(s)` };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const { erreurs, avertissements, resume } = await verifierContenu();
  for (const a of avertissements) console.warn('⚠ ' + a);
  if (erreurs.length) {
    console.error(`✗ ${erreurs.length} problème(s) :\n- ` + erreurs.join('\n- '));
    process.exit(1);
  }
  console.log(`✓ Contenu valide : ${resume}.`);
}
