// Personnage du héros : assemblage de calques SVG sur un repère commun (viewBox 0 0 200 260).
// Ordre des calques (du fond vers l'avant) : aura, cape, arme à deux mains, corps,
// pantalon (ou slip), torse, bottes, ceinture, fermoir de cape, mains, visage,
// casque, bagues, armes à une main.
// Ce module ne touche pas au DOM : il renvoie du texte SVG (testable avec Node).

export const VIEWBOX = '0 0 200 260';

// Repères du corps.
const MAIN_G = { x: 57, y: 165 };
const MAIN_D = { x: 143, y: 165 };

/** Dégradés communs, préfixés pour que plusieurs personnages puissent coexister. */
function defs(p) {
  return `<defs>
    <linearGradient id="${p}peau" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#F6D2B1"/><stop offset="1" stop-color="#D49A74"/></linearGradient>
    <linearGradient id="${p}violet" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6E4BB8"/><stop offset="1" stop-color="#3B2670"/></linearGradient>
    <linearGradient id="${p}nuit" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2B2460"/><stop offset="1" stop-color="#120F2A"/></linearGradient>
    <linearGradient id="${p}lin" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#D8C7A0"/><stop offset="1" stop-color="#A88F63"/></linearGradient>
    <linearGradient id="${p}cuir" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9A6638"/><stop offset="1" stop-color="#5E3A1C"/></linearGradient>
    <linearGradient id="${p}bois" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#5E3A1C"/><stop offset=".5" stop-color="#9A6638"/><stop offset="1" stop-color="#5E3A1C"/></linearGradient>
    <linearGradient id="${p}or" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFE3A0"/><stop offset="1" stop-color="#D99A2E"/></linearGradient>
    <linearGradient id="${p}aurore" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#3FC1B0"/><stop offset=".55" stop-color="#6E4BB8"/><stop offset="1" stop-color="#B58CFF"/></linearGradient>
    <linearGradient id="${p}braise" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFB27A"/><stop offset="1" stop-color="#C2410C"/></linearGradient>
    <radialGradient id="${p}lueur"><stop offset="0" stop-color="#E6FFFB"/><stop offset=".45" stop-color="#3FC1B0"/><stop offset="1" stop-color="#3FC1B0" stop-opacity="0"/></radialGradient>
    <radialGradient id="${p}feu"><stop offset="0" stop-color="#FFF4D0"/><stop offset=".4" stop-color="#FF8A4C"/><stop offset="1" stop-color="#FF8A4C" stop-opacity="0"/></radialGradient>
    <radialGradient id="${p}aura"><stop offset="0" stop-color="#F2B84B" stop-opacity=".45"/><stop offset=".6" stop-color="#B58CFF" stop-opacity=".18"/><stop offset="1" stop-color="#B58CFF" stop-opacity="0"/></radialGradient>
  </defs>`;
}

const coeur = (x, y, s = 1) => `<path d="M${x} ${y + 2.2 * s}c-1.6-1.2-3-2.3-3-3.6 0-1 .8-1.6 1.6-1.6.6 0 1.1.4 1.4.9.3-.5.8-.9 1.4-.9.8 0 1.6.6 1.6 1.6 0 1.3-1.4 2.4-3 3.6z" fill="#E0465A"/>`;
const etoile = (x, y, r, c = '#FFE3A0') => `<path d="M${x} ${y - r}l${r * 0.3} ${r * 0.7} ${r * 0.7} ${r * 0.3}-${r * 0.7} ${r * 0.3}-${r * 0.3} ${r * 0.7}-${r * 0.3}-${r * 0.7}-${r * 0.7}-${r * 0.3} ${r * 0.7}-${r * 0.3}z" fill="${c}"/>`;

// ---------- Corps (toujours présent) ----------

function corps(p) {
  return `
    <path d="M72 98 L58 160" stroke="url(#${p}peau)" stroke-width="15" stroke-linecap="round"/>
    <path d="M128 98 L142 160" stroke="url(#${p}peau)" stroke-width="15" stroke-linecap="round"/>
    <path d="M79 156 L97 156 L96 236 L82 236 Z" fill="url(#${p}peau)"/>
    <path d="M103 156 L121 156 L118 236 L104 236 Z" fill="url(#${p}peau)"/>
    <path d="M72 96 Q100 87 128 96 L124 160 Q100 166 76 160 Z" fill="url(#${p}peau)"/>
    <path d="M88 118 q12 6 24 0" stroke="#C48A66" stroke-width="1.5" fill="none" opacity=".6"/>
    <ellipse cx="88" cy="240" rx="11" ry="6" fill="url(#${p}peau)"/>
    <ellipse cx="112" cy="240" rx="11" ry="6" fill="url(#${p}peau)"/>
    <rect x="93" y="80" width="14" height="16" rx="5" fill="url(#${p}peau)"/>`;
}

