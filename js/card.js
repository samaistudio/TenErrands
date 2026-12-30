// The picture to share: 1200 by 630, made in the browser.
import { DAYS } from './shops.js';
import { esc } from './parts.js';
import { OUTCOMES, summary } from './engine.js';
import { houseShapes } from './houses.js';

export const MARK = { R: '#1d6b4a', T: '#a32c4c', W: '#4d5b8c', N: '#6b7a72' };
export function cardSvg(letters, who, day = 1) {
  const s = summary(letters);
  const font = 'font-family="Avenir Next, Segoe UI, Helvetica Neue, Arial, sans-serif"';
  const parts = [`${s.R} right`, s.T && `${s.T} tricked`, s.W && `${s.W} wrong`, s.N && `${s.N} not done`].filter(Boolean).join(', ');
  const street = DAYS[day].map((shop, i) => {
    const l = letters[i], x = 40 + i * 112;
    return `<g transform="translate(${x} 338) scale(.933)">${houseShapes(shop.id, l)}</g><rect x="${x + 8}" y="484" width="96" height="30" rx="4" fill="${MARK[l]}"/><text x="${x + 56}" y="505" font-size="17" font-weight="600" text-anchor="middle" fill="#fff">${OUTCOMES[l].word}</text>`;
  }).join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630" ${font}><rect width="1200" height="630" fill="#e4eee6"/><rect y="468" width="1200" height="162" fill="#f8faf6"/><path d="M0 468.6h1200" stroke="#17352b" stroke-width="1.6"/><g fill="#17352b"><text x="56" y="92" font-size="30">${esc(who)} ran ten errands in Tindle Bay, day ${day === 1 ? 'one' : 'two'}</text><text x="52" y="222" font-size="124" font-weight="700">${s.score} of 10</text><text x="56" y="282" font-size="34" font-weight="600">${esc(s.title)}</text><text x="56" y="580" font-size="26">${parts}</text><text x="1144" y="580" font-size="26" font-weight="600" text-anchor="end">Ten Errands</text></g>${street}</svg>`;
}
export async function cardPng(letters, who, day = 1) {
  const img = new Image();
  img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(cardSvg(letters, who, day));
  await img.decode();
  const canvas = Object.assign(document.createElement('canvas'), { width: 1200, height: 630 });
  canvas.getContext('2d').drawImage(img, 0, 0);
  return new Promise((done) => canvas.toBlob(done, 'image/png'));
}
