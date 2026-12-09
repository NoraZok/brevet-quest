// Journal de quêtes : trois quêtes renouvelées chaque jour.
// - Quête du jour : la Revanche sur les erreurs, sinon le gardien, sinon la zone la plus fragile.
// - Patrouille : défendre une zone menacée.
// - Éclaireur (facultative) : explorer une zone pas encore vue en classe.

import { aujourdhui } from './dates.js';
import { etatZone, estVue, maitriseZone, MAITRISE_GARDIEN, maitrise } from './progression.js';

function toutesLesZones(royaumes) {
  return royaumes.flatMap((r) => r.zones);
}

function queteDuJour(s, zones) {
  // 1. Revanche : la zone qui a le plus de questions ratées.
  const parZone = new Map();
  for (const r of s.revanche) parZone.set(r.zone, (parZone.get(r.zone) || 0) + 1);
  const zoneRevanche = [...parZone.entries()].sort((a, b) => b[1] - a[1])[0];
  if (zoneRevanche && zones.some((z) => z.id === zoneRevanche[0])) {
    return { type: 'jour', sorte: 'revanche', zone: zoneRevanche[0], mode: 'revanche' };
  }
  // 2. Un gardien à affronter.
  const gardien = zones.find((z) => etatZone(s, z) === 'gardien');
  if (gardien) return { type: 'jour', sorte: 'gardien', zone: gardien.id, mode: 'gardien' };
  // 3. La zone vue en classe et pas encore conquise la plus fragile.
  const candidates = zones
    .filter((z) => estVue(s, z) && ['vue', 'en-cours'].includes(etatZone(s, z)))
    .sort((a, b) => maitriseZone(s, a) - maitriseZone(s, b));
  const z = candidates[0];
  if (!z) return null;
  const fragile = z.notions.some((n) => maitrise(s, n.id) < MAITRISE_GARDIEN) && s.zones[z.id]?.jouee;
  return { type: 'jour', sorte: 'entrainement', zone: z.id, mode: fragile ? 'points-faibles' : 'standard' };
}

/** Génère les quêtes du jour si besoin. Modifie la sauvegarde ; renvoie true si elle a changé. */
export function preparerQuetes(s, royaumes) {
  const jour = aujourdhui();
  if (s.quetes.jour === jour) return false;
  const zones = toutesLesZones(royaumes);
  const liste = [];
  const principale = queteDuJour(s, zones);
  if (principale) liste.push(principale);

  const menacee = zones
    .filter((z) => etatZone(s, z) === 'menacee')
    .sort((a, b) => (s.zones[a.id].revision < s.zones[b.id].revision ? -1 : 1))[0];
  if (menacee) liste.push({ type: 'patrouille', zone: menacee.id, mode: 'standard' });

  const brouillard = zones.find((z) => etatZone(s, z) === 'brouillard');
  if (brouillard) liste.push({ type: 'eclaireur', zone: brouillard.id, mode: 'rapide' });

  s.quetes = { jour, liste: liste.map((q, i) => ({ ...q, id: `${jour}-${i}`, faite: false })) };
  return true;
}

/** Marque les quêtes accomplies par une session terminée. Renvoie les quêtes validées. */
export function validerQuetes(s, zoneId, mode) {
  if (s.quetes.jour !== aujourdhui()) return [];
  const validees = [];
  for (const q of s.quetes.liste) {
    if (q.faite || q.zone !== zoneId) continue;
    const ok = q.sorte === 'revanche' ? mode === 'revanche'
      : q.sorte === 'gardien' ? mode === 'gardien'
        : true;
    if (ok) {
      q.faite = true;
      validees.push(q);
    }
  }
  return validees;
}

/** Titre et description d'une quête, pour l'affichage. */
export function decrireQuete(q, zone) {
  const nom = zone ? zone.nom : 'une zone';
  if (q.type === 'patrouille') {
    return { titre: 'Patrouille', texte: `Défends ${nom} : la zone est menacée.` };
  }
  if (q.type === 'eclaireur') {
    return { titre: 'Éclaireur', texte: `Facultatif : explore ${nom} en avance.` };
  }
  if (q.sorte === 'revanche') {
    return { titre: 'Quête du jour : Revanche', texte: `Reprends les questions ratées dans ${nom}.` };
  }
  if (q.sorte === 'gardien') {
    return { titre: 'Quête du jour : le gardien', texte: `Affronte le gardien de ${nom} pour conquérir la zone.` };
  }
  return { titre: 'Quête du jour', texte: `Renforce-toi dans ${nom}.` };
}
