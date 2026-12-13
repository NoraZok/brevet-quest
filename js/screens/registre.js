// Registre : statistiques par période, activité, courbes des jauges, zones, forces
// et points à renforcer, records, et rapport texte pour les parents.

import { esc } from '../lib/dom.js';
import { typoArbre } from '../lib/typo.js';
import { aujourdhui, ajouterJours, dateLongue } from '../lib/dates.js';
import { chargerRoyaumesOuverts } from '../lib/donnees.js';
import { ETATS, etatZone, etoiles, jauges } from '../lib/progression.js';
import { htmlEtat, htmlEtoiles } from '../lib/ui.js';
import { PERIODES, sessionsDeLaPeriode, resume, activite, forcesEtFaiblesses } from '../lib/stats.js';

export const TITRE = 'Registre';
export const ONGLET = 'heros';

// Couleurs des graphiques, validées sur la surface sombre (contraste et daltonisme).
const COULEUR_AJOUR = '#2FA597';
const COULEUR_PRET = '#C98A22';

const formatJour = new Intl.DateTimeFormat('fr-FR', { weekday: 'short', day: 'numeric', month: 'short' });
const jourCourt = (iso) => formatJour.format(new Date(`${iso}T12:00:00`));

function graphiqueActivite(barres, periode) {
  const L = 320, H = 130, bas = 108, haut = 14;
  const max = Math.max(1, ...barres.map((b) => b.valeur));
  const pas = L / barres.length;
  const largeur = Math.max(3, pas - 2);   // 2 px d'écart entre les barres
  const etiquetteVisible = (i) => periode !== 'mois' || i % 5 === 4 || i === barres.length - 1;
  return `
    <svg class="graphique" viewBox="0 0 ${L} ${H}" role="img" aria-label="Activité : nombre de réponses par ${periode === 'annee' ? 'mois' : 'jour'}">
      <line x1="0" y1="${bas}" x2="${L}" y2="${bas}" class="graphique__axe"/>
      <text x="0" y="10" class="graphique__note">max ${max}</text>
      ${barres.map((b, i) => {
        const h = b.valeur ? Math.max(4, ((bas - haut) * b.valeur) / max) : 0;
        const x = i * pas + (pas - largeur) / 2;
        const r = Math.min(4, largeur / 2, h);
        const forme = h ? `<path d="M${x} ${bas} V${bas - h + r} Q${x} ${bas - h} ${x + r} ${bas - h} H${x + largeur - r} Q${x + largeur} ${bas - h} ${x + largeur} ${bas - h + r} V${bas} Z" fill="${COULEUR_AJOUR}"/>` : '';
        return `
          <g class="graphique__cible" data-info="${esc(periode === 'annee' ? b.etiquette : jourCourt(b.cle))} : ${b.valeur} réponse${b.valeur > 1 ? 's' : ''}" tabindex="0">
            <rect x="${i * pas}" y="0" width="${pas}" height="${H}" fill="transparent"/>
            ${forme}
            ${etiquetteVisible(i) ? `<text x="${i * pas + pas / 2}" y="${H - 6}" text-anchor="middle" class="graphique__etiquette">${esc(b.etiquette)}</text>` : ''}
          </g>`;
      }).join('')}
    </svg>`;
}

