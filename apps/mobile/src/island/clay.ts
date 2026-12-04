// Deck's session bots (A-11): clay creatures, drawn as SVG strings for react-native-svg's SvgXml.
// A port of design/brand/clay.js, the design source. Keep the two in step: change the board first,
// then bring the change here.
//
// What differs from the board: react-native-svg has no feTurbulence or feDiffuseLighting, so the fine
// grain is left out; there is no CSS, so motion is done by the Pip component (pip.tsx) with frames
// drawn here (a blink frame, Thinking's neutral frame) and Asleep's greying is baked into the colours.

/* eslint-disable no-bitwise */

export type ClayState = 'idle' | 'think' | 'run' | 'wait' | 'done' | 'err';

/** A session's character: colour and parts, hair colour, and a seed for its proportions and lumps. */
export interface Character {
  color: string;
  top: TopId;
  /** Dealt but not drawn: the bots have no noses. */
  nose: NoseId;
  ears: EarsId;
  extra: ExtraId;
  hair?: string;
  head?: HeadId;
  seed: number;
}

type Rng = () => number;
const mix = (h: string, k: number) =>
  '#' + [1, 3, 5].map((i) => Math.min(255, Math.round(parseInt(h.slice(i, i + 2), 16) * k)).toString(16).padStart(2, '0')).join('');
const rng = (s: number): Rng => () => {
  s |= 0;
  s = (s + 0x6d2b79f5) | 0;
  let t = Math.imul(s ^ (s >>> 15), 1 | s);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
const hex = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const dist = (a: string, b: string) => {
  const A = hex(a), B = hex(b);
  return Math.hypot(A[0] - B[0], A[1] - B[1], A[2] - B[2]);
};

// Six body colours, one per running session. Hair is a random colour that stands apart from the body.
export const COLORS = ['#FF7A4D', '#FF3D9A', '#3B82FF', '#4BD964', '#FFC83D', '#F4F1EA'];
const HAIRS = ['#2a2630', '#f3eee4', '#ff8a3d', '#ffd84a', '#9d7bff'];
const INK = '#1b1a1d', WHITE = '#f6f3ec';
const hairFor = (color: string, r: Rng) => {
  const ok = HAIRS.filter((h) => dist(h, color) > 120);
  return ok[Math.floor(r() * ok.length)];
};

// A wobbly closed outline: low-frequency lumps, never jagged.
const lumpD = (cx: number, cy: number, rx: number, ry: number, seed: number, amt = 0.05, n = 36) => {
  const r = rng(seed), p = [r() * 6.3, r() * 6.3, r() * 6.3];
  let d = '';
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2, w = 1 + amt * (0.6 * Math.sin(2 * a + p[0]) + 0.5 * Math.sin(3 * a + p[1]) + 0.25 * Math.sin(5 * a + p[2]));
    d += (i ? 'L' : 'M') + (cx + Math.cos(a) * rx * w).toFixed(2) + ' ' + (cy + Math.sin(a) * ry * w).toFixed(2);
  }
  return d + 'Z';
};

