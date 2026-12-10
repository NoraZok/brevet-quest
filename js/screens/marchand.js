// Échoppe de Grimbold. Version « socle » : la boutique arrive à l'étape 6.

export const TITRE = 'Marchand';

export function afficher(ecran, ctx) {
  const ecus = ctx.sauvegarde.heros.ecus;
  ecran.innerHTML = `
    <h1>Échoppe de Grimbold</h1>
    <p>Ta bourse : <strong class="texte-or">${ecus} écu${ecus > 1 ? 's' : ''}</strong>. Garde-les précieusement !</p>
    <div class="carte">
      <p>« Repasse plus tard, voyageur ! Mes caisses sont encore sur la route. »</p>
      <p class="texte-2 petit">Ici, tout sera cosmétique : tenues, familiers, thèmes de carte. Rien ne s'achète pour réussir les questions.</p>
    </div>`;
}