function slip() {
  return `
    <path d="M76 150 L124 150 L123 174 Q112 178 102 170 L98 170 Q88 178 77 174 Z" fill="#FFF3F3" stroke="#E0465A" stroke-width="1.5"/>
    ${coeur(86, 158)}${coeur(100, 156)}${coeur(114, 158)}${coeur(92, 167, .8)}${coeur(108, 167, .8)}`;
}

function mains(p) {
  return `<circle cx="${MAIN_G.x}" cy="${MAIN_G.y}" r="8.5" fill="url(#${p}peau)"/><circle cx="${MAIN_D.x}" cy="${MAIN_D.y}" r="8.5" fill="url(#${p}peau)"/>`;
}

function visage(p, { legendaire = false, casque = false } = {}) {
  const yeux = legendaire ? '#7FE6D8' : '#2A1E3A';
  return `
    <circle cx="100" cy="58" r="28" fill="url(#${p}peau)"/>
    ${casque ? '' : '<path d="M72 54 Q74 26 100 28 Q128 26 128 54 Q120 40 108 44 Q100 34 92 44 Q80 40 72 54 Z" fill="#3A2A4A"/>'}
    <ellipse cx="90" cy="61" rx="3.2" ry="4" fill="${yeux}"/><ellipse cx="110" cy="61" rx="3.2" ry="4" fill="${yeux}"/>
    ${legendaire ? '<circle cx="90" cy="61" r="7" fill="#3FC1B0" opacity=".25"/><circle cx="110" cy="61" r="7" fill="#3FC1B0" opacity=".25"/>' : ''}
    <circle cx="91" cy="59.5" r="1.1" fill="#fff"/><circle cx="111" cy="59.5" r="1.1" fill="#fff"/>
    <ellipse cx="84" cy="70" rx="4" ry="2.4" fill="#E58A8A" opacity=".45"/><ellipse cx="116" cy="70" rx="4" ry="2.4" fill="#E58A8A" opacity=".45"/>
    <path d="M93 72 Q100 77 107 72" stroke="#7A3E3E" stroke-width="2" fill="none" stroke-linecap="round"/>`;
}

// ---------- Calques d'objets ----------
// Chaque calque reçoit le préfixe des dégradés (p) et, pour les objets
// tenus ou portés aux mains, la position de la main.