interface Kit {
  defs: string[];
  grad: (c: string) => string;
  soft: (c: string, o: number) => string;
  piece: (shape: string, c: string) => string;
  lump: (cx: number, cy: number, rx: number, ry: number, amt?: number) => string;
}
const kit = (id: string, seed: number): Kit => {
  const defs: string[] = [];
  let n = 0;
  const grad = (c: string) => {
    const g = `${id}c${n++}`;
    defs.push(`<radialGradient id="${g}" cx="34%" cy="27%" r="82%"><stop offset="0" stop-color="${mix(c, 1.24)}"/><stop offset=".42" stop-color="${c}"/><stop offset=".82" stop-color="${mix(c, 0.74)}"/><stop offset="1" stop-color="${mix(c, 0.58)}"/></radialGradient>`);
    return `url(#${g})`;
  };
  const soft = (c: string, o: number) => {
    const g = `${id}s${n++}`;
    defs.push(`<radialGradient id="${g}"><stop offset="0" stop-color="${c}" stop-opacity="${o}"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient>`);
    return `url(#${g})`;
  };
  // a clay piece: a soft contact shadow, then the shape in shaded clay
  const piece = (shape: string, c: string) => `<g transform="translate(.3 .5)" fill="#000" fill-opacity=".26">${shape}</g><g fill="${grad(c)}">${shape}</g>`;
  // a lumpy blob, the same lumps in every state (its seed comes from where it sits)
  const lump = (cx: number, cy: number, rx: number, ry: number, amt = 0.06) =>
    `<path d="${lumpD(cx, cy, rx, ry, seed * 31 + Math.round(cx * 97 + cy * 131 + rx * 17), amt)}"/>`;
  return { defs, grad, soft, piece, lump };
};
const roll = (x1: number, y1: number, x2: number, y2: number, w: number) => {
  const L = Math.hypot(x2 - x1, y2 - y1), a = (Math.atan2(y2 - y1, x2 - x1) * 180) / Math.PI;
  return `<rect x="${x1}" y="${y1 - w / 2}" width="${L}" height="${w}" rx="${w / 2}" transform="rotate(${a.toFixed(1)} ${x1} ${y1})"/>`;
};
// a hand-rolled snake of clay: thick in the middle, tapering to blunt ends, a little uneven, slightly arched
const snake = (x1: number, y1: number, x2: number, y2: number, W: number, seed: number, arch = 0.35) => {
  const r = rng(seed), ph = r() * 6.3, dx = x2 - x1, dy = y2 - y1, L = Math.hypot(dx, dy), ux = dx / L, uy = dy / L, nx = -uy, ny = ux;
  const top: number[][] = [], bot: number[][] = [], N = 14;
  for (let i = 0; i <= N; i++) {
    const t = i / N, w = W * (0.42 + 0.58 * Math.pow(Math.sin(Math.PI * (0.06 + 0.88 * t)), 0.7)) * (1 + 0.12 * Math.sin(t * 7 + ph));
    const bx = x1 + dx * t - nx * arch * Math.sin(Math.PI * t), by = y1 + dy * t - ny * arch * Math.sin(Math.PI * t);
    top.push([bx - (nx * w) / 2, by - (ny * w) / 2]);
    bot.push([bx + (nx * w) / 2, by + (ny * w) / 2]);
    if (i === 0) top.unshift([bx - ux * w * 0.5, by - uy * w * 0.5]);
    if (i === N) top.push([bx + ux * w * 0.5, by + uy * w * 0.5]);
  }
  const pts = top.concat(bot.reverse());
  return `<path d="M${pts.map((p) => p[0].toFixed(2) + ' ' + p[1].toFixed(2)).join('L')}Z"/>`;
};
// a curved clay roll, for closed (down) or happy (up) eyes
const crescent = (x: number, y: number, w: number, up: boolean) => {
  const t = 0.55, k = up ? -1 : 1;
  return `<path d="M${x - w} ${y}q${w} ${k * w * 0.95} ${w * 2} 0q-.15 ${-k * t} ${-t * 0.6} ${-k * t * 0.5}q${-w + t * 0.6} ${k * w * 0.62} ${-w * 2 + t * 1.2} 0q-.45 ${k * t * 0.5} ${-t * 0.6} ${k * t * 0.5}z"/>`;
};

interface Geo {
  head: HeadId; sq: number; taper: number; hw: number; hh: number; cy: number; er: number; ey: number;
  ex: [number, number]; es: [number, number]; ns: number; ndy: number; hair: string; brow: string; seed: number;
}
type Draw = (P: Kit, c: string, G: Geo) => string;
interface Part { draw: Draw; over?: boolean; late?: boolean }

