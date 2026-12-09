// Génère les icônes PNG à partir de assets/icons/icon.svg.
// Usage (une seule fois, quand l'icône change) : node tools/generer-icones.mjs
// Nécessite Playwright (outil de développement, pas utilisé par l'app).
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

const dossier = fileURLToPath(new URL('../assets/icons/', import.meta.url));
const svg = await readFile(dossier + 'icon.svg', 'utf8');

const variantes = [
  // Icône classique : coins arrondis.
  { fichier: 'icon-192.png', taille: 192, rayon: 0.22 },
  { fichier: 'icon-512.png', taille: 512, rayon: 0.22 },
  // Icône « maskable » : pleine page, Android découpe lui-même la forme.
  { fichier: 'icon-maskable-512.png', taille: 512, rayon: 0 },
];

const navigateur = await chromium.launch();
for (const v of variantes) {
  const page = await navigateur.newPage({ viewport: { width: v.taille, height: v.taille } });
  await page.setContent(`<!DOCTYPE html><html><body style="margin:0;background:transparent">
    <div style="width:${v.taille}px;height:${v.taille}px;border-radius:${v.rayon * 100}%;overflow:hidden">
      ${svg.replace('<svg ', `<svg width="${v.taille}" height="${v.taille}" `)}
    </div></body></html>`);
  await page.screenshot({ path: dossier + v.fichier, omitBackground: true });
  await page.close();
  console.log('✓', v.fichier);
}
await navigateur.close();
