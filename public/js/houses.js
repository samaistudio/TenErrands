// The twenty buildings, drawn in code. Each one has its own shape, colour and sign.
const INK = '#17352b';
const LOOK = {
  cinema: { w: 96, h: 74, roof: 'steps', wall: '#c9d8ea', top: '#8fabc9' },
  restaurant: { w: 84, h: 62, roof: 'gable', wall: '#f1e2a4', top: '#7f9f86' },
  films: { w: 74, h: 88, roof: 'flat', wall: '#d9d2ea', top: '#a99cc9' },
  flowers: { w: 82, h: 56, roof: 'round', wall: '#f2d3da', top: '#7f9f86' },
  library: { w: 98, h: 66, roof: 'temple', wall: '#dfe6da', top: '#a9bda6' },
  kettles: { w: 70, h: 76, roof: 'gable', wall: '#cfe3dc', top: '#5f8f82' },
  townhall: { w: 94, h: 64, roof: 'tower', wall: '#ece7d3', top: '#5f8f82' },
  phone: { w: 72, h: 80, roof: 'slant', wall: '#d2e6ee', top: '#7fa9bb' },
  trains: { w: 100, h: 54, roof: 'round', wall: '#dbe5c8', top: '#8aa56b' },
  museum: { w: 92, h: 68, roof: 'temple', wall: '#e9dfe9', top: '#b49cb4' },
  gym: { w: 98, h: 58, roof: 'flat', wall: '#d5e4d2', top: '#6f9a7c' },
  hotel: { w: 78, h: 90, roof: 'gable', wall: '#d3e0ee', top: '#7d9cba' },
  insurance: { w: 84, h: 72, roof: 'temple', wall: '#e3e2d3', top: '#a3a988' },
  bakery: { w: 86, h: 60, roof: 'round', wall: '#f3e6b6', top: '#c4a95c' },
  seagulls: { w: 72, h: 60, roof: 'slant', wall: '#dcebee', top: '#83aeb4' },
  post: { w: 90, h: 68, roof: 'steps', wall: '#ecdde4', top: '#b88da0' },
  attic: { w: 80, h: 70, roof: 'gable', wall: '#e2dcee', top: '#9f92bd' },
  ferry: { w: 96, h: 54, roof: 'slant', wall: '#cde2e4', top: '#5f8f92' },
  dentist: { w: 74, h: 84, roof: 'flat', wall: '#e4eeee', top: '#93b7b2' },
  coffee: { w: 76, h: 66, roof: 'tower', wall: '#e9e3cf', top: '#8a9a6a' },
};
export const tint = (id) => LOOK[id].wall;
// Signs, each in a 20 by 20 square.
const SIGN = {
  cinema: '<path d="M2 6h16v3a1.6 1.6 0 0 0 0 3v3H2v-3a1.6 1.6 0 0 0 0-3z"/><path d="M12.5 6.5v8" stroke-dasharray="1.6 1.6"/>',
  restaurant: '<path d="M6 3v14M4 3v4a2 2 0 0 0 4 0V3M14 17V3c-2.4 1.4-3 4-3 7h3"/>',
  films: '<rect x="3" y="4" width="14" height="12" rx="2"/><path d="M8.5 7.4v5.2l4.3-2.6z" fill="#17352b"/>',
  flowers: '<path d="M10 18v-8M6 3l2 2 2-3 2 3 2-2v4a4 4 0 0 1-8 0zM10 16c-3 0-4-2-4.5-4M10 16c3 0 4-2 4.5-4"/>',
  library: '<path d="M10 5C8 3.5 5 3.5 2.5 4v11.5c2.5-.5 5.5-.5 7.5 1 2-1.5 5-1.5 7.5-1V4C15 3.5 12 3.5 10 5zM10 5v11.5"/>',
  kettles: '<path d="M5 16h9l-1-8H6zM13.3 10l4-2M7 8c0-5 5-5 5 0M9.5 4V2.6"/>',
  townhall: '<path d="M10 18V8M7 18h6M7.5 8h5l1.2-4H6.3zM10 4V2"/>',
  phone: '<rect x="5.5" y="2" width="9" height="16" rx="2"/><path d="M9 15.5h2"/>',
  trains: '<rect x="4" y="3" width="12" height="11" rx="2.5"/><path d="M4 9h12M6 14l-2 4M14 14l2 4M7.2 11.6h.1M12.8 11.6h.1"/>',
  museum: '<path d="M7 3h6v3c0 2-1.5 3-1.5 4.5S14 13 14 17H6c0-4 2.5-5 2.5-6.5S7 8 7 6z"/>',
  gym: '<path d="M6 10h8M4 6.5v7M6.5 5v10M13.5 5v10M16 6.5v7"/>',
  hotel: '<path d="M3 5v11M3 13h14v3M17 13v-1.5a2.5 2.5 0 0 0-2.5-2.5H8v4"/><circle cx="5.5" cy="10.5" r="1.2"/>',
  insurance: '<path d="M3 10a7 7 0 0 1 14 0zM10 10v5.5a1.5 1.5 0 0 1-3 0M10 3v-1"/>',
  bakery: '<path d="M4 9a3 3 0 0 1 2-5h8a3 3 0 0 1 2 5v7H4zM8 8v3M12 8v3"/>',
  seagulls: '<path d="M2 9c3-3 6-2 8 1.5C12 7 15 6 18 9M10 10.5v2"/>',
  post: '<rect x="3" y="5" width="14" height="10" rx="1"/><path d="M3 6l7 5 7-5"/>',
  attic: '<path d="M7 3h6l3 7H4zM10 10v6M7 16.5h6"/>',
  ferry: '<path d="M3 11h14l-2.5 5h-9zM6 11V7h7v4M9 7V4"/>',
  dentist: '<path d="M10 5c-2-1.5-5-1-5 2.5 0 3 1.5 3.5 2 8.5h1.5L10 12l1.5 4H13c.5-5 2-5.5 2-8.5C15 4 12 3.5 10 5z"/>',
  coffee: '<path d="M4 7h10v5a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4zM14 8.5h1.5a2 2 0 0 1 0 4H14M7.5 4.5v-2M10.5 4.5v-2"/>',
};
export const sign = (id) => `<svg class="sign" viewBox="0 0 20 20" aria-hidden="true" fill="none" stroke="${INK}" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round">${SIGN[id]}</svg>`;

