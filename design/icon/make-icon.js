// Writes pipdeck-icon.svg: the whole icon is the Allow key, in pink (the owner's pick, 2026-12-03).
// The check mark sits top right and the word bottom right, where the Allow key has them (apps/mobile/src/layout.ts,
// legendSide right; the check path is Glyph.tsx's). Render with Allo SemiBold available as "Allo Variable".
const fs = require('fs');
const svg = (b) => `<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="1024" viewBox="0 0 1024 1024">${b}</svg>`;
// one key cap seen from above: face colour, a soft top light, an inner rim
const face = (id, top, mid, foot) => `<defs>
<linearGradient id="${id}f" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${top}"/><stop offset=".55" stop-color="${mid}"/><stop offset="1" stop-color="${foot}"/></linearGradient>
<radialGradient id="${id}h" cx=".5" cy="0" r=".9"><stop offset="0" stop-color="#fff" stop-opacity=".22"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>
<linearGradient id="${id}r" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".45"/><stop offset=".5" stop-color="#fff" stop-opacity=".06"/><stop offset="1" stop-color="#000" stop-opacity=".25"/></linearGradient></defs>
<rect width="1024" height="1024" fill="url(#${id}f)"/><rect width="1024" height="1024" fill="url(#${id}h)"/>
<rect x="34" y="34" width="956" height="956" rx="196" fill="none" stroke="url(#${id}r)" stroke-width="6"/>`;
const P = 176;
const check = (col) => `<path d="M5 12.5l4.5 4.5L19 7.5" transform="translate(${1024 - P - 210} ${P - 20}) scale(9.5)" fill="none" stroke="${col}" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"/>`;
const word = (t, col) => `<text x="${1024 - P}" y="${1024 - P}" text-anchor="end" font-family="Allo Variable" font-weight="600" font-size="190" letter-spacing="2" fill="${col}">${t}</text>`;
fs.writeFileSync('pipdeck-icon.svg', svg(face('b', '#FF6FAE', '#F23A8A', '#C81C6C') + check('#fff') + word('allow', '#fff')));