const TORSE = {
  'tunique-apprenti': (p) => `
    <path d="M70 95 Q100 86 130 95 L128 170 Q100 176 72 170 Z" fill="#7A5A3A"/>
    <path d="M70 95 L64 118 L76 120 L78 104 Z M130 95 L136 118 L124 120 L122 104 Z" fill="#6A4C30"/>
    <path d="M92 92 L100 108 L108 92" stroke="#4A3420" stroke-width="2" fill="none"/>`,
  'tunique-lin': (p) => `
    <path d="M70 95 Q100 86 130 95 L128 170 Q100 176 72 170 Z" fill="url(#${p}lin)"/>
    <path d="M70 95 L64 120 L77 122 L78 104 Z M130 95 L136 120 L123 122 L122 104 Z" fill="url(#${p}lin)"/>
    <path d="M90 92 L100 110 L110 92" stroke="#8C7550" stroke-width="2" fill="none"/>
    <path d="M78 130 l6 4 M116 140 l-5 4" stroke="#8C7550" stroke-width="1.5"/>`,
  'robe-mage': (p) => `
    <path d="M70 95 Q100 86 130 95 L136 202 Q100 210 64 202 Z" fill="url(#${p}violet)"/>
    <path d="M70 95 L60 140 L76 142 L80 106 Z M130 95 L140 140 L124 142 L120 106 Z" fill="#5A3C9C"/>
    <path d="M100 96 L100 204" stroke="#F2B84B" stroke-width="2.5"/>
    <path d="M64 202 Q100 210 136 202" stroke="#F2B84B" stroke-width="3" fill="none"/>`,
  'robe-legendaire': (p) => `
    <path d="M70 95 Q100 86 130 95 L138 206 Q100 214 62 206 Z" fill="url(#${p}nuit)"/>
    <path d="M70 95 L58 142 L76 144 L80 106 Z M130 95 L142 142 L124 144 L120 106 Z" fill="#241E52"/>
    <path d="M100 96 L100 208" stroke="url(#${p}or)" stroke-width="3"/>
    <path d="M62 206 Q100 214 138 206" stroke="url(#${p}or)" stroke-width="4" fill="none"/>
    <circle cx="100" cy="128" r="9" fill="url(#${p}lueur)"/>
    ${etoile(82, 170, 4, '#7FE6D8')}${etoile(118, 182, 4, '#7FE6D8')}${etoile(88, 194, 3, '#B58CFF')}`,
  'robe-arcaniste': (p) => `
    <path d="M70 95 Q100 86 130 95 L134 196 Q100 204 66 196 Z" fill="#2E5A8C"/>
    <path d="M70 95 L60 138 L76 140 L80 106 Z M130 95 L140 138 L124 140 L120 106 Z" fill="#244A74"/>
    <path d="M86 92 L100 120 L114 92" fill="#1C3A5C" stroke="#4AA3FF" stroke-width="1.5"/>
    <path d="M66 196 Q100 204 134 196" stroke="#4AA3FF" stroke-width="2.5" fill="none"/>
    <text x="100" y="160" text-anchor="middle" font-size="12" fill="#4AA3FF" opacity=".8" font-family="serif">ᚠ ᚱ ᛟ</text>`,
  'robe-astrale': (p) => `
    <path d="M70 95 Q100 86 130 95 L138 206 Q100 214 62 206 Z" fill="url(#${p}aurore)"/>
    <path d="M70 95 L58 142 L76 144 L80 106 Z M130 95 L142 142 L124 144 L120 106 Z" fill="#4C3590"/>
    <path d="M62 206 Q100 214 138 206" stroke="#E6D4FF" stroke-width="3" fill="none"/>
    ${etoile(84, 120, 4)}${etoile(116, 138, 5)}${etoile(90, 176, 3.5)}${etoile(120, 190, 4)}${etoile(104, 104, 3)}
    <path d="M72 160 Q100 150 128 168" stroke="#E6FFFB" stroke-width="1.2" fill="none" opacity=".6"/>`,
};

const PANTALON = {
  braies: () => `<path d="M77 152 L123 152 L120 228 L104 228 L100 178 L96 228 L80 228 Z" fill="#6B6680"/>`,
  'braies-rapiecees': () => `
    <path d="M77 152 L123 152 L120 228 L104 228 L100 178 L96 228 L80 228 Z" fill="#7A6A55"/>
    <rect x="83" y="196" width="10" height="9" fill="#A8905E" transform="rotate(-8 88 200)"/>
    <rect x="107" y="176" width="9" height="8" fill="#5F8A6E" transform="rotate(6 111 180)"/>
    <path d="M84 196 l8 1 M108 177 l7 1" stroke="#3A2E22" stroke-width="1" stroke-dasharray="2 1.5"/>`,
  'chausses-brodees': () => `
    <path d="M77 152 L123 152 L120 228 L104 228 L100 178 L96 228 L80 228 Z" fill="#1F3A5E"/>
    <path d="M88 160 L87 226 M112 160 L111 226" stroke="#4AA3FF" stroke-width="2" stroke-dasharray="4 3"/>`,
  'jambieres-etoiles': (p) => `
    <path d="M77 152 L123 152 L120 228 L104 228 L100 178 L96 228 L80 228 Z" fill="url(#${p}nuit)"/>
    ${etoile(87, 186, 3)}${etoile(90, 212, 2.5, '#B58CFF')}${etoile(112, 196, 3)}${etoile(110, 220, 2.5, '#7FE6D8')}${etoile(100, 162, 2.5)}`,
};

