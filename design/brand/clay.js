// Deck's session bots (A-11): clay creatures, drawn as SVG.
// Shared by design/brand/clay-bots.html and design/render/deck3d.html.
//
// Every part is the same handmade clay: lit from the top left, lumpy outlines, a fine grain with a few
// thumb dents, a contact shadow under each piece, and no drawn lines. A session's character (colour,
// parts, hair colour and its own proportions) says which session it is; the brows, eyes and how the
// body moves say its state.
(() => {
  const mix = (h, k) => '#' + [1, 3, 5].map((i) => Math.min(255, Math.round(parseInt(h.slice(i, i + 2), 16) * k)).toString(16).padStart(2, '0')).join('');
  const rng = (seed) => () => { seed |= 0; seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const dist = (a, b) => { const A = hex(a), B = hex(b); return Math.hypot(A[0] - B[0], A[1] - B[1], A[2] - B[2]); };

  // Six body colours, one per running session. Hair is a random colour that stands apart from the body.
  const COLORS = ['#FF7A4D', '#FF3D9A', '#3B82FF', '#4BD964', '#FFC83D', '#F4F1EA'];
  const HAIRS = ['#2a2630', '#f3eee4', '#ff8a3d', '#ffd84a', '#9d7bff'];
  const INK = '#1b1a1d', WHITE = '#f6f3ec';
  const hairFor = (color, r) => { const ok = HAIRS.filter((h) => dist(h, color) > 120); return ok[Math.floor(r() * ok.length)]; };

  // A wobbly closed outline: low-frequency lumps, never jagged.
  const lumpD = (cx, cy, rx, ry, seed, amt = 0.05, n = 36) => {
    const r = rng(seed), p = [r() * 6.3, r() * 6.3, r() * 6.3];
    let d = '';
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2, w = 1 + amt * (0.6 * Math.sin(2 * a + p[0]) + 0.5 * Math.sin(3 * a + p[1]) + 0.25 * Math.sin(5 * a + p[2]));
      d += (i ? 'L' : 'M') + (cx + Math.cos(a) * rx * w).toFixed(2) + ' ' + (cy + Math.sin(a) * ry * w).toFixed(2);
    }
    return d + 'Z';
  };

  const kit = (id, seed) => {
    const defs = []; let n = 0;
    const grad = (c) => {
      const g = `${id}c${n++}`;
      defs.push(`<radialGradient id="${g}" cx="34%" cy="27%" r="82%"><stop offset="0" stop-color="${mix(c, 1.24)}"/><stop offset=".42" stop-color="${c}"/><stop offset=".82" stop-color="${mix(c, 0.74)}"/><stop offset="1" stop-color="${mix(c, 0.58)}"/></radialGradient>`);
      return `url(#${g})`;
    };
    const soft = (c, o) => {
      const g = `${id}s${n++}`;
      defs.push(`<radialGradient id="${g}"><stop offset="0" stop-color="${c}" stop-opacity="${o}"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient>`);
      return `url(#${g})`;
    };
    // a clay piece: a soft contact shadow, then the shape in shaded clay
    const piece = (shape, c) => `<g transform="translate(.3 .5)" fill="#000" fill-opacity=".26">${shape}</g><g fill="${grad(c)}">${shape}</g>`;
    // a lumpy blob, the same lumps in every state (its seed comes from where it sits)
    const lump = (cx, cy, rx, ry, amt = 0.06) => `<path d="${lumpD(cx, cy, rx, ry, seed * 31 + Math.round(cx * 97 + cy * 131 + rx * 17), amt)}"/>`;
    return { defs, grad, soft, piece, lump };
  };
  const roll = (x1, y1, x2, y2, w) => {
    const L = Math.hypot(x2 - x1, y2 - y1), a = Math.atan2(y2 - y1, x2 - x1) * 180 / Math.PI;
    return `<rect x="${x1}" y="${y1 - w / 2}" width="${L}" height="${w}" rx="${w / 2}" transform="rotate(${a.toFixed(1)} ${x1} ${y1})"/>`;
  };
  // a hand-rolled snake of clay: thick in the middle, tapering to blunt ends, a little uneven, slightly arched
  const snake = (x1, y1, x2, y2, W, seed, arch = 0.35) => {
    const r = rng(seed), ph = r() * 6.3, dx = x2 - x1, dy = y2 - y1, L = Math.hypot(dx, dy), ux = dx / L, uy = dy / L, nx = -uy, ny = ux;
    const top = [], bot = [], N = 14;
    for (let i = 0; i <= N; i++) {
      const t = i / N, w = W * (0.42 + 0.58 * Math.pow(Math.sin(Math.PI * (0.06 + 0.88 * t)), 0.7)) * (1 + 0.12 * Math.sin(t * 7 + ph));
      const bx = x1 + dx * t - nx * arch * Math.sin(Math.PI * t), by = y1 + dy * t - ny * arch * Math.sin(Math.PI * t);
      top.push([bx - nx * w / 2, by - ny * w / 2]); bot.push([bx + nx * w / 2, by + ny * w / 2]);
      if (i === 0) top.unshift([bx - ux * w * 0.5, by - uy * w * 0.5]);
      if (i === N) top.push([bx + ux * w * 0.5, by + uy * w * 0.5]);
    }
    const pts = top.concat(bot.reverse());
    return `<path d="M${pts.map((p) => p[0].toFixed(2) + ' ' + p[1].toFixed(2)).join('L')}Z"/>`;
  };
  // a curved clay roll, for closed (down) or happy (up) eyes
  const crescent = (x, y, w, up) => {
    const t = 0.55, k = up ? -1 : 1;
    return `<path d="M${x - w} ${y}q${w} ${k * w * 0.95} ${w * 2} 0q-.15 ${-k * t} ${-t * 0.6} ${-k * t * 0.5}q${-w + t * 0.6} ${k * w * 0.62} ${-w * 2 + t * 1.2} 0q-.45 ${k * t * 0.5} ${-t * 0.6} ${k * t * 0.5}z"/>`;
  };

  // Parts draw with (P, body colour, G). G holds this bot's proportions and hair colour.
  const PARTS = {
    top: {
      mohawk: { name: 'Mohawk', draw: (P, c, G) => P.piece(`<path d="M8.4 6.6q.2-3.4 1.2-5.2q.6 2 1.2 2.6q.4-2.8 1.2-3.8q.8 1 1.2 3.8q.6-.6 1.2-2.6q1 1.8 1.2 5.2z"/>`, G.hair) },
      beanie: { name: 'Beanie', draw: (P) => P.piece(`<path d="M4.4 8.6q.6-7.6 7.6-7.6t7.6 7.6z"/>`, '#5b63a8') + P.piece(`<path d="M3.8 8.6q8.2-1.8 16.4 0q.6 1.2 0 2.2q-8.2-1.4-16.4 0q-.6-1 0-2.2z"/>`, '#454c8c') + P.piece(P.lump(12, 1.6, 1.8, 1.7, 0.1), WHITE) },
      sprout: { name: 'Sprout', draw: (P) => P.piece(snake(12, 5.8, 12.3, 2.6, 0.9, 7, 0.2), '#3f9a44') + P.piece(`<path d="M12.4 2.8q2.4-2.2 4.6-.4q-2.2 2.2-4.6.4z"/>`, '#5cc95f') + P.piece(`<path d="M12.2 3.4q-2.2-2.2-4.4-.6q2 2.2 4.4.6z"/>`, '#4fb653') },
      tuft: { name: 'Tuft', draw: (P, c, G) => P.piece(`<path d="M10.6 6q-.6-3.2 1.6-4.6q-.4 1.8.6 3q.6-1.8 2.4-2q-1.2 1.4-.8 3.6z"/>`, G.hair) },
      bowl: { name: 'Bowl cut', draw: (P, c, G) => P.piece(`<path d="M4.4 10.6q-.6-7 7.6-7.2q8.2.2 7.6 7.2q-1.2-1.6-2.6-1.8q-.4 1-1.4 1q-.8-1.4-1.8-1.4q-.6 1-1.8 1q-1.2 0-1.8-1q-1 0-1.8 1.4q-1 0-1.4-1q-1.4.2-2.6 1.8z"/>`, G.hair) },
      antenna: { name: 'Antenna', draw: (P) => P.piece(snake(12, 6, 12, 2.8, 0.8, 9, 0.15), '#8a8a92') + P.piece(P.lump(12, 2, 1.5, 1.45, 0.08), '#FF3D9A') },
      bun: { name: 'Bun', draw: (P, c, G) => P.piece(P.lump(12, 3.4, 2.6, 2.5, 0.07), G.hair) + P.piece(`<path d="M6.2 7.6q5.8-3.6 11.6 0q-5.8-1.6-11.6 0z"/>`, G.hair) },
      cap: { name: 'Cap', draw: (P) => P.piece(`<path d="M5 8.4q.6-6.2 7-6.2t7 6.2z"/>`, '#e8574a') + P.piece(`<path d="M12 7.6h9.2q1 .2.6 1.2q-.4.6-1.4.6H12z"/>`, '#c9443a') + P.piece(P.lump(12, 2.4, 0.75, 0.7), '#c9443a') },
      horns: { name: 'Horns', draw: (P) => P.piece(`<path d="M7.2 6.4q-1.6-2.6-.6-5q1.4 2 3 3.6z"/><path d="M16.8 6.4q1.6-2.6.6-5q-1.4 2-3 3.6z"/>`, '#efe4cf') },
    },
    nose: {
      big: { name: 'Big nose', draw: (P, c) => P.piece(P.lump(12, 14.6, 2.3, 1.9, 0.08), mix(c, 0.9)) },
      button: { name: 'Button nose', draw: (P, c) => P.piece(P.lump(12, 14.2, 1.1, 0.9, 0.08), mix(c, 0.8)) },
      long: { name: 'Long nose', draw: (P, c) => P.piece(`<path d="M10.8 12.8q4.8.4 5 2.8q-.2 1-1.6.8q-2-.4-3.4-1.6z"/>`, mix(c, 0.92)) },
      snout: { name: 'Snout', draw: (P, c) => P.piece(P.lump(12, 14.8, 2.1, 1.55, 0.07), mix(c, 1.08)) + `<g fill="${mix(c, 0.5)}"><ellipse cx="11.25" cy="14.85" rx=".33" ry=".5"/><ellipse cx="12.75" cy="14.85" rx=".33" ry=".5"/></g>` },
      beak: { name: 'Beak', draw: (P) => P.piece(`<path d="M10.4 13.6q1.6-.6 3.2 0q-.4 2-1.6 2.6q-1.2-.6-1.6-2.6z"/>`, '#FFB13D') },
    },
    ears: {
      none: { name: 'No ears', draw: () => '' },
      round: { name: 'Round ears', draw: (P, c, G) => P.piece(P.lump(12 - G.hw - 0.2, G.cy - 2, 2.2, 2.1, 0.08) + P.lump(12 + G.hw + 0.2, G.cy - 2, 2.2, 2.1, 0.08), mix(c, 0.92)) },
      pointy: { name: 'Pointy ears', draw: (P, c, G) => P.piece([-1, 1].map((s) => `<path d="M${12 + s * (G.hw - 1.6)} ${G.cy - 4.8}q${s * 2.4} -2.2 ${s * 2.8} -4.8q${-s * 2.8} .4 ${-s * 4.8} 2.6z"/>`).join(''), mix(c, 0.92)) },
    },
    extra: {
      none: { name: '', draw: () => '' },
      moustache: { name: 'Moustache', draw: (P, c, G) => P.piece(`<path d="M12 16.6q-1.2-1-2.8-.6q-1.4.4-2.2-.4q.2 2.2 2.6 2q1.6-.2 2.4-.8q.8.6 2.4.8q2.4.2 2.6-2q-.8.8-2.2.4q-1.6-.4-2.8.6z"/>`, G.brow) },
      freckles: { name: 'Freckles', draw: (P, c) => `<g fill="${mix(c, 0.66)}"><circle cx="7.2" cy="14.4" r=".38"/><circle cx="8.3" cy="15.2" r=".34"/><circle cx="6.5" cy="15.5" r=".42"/><circle cx="16.8" cy="14.4" r=".36"/><circle cx="15.7" cy="15.2" r=".4"/><circle cx="17.5" cy="15.5" r=".34"/></g>` },
      // chunky wide frames, a size too big, sitting low and crooked over both eyes
      specs: { name: 'Chunky specs', over: true, draw: (P, c, G) => {
        const rr = (x, y, w, h, r) => `M${x + r} ${y}h${w - 2 * r}a${r} ${r} 0 0 1 ${r} ${r}v${h - 2 * r}a${r} ${r} 0 0 1 ${-r} ${r}h${-(w - 2 * r)}a${r} ${r} 0 0 1 ${-r} ${-r}v${-(h - 2 * r)}a${r} ${r} 0 0 1 ${r} ${-r}z`;
        const t = 0.42, y = G.ey + 0.7, h = G.er * 1.15 + 2 * t, w = G.er * 1.76 + 2 * t, cy = y - h / 2, xs = [G.ex[0] - 0.38, G.ex[1] + 0.38];
        const frame = xs.map((x) => rr(x - w / 2, cy, w, h, 1.4) + rr(x - w / 2 + t, cy + t, w - 2 * t, h - 2 * t, 1.1)).join('');
        const lens = xs.map((x) => `<path d="${rr(x - w / 2 + t, cy + t, w - 2 * t, h - 2 * t, 1.1)}" fill="#cfe8ff" fill-opacity=".18"/>`).join('');
        const bridge = snake(xs[0] + w / 2 - 0.35, cy + h * 0.3, xs[1] - w / 2 + 0.35, cy + h * 0.3, 0.6, 4, 0.55);
        return `<g transform="rotate(-4 12 ${y})">${lens}${P.piece(`<path fill-rule="evenodd" d="${frame}"/>` + bridge, '#2e2b33')}</g>`; } },
      // a gold monocle round one eye, with a chain
      monocle: { name: 'Monocle', over: true, draw: (P, c, G) => { const x = G.ex[1], y = G.ey, o = G.er * G.es[1] + 0.85, n = G.er * G.es[1] + 0.12;
        return P.piece(`<path fill-rule="evenodd" d="M${x - o} ${y}a${o} ${o} 0 1 0 ${2 * o} 0a${o} ${o} 0 1 0 ${-2 * o} 0zM${x - n} ${y}a${n} ${n} 0 1 1 ${2 * n} 0a${n} ${n} 0 1 1 ${-2 * n} 0z"/>` + snake(x + o * 0.7, y + o * 0.7, x + o * 0.9, y + o + 3.4, 0.45, 5, -0.6), '#d9a441'); } },
      bow: { name: 'Bow tie', draw: (P) => P.piece(`<path d="M12 18.6q-1.6-1.6-2.6-1q-.4 1 0 2q1 .6 2.6-1z"/><path d="M12 18.6q1.6-1.6 2.6-1q.4 1 0 2q-1 .6-2.6-1z"/>`, '#FF4FA3') + P.piece(P.lump(12, 18.6, 0.75, 0.7), '#e2408f') },
    },
  };

  // Head shapes: width and height factors, squareness (2 round, higher boxier) and taper (positive widens the bottom)
  const HEAD = { round: { w: 1, h: 1, n: 2, t: 0 }, pear: { w: 1, h: 0.98, n: 2.1, t: 0.13 }, egg: { w: 0.95, h: 1.05, n: 2, t: -0.09 }, block: { w: 0.97, h: 0.97, n: 2.7, t: 0.02 }, bean: { w: 1.07, h: 0.9, n: 2.5, t: 0.04 } };
  const HEADS = Object.keys(HEAD);

  /** A bot's own proportions, fixed by its seed: head size and shape, eye size, spacing and height, brows, nose. */
  const geo = (K) => {
    const r = rng((K.seed || 1) * 7919 + 3), u = (a, b) => a + (b - a) * r();
    // the head shape comes from its own stream so the other proportions stay as they were
    const head = K.head || HEADS[Math.floor(rng((K.seed || 1) * 131 + 7)() * HEADS.length)], H = HEAD[head];
    const hw = u(7.9, 9.2) * H.w, hh = u(7.4, 8.6) * H.h, cy = 21.8 - hh;
    const er = u(2.9, 3.4), ey = cy - 1.3 + u(-0.4, 0.5);
    const eg = Math.min(hw - er - 0.6, Math.max(u(3.2, 3.9), er * 1.06 + 0.15));
    const odd = r() < 0.35 ? u(0.84, 0.93) : 1, side = r() < 0.5;
    const G = {
      head, sq: H.n, taper: H.t, hw, hh, cy, er, ey, ex: [12 - eg, 12 + eg], es: side ? [odd, 1] : [1, odd],
      by: ey - er - 1.25 + u(-0.2, 0.3), bw: u(0.95, 1.45), bl: u(3.0, 4.0),
      ns: u(0.85, 1.2), ndy: u(-0.3, 0.4), lean: u(-2.5, 2.5),
      hair: K.hair || hairFor(K.color, r),
    };
    G.brow = G.hair;
    return G;
  };

  // Brows by state, [inner, outer] offsets for each side. Running is level and calm, not angry; asleep they sit low and droop.
  // Brows rest on the rim of each eye; states tilt them more than they lift them. [inner, outer] offsets.
  const BROW = { idle: [[0.45, 0.6], [0.45, 0.6]], think: [[0.35, 0.45], [-1.6, -1.0]], run: [[0.1, 0.15], [0.1, 0.15]], wait: [[-0.35, -0.15], [-0.35, -0.15]], done: [[-0.3, -0.1], [-0.3, -0.1]], err: [[-1.75, -0.55], [-1.75, -0.55]] };
  const LOOK = { think: [1.0, -1.05], run: [-0.3, 0.95], wait: [0, 0], err: [0, 0.75] };
  const LABEL = { idle: 'Asleep', think: 'Thinking', run: 'Running', wait: 'Needs approval', done: 'Finished', err: 'Error' };

  const CSS = `
  svg.clay { overflow: visible; }
  svg.clay g.body { transform-box: view-box; transform-origin: 12px 22.5px; }
  svg.clay g.blink { transform-box: fill-box; transform-origin: 50% 0; transform: scaleY(0); animation: clay-blink var(--b, 4.6s) var(--d, 0s) infinite; }
  svg.clay.wait g.blink { animation-name: clay-dbl; }
  svg.clay g.pupils { transform-box: view-box; }
  @keyframes clay-blink { 0%, 93%, 100% { transform: scaleY(0); } 95.5% { transform: scaleY(1); } }
  @keyframes clay-dbl { 0%, 84%, 90%, 100% { transform: scaleY(0); } 87%, 93% { transform: scaleY(1); } }
  svg.clay.idle { filter: saturate(.3) brightness(.87); }
  svg.clay.idle g.body { animation: clay-sleep 6s var(--d, 0s) ease-in-out infinite; }
  svg.clay.idle g.z { transform-box: fill-box; transform-origin: 50% 50%; opacity: 0; animation: clay-z 6s linear infinite; }
  svg.clay.idle g.z.z2 { animation-delay: -3s; }
  svg.clay.think g.pupils { animation: clay-look 5s var(--d, 0s) ease-in-out infinite; }
  svg.clay.think g.tl { animation: clay-lid 5s var(--d, 0s) ease-in-out infinite; }
  svg.clay.think g.tb { animation: clay-ridge 5s var(--d, 0s) ease-in-out infinite; }
  @keyframes clay-look { 0%, 14%, 88%, 100% { transform: translate(var(--px), var(--py)); } 32%, 72% { transform: none; } }
  @keyframes clay-lid { 0%, 14%, 88%, 100% { transform: translateY(var(--lift)); } 30%, 74% { transform: none; } }
  @keyframes clay-ridge { 0%, 12%, 90%, 100% { transform: translateY(var(--d0)); } 24% { transform: translateY(calc(var(--d0) * -.18)); } 30%, 74% { transform: none; } }
  svg.clay.run g.pupils { animation: clay-read 1.6s var(--d, 0s) linear infinite; }
  svg.clay.wait g.body { animation: clay-jump 2s var(--d, 0s) infinite; }
  svg.clay.done g.body { transform: translateY(-.4px) scale(.98, 1.02); }
  svg.clay.err g.body { animation: clay-sigh 5.5s var(--d, 0s) ease-in-out infinite; }
  @keyframes clay-sigh { 0%, 10%, 94%, 100% { transform: none; } 30% { transform: translateY(-.4px) scale(.985, 1.025); } 50% { transform: scale(1.07, .91) rotate(-1.2deg); } 60% { transform: scale(1.06, .92) rotate(.8deg); } 74% { transform: scale(1.05, .93); } }
  @keyframes clay-sleep { 0%, 100% { transform: rotate(-7deg) scale(1.015, .985); } 50% { transform: rotate(-7deg); } }
  @keyframes clay-z { 0% { transform: translate(0, 0) scale(.5); opacity: 0; } 15% { opacity: 1; } 75% { opacity: .9; } 100% { transform: translate(2.6px, -5.5px) scale(1.05) rotate(10deg); opacity: 0; } }
  @keyframes clay-read { 0% { transform: translateX(-.4px); } 85% { transform: translateX(.9px); } 100% { transform: translateX(-.4px); } }
  @keyframes clay-jump { 0%, 50% { transform: none; } 60% { transform: scale(1.14, .84); } 72% { transform: translateY(-3.6px) scale(.92, 1.1); } 84% { transform: scale(1.14, .84); } 92% { transform: scale(.97, 1.04); } 100% { transform: none; } }
  svg.clay.enter g.body { transform-origin: 12px 13.5px; animation: clay-enter .28s cubic-bezier(.3,1.4,.6,1) both; }
  @keyframes clay-enter { 0% { transform: scale(0); } 70% { transform: scale(1.08); } 100% { transform: none; } }
  /* a session that ends pops out like a boba pearl: a squish, a jiggle, gone (draw with className 'leave') */
  svg.clay.leave g.body { transform-origin: 12px 13.5px; animation: clay-leave .45s ease-in both !important; }
  svg.clay.leave g.z { display: none; }
  @keyframes clay-leave { 0% { transform: none; } 25% { transform: scale(1.14, .86); } 48% { transform: scale(.9, 1.1); } 66% { transform: scale(1.06, .95); } 100% { transform: scale(0); } }
  @media (prefers-reduced-motion: reduce) { svg.clay g.body, svg.clay g.pupils, { animation: none !important; } svg.clay.idle g.z { animation: none !important; } svg.clay.idle g.z.z1 { opacity: .9; } }
  `;
  if (!document.getElementById('clay-css')) document.head.insertAdjacentHTML('beforeend', `<style id="clay-css">${CSS}</style>`);

  // SMIL animations ignore the CSS reduced-motion rule, so check it when drawing
  const STILL = () => !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  let uid = 0;
  // The eyes lead. Each sits in a socket rim of darker body clay; an eyelid in the rim's colour comes down over it,
  // and a ridge of body clay bulges above. The lid's height and slant, and the ridge, carry the mood: no floating brows.
  // LID: per eye [cover from the top, 0 open to 1 shut; slant in degrees, positive drops the inner end]
  const LID = { idle: [[1, 0], [1, 0]], think: [[0.55, 14], [0, 0]], run: [[0.48, 0], [0.48, 0]], wait: [[0, 0], [0, 0]], done: [[1, 0], [1, 0]], err: [[0.3, -16], [0.3, -16]] };
  const face = (st, P, c, G, id) => {
    const ex = G.ex, ey = G.ey, R = G.er, u = R / 2.95, big = st === 'wait' ? 1.1 : 1;
    const K = (i) => R * 0.9 * big * G.es[i] * (st === 'think' && i ? 1.12 : 1), // Thinking: one brow up, that eye opens a little wider
      rimC = mix(c, 0.64), seed = (G.seed || 1) * 31;
    const open = st !== 'idle' && st !== 'done';
    const [lx, ly] = LOOK[st] || [0, 0], px = lx * u, py = ly * u;
    // pupils: the same size in both eyes; small when calm, bigger when alert (Needs approval)
    const pr = (i) => st === 'wait' ? R * 0.9 * 1.1 * 0.58 : R * 0.9 * 0.46;
    const [L, Rb] = BROW[st];
    let out = '';
    ex.forEach((x, i) => {
      const k = K(i), side = i ? -1 : 1, eyeD = lumpD(x, ey, k, k * 0.97, seed + i * 7, 0.04), cid = `${id}e${i}`;
      P.defs.push(`<clipPath id="${cid}"><path d="${eyeD}"/></clipPath>`);
      // brow ridge: a bulge of body clay over the socket, tilted by the state
      const rr = k + 0.62, hw = 0.8 * rr, sag = rr * (1 - Math.sqrt(1 - 0.64)), y0 = ey - rr * 0.6 - 0.15, [inner, outer] = i ? Rb : L;
      const m = st === 'think' ? 1.15 : st === 'err' ? 1.1 : 0.8, xo = x - side * hw, xi = x + side * hw, yo = y0 + outer * m, yi = y0 + inner * m;
      // the ridge: a lighter roll of body clay that casts a soft crease shadow on the forehead below it
      // Error bows the ridge the other way, a U that sags onto the lid
      const rw = st === 'err' ? 2.7 : 1.9, ra = st === 'err' ? -sag * 0.7 : sag, rs = side > 0 ? snake(xo, yo, xi, yi, rw, seed + 3 + i, ra) : snake(xi, yi, xo, yo, rw, seed + 3 + i, ra);
      // the ridge presses the top of the socket down: eye and rim are cut along the ridge's centre line, so the eye takes its shape
      const [x1, y1, x2, y2] = side > 0 ? [xo, yo, xi, yi] : [xi, yi, xo, yo], ddx = x2 - x1, ddy = y2 - y1, LL = Math.hypot(ddx, ddy), nx = -ddy / LL, ny = ddx / LL;
      const cl = Array.from({ length: 13 }, (_, j) => { const t = j / 12, sn = Math.sin(Math.PI * t); return [x1 + ddx * t - nx * ra * sn, y1 + ddy * t - ny * ra * sn]; });
      const pr0 = cl[0], pr1 = cl[12], rid = `${id}r${i}`;
      P.defs.push(`<clipPath id="${rid}"><path d="M${(x - k - 4).toFixed(2)} ${pr0[1].toFixed(2)}L${cl.map((q) => q[0].toFixed(2) + ' ' + q[1].toFixed(2)).join('L')}L${(x + k + 4).toFixed(2)} ${pr1[1].toFixed(2)}L${(x + k + 4).toFixed(2)} 30L${(x - k - 4).toFixed(2)} 30Z"/></clipPath>`);
      const ridge = `<g transform="translate(0 .75)" fill="#000" fill-opacity=".22">${rs}</g>` + P.piece(rs, st === 'err' ? mix(c, 0.55) : mix(c, 1.2)); // Error: a dark worried brow
      // Thinking plays out as an expression: from a neutral face the ridge lifts (or lowers), the lid narrows, the eyes roll up
      const d0 = ((BROW.run[i][0] * 0.8 + BROW.run[i][1] * 0.8) - (inner + outer) * m) * 0.5;
      const ridgeG = st === 'think' ? `<g class="tb" style="--d0:${d0.toFixed(2)}px">${ridge}</g>` : ridge; // drawn last, over the socket rim
      // the eye, clipped to its lump of white clay
      let inside = `<path d="${eyeD}" fill="${P.grad(WHITE)}"/>`;
      if (open) {
        // the squinting eye keeps its pupil just under the lid edge, so only a sliver of it peeks through
        const p = pr(i), qy = st === 'think' && LID.think[i][0] > 0 ? (LID.think[i][0] * 2 - 1) * k - p * 0.6 : py, cx = x + px, cy = ey + qy;
        inside += `<g class="pupils"${st === 'think' ? ` style="--px:${(-px).toFixed(2)}px;--py:${(-qy).toFixed(2)}px"` : ''}>${P.piece(P.lump(cx, cy, p, p, 0.05), INK)}<circle cx="${cx - p * 0.38}" cy="${cy - p * 0.42}" r="${p * 0.36}" fill="#fff"/><circle cx="${cx + p * 0.4}" cy="${cy + p * 0.4}" r="${p * 0.16}" fill="#fff" fill-opacity=".85"/>` + `</g>`;
      }
      // the eyelid: covers the eye from the top down to a slanted edge, with a lit edge and a shadow cast on the eye
      const [cov, slant] = LID[st][i];
      if (cov > 0) { const yl = ey - k + cov * 2 * k + (cov >= 1 ? 1 : 0), rot = `rotate(${slant * side} ${x} ${yl})`;
        inside += `<g class="tl" style="--lift:${(-(cov * 2 * k + 0.6)).toFixed(2)}px"><g transform="${rot}"><rect x="${x - k - 2}" y="${yl}" width="${2 * k + 4}" height=".45" fill="#000" fill-opacity=".2"/><rect x="${x - k - 2}" y="${ey - k - 3}" width="${2 * k + 4}" height="${yl - (ey - k - 3)}" fill="${P.grad(rimC)}"/><rect x="${x - k - 2}" y="${yl - 0.35}" width="${2 * k + 4}" height=".35" fill="#fff" fill-opacity=".14"/></g></g>`; }
      // a blink: the lid sweeps down now and then
      if (open) inside += `<g class="blink"><rect x="${x - k - 1}" y="${ey - k - 0.5}" width="${2 * k + 2}" height="${2 * k + 1}" fill="${P.grad(rimC)}"/></g>`;
      // closed eyes: lashes on the shut lid, drooping when asleep, smiling when finished
      if (!open) inside += P.piece(crescent(x, ey + (st === 'done' ? 0.55 : 0.15) * k, k * 0.62, st === 'done'), mix(rimC, 0.45));
      out += `<g clip-path="url(#${rid})"><g clip-path="url(#${cid})">${inside}</g>`;
      // the socket rim over the edge of the eye
      out += P.piece(`<path fill-rule="evenodd" d="${lumpD(x, ey, k + 0.62, (k + 0.62) * 0.97, seed + 11 + i, 0.04)} ${eyeD}"/>`, rimC) + '</g>' + ridgeG;
    });
    const cheeks = st === 'done' ? `<ellipse cx="${12 - G.hw + 2.6}" cy="${G.cy + 2.4}" rx="1.5" ry=".75" fill="#FF5C8A" fill-opacity=".55"/><ellipse cx="${12 + G.hw - 2.6}" cy="${G.cy + 2.4}" rx="1.5" ry=".75" fill="#FF5C8A" fill-opacity=".55"/>` : '';
    return { eyes: out, brows: '', cheeks };
  };

  // A clay Z for sleeping bots
  const Z = (P) => P.piece(roll(0, 0, 2.7, 0, 0.95) + roll(2.55, 0.1, 0.15, 2.75, 0.95) + roll(0, 2.85, 2.7, 2.85, 0.95), WHITE);

  /** An SVG string for one bot. K: { color, top, nose, ears, extra, seed, hair? }. opts: { className, style } */
  const draw = (K, st, opts = {}) => {
    const c = K.color, seed = K.seed || 1, id = 'clay' + uid++, P = kit(id, seed), G = { ...geo(K), seed };
    const r = rng(seed), ph = [r() * 6.3, r() * 6.3, r() * 6.3, r() * 6.3];
    // the head: a hand-pressed lump, flattened where it sits on the table
    let d = ''; const base = G.cy + G.hh * 0.88;
    for (let i = 0; i <= 60; i++) {
      const a = (i / 60) * Math.PI * 2, w = 1 + 0.045 * Math.sin(2 * a + ph[0]) + 0.03 * Math.sin(3 * a + ph[1]) + 0.016 * Math.sin(5 * a + ph[2]) + 0.007 * Math.sin(8 * a + ph[3]);
      const ca = Math.cos(a), sa = Math.sin(a), e = 2 / G.sq, sx = Math.sign(ca) * Math.abs(ca) ** e, sy = Math.sign(sa) * Math.abs(sa) ** e;
      let y = G.cy + sy * G.hh * w; if (y > base) y = base + (y - base) * 0.3;
      d += (i ? 'L' : 'M') + (12 + sx * G.hw * w * (1 + G.taper * sy)).toFixed(2) + ' ' + y.toFixed(2);
    }
    d += 'Z';
    // thumb dents: a shaded rim at the top left, a lit rim at the bottom right
    const dents = Array.from({ length: 3 }, () => {
      const x = 12 + (r() - 0.5) * G.hw * 1.3, y = G.cy + (r() - 0.35) * G.hh * 1.2, rx = 0.8 + r() * 0.7, ry = rx * (0.6 + r() * 0.3), a = (r() * 60 - 30).toFixed(0);
      return `<g transform="rotate(${a} ${x.toFixed(2)} ${y.toFixed(2)})"><ellipse cx="${(x - 0.2).toFixed(2)}" cy="${(y - 0.2).toFixed(2)}" rx="${rx.toFixed(2)}" ry="${ry.toFixed(2)}" fill="${P.soft('#000', 0.2)}"/><ellipse cx="${(x + 0.25).toFixed(2)}" cy="${(y + 0.25).toFixed(2)}" rx="${(rx * 0.8).toFixed(2)}" ry="${(ry * 0.7).toFixed(2)}" fill="${P.soft('#fff', 0.16)}"/></g>`;
    }).join('');
    const shade = `<g clip-path="url(#${id}h)">${dents}` +
      `<ellipse cx="${12 + G.hw * 0.3}" cy="${G.cy + G.hh}" rx="${G.hw * 1.05}" ry="${G.hh * 0.55}" fill="${P.soft('#000', 0.3)}"/>` +
      `<ellipse cx="${12 - G.hw * 0.38}" cy="${G.cy - G.hh * 0.62}" rx="${G.hw * 0.42}" ry="${G.hh * 0.2}" transform="rotate(-14 ${12 - G.hw * 0.38} ${G.cy - G.hh * 0.62})" fill="${P.soft('#fff', 0.3)}"/></g>`;
    P.defs.push(`<clipPath id="${id}h"><path d="${d}"/></clipPath>`);
    // a fine grain, from a bumpy surface lit like the rest (lighting, not displacement, so edges stay clean)
    P.defs.push(`<filter id="${id}t" x="-20%" y="-20%" width="140%" height="140%"><feTurbulence type="fractalNoise" baseFrequency=".42" numOctaves="2" seed="${seed % 97}" result="n"/>` +
      `<feDiffuseLighting in="n" surfaceScale=".32" diffuseConstant="1" lighting-color="#fff" result="l"><feDistantLight azimuth="225" elevation="52"/></feDiffuseLighting>` +
      `<feComposite in="SourceGraphic" in2="l" operator="arithmetic" k1=".45" k2=".63" result="t"/><feComposite in="t" in2="SourceAlpha" operator="in"/></filter>`);

    const S = st === 'enter' ? 'wait' : st, f = face(S, P, c, G, id), X = PARTS.extra[K.extra || 'none'];
    const ny = 1.6 + (G.cy - 13.6) + G.ndy, topDy = 16.4 - 2 * G.hh;
    const nose = `<g transform="translate(12 14.6) scale(${G.ns.toFixed(2)}) translate(-12 -14.6)">${PARTS.nose[K.nose].draw(P, c, G)}</g>`;
    const body = PARTS.ears[K.ears || 'none'].draw(P, c, G) + `<path d="${d}" fill="${P.grad(c)}"/>` + shade +
      `<g transform="translate(0 ${topDy.toFixed(2)})">${PARTS.top[K.top].draw(P, c, G)}</g>` + // hair and hats first: the eyes and ridges always sit on top
      f.cheeks + f.eyes + (X.over ? X.draw(P, c, G) : '') +
      `<g transform="translate(0 ${ny.toFixed(2)})">${nose}${X.over || X.late ? '' : X.draw(P, c, G)}</g>` + (X.late ? X.draw(P, c, G) : '');
    const zz = S === 'idle' ? [1, 2].map((n) => `<g transform="translate(${(12 + G.hw * 0.5).toFixed(2)} ${(G.cy - G.hh * 0.85).toFixed(2)})"><g class="z z${n}">${Z(P)}</g></g>`).join('') : '';
    const style = `--d:${(-Math.random() * 3).toFixed(2)}s;--b:${(3.8 + Math.random() * 2.6).toFixed(2)}s;${opts.style || ''}`;
    return `<svg class="clay ${st} ${opts.className || ''}" viewBox="0 0 24 24" style="${style}" role="img" aria-label="${LABEL[S] || ''}"><defs>${P.defs.join('')}</defs>` +
      `<ellipse cx="12" cy="22.6" rx="${G.hw - 0.6}" ry="1" fill="#000" fill-opacity=".5"/><g class="body"><g filter="url(#${id}t)">${body}</g></g>${zz}</svg>`;
  };

  /** A new session's character: a colour and a hairdo no running bot has; random other parts, hair colour and proportions. */
  const assign = (running, seed = Math.floor(Math.random() * 1e9)) => {
    const r = rng(seed), pick = (arr) => arr[Math.floor(r() * arr.length)];
    const usedC = new Set(running.map((k) => k.color)), usedT = new Set(running.map((k) => k.top));
    const color = pick(COLORS.filter((c) => !usedC.has(c))) || pick(COLORS);
    return {
      color, top: pick(Object.keys(PARTS.top).filter((t) => !usedT.has(t))),
      nose: pick(Object.keys(PARTS.nose)),
      // most bots are plain: no extra about 60% of the time, no ears about half the time
      ears: r() < 0.5 ? 'none' : pick(['round', 'pointy']), extra: r() < 0.6 ? 'none' : pick(['moustache', 'freckles', 'specs', 'monocle', 'bow']),
      hair: hairFor(color, r), seed,
    };
  };

  // The six on the boards and in the render.
  const SIX = [
    { color: '#FF7A4D', top: 'mohawk', nose: 'big', ears: 'none', extra: 'none', hair: '#2a2630', seed: 11 },
    { color: '#FF3D9A', top: 'beanie', nose: 'button', ears: 'none', extra: 'freckles', hair: '#ffd84a', seed: 23 },
    { color: '#3B82FF', top: 'sprout', nose: 'long', ears: 'round', extra: 'none', hair: '#f3eee4', seed: 37 },
    { color: '#4BD964', top: 'tuft', nose: 'big', ears: 'pointy', extra: 'none', hair: '#9d7bff', seed: 41 },
    { color: '#FFC83D', top: 'bowl', nose: 'snout', ears: 'none', extra: 'none', hair: '#ff8a3d', seed: 53 },
    { color: '#F4F1EA', top: 'antenna', nose: 'button', ears: 'round', extra: 'specs', hair: '#2a2630', seed: 67 },
  ];
  window.Clay = { HEADS, COLORS, HAIRS, PARTS, LABEL, SIX, draw, assign, mix, geo };
})();