// Parts draw with (P, body colour, G). G holds this bot's proportions and hair colour.
const TOP = {
  mohawk: { draw: (P, c, G) => P.piece(`<path d="M8.4 6.6q.2-3.4 1.2-5.2q.6 2 1.2 2.6q.4-2.8 1.2-3.8q.8 1 1.2 3.8q.6-.6 1.2-2.6q1 1.8 1.2 5.2z"/>`, G.hair) },
  beanie: { draw: (P) => P.piece(`<path d="M4.4 8.6q.6-7.6 7.6-7.6t7.6 7.6z"/>`, '#5b63a8') + P.piece(`<path d="M3.8 8.6q8.2-1.8 16.4 0q.6 1.2 0 2.2q-8.2-1.4-16.4 0q-.6-1 0-2.2z"/>`, '#454c8c') + P.piece(P.lump(12, 1.6, 1.8, 1.7, 0.1), WHITE) },
  sprout: { draw: (P) => P.piece(snake(12, 5.8, 12.3, 2.6, 0.9, 7, 0.2), '#3f9a44') + P.piece(`<path d="M12.4 2.8q2.4-2.2 4.6-.4q-2.2 2.2-4.6.4z"/>`, '#5cc95f') + P.piece(`<path d="M12.2 3.4q-2.2-2.2-4.4-.6q2 2.2 4.4.6z"/>`, '#4fb653') },
  tuft: { draw: (P, c, G) => P.piece(`<path d="M10.6 6q-.6-3.2 1.6-4.6q-.4 1.8.6 3q.6-1.8 2.4-2q-1.2 1.4-.8 3.6z"/>`, G.hair) },
  bowl: { draw: (P, c, G) => P.piece(`<path d="M4.4 10.6q-.6-7 7.6-7.2q8.2.2 7.6 7.2q-1.2-1.6-2.6-1.8q-.4 1-1.4 1q-.8-1.4-1.8-1.4q-.6 1-1.8 1q-1.2 0-1.8-1q-1 0-1.8 1.4q-1 0-1.4-1q-1.4.2-2.6 1.8z"/>`, G.hair) },
  antenna: { draw: (P) => P.piece(snake(12, 6, 12, 2.8, 0.8, 9, 0.15), '#8a8a92') + P.piece(P.lump(12, 2, 1.5, 1.45, 0.08), '#FF3D9A') },
  bun: { draw: (P, c, G) => P.piece(P.lump(12, 3.4, 2.6, 2.5, 0.07), G.hair) + P.piece(`<path d="M6.2 7.6q5.8-3.6 11.6 0q-5.8-1.6-11.6 0z"/>`, G.hair) },
  cap: { draw: (P) => P.piece(`<path d="M5 8.4q.6-6.2 7-6.2t7 6.2z"/>`, '#e8574a') + P.piece(`<path d="M12 7.6h9.2q1 .2.6 1.2q-.4.6-1.4.6H12z"/>`, '#c9443a') + P.piece(P.lump(12, 2.4, 0.75, 0.7), '#c9443a') },
  horns: { draw: (P) => P.piece(`<path d="M7.2 6.4q-1.6-2.6-.6-5q1.4 2 3 3.6z"/><path d="M16.8 6.4q1.6-2.6.6-5q-1.4 2-3 3.6z"/>`, '#efe4cf') },
} satisfies Record<string, Part>;
const NOSE = {
  big: { draw: (P, c) => P.piece(P.lump(12, 14.6, 2.3, 1.9, 0.08), mix(c, 0.9)) },
  button: { draw: (P, c) => P.piece(P.lump(12, 14.2, 1.1, 0.9, 0.08), mix(c, 0.8)) },
  long: { draw: (P, c) => P.piece(`<path d="M10.8 12.8q4.8.4 5 2.8q-.2 1-1.6.8q-2-.4-3.4-1.6z"/>`, mix(c, 0.92)) },
  snout: { draw: (P, c) => P.piece(P.lump(12, 14.8, 2.1, 1.55, 0.07), mix(c, 1.08)) + `<g fill="${mix(c, 0.5)}"><ellipse cx="11.25" cy="14.85" rx=".33" ry=".5"/><ellipse cx="12.75" cy="14.85" rx=".33" ry=".5"/></g>` },
  beak: { draw: (P) => P.piece(`<path d="M10.4 13.6q1.6-.6 3.2 0q-.4 2-1.6 2.6q-1.2-.6-1.6-2.6z"/>`, '#FFB13D') },
} satisfies Record<string, Part>;
const EARS = {
  none: { draw: () => '' },
  round: { draw: (P, c, G) => P.piece(P.lump(12 - G.hw - 0.2, G.cy - 2, 2.2, 2.1, 0.08) + P.lump(12 + G.hw + 0.2, G.cy - 2, 2.2, 2.1, 0.08), mix(c, 0.92)) },
  pointy: { draw: (P, c, G) => P.piece([-1, 1].map((s) => `<path d="M${12 + s * (G.hw - 1.6)} ${G.cy - 4.8}q${s * 2.4} -2.2 ${s * 2.8} -4.8q${-s * 2.8} .4 ${-s * 4.8} 2.6z"/>`).join(''), mix(c, 0.92)) },
} satisfies Record<string, Part>;
const rrect = (x: number, y: number, w: number, h: number, r: number) =>
  `M${x + r} ${y}h${w - 2 * r}a${r} ${r} 0 0 1 ${r} ${r}v${h - 2 * r}a${r} ${r} 0 0 1 ${-r} ${r}h${-(w - 2 * r)}a${r} ${r} 0 0 1 ${-r} ${-r}v${-(h - 2 * r)}a${r} ${r} 0 0 1 ${r} ${-r}z`;