const BOTTES = {
  sandales: () => `
    <ellipse cx="88" cy="243" rx="12" ry="4" fill="#7A4E24"/><ellipse cx="112" cy="243" rx="12" ry="4" fill="#7A4E24"/>
    <path d="M82 236 L94 240 M94 234 L82 240 M106 236 L118 240 M118 234 L106 240" stroke="#5E3A1C" stroke-width="2"/>`,
  'bottes-cuir': (p) => `
    <path d="M80 214 L97 214 L97 238 L101 242 Q101 248 92 248 L78 248 Q76 240 80 236 Z" fill="url(#${p}cuir)"/>
    <path d="M103 214 L120 214 L120 236 Q124 240 122 248 L108 248 Q99 248 99 242 L103 238 Z" fill="url(#${p}cuir)"/>
    <path d="M79 218 L98 218 M102 218 L121 218" stroke="#3E2610" stroke-width="3"/>`,
  'bottes-mage': (p) => `
    <path d="M80 218 L97 218 L97 238 L101 242 Q101 248 92 248 L78 248 Q76 240 80 236 Z" fill="#2B1F4A"/>
    <path d="M103 218 L120 218 L120 236 Q124 240 122 248 L108 248 Q99 248 99 242 L103 238 Z" fill="#2B1F4A"/>
    <path d="M79 220 L98 220 M102 220 L121 220" stroke="#F2B84B" stroke-width="2"/>`,
  'bottes-braise': (p) => `
    <path d="M80 212 L97 212 L97 238 L101 242 Q101 248 92 248 L78 248 Q76 240 80 236 Z" fill="#2A1A14"/>
    <path d="M103 212 L120 212 L120 236 Q124 240 122 248 L108 248 Q99 248 99 242 L103 238 Z" fill="#2A1A14"/>
    <path d="M80 212 q4 -6 8 0 q4 -6 9 0 M103 212 q4 -6 8 0 q4 -6 9 0" fill="url(#${p}braise)"/>
    <ellipse cx="90" cy="250" rx="14" ry="3" fill="url(#${p}feu)" opacity=".8"/><ellipse cx="112" cy="250" rx="14" ry="3" fill="url(#${p}feu)" opacity=".8"/>`,
};

const CEINTURE = {
  'ceinture-corde': () => `
    <path d="M74 150 Q100 156 126 150" stroke="#B8A27A" stroke-width="5" fill="none"/>
    <path d="M104 153 L100 172 M106 153 L110 170" stroke="#B8A27A" stroke-width="3" stroke-linecap="round"/>`,
  'ceinture-fioles': (p) => `
    <rect x="73" y="147" width="54" height="8" rx="2" fill="url(#${p}cuir)"/>
    <rect x="80" y="154" width="6" height="11" rx="2" fill="#3FC1B0"/><rect x="92" y="154" width="6" height="11" rx="2" fill="#FF8A4C"/><rect x="114" y="154" width="6" height="11" rx="2" fill="#B58CFF"/>
    <rect x="80" y="152" width="6" height="3" fill="#8C86B0"/><rect x="92" y="152" width="6" height="3" fill="#8C86B0"/><rect x="114" y="152" width="6" height="3" fill="#8C86B0"/>`,
  'ceinture-orbe': (p) => `
    <rect x="73" y="147" width="54" height="8" rx="2" fill="#241E52" stroke="url(#${p}or)" stroke-width="1.5"/>
    <circle cx="100" cy="151" r="8" fill="url(#${p}lueur)"/><circle cx="100" cy="151" r="4" fill="#E6FFFB"/>`,
};

const CAPE = {
  'cape-voyage': () => `<path d="M72 96 Q58 170 50 238 Q100 248 150 238 Q142 170 128 96 Z" fill="#5A4636"/>`,
  'cape-mage': (p) => `<path d="M72 96 Q58 170 50 238 Q100 248 150 238 Q142 170 128 96 Z" fill="url(#${p}violet)"/>`,
  'cape-runes': () => `
    <path d="M72 96 Q58 170 50 238 Q100 248 150 238 Q142 170 128 96 Z" fill="#1F3A5E"/>
    <text x="58" y="210" font-size="13" fill="#4AA3FF" font-family="serif">ᚨ</text><text x="134" y="200" font-size="13" fill="#4AA3FF" font-family="serif">ᛉ</text>`,
  'cape-aurore': (p) => `
    <path d="M72 96 Q56 170 46 240 Q100 252 154 240 Q144 170 128 96 Z" fill="url(#${p}aurore)"/>
    <path d="M60 200 Q100 186 140 206" stroke="#E6FFFB" stroke-width="2" fill="none" opacity=".5"/>`,
  'cape-legendaire': (p) => `
    <path d="M72 96 Q54 170 42 242 Q100 254 158 242 Q146 170 128 96 Z" fill="url(#${p}nuit)" stroke="url(#${p}or)" stroke-width="2"/>
    ${etoile(56, 226, 4)}${etoile(146, 220, 4)}${etoile(62, 180, 3, '#7FE6D8')}${etoile(140, 170, 3, '#B58CFF')}`,
};