// state: 'open' (waiting), 'sent' (errand sent), or an outcome R, T, W, N
export function houseShapes(id, state = 'open') {
  const { w, h, roof, wall, top } = LOOK[id];
  const g = 140, x = 60 - w / 2, y = g - h, r = x + w;
  const closed = state === 'N';
  const light = { open: '#ffffff', sent: '#fff3b8', R: '#fff3b8', T: '#fff3b8', W: '#fff3b8', N: '#c4ccc5' }[state];
  const roofs = {
    gable: `<path d="M${x - 5} ${y}L60 ${y - 30}L${r + 5} ${y}z" fill="${top}"/>`,
    flat: `<rect x="${x - 4}" y="${y - 7}" width="${w + 8}" height="8" fill="${top}"/><path d="M${r - 14} ${y - 7}v-14M${r - 20} ${y - 17}h12" stroke="${INK}" fill="none"/>`,
    round: `<path d="M${x - 3} ${y}a${w / 2 + 3} 26 0 0 1 ${w + 6} 0z" fill="${top}"/>`,
    steps: `<path d="M${x} ${y}v-9h${w * 0.2}v-9h${w * 0.18}v-9h${w * 0.24}v9h${w * 0.18}v9h${w * 0.2}v9z" fill="${top}"/>`,
    temple: `<path d="M${x - 4} ${y - 5}L60 ${y - 25}L${r + 4} ${y - 5}z" fill="${top}"/><rect x="${x - 4}" y="${y - 5}" width="${w + 8}" height="6" fill="${wall}"/>`,
    tower: `<rect x="46" y="${y - 34}" width="28" height="34" fill="${wall}"/><path d="M42 ${y - 34}L60 ${y - 54}L78 ${y - 34}z" fill="${top}"/><circle cx="60" cy="${y - 19}" r="8" fill="#fff"/><path d="M60 ${y - 24}v5l3 2" fill="none"/>`,
    slant: `<path d="M${x - 4} ${y}v-6L${r + 4} ${y - 24}V${y}z" fill="${top}"/>`,
  };
  const win = (wx) => `<rect x="${wx}" y="${g - 31}" width="17" height="19" fill="${light}"/>${closed ? `<path d="M${wx} ${g - 26}h17M${wx} ${g - 21}h17M${wx} ${g - 16}h17" fill="none"/>` : `<path d="M${wx + 8.5} ${g - 31}v19" fill="none"/>`}`;
  const s = `<g stroke="${INK}" stroke-width="1.6" stroke-linejoin="round">${roofs[roof]}<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${wall}"/><rect x="52" y="${g - 28}" width="16" height="28" fill="${closed ? '#c4ccc5' : top}"/>${win(x + 7)}${win(r - 24)}<circle cx="60" cy="${y + 13}" r="12" fill="#fff"/></g><g transform="translate(51.5 ${y + 4.5}) scale(.85)" fill="none" stroke="${INK}" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">${SIGN[id]}</g><circle cx="64.5" cy="${g - 13}" r="1.2" fill="${INK}"/>`;
  return closed ? `<g opacity=".5">${s}</g>` : s;
}
export const house = (id, state) => `<svg class="house" viewBox="0 0 120 142" aria-hidden="true">${houseShapes(id, state)}<path d="M0 140.5h120" stroke="${INK}" stroke-width="1.6"/></svg>`;
