// Vérifications avant publication. Usage : node tools/verifier.mjs
// - chaque fichier de l'app est bien dans la liste hors ligne de sw.js (et inversement) ;
// - aucun chemin absolu (« /… ») qui casserait l'hébergement dans /brevet-quest/ ;
// - le manifeste est valide et ses icônes existent ;
// - la version est bien formée.
// - le contenu pédagogique (data/) est cohérent : voir tools/verifier-contenu.mjs.

import { readFile, readdir, stat } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { verifierContenu } from './verifier-contenu.mjs';

const racine = fileURLToPath(new URL('..', import.meta.url));
const erreurs = [];
const lireTexte = (f) => readFile(path.join(racine, f), 'utf8');

async function lister(dossier) {
  const res = [];
  for (const nom of await readdir(path.join(racine, dossier))) {
    const rel = path.posix.join(dossier, nom);
    if ((await stat(path.join(racine, rel))).isDirectory()) res.push(...await lister(rel));
    else res.push(rel);
  }
  return res;
}

// 1. Liste hors ligne
const sw = await lireTexte('sw.js');
const bloc = sw.match(/const FICHIERS = \[([\s\S]*?)\];/);
if (!bloc) erreurs.push('sw.js : liste FICHIERS introuvable.');
const enCache = new Set([...(bloc?.[1] ?? '').matchAll(/'\.\/([^']*)'/g)].map((m) => m[1]));

const servis = [
  'index.html', 'manifest.webmanifest',
  ...(await lister('js')), ...(await lister('css')), ...(await lister('assets')),
  ...(await lister('data').catch(() => [])),
].filter((f) => !f.endsWith('.txt') && !f.endsWith('.md'));

for (const f of servis) if (!enCache.has(f)) erreurs.push(`Absent de la liste hors ligne de sw.js : ${f}`);
for (const f of enCache) {
  if (f === '') continue;
  if (!servis.includes(f)) erreurs.push(`sw.js liste un fichier qui n'existe pas : ${f}`);
}

// 2. Chemins absolus
const aControler = ['index.html', 'manifest.webmanifest', 'sw.js', ...servis.filter((f) => /\.(js|css)$/.test(f))];
for (const f of aControler) {
  const t = await lireTexte(f);
  const motifs = [/(?:href|src)="\/(?!\/)/g, /url\(\s*['"]?\/(?!\/)/g, /from\s+'\/(?!\/)/g, /"(?:src|start_url|scope|id)":\s*"\/(?!\/)/g];
  for (const m of motifs) if (m.test(t)) erreurs.push(`Chemin absolu dans ${f} (utiliser un chemin relatif).`);
}

// 3. Manifeste
try {
  const manifeste = JSON.parse(await lireTexte('manifest.webmanifest'));
  for (const icone of manifeste.icons || []) {
    await stat(path.join(racine, icone.src)).catch(() => erreurs.push(`Icône manquante : ${icone.src}`));
  }
  if (!manifeste.icons?.some((i) => i.purpose === 'maskable')) erreurs.push('Manifeste : pas d\'icône maskable.');
} catch (e) {
  erreurs.push(`manifest.webmanifest invalide : ${e.message}`);
}

// 4. Version
const version = (await lireTexte('js/version.js')).match(/APP_VERSION = '([^']+)'/)?.[1];
if (!version || !/^\d+\.\d+\.\d+$/.test(version)) erreurs.push('js/version.js : version absente ou mal formée (ex. 0.1.0).');

// 5. Contenu pédagogique
const contenu = await verifierContenu();
erreurs.push(...contenu.erreurs);
for (const a of contenu.avertissements) console.warn('⚠ ' + a);

if (erreurs.length) {
  console.error(`✗ ${erreurs.length} problème(s) :\n- ` + erreurs.join('\n- '));
  process.exit(1);
}
console.log(`✓ Tout est en ordre (version ${version}, ${enCache.size} fichiers hors ligne, ${contenu.resume}).`);