function graphiqueJauges(points, debut, fin) {
  if (points.length < 2) {
    return '<p class="texte-2 petit">Les courbes se dessinent au fil des jours : reviens dans quelque temps.</p>';
  }
  const L = 320, H = 150, g = 6, d = 74, haut = 10, bas = 128;
  const total = Math.max(1, (new Date(`${fin}T12:00:00`) - new Date(`${debut}T12:00:00`)) / 86400000);
  const x = (j) => g + (((new Date(`${j}T12:00:00`) - new Date(`${debut}T12:00:00`)) / 86400000) / total) * (L - g - d);
  const y = (v) => bas - ((bas - haut) * v) / 100;
  const ligne = (cle) => points.map((p) => `${x(p.jour).toFixed(1)},${y(p[cle]).toFixed(1)}`).join(' ');
  const der = points.at(-1);
  // Étiquettes de fin : écartées si les deux valeurs sont trop proches.
  let yA = y(der.aJour), yP = y(der.pret);
  if (Math.abs(yA - yP) < 14) { const sens = yA >= yP ? 1 : -1; const m = (yA + yP) / 2; yA = m + 7 * sens; yP = m - 7 * sens; }
  const xFin = x(der.jour);
  return `
    <svg class="graphique" viewBox="0 0 ${L} ${H}" role="img" aria-label="Évolution des jauges À jour et Prêt pour le brevet">
      ${[0, 50, 100].map((v) => `<line x1="${g}" y1="${y(v)}" x2="${L - d}" y2="${y(v)}" class="graphique__grille"/><text x="${g}" y="${y(v) - 3}" class="graphique__note">${v} %</text>`).join('')}
      <polyline points="${ligne('pret')}" fill="none" stroke="${COULEUR_PRET}" stroke-width="2" stroke-dasharray="5 3" stroke-linejoin="round"/>
      <polyline points="${ligne('aJour')}" fill="none" stroke="${COULEUR_AJOUR}" stroke-width="2" stroke-linejoin="round"/>
      <circle cx="${xFin}" cy="${y(der.pret)}" r="4" fill="${COULEUR_PRET}" stroke="#1C1934" stroke-width="2"/>
      <circle cx="${xFin}" cy="${y(der.aJour)}" r="4" fill="${COULEUR_AJOUR}" stroke="#1C1934" stroke-width="2"/>
      <text x="${xFin + 8}" y="${yA + 4}" class="graphique__valeur">À jour ${der.aJour} %</text>
      <text x="${xFin + 8}" y="${yP + 4}" class="graphique__valeur">Prêt ${der.pret} %</text>
      <text x="${g}" y="${H - 4}" class="graphique__etiquette">${esc(jourCourt(debut))}</text>
      <text x="${L - d}" y="${H - 4}" text-anchor="end" class="graphique__etiquette">${esc(jourCourt(fin))}</text>
    </svg>
    <p class="legende petit">
      <span><svg width="22" height="8" aria-hidden="true"><line x1="0" y1="4" x2="22" y2="4" stroke="${COULEUR_AJOUR}" stroke-width="2"/></svg> À jour</span>
      <span><svg width="22" height="8" aria-hidden="true"><line x1="0" y1="4" x2="22" y2="4" stroke="${COULEUR_PRET}" stroke-width="2" stroke-dasharray="5 3"/></svg> Prêt pour le brevet</span>
    </p>
    <details class="tableau-valeurs">
      <summary>Voir les valeurs</summary>
      <table><thead><tr><th>Jour</th><th>À jour</th><th>Prêt</th></tr></thead>
      <tbody>${points.slice().reverse().map((p) => `<tr><td>${esc(jourCourt(p.jour))}</td><td>${p.aJour} %</td><td>${p.pret} %</td></tr>`).join('')}</tbody></table>
    </details>`;
}

function rapport(s, periode, r, j, zones, ff, nomNotion, debut, fin) {
  const h = s.heros;
  const conquises = zones.filter((z) => ['conquise', 'menacee'].includes(etatZone(s, z)));
  const menacees = conquises.filter((z) => etatZone(s, z) === 'menacee').length;
  const lignes = [
    `Brevet Quest : rapport ${periode === 'semaine' ? 'de la semaine' : periode === 'mois' ? 'du mois' : 'de l’année'} pour ${s.joueur.prenom}`,
    `(du ${dateLongue(debut)} au ${dateLongue(fin)})`,
    '',
    r.sessions
      ? `- ${r.sessions} session${r.sessions > 1 ? 's' : ''} sur ${r.jours} jour${r.jours > 1 ? 's' : ''}, environ ${r.minutes} min, ${r.questions} réponses, ${r.taux} % de réussite.`
      : '- Aucune session sur cette période.',
    `- Jauges : À jour ${j.aJour} %, Prêt pour le brevet ${j.pret} %.`,
    `- Zones conquises : ${conquises.length}${menacees ? ` (dont ${menacees} à réviser)` : ''} sur ${zones.length}.`,
  ];
  if (ff.forces.length) lignes.push(`- Points forts : ${ff.forces.map((f) => `${nomNotion(f.id)} (${f.taux} %)`).join(', ')}.`);
  if (ff.faibles.length) lignes.push(`- À renforcer : ${ff.faibles.map((f) => `${nomNotion(f.id)} (${f.taux} %)`).join(', ')}.`);
  lignes.push(`- Série actuelle : ${h.serie.actuelle} jour${h.serie.actuelle > 1 ? 's' : ''} (record : ${h.serie.record}).`);
  if (s.parametres.dateBrevet) lignes.push(`- Brevet le ${dateLongue(s.parametres.dateBrevet)}.`);
  return lignes.join('\n');
}