const EXTRA = {
  none: { draw: () => '' },
  moustache: { draw: (P, c, G) => P.piece(`<path d="M12 16.6q-1.2-1-2.8-.6q-1.4.4-2.2-.4q.2 2.2 2.6 2q1.6-.2 2.4-.8q.8.6 2.4.8q2.4.2 2.6-2q-.8.8-2.2.4q-1.6-.4-2.8.6z"/>`, G.brow) },
  freckles: { draw: (P, c) => `<g fill="${mix(c, 0.66)}"><circle cx="7.2" cy="14.4" r=".38"/><circle cx="8.3" cy="15.2" r=".34"/><circle cx="6.5" cy="15.5" r=".42"/><circle cx="16.8" cy="14.4" r=".36"/><circle cx="15.7" cy="15.2" r=".4"/><circle cx="17.5" cy="15.5" r=".34"/></g>` },
  // chunky wide frames, a size too big, sitting low and crooked over both eyes
  specs: {
    over: true,
    draw: (P, c, G) => {
      const t = 0.42, y = G.ey + 0.7, h = G.er * 1.15 + 2 * t, w = G.er * 1.76 + 2 * t, cy = y - h / 2, xs = [G.ex[0] - 0.38, G.ex[1] + 0.38];
      const frame = xs.map((x) => rrect(x - w / 2, cy, w, h, 1.4) + rrect(x - w / 2 + t, cy + t, w - 2 * t, h - 2 * t, 1.1)).join('');
      const lens = xs.map((x) => `<path d="${rrect(x - w / 2 + t, cy + t, w - 2 * t, h - 2 * t, 1.1)}" fill="#cfe8ff" fill-opacity=".18"/>`).join('');
      const bridge = snake(xs[0] + w / 2 - 0.35, cy + h * 0.3, xs[1] - w / 2 + 0.35, cy + h * 0.3, 0.6, 4, 0.55);
      return `<g transform="rotate(-4 12 ${y})">${lens}${P.piece(`<path fill-rule="evenodd" d="${frame}"/>` + bridge, '#2e2b33')}</g>`;
    },
  },
  // a gold monocle round one eye, with a chain
  monocle: {
    over: true,
    draw: (P, c, G) => {
      const x = G.ex[1], y = G.ey, o = G.er * G.es[1] + 0.85, n = G.er * G.es[1] + 0.12;
      return P.piece(`<path fill-rule="evenodd" d="M${x - o} ${y}a${o} ${o} 0 1 0 ${2 * o} 0a${o} ${o} 0 1 0 ${-2 * o} 0zM${x - n} ${y}a${n} ${n} 0 1 1 ${2 * n} 0a${n} ${n} 0 1 1 ${-2 * n} 0z"/>` + snake(x + o * 0.7, y + o * 0.7, x + o * 0.9, y + o + 3.4, 0.45, 5, -0.6), '#d9a441');
    },
  },
  bow: { draw: (P) => P.piece(`<path d="M12 18.6q-1.6-1.6-2.6-1q-.4 1 0 2q1 .6 2.6-1z"/><path d="M12 18.6q1.6-1.6 2.6-1q.4 1 0 2q-1 .6-2.6-1z"/>`, '#FF4FA3') + P.piece(P.lump(12, 18.6, 0.75, 0.7), '#e2408f') },
} satisfies Record<string, Part>;
export type TopId = keyof typeof TOP;
export type NoseId = keyof typeof NOSE;
export type EarsId = keyof typeof EARS;
export type ExtraId = keyof typeof EXTRA;

// Head shapes: width and height factors, squareness (2 round, higher boxier) and taper (positive widens the bottom)
const HEAD = {
  round: { w: 1, h: 1, n: 2, t: 0 },
  pear: { w: 1, h: 0.98, n: 2.1, t: 0.13 },
  egg: { w: 0.95, h: 1.05, n: 2, t: -0.09 },
  block: { w: 0.97, h: 0.97, n: 2.7, t: 0.02 },
  bean: { w: 1.07, h: 0.9, n: 2.5, t: 0.04 },
};
export type HeadId = keyof typeof HEAD;
const HEADS = Object.keys(HEAD) as HeadId[];

