// Deck's session bots (A-11), drawn as SVG. Shared by design/brand/pip-system.html and design/render/deck3d.html.
// Colour and shape say which session; the eyes and how the body moves say the state. No mouth.
// Eyes: two small glossy black beans (sleepy, glancing, squinting, wide, content curves, sad slant).
// The body is soft: it squashes, stretches and hops. Animated parts: g.body, g.gaze (both eyes), g.blink.
(() => {
  const scallop = (cx, cy, r, amp, n) => {
    let d = '';
    for (let k = 0; k <= 96; k++) {
      const t = (k / 96) * Math.PI * 2, rr = r + amp * Math.cos(n * t);
      d += (k ? 'L' : 'M') + (cx + Math.sin(t) * rr).toFixed(2) + ' ' + (cy - Math.cos(t) * rr).toFixed(2);
    }
    return `<path d="${d}Z"/>`;
  };
  // [lip (the darker side), top face, vertical offset for the eyes]
  const SHAPES = {
    square: ['<rect x="1.2" y="1.2" width="21.6" height="21.6" rx="6.4"/>', '<rect x="2.4" y="1.8" width="19.2" height="17.4" rx="5.4"/>', 0],
    round: ['<circle cx="12" cy="12" r="10.9"/>', '<ellipse cx="12" cy="10.8" rx="9.6" ry="9.2"/>', 0.3],
    hex: ['<polygon points="6.4,1.6 17.6,1.6 22.6,12 17.6,22.4 6.4,22.4 1.4,12"/>', '<polygon points="7,2.4 17,2.4 21.4,11 17,19.4 7,19.4 2.6,11"/>', 0.2],
    capsule: ['<rect x="0.8" y="3.2" width="22.4" height="17.8" rx="8.9"/>', '<rect x="1.9" y="3.8" width="20.2" height="14.2" rx="7.1"/>', 0.6],
    diamond: ['<polygon points="12,0.6 23.4,12 12,23.4 0.6,12"/>', '<polygon points="12,1.6 22,11 12,20.4 2,11"/>', 0.7],
    cog: [scallop(12, 12.2, 10.2, 0.9, 8), scallop(12, 11, 9.1, 0.75, 8), 0.6],
  };
  // Palettes. 'pop' follows the user's references (2026-12-03): the saturated pink, lime and blue of OpenAI's dots
  // mascots, plus nods to Claude's coral and Antigravity's Google blue. The blue sits near Allow's (#1784F4): open question.
  // Order: square, round, hex, capsule, diamond, cog.
  const PALETTES = {
    pop: { name: 'Pop', note: 'Claude coral, hot pink, Antigravity blue, lime, marigold, white', lip: 0.62, c: ['#FF7A4D', '#FF2DB4', '#3D7BFF', '#9BE22D', '#FFC21A', '#F2F2F5'] },
    pop1: { name: 'Pop, first try', note: 'no blue', lip: 0.62, c: ['#FFB800', '#FF2DAA', '#7B5CFF', '#A6E22E', '#FF6A1F', '#19D3C5'] },
    vivid: { name: 'Vivid (rejected)', note: 'Apple system colours', lip: 0.55, c: ['#FF9F0A', '#BF5AF2', '#64D2FF', '#FFD60A', '#FF6482', '#63E6BE'] },
    finish: { name: 'Finish (rejected)', note: 'soft pastels', lip: 0.7, c: ['#E8B98A', '#B8A6E0', '#93C3E2', '#E3D48E', '#E6A4B4', '#A5CFB4'] },
  };
  const ORDER = ['square', 'round', 'hex', 'capsule', 'diamond', 'cog'];
  const pick = new URLSearchParams(location.search).get('palette');
  let current = PALETTES[pick] ? pick : 'pop';
  const colorsOf = (name) => Object.fromEntries(ORDER.map((k, i) => [k, PALETTES[name].c[i]]));
  const COLORS = colorsOf(current);
  // Eyes are two small glossy black beans, set low and a little apart; the character is in the body.
  // h: bean height (1 is the resting bean); lid: [y outer, y inner] cut from the top; look: where the beans sit;
  // closed: content curves instead of beans.
  const FACES = {
    idle: { label: 'Idle', h: 1, lid: [11.1, 11.1], look: [0, 0.3] },
    think: { label: 'Thinking', h: 0.9, look: [1.3, -1.4] },
    run: { label: 'Running', h: 0.62, look: [0, 0.2] },
    wait: { label: 'Needs approval', h: 1.3, w: 1.15, look: [0, -0.2] },
    done: { label: 'Finished', closed: true },
    err: { label: 'Error', h: 1, lid: [11.3, 9.4], look: [0, 0.5] },
  };
  const mix = (hex, k) => '#' + [1, 3, 5].map((i) => Math.min(255, Math.round(parseInt(hex.slice(i, i + 2), 16) * k)).toString(16).padStart(2, '0')).join('');

  const CSS = `
  svg.bot { overflow: visible; }
  svg.bot g.body { transform-box: view-box; transform-origin: 12px 23px; }
  svg.bot g.blink { transform-box: view-box; transform-origin: 12px 11.2px; animation: bot-blink var(--blink, 5s) var(--bd, 0s) infinite; }
  svg.bot.wait g.blink { animation-name: bot-dbl; }
  svg.bot.done g.blink { animation: none; }
  @keyframes bot-blink { 0%, 93%, 100% { transform: scaleY(1); } 95.5% { transform: scaleY(.06); } }
  @keyframes bot-dbl { 0%, 86%, 92%, 100% { transform: scaleY(1); } 88%, 94% { transform: scaleY(.06); } }
  /* idle: slow breathing, a little squash and back */
  svg.bot.idle g.body { animation: bot-breathe 4.6s var(--ld, 0s) ease-in-out infinite; }
  @keyframes bot-breathe { 50% { transform: scale(1.025, .965); } }
  /* thinking: leaning from side to side */
  svg.bot.think g.body { animation: bot-sway 5s var(--ld, 0s) ease-in-out infinite; }
  @keyframes bot-sway { 0%, 100% { transform: rotate(-3deg); } 50% { transform: rotate(3deg) scale(1, .98); } }
  /* running: a quick busy bob */
  svg.bot.run g.body { animation: bot-bob .7s var(--ld, 0s) ease-in-out infinite; }
  @keyframes bot-bob { 0%, 100% { transform: none; } 50% { transform: scale(1.04, .95); } }
  /* needs approval: crouch, jump, stretch in the air, land with a squash */
  svg.bot.wait g.body { animation: bot-jump 2.2s var(--ld, 0s) infinite; }
  @keyframes bot-jump {
    0%, 52% { transform: none; animation-timing-function: ease-in; }
    62% { transform: scale(1.12, .84); animation-timing-function: ease-out; }
    72% { transform: translateY(-3.6px) scale(.92, 1.1); animation-timing-function: ease-in; }
    82% { transform: scale(1.14, .82); animation-timing-function: ease-out; }
    89% { transform: scale(.97, 1.04); }
    95%, 100% { transform: none; }
  }
  /* finished: two small happy bounces */
  svg.bot.done g.body { animation: bot-bounce 3.4s var(--ld, 0s) ease-in-out infinite; }
  @keyframes bot-bounce {
    0%, 60% { transform: none; } 66% { transform: scale(1.08, .9); } 72% { transform: translateY(-1.8px) scale(.96, 1.05); }
    78% { transform: scale(1.08, .9); } 83% { transform: translateY(-1px) scale(.98, 1.03); } 88% { transform: scale(1.04, .96); } 94%, 100% { transform: none; }
  }
  /* error: deflates, then a worried shake */
  svg.bot.err g.body { animation: bot-slump 3.2s var(--ld, 0s) ease-in-out infinite; }
  @keyframes bot-slump {
    0%, 55% { transform: scale(1.06, .9); } 62% { transform: translateX(-.9px) scale(1.06, .9); } 67% { transform: translateX(.9px) scale(1.06, .9); }
    72% { transform: translateX(-.5px) scale(1.06, .9); } 78% { transform: scale(1.06, .9); } 88% { transform: scale(1.1, .86); } 100% { transform: scale(1.06, .9); }
  }
  /* pupils */
  svg.bot.idle g.gaze { animation: bot-around 9s var(--ld, 0s) ease-in-out infinite; }
  @keyframes bot-around { 0%, 18% { transform: none; } 24%, 36% { transform: translateX(-.9px); } 42%, 56% { transform: none; } 62%, 74% { transform: translateX(.9px); } 80%, 100% { transform: none; } }
  svg.bot.think g.gaze { animation: bot-ponder 5s var(--ld, 0s) ease-in-out infinite; }
  @keyframes bot-ponder { 0%, 100% { transform: none; } 50% { transform: translate(-1.6px, .2px); } }
  svg.bot.run g.gaze { animation: bot-read 1.4s var(--ld, 0s) linear infinite; }
  @keyframes bot-read { 0% { transform: translateX(-1px); } 88% { transform: translateX(1px); } 100% { transform: translateX(-1px); } }
  @media (prefers-reduced-motion: reduce) { svg.bot g.body, svg.bot g.gaze { animation: none !important; } }
  `;
  if (!document.getElementById('bot-css')) document.head.insertAdjacentHTML('beforeend', `<style id="bot-css">${CSS}</style>`);

  let uid = 0;
  const eye = (F, cx, side, body) => {
    const cy = 11.2, [lx, ly] = F.look || [0, 0];
    if (F.closed) return `<path d="M${cx - 1.5} ${cy - 0.5}q1.5 1.9 3 0" fill="none" stroke="#0a0a0c" stroke-width="1.05" stroke-linecap="round"/>`;
    const id = 'bot' + uid++, rx = 1.36 * (F.w || 1), ry = 1.95 * F.h, x = cx + lx, y = cy + ly;
    let cut = '';
    if (F.lid) {
      const [outer, inner] = F.lid, xo = x + side * (rx + 1), xi = x - side * (rx + 1);
      cut = `<polygon fill="${body}" points="${xo},${y - ry - 1} ${xi},${y - ry - 1} ${xi},${inner + ly} ${xo},${outer + ly}"/>`;
    }
    return `<clipPath id="${id}"><ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}"/></clipPath><g clip-path="url(#${id})">` +
      `<ellipse fill="#0a0a0c" cx="${x}" cy="${y}" rx="${rx}" ry="${ry}"/>` +
      `<ellipse fill="#fff" fill-opacity=".85" cx="${x - rx * 0.32}" cy="${y - ry * 0.45}" rx="${rx * 0.3}" ry="${Math.min(ry * 0.22, 0.5)}"/>${cut}</g>`;
  };
  /** An SVG string for one bot. opts: { className, style, palette } */
  const draw = (shape, face, opts = {}) => {
    const pal = opts.palette || current, [lip, top, dy] = SHAPES[shape], F = FACES[face], c = colorsOf(pal)[shape], lipK = PALETTES[pal].lip;
    const id = 'bb' + uid++, body = `url(#${id}f)`;
    const eyes = eye(F, 9.4, -1, body) + eye(F, 14.6, 1, body);
    const sheen = shape === 'diamond' || shape === 'cog' ? '' : `<path d="M6.5 ${shape === 'capsule' ? 4.6 : 3.2}h11" stroke="#fff" stroke-opacity=".3" stroke-width=".6" stroke-linecap="round"/>`;
    return `<svg class="bot ${opts.className || ''} ${face}" viewBox="0 0 24 24" style="${opts.style || ''}" role="img" aria-label="${F.label}">
      <defs><linearGradient id="${id}f" gradientUnits="userSpaceOnUse" x1="0" y1="1" x2="0" y2="20"><stop offset="0" stop-color="${mix(c, 1.16)}"/><stop offset=".6" stop-color="${c}"/><stop offset="1" stop-color="${mix(c, 0.86)}"/></linearGradient></defs>
      <g class="body">
        <g fill="${mix(c, lipK)}" stroke="${mix(c, lipK)}" stroke-width="1.4" stroke-linejoin="round">${lip}</g>
        <g fill="${body}" stroke="${body}" stroke-width="1.4" stroke-linejoin="round">${top}</g>${sheen}
        <g transform="translate(0 ${dy})"><g class="gaze"><g class="blink">${eyes}</g></g></g>
      </g></svg>`;
  };
  window.Bots = { SHAPES, COLORS, FACES, PALETTES, ORDER, current, draw };
})();