const FERMOIR = (p) => `<circle cx="80" cy="98" r="5" fill="url(#${p}or)"/><circle cx="120" cy="98" r="5" fill="url(#${p}or)"/><path d="M85 98 Q100 104 115 98" stroke="url(#${p}or)" stroke-width="2" fill="none"/>`;

const CASQUE = {
  'capuche-novice': () => `
    <path d="M66 70 Q62 22 100 22 Q138 22 134 70 Q130 46 100 42 Q70 46 66 70 Z" fill="#8A7458"/>
    <path d="M66 70 Q64 84 74 92 L78 80 Z M134 70 Q136 84 126 92 L122 80 Z" fill="#7A6448"/>`,
  'capuche-runique': () => `
    <path d="M66 70 Q62 22 100 22 Q138 22 134 70 Q130 46 100 42 Q70 46 66 70 Z" fill="#244A74"/>
    <path d="M66 70 Q64 84 74 92 L78 80 Z M134 70 Q136 84 126 92 L122 80 Z" fill="#1C3A5C"/>
    <text x="100" y="36" text-anchor="middle" font-size="10" fill="#4AA3FF" font-family="serif">ᛟ ᚱ</text>`,
  'chapeau-astronome': (p) => `
    <path d="M100 2 L132 40 L68 40 Z" fill="url(#${p}violet)"/>
    <path d="M100 2 Q112 10 118 6" stroke="#6E4BB8" stroke-width="6" fill="none" stroke-linecap="round"/>
    <ellipse cx="100" cy="40" rx="44" ry="8" fill="#3B2670"/>
    ${etoile(96, 24, 4)}${etoile(110, 32, 3, '#7FE6D8')}
    <path d="M90 14 a5 5 0 1 0 6 6 a4 4 0 1 1 -6 -6z" fill="#FFE3A0"/>`,
  'couronne-runes': (p) => `
    <ellipse cx="100" cy="26" rx="30" ry="6" fill="none" stroke="#7FE6D8" stroke-width="2" opacity=".8"/>
    ${etoile(72, 26, 4, '#7FE6D8')}${etoile(100, 20, 5, '#FFE3A0')}${etoile(128, 26, 4, '#7FE6D8')}`,
};

const BAGUE = {
  'anneau-cuivre': (x, y) => `<circle cx="${x}" cy="${y}" r="3" fill="none" stroke="#C67A3E" stroke-width="2.2"/>`,
  'anneau-lune': (x, y) => `<circle cx="${x}" cy="${y}" r="3" fill="none" stroke="#C9D3E6" stroke-width="2"/><circle cx="${x}" cy="${y - 3}" r="2.4" fill="#E6F0FF"/>`,
  'anneau-pi': (x, y, p) => `<circle cx="${x}" cy="${y}" r="3.2" fill="none" stroke="url(#${p}or)" stroke-width="2.2"/><text x="${x}" y="${y - 4}" text-anchor="middle" font-size="7" font-weight="bold" fill="#B58CFF" font-family="serif">π</text>`,
};