/** A bot's own proportions, fixed by its seed. The same draws, in the same order, as clay.js. */
const geo = (K: Character): Geo => {
  const seed = K.seed || 1, r = rng(seed * 7919 + 3), u = (a: number, b: number) => a + (b - a) * r();
  const head = K.head || HEADS[Math.floor(rng(seed * 131 + 7)() * HEADS.length)], H = HEAD[head];
  const hw = u(7.9, 9.2) * H.w, hh = u(7.4, 8.6) * H.h, cy = 21.8 - hh;
  const er = u(2.9, 3.4), ey = cy - 1.3 + u(-0.4, 0.5);
  const eg = Math.min(hw - er - 0.6, Math.max(u(3.2, 3.9), er * 1.06 + 0.15));
  const odd = r() < 0.35 ? u(0.84, 0.93) : 1, side = r() < 0.5;
  // by, bw, bl (old brows) and lean are unused, but drawn so the later draws match the board
  u(-0.2, 0.3); u(0.95, 1.45); u(3.0, 4.0);
  const ns = u(0.85, 1.2), ndy = u(-0.3, 0.4);
  u(-2.5, 2.5);
  const hair = K.hair || hairFor(K.color, r);
  return { head, sq: H.n, taper: H.t, hw, hh, cy, er, ey, ex: [12 - eg, 12 + eg], es: side ? [odd, 1] : [1, odd], ns, ndy, hair, brow: hair, seed };
};

// Brow ridges by state, [inner, outer] offsets for each eye.
const BROW: Record<ClayState, [number, number][]> = {
  idle: [[0.45, 0.6], [0.45, 0.6]], think: [[0.35, 0.45], [-1.6, -1.0]], run: [[0.1, 0.15], [0.1, 0.15]],
  wait: [[-0.35, -0.15], [-0.35, -0.15]], done: [[-0.3, -0.1], [-0.3, -0.1]], err: [[-1.75, -0.55], [-1.75, -0.55]],
};
const LOOK: Partial<Record<ClayState, [number, number]>> = { think: [1.0, -1.05], run: [-0.3, 0.95], wait: [0, 0], err: [0, 0.75] };
// LID: per eye [cover from the top, 0 open to 1 shut; slant in degrees, positive drops the inner end]
const LID: Record<ClayState, [number, number][]> = {
  idle: [[1, 0], [1, 0]], think: [[0.55, 14], [0, 0]], run: [[0.48, 0], [0.48, 0]], wait: [[0, 0], [0, 0]], done: [[1, 0], [1, 0]], err: [[0.3, -16], [0.3, -16]],
};

export interface Frame {
  /** The lids shut over open eyes. */
  blink?: boolean;
  /** Thinking only: the neutral face its expression plays out from (ridge level, lid up, eyes ahead). */
  neutral?: boolean;
}

