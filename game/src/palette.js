// SUGARWORKS palette. Warm bright cream, oven gold, jam pink, flour white.
// Light levels: 0 off, 1 armed, 2 lit, 3 jackpot — every lamp reads the same way.
export const PALETTE = {
  cream: '#fff3d6',
  creamDark: '#f2ddae',
  felt: '#ffe9bd',
  feltShadow: '#e8c98d',
  gold: '#f5a623',
  goldBright: '#ffd34d',
  jam: '#e63973',
  jamDark: '#a91e4e',
  flour: '#ffffff',
  crust: '#8a5a2b',
  crustDark: '#5f3c1a',
  ovenRed: '#c0392b',
  mint: '#2fae7d',
  ink: '#3a2415',
  panel: '#fff8e6',
  panelEdge: '#d9b878',
};

export const LAMP = {
  0: { fill: '#cbb27f', glow: 'rgba(0,0,0,0)', text: '#8a6d3b' },
  1: { fill: '#f5c04a', glow: 'rgba(245,192,74,0.35)', text: '#7a4d00' },
  2: { fill: '#ffd34d', glow: 'rgba(255,211,77,0.65)', text: '#5f3c00' },
  3: { fill: '#ffffff', glow: 'rgba(255,255,255,0.95)', text: '#a91e4e' },
};

export function lampColor(level) {
  return LAMP[level] ?? LAMP[0];
}