// Armes à une main : (main, côté (-1 = gauche, 1 = droite), p)
const ARME_1M = {
  brindille: (m, c) => `
    <path d="M${m.x} ${m.y} L${m.x + 18 * c} ${m.y - 46}" stroke="#7A5230" stroke-width="2.5" stroke-linecap="round"/>
    <path d="M${m.x + 12 * c} ${m.y - 30} q${6 * c} -4 ${10 * c} 0 q${-4 * c} 4 ${-10 * c} 0z" fill="#6BAF5E"/>`,
  'baguette-noisetier': (m, c, p) => `
    <path d="M${m.x} ${m.y + 4} L${m.x + 16 * c} ${m.y - 44}" stroke="url(#${p}bois)" stroke-width="4" stroke-linecap="round"/>
    <circle cx="${m.x + 16 * c}" cy="${m.y - 46}" r="4" fill="url(#${p}lueur)"/>`,
  'orbe-turquoise': (m, c, p) => `
    <circle cx="${m.x}" cy="${m.y - 22}" r="16" fill="url(#${p}lueur)" opacity=".7"/>
    <circle cx="${m.x}" cy="${m.y - 22}" r="9" fill="#3FC1B0" stroke="#E6FFFB" stroke-width="1"/>
    <circle cx="${m.x - 3}" cy="${m.y - 25}" r="3" fill="#E6FFFB" opacity=".8"/>`,
  'grimoire-volant': (m, c) => `
    <g transform="translate(${m.x} ${m.y - 30}) rotate(${-8 * c})">
      <path d="M-16 -2 L0 2 L16 -2 L16 14 L0 18 L-16 14 Z" fill="#5A1E2E"/>
      <path d="M-14 -3 L0 0 L14 -3 L14 12 L0 15 L-14 12 Z" fill="#F5EFE0"/>
      <path d="M0 0 L0 15" stroke="#B58CFF" stroke-width="1"/>
      <path d="M-11 3 h7 M-11 6 h8 M-11 9 h6 M4 3 h7 M4 6 h6 M4 9 h8" stroke="#8C86B0" stroke-width="1"/>
      <circle cx="0" cy="-8" r="4" fill="#B58CFF" opacity=".5"/>
    </g>`,
};

// Armes à deux mains : bâtons tenus de la main droite, posés au sol.
const baton = (p, sommet) => `
  <path d="M150 252 L148 70" stroke="url(#${p}bois)" stroke-width="6" stroke-linecap="round"/>
  ${sommet}`;
const ARME_2M = {
  'baton-noueux': (p) => `
    <path d="M150 252 Q146 200 151 160 Q145 120 149 74" stroke="url(#${p}bois)" stroke-width="7" stroke-linecap="round" fill="none"/>
    <circle cx="149" cy="190" r="3.5" fill="#5E3A1C"/><circle cx="150" cy="120" r="3" fill="#5E3A1C"/>
    <path d="M149 74 q-10 -6 -8 -16 M149 74 q10 -4 12 -14" stroke="#7A5230" stroke-width="3" fill="none" stroke-linecap="round"/>`,
  'baton-apprenti': (p) => baton(p, '<circle cx="148" cy="66" r="6" fill="#8C6A3F"/>'),
  'baton-cristal': (p) => baton(p, `
    <path d="M148 72 q-10 -10 -6 -22 M148 72 q10 -10 6 -22" stroke="#7A5230" stroke-width="3" fill="none"/>
    <circle cx="148" cy="46" r="16" fill="url(#${p}lueur)" opacity=".8"/>
    <path d="M148 30 L156 46 L148 62 L140 46 Z" fill="#7FD8FF" stroke="#E6FFFB" stroke-width="1"/>`),
  'baton-mage': (p) => baton(p, `
    <path d="M140 74 Q140 56 148 52 Q156 56 156 74" fill="none" stroke="url(#${p}or)" stroke-width="3"/>
    <circle cx="148" cy="62" r="12" fill="url(#${p}lueur)"/><circle cx="148" cy="62" r="5" fill="#E6FFFB"/>`),
  'baton-obsidienne': (p) => `
    <path d="M150 252 L148 70" stroke="#1A1428" stroke-width="7" stroke-linecap="round"/>
    <path d="M150 252 L148 70" stroke="#4A3A6A" stroke-width="2" stroke-dasharray="10 14"/>
    <path d="M138 76 L148 40 L158 76 L148 66 Z" fill="#1A1428" stroke="#B58CFF" stroke-width="1"/>
    <circle cx="148" cy="44" r="18" fill="url(#${p}feu)"/>
    <path d="M148 30 c6 8 6 14 0 18 c-6 -4 -6 -10 0 -18z" fill="#FFD98A"/>`,
  'baton-legendaire': (p) => `
    <path d="M150 252 L148 70" stroke="url(#${p}or)" stroke-width="6" stroke-linecap="round"/>
    <circle cx="148" cy="52" r="22" fill="url(#${p}aura)"/>
    <circle cx="148" cy="52" r="14" fill="url(#${p}lueur)"/>
    <path d="M136 70 Q130 46 148 34 Q166 46 160 70" fill="none" stroke="url(#${p}or)" stroke-width="3"/>
    ${etoile(148, 52, 7, '#FFFFFF')}`,
};