// The eyes lead. Each sits in a socket rim of darker body clay; an eyelid in the rim's colour comes down over it,
// and a ridge of body clay bulges above, pressing the top of the socket into its own curve.
const face = (st: ClayState, P: Kit, c: string, G: Geo, id: string, F: Frame) => {
  const ex = G.ex, ey = G.ey, R = G.er, u = R / 2.95, big = st === 'wait' ? 1.1 : 1;
  const K = (i: number) => R * 0.9 * big * G.es[i] * (st === 'think' && i ? 1.12 : 1);
  const rimC = mix(c, 0.64), seed = (G.seed || 1) * 31, neutral = st === 'think' && !!F.neutral;
  const open = st !== 'idle' && st !== 'done';
  const [lx, ly] = LOOK[st] || [0, 0], px = lx * u, py = ly * u;
  // pupils: the same size in both eyes; small when calm, bigger when alert (Needs approval)
  const pr = () => (st === 'wait' ? R * 0.9 * 1.1 * 0.58 : R * 0.9 * 0.46);
  const [L, Rb] = BROW[st];
  let out = '';
  ex.forEach((x, i) => {
    const k = K(i), side = i ? -1 : 1, eyeD = lumpD(x, ey, k, k * 0.97, seed + i * 7, 0.04), cid = `${id}e${i}`;
    P.defs.push(`<clipPath id="${cid}"><path d="${eyeD}"/></clipPath>`);
    const rr = k + 0.62, hw = 0.8 * rr, sag = rr * (1 - Math.sqrt(1 - 0.64)), y0 = ey - rr * 0.6 - 0.15, [inner, outer] = i ? Rb : L;
    const m = st === 'think' ? 1.15 : st === 'err' ? 1.1 : 0.8, xo = x - side * hw, xi = x + side * hw, yo = y0 + outer * m, yi = y0 + inner * m;
    // Error bows the ridge the other way, a U that sags onto the lid
    const rw = st === 'err' ? 2.7 : 1.9, ra = st === 'err' ? -sag * 0.7 : sag;
    const rs = side > 0 ? snake(xo, yo, xi, yi, rw, seed + 3 + i, ra) : snake(xi, yi, xo, yo, rw, seed + 3 + i, ra);
    // the ridge presses the top of the socket down: eye and rim are cut along the ridge's centre line
    const [x1, y1, x2, y2] = side > 0 ? [xo, yo, xi, yi] : [xi, yi, xo, yo], ddx = x2 - x1, ddy = y2 - y1, LL = Math.hypot(ddx, ddy), nx = -ddy / LL, ny = ddx / LL;
    const cl = Array.from({ length: 13 }, (_, j) => {
      const t = j / 12, sn = Math.sin(Math.PI * t);
      return [x1 + ddx * t - nx * ra * sn, y1 + ddy * t - ny * ra * sn];
    });
    const rid = `${id}r${i}`;
    P.defs.push(`<clipPath id="${rid}"><path d="M${(x - k - 4).toFixed(2)} ${cl[0][1].toFixed(2)}L${cl.map((q) => q[0].toFixed(2) + ' ' + q[1].toFixed(2)).join('L')}L${(x + k + 4).toFixed(2)} ${cl[12][1].toFixed(2)}L${(x + k + 4).toFixed(2)} 30L${(x - k - 4).toFixed(2)} 30Z"/></clipPath>`);
    const ridge = `<g transform="translate(0 .75)" fill="#000" fill-opacity=".22">${rs}</g>` + P.piece(rs, st === 'err' ? mix(c, 0.55) : mix(c, 1.2));
    // Thinking's neutral frame: the ridge sits where Running's does
    const d0 = (BROW.run[i][0] * 0.8 + BROW.run[i][1] * 0.8 - (inner + outer) * m) * 0.5;
    const ridgeG = neutral ? `<g transform="translate(0 ${d0.toFixed(2)})">${ridge}</g>` : ridge;
    let inside = `<path d="${eyeD}" fill="${P.grad(WHITE)}"/>`;
    if (open) {
      // the squinting eye keeps its pupil just under the lid edge, so only a sliver of it peeks through
      const p = pr(), qy = st === 'think' && LID.think[i][0] > 0 ? (LID.think[i][0] * 2 - 1) * k - p * 0.6 : py;
      const cx = x + (neutral ? 0 : px), cy = ey + (neutral ? 0 : qy);
      inside += P.piece(P.lump(cx, cy, p, p, 0.05), INK) + `<circle cx="${cx - p * 0.38}" cy="${cy - p * 0.42}" r="${p * 0.36}" fill="#fff"/><circle cx="${cx + p * 0.4}" cy="${cy + p * 0.4}" r="${p * 0.16}" fill="#fff" fill-opacity=".85"/>`;
    }
    // the eyelid: covers the eye from the top down to a slanted edge, with a lit edge and a shadow cast on the eye
    const [cov, slant] = LID[st][i];
    if (cov > 0 && !neutral) {
      const yl = ey - k + cov * 2 * k + (cov >= 1 ? 1 : 0), rot = `rotate(${slant * side} ${x} ${yl})`;
      inside += `<g transform="${rot}"><rect x="${x - k - 2}" y="${yl}" width="${2 * k + 4}" height=".45" fill="#000" fill-opacity=".2"/><rect x="${x - k - 2}" y="${ey - k - 3}" width="${2 * k + 4}" height="${yl - (ey - k - 3)}" fill="${P.grad(rimC)}"/><rect x="${x - k - 2}" y="${yl - 0.35}" width="${2 * k + 4}" height=".35" fill="#fff" fill-opacity=".14"/></g>`;
    }
    // a blink: the lid shut over the whole eye
    if (open && F.blink) inside += `<rect x="${x - k - 1}" y="${ey - k - 0.5}" width="${2 * k + 2}" height="${2 * k + 1}" fill="${P.grad(rimC)}"/>`;
    // closed eyes: lashes on the shut lid, drooping when asleep, smiling when finished
    if (!open) inside += P.piece(crescent(x, ey + (st === 'done' ? 0.55 : 0.15) * k, k * 0.62, st === 'done'), mix(rimC, 0.45));
    out += `<g clip-path="url(#${rid})"><g clip-path="url(#${cid})">${inside}</g>`;
    // the socket rim over the edge of the eye
    out += P.piece(`<path fill-rule="evenodd" d="${lumpD(x, ey, k + 0.62, (k + 0.62) * 0.97, seed + 11 + i, 0.04)} ${eyeD}"/>`, rimC) + '</g>' + ridgeG;
  });
  const cheeks = st === 'done'
    ? `<ellipse cx="${12 - G.hw + 2.6}" cy="${G.cy + 2.4}" rx="1.5" ry=".75" fill="#FF5C8A" fill-opacity=".55"/><ellipse cx="${12 + G.hw - 2.6}" cy="${G.cy + 2.4}" rx="1.5" ry=".75" fill="#FF5C8A" fill-opacity=".55"/>`
    : '';
  return { eyes: out, cheeks };
};