export function afficher(ecran, ctx, params) {
  const periode = PERIODES[params[0]] ? params[0] : 'semaine';
  let actif = true;
  ecran.innerHTML = `
    <a class="lien-retour" href="#/heros">← Héros</a>
    <h1>Registre</h1>
    <div class="bascule bascule--3" role="group" aria-label="Période">
      ${Object.entries(PERIODES).map(([id, p]) => `<a class="bascule__choix" href="#/registre/${id}" aria-pressed="${id === periode}">${p.nom}</a>`).join('')}
    </div>
    <div id="registre-contenu"><p class="chargement">Ouverture du Registre…</p></div>`;

  chargerRoyaumesOuverts().then((royaumes) => {
    if (!actif) return;
    const s = ctx.sauvegarde;
    const fin = aujourdhui();
    const debut = ajouterJours(fin, -(PERIODES[periode].jours - 1));
    const sessions = sessionsDeLaPeriode(s.historique, PERIODES[periode].jours, fin);
    const r = resume(sessions);
    const j = jauges(s, royaumes);
    const zones = royaumes.flatMap((ro) => ro.zones);
    const notions = new Map(zones.flatMap((z) => z.notions.map((n) => [n.id, { nom: n.nom, zone: z }])));
    const nomNotion = (id) => notions.get(id)?.nom || id;
    const ff = forcesEtFaiblesses(sessions);
    const points = s.suiviJauges.filter((p) => p.jour >= debut && p.jour <= fin);
    const texteRapport = rapport(s, periode, r, j, zones, ff, nomNotion, debut, fin);
    const h = s.heros;

    const ligneNotion = (f, faible) => {
      const info = notions.get(f.id);
      return `<li class="notion-stat">
        <span><strong>${esc(nomNotion(f.id))}</strong><br><span class="texte-2 petit">${esc(info?.zone.nom || '')} · ${f.ok}/${f.total} justes (${f.taux} %)</span></span>
        ${info && faible ? `<a class="bouton bouton--petit" href="#/session/${esc(info.zone.id)}/points-faibles">S’entraîner</a>` : ''}
      </li>`;
    };

    const conteneur = ecran.querySelector('#registre-contenu');
    conteneur.innerHTML = `
      <section class="carte">
        <div class="stats stats--4">
          <div class="stat"><span class="stat__valeur">${r.minutes}</span><span class="stat__nom">minutes</span></div>
          <div class="stat"><span class="stat__valeur">${r.questions}</span><span class="stat__nom">réponses</span></div>
          <div class="stat"><span class="stat__valeur">${r.taux} %</span><span class="stat__nom">réussite</span></div>
          <div class="stat"><span class="stat__valeur">${r.sessions}</span><span class="stat__nom">sessions</span></div>
        </div>
      </section>

      <section class="carte">
        <h2>Activité</h2>
        ${graphiqueActivite(activite(s.historique, periode, fin), periode)}
        <p class="texte-2 petit graphique__info" aria-live="polite">Touche une barre pour voir le détail.</p>
      </section>

      <section class="carte">
        <h2>Les deux jauges</h2>
        ${graphiqueJauges(points, debut, fin)}
      </section>

      <section class="carte">
        <h2>Forces</h2>
        ${ff.forces.length ? `<ul class="notions-stats">${ff.forces.map((f) => ligneNotion(f, false)).join('')}</ul>`
          : '<p class="texte-2 petit">Pas encore assez de réponses sur cette période (au moins 5 par notion, 80 % de réussite).</p>'}
        <h2>À renforcer</h2>
        ${ff.faibles.length ? `<ul class="notions-stats">${ff.faibles.map((f) => ligneNotion(f, true)).join('')}</ul>`
          : '<p class="texte-2 petit">Rien à signaler sur cette période. Bravo !</p>'}
      </section>

      <section class="carte">
        <h2>Records</h2>
        <ul class="liste-statuts">
          <li><span>Plus longue série : <strong>${h.serie.record} jour${h.serie.record > 1 ? 's' : ''}</strong></span></li>
          <li><span>Meilleur combo : <strong>×${h.records.comboMax}</strong></span></li>
          <li><span>Gardiens vaincus : <strong>${h.records.gardiens}</strong> · boss héroïques : <strong>${h.records.heroiques}</strong></span></li>
        </ul>
      </section>

      ${royaumes.map((ro) => `
        <section class="carte">
          <h2>${esc(ro.nom)}</h2>
          <ul class="zones-registre">
            ${ro.zones.map((z) => {
              const e = etatZone(s, z);
              const n = etoiles(s, z);
              return `<li><a href="#/zone/${esc(z.id)}"><span>${esc(z.nom)}</span><span>${htmlEtat(e, ETATS[e].nom)}${n ? htmlEtoiles(n) : ''}</span></a></li>`;
            }).join('')}
          </ul>
        </section>`).join('')}

      <section class="carte">
        <h2>Rapport pour les parents</h2>
        <pre class="rapport">${esc(texteRapport)}</pre>
        <div class="rangee">
          <button type="button" class="bouton bouton--or" id="rapport-copier">Copier</button>
          ${navigator.share ? '<button type="button" class="bouton" id="rapport-partager">Partager</button>' : ''}
        </div>
      </section>`;
    typoArbre(conteneur);

    const info = conteneur.querySelector('.graphique__info');
    conteneur.querySelectorAll('.graphique__cible').forEach((g) => {
      const montrer = () => {
        conteneur.querySelectorAll('.graphique__cible--active').forEach((x) => x.classList.remove('graphique__cible--active'));
        g.classList.add('graphique__cible--active');
        info.textContent = g.dataset.info;
      };
      g.addEventListener('click', montrer);
      g.addEventListener('focus', montrer);
    });
    conteneur.querySelector('#rapport-copier').addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(texteRapport);
        ctx.toast('Rapport copié : colle-le dans un message.');
      } catch {
        ctx.toast('La copie a échoué : sélectionne le texte à la main.', { erreur: true });
      }
    });
    conteneur.querySelector('#rapport-partager')?.addEventListener('click', () => {
      navigator.share({ title: 'Brevet Quest', text: texteRapport }).catch(() => {});
    });
  }).catch((e) => {
    console.warn(e);
    if (actif) ecran.querySelector('#registre-contenu').innerHTML = '<p class="texte-2">Le Registre n’a pas pu être ouvert.</p>';
  });
  return () => { actif = false; };
}