/** Tous les identifiants de calques (pour le script de vérification). */
export const CALQUES = new Set([
  ...Object.keys(TORSE), ...Object.keys(PANTALON), ...Object.keys(BOTTES), ...Object.keys(CEINTURE),
  ...Object.keys(CAPE), ...Object.keys(CASQUE), ...Object.keys(BAGUE), ...Object.keys(ARME_1M), ...Object.keys(ARME_2M),
]);

/** Tenue par défaut selon le palier d'apparence (quand l'emplacement est vide). */
export function tenueDeBase(niveau) {
  if (niveau >= 30) return { torse: 'robe-legendaire', pantalon: 'braies', bottes: 'bottes-mage', cape: 'cape-legendaire', casque: 'couronne-runes', arme2m: 'baton-legendaire', legendaire: true };
  if (niveau >= 12) return { torse: 'robe-mage', pantalon: 'braies', bottes: 'bottes-mage', cape: 'cape-mage', arme2m: 'baton-mage' };
  if (niveau >= 5) return { torse: 'tunique-apprenti', pantalon: 'braies', bottes: 'sandales', arme2m: 'baton-apprenti' };
  return { arme1m: 'brindille' };
}

/**
 * Dessine le personnage.
 * `calques` : { casque, torse, cape, ceinture, pantalon, bottes, bague1, bague2,
 *               mainG, mainD (armes à une main), deuxMains } → identifiant de calque ou null.
 * `modeArmes` : 'une-main' ou 'deux-mains'. `niveau` : pour la tenue de base.
 */
export function svgPersonnage({ calques = {}, modeArmes = 'deux-mains', niveau = 1, prefixe = 'h', classe = '', viewBox = VIEWBOX } = {}) {
  const p = prefixe;
  const base = tenueDeBase(niveau);
  const c = (emp) => calques[emp] || null;
  const torse = c('torse') || base.torse;
  const pantalon = c('pantalon') || base.pantalon;
  const bottes = c('bottes') || base.bottes;
  const cape = c('cape') || base.cape;
  const casque = c('casque') || base.casque;

  // Armes : celles équipées dans le mode choisi ; sinon l'arme de base du palier.
  const aucuneArme = !c('mainG') && !c('mainD') && !c('deuxMains');
  let deuxMains = modeArmes === 'deux-mains' ? c('deuxMains') : null;
  let mainG = modeArmes === 'une-main' ? c('mainG') : null;
  let mainD = modeArmes === 'une-main' ? c('mainD') : null;
  if (aucuneArme) {
    if (base.arme2m) deuxMains = base.arme2m;
    else mainD = base.arme1m;
  }

  const capuche = casque && casque.startsWith('capuche');
  return `<svg class="personnage ${classe}" viewBox="${viewBox}" role="img" aria-label="Ton héros">
    ${defs(p)}
    ${base.legendaire ? `<ellipse cx="100" cy="140" rx="98" ry="128" fill="url(#${p}aura)"/>` : ''}
    <ellipse cx="100" cy="250" rx="52" ry="7" fill="#000" opacity=".3"/>
    ${cape ? CAPE[cape](p) : ''}
    ${deuxMains ? ARME_2M[deuxMains](p) : ''}
    ${corps(p)}
    ${pantalon ? PANTALON[pantalon](p) : slip()}
    ${torse ? TORSE[torse](p) : ''}
    ${bottes ? BOTTES[bottes](p) : ''}
    ${c('ceinture') ? CEINTURE[c('ceinture')](p) : ''}
    ${cape ? FERMOIR(p) : ''}
    ${mains(p)}
    ${visage(p, { legendaire: base.legendaire, casque: capuche })}
    ${casque ? CASQUE[casque](p) : ''}
    ${c('bague1') ? BAGUE[c('bague1')](MAIN_G.x - 4, MAIN_G.y - 3, p) : ''}
    ${c('bague2') ? BAGUE[c('bague2')](MAIN_D.x + 4, MAIN_D.y - 3, p) : ''}
    ${mainG ? ARME_1M[mainG](MAIN_G, -1, p) : ''}
    ${mainD ? ARME_1M[mainD](MAIN_D, 1, p) : ''}
  </svg>`;
}