// Asleep is greyed out: the board's saturate(.3) brightness(.87), baked into every colour.
const grey = (svg: string) =>
  svg.replace(/#([0-9a-fA-F]{6})\b/g, (_, h: string) => {
    const [r, g, b] = hex('#' + h), l = 0.2126 * r + 0.7152 * g + 0.0722 * b;
    return '#' + [r, g, b].map((v) => Math.max(0, Math.min(255, Math.round((l + 0.3 * (v - l)) * 0.87))).toString(16).padStart(2, '0')).join('');
  });

let uid = 0;

/** One bot's body as an SVG string (24 by 24 view box). The ground shadow is drawn by pip.tsx under the moving body. */
export function drawClay(K: Character, st: ClayState, F: Frame = {}): string {
  const c = K.color, seed = K.seed || 1, id = 'clay' + uid++, P = kit(id, seed), G = geo(K);
  const r = rng(seed), ph = [r() * 6.3, r() * 6.3, r() * 6.3, r() * 6.3];
  // the head: a hand-pressed lump, flattened where it sits on the table
  let d = '';
  const base = G.cy + G.hh * 0.88;
  for (let i = 0; i <= 60; i++) {
    const a = (i / 60) * Math.PI * 2, w = 1 + 0.045 * Math.sin(2 * a + ph[0]) + 0.03 * Math.sin(3 * a + ph[1]) + 0.016 * Math.sin(5 * a + ph[2]) + 0.007 * Math.sin(8 * a + ph[3]);
    const ca = Math.cos(a), sa = Math.sin(a), e = 2 / G.sq, sx = Math.sign(ca) * Math.abs(ca) ** e, sy = Math.sign(sa) * Math.abs(sa) ** e;
    let y = G.cy + sy * G.hh * w;
    if (y > base) y = base + (y - base) * 0.3;
    d += (i ? 'L' : 'M') + (12 + sx * G.hw * w * (1 + G.taper * sy)).toFixed(2) + ' ' + y.toFixed(2);
  }
  d += 'Z';
  // thumb dents: a shaded rim at the top left, a lit rim at the bottom right
  const dents = Array.from({ length: 3 }, () => {
    const x = 12 + (r() - 0.5) * G.hw * 1.3, y = G.cy + (r() - 0.35) * G.hh * 1.2, rx = 0.8 + r() * 0.7, ry = rx * (0.6 + r() * 0.3), a = (r() * 60 - 30).toFixed(0);
    return `<g transform="rotate(${a} ${x.toFixed(2)} ${y.toFixed(2)})"><ellipse cx="${(x - 0.2).toFixed(2)}" cy="${(y - 0.2).toFixed(2)}" rx="${rx.toFixed(2)}" ry="${ry.toFixed(2)}" fill="${P.soft('#000000', 0.2)}"/><ellipse cx="${(x + 0.25).toFixed(2)}" cy="${(y + 0.25).toFixed(2)}" rx="${(rx * 0.8).toFixed(2)}" ry="${(ry * 0.7).toFixed(2)}" fill="${P.soft('#ffffff', 0.16)}"/></g>`;
  }).join('');
  const shade = `<g clip-path="url(#${id}h)">${dents}` +
    `<ellipse cx="${12 + G.hw * 0.3}" cy="${G.cy + G.hh}" rx="${G.hw * 1.05}" ry="${G.hh * 0.55}" fill="${P.soft('#000000', 0.3)}"/>` +
    `<ellipse cx="${12 - G.hw * 0.38}" cy="${G.cy - G.hh * 0.62}" rx="${G.hw * 0.42}" ry="${G.hh * 0.2}" transform="rotate(-14 ${12 - G.hw * 0.38} ${G.cy - G.hh * 0.62})" fill="${P.soft('#ffffff', 0.3)}"/></g>`;
  P.defs.push(`<clipPath id="${id}h"><path d="${d}"/></clipPath>`);

  const f = face(st, P, c, G, id, F), X: Part = EXTRA[K.extra || 'none'];
  const ny = 1.6 + (G.cy - 13.6) + G.ndy, topDy = 16.4 - 2 * G.hh;
  // No noses (the user, 2026-12-03: "Clay, no noses"). A character still carries one, so dealing is unchanged, but it is not drawn.
  const body = (EARS[K.ears || 'none'] as Part).draw(P, c, G) + `<path d="${d}" fill="${P.grad(c)}"/>` + shade +
    `<g transform="translate(0 ${topDy.toFixed(2)})">${(TOP[K.top] as Part).draw(P, c, G)}</g>` + // hair and hats first: the eyes and ridges always sit on top
    f.cheeks + f.eyes + (X.over ? X.draw(P, c, G) : '') +
    `<g transform="translate(0 ${ny.toFixed(2)})">${X.over || X.late ? '' : X.draw(P, c, G)}</g>` + (X.late ? X.draw(P, c, G) : '');
  const svg = `<svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><defs>${P.defs.join('')}</defs>${body}</svg>`;
  return st === 'idle' ? grey(svg) : svg;
}