/** Aperçu d'un objet seul (vignette d'inventaire). */
export function svgObjet(emplacement, calque, prefixe = 'o') {
  const p = prefixe;
  let contenu = '';
  let vb = VIEWBOX;
  switch (emplacement) {
    case 'casque': contenu = CASQUE[calque](p); vb = '56 0 88 100'; break;
    case 'torse': contenu = TORSE[calque](p); vb = '50 80 100 140'; break;
    case 'cape': contenu = CAPE[calque](p); vb = '36 86 128 170'; break;
    case 'ceinture': contenu = CEINTURE[calque](p); vb = '66 136 68 40'; break;
    case 'pantalon': contenu = PANTALON[calque](p); vb = '66 146 68 90'; break;
    case 'bottes': contenu = BOTTES[calque](p); vb = '70 206 60 50'; break;
    case 'bague': contenu = BAGUE[calque](20, 22, p); vb = '10 10 20 20'; break;
    case 'arme-1m': contenu = ARME_1M[calque]({ x: 40, y: 70 }, 1, p); vb = '16 14 60 64'; break;
    case 'arme-2m': contenu = ARME_2M[calque](p); vb = '118 20 60 236'; break;
    default: break;
  }
  return `<svg class="objet-apercu" viewBox="${vb}" aria-hidden="true">${defs(p)}${contenu}</svg>`;
}

/** Familier du Mage : Braise, dragonnet puis dragon d'obsidienne. */
export function svgFamilierMage(evolue, prefixe = 'f') {
  const p = prefixe;
  const corpsCouleur = evolue ? '#1E1830' : '#E2682E';
  const ventre = evolue ? '#4A3A6A' : '#FFC27A';
  const aile = evolue ? '#2E2450' : '#C2410C';
  const echelle = evolue ? 1 : 0.8;
  return `<svg class="familier" viewBox="0 0 120 100" role="img" aria-label="${evolue ? 'Braise, dragon d’obsidienne' : 'Braise, le dragonnet'}">
    <defs><radialGradient id="${p}flamme"><stop offset="0" stop-color="#FFF4D0"/><stop offset=".5" stop-color="#FF8A4C"/><stop offset="1" stop-color="#FF8A4C" stop-opacity="0"/></radialGradient></defs>
    <g transform="translate(60 56) scale(${echelle}) translate(-60 -56)">
      <ellipse cx="60" cy="92" rx="34" ry="5" fill="#000" opacity=".3"/>
      <path d="M46 52 Q20 26 12 40 Q22 44 24 54 Q30 50 46 60 Z" fill="${aile}"/>
      <path d="M74 52 Q100 26 108 40 Q98 44 96 54 Q90 50 74 60 Z" fill="${aile}"/>
      <path d="M78 78 Q104 84 106 66 Q112 74 104 86 Q92 94 76 86 Z" fill="${corpsCouleur}"/>
      <path d="M104 64 l6 -6 l-1 9 z" fill="${evolue ? '#B58CFF' : '#FFD98A'}"/>
      <ellipse cx="60" cy="70" rx="22" ry="20" fill="${corpsCouleur}"/>
      <ellipse cx="60" cy="74" rx="12" ry="14" fill="${ventre}"/>
      ${evolue ? '<path d="M50 62 l4 8 M66 64 l-3 7 M58 80 l3 6" stroke="#FF8A4C" stroke-width="1.5" opacity=".9"/>' : ''}
      <circle cx="60" cy="40" r="17" fill="${corpsCouleur}"/>
      <path d="M48 28 L44 14 L54 25 Z M72 28 L76 14 L66 25 Z" fill="${evolue ? '#B58CFF' : '#FFD98A'}"/>
      <ellipse cx="53" cy="40" rx="3.5" ry="4.5" fill="${evolue ? '#FF8A4C' : '#2A1E3A'}"/>
      <ellipse cx="67" cy="40" rx="3.5" ry="4.5" fill="${evolue ? '#FF8A4C' : '#2A1E3A'}"/>
      <circle cx="54" cy="38.5" r="1.2" fill="#fff"/><circle cx="68" cy="38.5" r="1.2" fill="#fff"/>
      <path d="M55 50 Q60 53 65 50" stroke="${evolue ? '#FF8A4C' : '#7A2E0E'}" stroke-width="1.6" fill="none" stroke-linecap="round"/>
      <circle cx="60" cy="20" r="9" fill="url(#${p}flamme)" class="familier__flamme"/>
      <ellipse cx="50" cy="88" rx="6" ry="4" fill="${corpsCouleur}"/><ellipse cx="70" cy="88" rx="6" ry="4" fill="${corpsCouleur}"/>
    </g>
  </svg>`;
}