/** A clay Z for a sleeping bot, in a 3 by 3 view box. */
export function drawZ(): string {
  const P = kit('clayz' + uid++, 1);
  const z = P.piece(roll(0.1, 0.1, 2.8, 0.1, 0.95) + roll(2.65, 0.2, 0.25, 2.85, 0.95) + roll(0.1, 2.95, 2.8, 2.95, 0.95), WHITE);
  return grey(`<svg viewBox="-.5 -.5 4 4" xmlns="http://www.w3.org/2000/svg"><defs>${P.defs.join('')}</defs>${z}</svg>`);
}

/** Where a bot's Zs start, as fractions of its box. */
export function zAnchor(K: Character) {
  const G = geo(K);
  return { x: (12 + G.hw * 0.5) / 24, y: (G.cy - G.hh * 0.85) / 24 };
}

/** How wide a bot's ground shadow is, as a fraction of its box. */
export function shadowWidth(K: Character) {
  return ((geo(K).hw - 0.6) * 2) / 24;
}

/** A new session's character: a colour and a hairdo no running bot has; random other parts, hair colour and proportions. */
export function assignCharacter(running: Character[], seed: number): Character {
  const r = rng(seed), pick = <T,>(arr: T[]) => arr[Math.floor(r() * arr.length)];
  const usedC = new Set(running.map((k) => k.color)), usedT = new Set(running.map((k) => k.top));
  const color = pick(COLORS.filter((c) => !usedC.has(c))) || pick(COLORS);
  const tops = (Object.keys(TOP) as TopId[]).filter((t) => !usedT.has(t));
  return {
    color,
    top: pick(tops.length ? tops : (Object.keys(TOP) as TopId[])),
    nose: pick(Object.keys(NOSE) as NoseId[]),
    // most bots are plain: no extra about 60% of the time, no ears about half the time
    ears: r() < 0.5 ? 'none' : pick<EarsId>(['round', 'pointy']),
    extra: r() < 0.6 ? 'none' : pick<ExtraId>(['moustache', 'freckles', 'specs', 'monocle', 'bow']),
    hair: hairFor(color, r),
    seed,
  };
}
