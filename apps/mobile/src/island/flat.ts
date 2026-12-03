// Deck's session bots (A-11) in the flat style: the same characters as the clay bots, drawn as flat shapes.
// A port of design/brand/flat.js, the design source. Keep the two in step: change the board first,
// then bring the change here.
//
// The body comes from the flat pips of the L app-icon sketch (the user, 2026-12-03: "redesign pips to look
// like the first one", as a swap for later while clay stays the main look): one rounded block in its body
// colour with a soft top-to-bottom shade and a ground shadow, its hair or hat as a plain shape fitted to the
// head. Each block is pressed a little out of true, as the clay heads are (the user, 2026-12-03: "even the 2d
// pips should have maintained some of the irregularity in their shapes"), so no two bots have quite the same
// outline. The eyes are the clay bots' eyes (the user, 2026-12-03: "Eyes imo should be kept from og"): each sits
// in a socket rim of darker body colour, with an eyelid in the rim colour and a ridge of lighter body colour
// above it, and the same lids, ridges and pupils say the same states. They are drawn in flat colour, with
// clean outlines instead of lumps. Cheeks show only when Finished, as on the clay bots. Noses and extras
// (moustache, freckles, specs, monocle, bow tie) are left out: in this style a bot is told apart by its
// colour, its hair or hat, and its ears when it has them.
//
// It takes the same characters and states as clay.ts and exports the same calls, so bots.ts can swap the two.

/* eslint-disable no-bitwise */

import type { Character, ClayState, Frame } from './clay';

const INK = '#1b1a1d', WHITE = '#f6f3ec';
const hex = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const mix = (h: string, k: number) => '#' + hex(h).map((v) => Math.min(255, Math.round(v * k)).toString(16).padStart(2, '0')).join('');
const f = (n: number) => n.toFixed(2);
const rng = (s: number) => () => {
  s |= 0;
  s = (s + 0x6d2b79f5) | 0;
  let t = Math.imul(s ^ (s >>> 15), 1 | s);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

// Asleep is greyed out, the same as the clay bots: saturate(.3) brightness(.87), baked into every colour.
const grey = (svg: string) =>
  svg.replace(/#([0-9a-fA-F]{6})\b/g, (_, h: string) => {
    const [r, g, b] = hex('#' + h), l = 0.2126 * r + 0.7152 * g + 0.0722 * b;
    return '#' + [r, g, b].map((v) => Math.max(0, Math.min(255, Math.round((l + 0.3 * (v - l)) * 0.87))).toString(16).padStart(2, '0')).join('');
  });

// The block, in the 24 by 24 view box: sitting on the ground at 21.8, centred.
const W = 17.6, H = W * 0.92, X0 = 12 - W / 2, Y0 = 21.8 - H, CX = 12;
/** A block outline, grown by e on every side, and its left and right edges at a given height. */
type Block = ((e: number) => string) & { edges: (yy: number, e: number) => [number, number] };
/**
 * The block's outline for one bot: a rounded squarish blob pressed a little out of true, the way the clay heads
 * are. Its seed sets how square it is, whether it narrows at the top or the bottom, and a slow wobble round the
 * edge (the clay head's wobble). It is flattened where it sits on the ground, and always fills the same box, so
 * the eyes, hats and hair sit in the same place on every bot.
 */
const blockFor = (seed: number): Block => {
  const r = rng(seed * 7 + 3), ph = [r() * 6.3, r() * 6.3, r() * 6.3, r() * 6.3];
  const n = 2.05 + r() * 0.45, taper = (r() - 0.5) * 0.16, cy = Y0 + H / 2;
  const pts = (e: number) => {
    const base = Y0 + H + e - 0.9, out: [number, number][] = [];
    for (let i = 0; i < 72; i++) {
      const a = (i / 72) * Math.PI * 2, ca = Math.cos(a), sa = Math.sin(a);
      const wob = 1 + 0.045 * Math.sin(2 * a + ph[0]) + 0.03 * Math.sin(3 * a + ph[1]) + 0.016 * Math.sin(5 * a + ph[2]) + 0.007 * Math.sin(8 * a + ph[3]);
      const sx = Math.sign(ca) * Math.abs(ca) ** (2 / n), sy = Math.sign(sa) * Math.abs(sa) ** (2 / n);
      let yy = cy + sy * (H / 2 + e) * wob;
      if (yy > base) yy = base + (yy - base) * 0.3;
      out.push([CX + sx * (W / 2 + e) * wob * (1 + taper * sy), yy]);
    }
    return out;
  };
  const B = ((e: number) => pts(e).map(([px, py], i) => (i ? 'L' : 'M') + f(px) + ' ' + f(py)).join('') + 'Z') as Block;
  B.edges = (yy, e) => {
    const p = pts(e), xs: number[] = [];
    p.forEach(([x1, y1], i) => {
      const [x2, y2] = p[(i + 1) % p.length];
      if ((y1 - yy) * (y2 - yy) <= 0 && y1 !== y2) xs.push(x1 + ((yy - y1) / (y2 - y1)) * (x2 - x1));
    });
    return [Math.min(...xs), Math.max(...xs)];
  };
  return B;
};

// The eyes: the clay bots' geometry, one fixed set for every bot.
const ER = 3.15, EG = 3.5, EY = Y0 + H * 0.45, EXS = [CX - EG, CX + EG];

type PartDraw = (c: string, hair: string, id: string, defs: string[], B: Block) => { behind?: string; over?: string };

/** A cover for the top of the head: the block a little larger, cut off below by a path. Hats and hair that fit. */
const cover = (id: string, defs: string[], B: Block, name: string, clip: string, fill: string, e = 0.55) => {
  defs.push(`<clipPath id="${id}${name}"><path d="${clip}"/></clipPath>`);
  return `<path d="${B(e)}" fill="${fill}" clip-path="url(#${id}${name})"/>`;
};

// Hair and hats, as plain shapes. "behind" sits behind the block, "over" on top of it (the eyes go over both).
const w = W, x = X0, y = Y0, cx = CX;
const TOP: Record<Character['top'], PartDraw> = {
  mohawk: (c, hair) => ({
    behind: `<path d="M${f(cx - w * 0.24)} ${f(y + w * 0.06)}L${f(cx - w * 0.16)} ${f(y - w * 0.2)}L${f(cx - w * 0.06)} ${f(y - w * 0.04)}L${f(cx + w * 0.03)} ${f(y - w * 0.26)}L${f(cx + w * 0.11)} ${f(y - w * 0.04)}L${f(cx + w * 0.2)} ${f(y - w * 0.18)}L${f(cx + w * 0.26)} ${f(y + w * 0.06)}Z" fill="${hair}"/>`,
  }),
  sprout: () => ({
    behind:
      `<path d="M${f(cx)} ${f(y + w * 0.04)}L${f(cx)} ${f(y - w * 0.12)}" stroke="#3FBF5A" stroke-width="${f(w * 0.05)}" stroke-linecap="round"/>` +
      `<ellipse cx="${f(cx - w * 0.1)}" cy="${f(y - w * 0.14)}" rx="${f(w * 0.11)}" ry="${f(w * 0.05)}" transform="rotate(-20 ${f(cx - w * 0.1)} ${f(y - w * 0.14)})" fill="#3FBF5A"/>` +
      `<ellipse cx="${f(cx + w * 0.12)}" cy="${f(y - w * 0.17)}" rx="${f(w * 0.13)}" ry="${f(w * 0.055)}" transform="rotate(-25 ${f(cx + w * 0.12)} ${f(y - w * 0.17)})" fill="#3FBF5A"/>`,
  }),
  antenna: () => ({
    behind:
      `<path d="M${f(cx)} ${f(y + w * 0.04)}L${f(cx)} ${f(y - w * 0.14)}" stroke="#8E9096" stroke-width="${f(w * 0.035)}" stroke-linecap="round"/>` +
      `<circle cx="${f(cx)}" cy="${f(y - w * 0.17)}" r="${f(w * 0.07)}" fill="#FF3D9A"/>`,
  }),
  tuft: (c, hair) => ({
    behind: `<path d="M${f(cx - w * 0.07)} ${f(y + w * 0.04)}Q${f(cx - w * 0.09)} ${f(y - w * 0.14)} ${f(cx + w * 0.06)} ${f(y - w * 0.21)}Q${f(cx + w * 0.01)} ${f(y - w * 0.08)} ${f(cx + w * 0.09)} ${f(y + w * 0.04)}Z" fill="${hair}"/>`,
  }),
  bun: (c, hair) => ({ behind: `<circle cx="${f(cx)}" cy="${f(y - w * 0.1)}" r="${f(w * 0.14)}" fill="${hair}"/>` }),
  // a beanie pulled down over the top of the head, its crown rising above it, with a rolled band that follows the
  // head's sides, and a pompom
  beanie: (c, hair, id, defs, B) => {
    const yb = Y0 + H * 0.27, [l, rt] = B.edges(yb, 0.3);
    return {
      over:
        `<circle cx="${f(cx)}" cy="${f(Y0 - 2.1)}" r="1.45" fill="${WHITE}"/>` +
        `<path d="M${f(l)} ${f(yb)}C${f(l)} ${f(Y0 - 2.4)} ${f(rt)} ${f(Y0 - 2.4)} ${f(rt)} ${f(yb)}Z" fill="#5b63a8"/>` +
        `<rect x="${f(l - 0.25)}" y="${f(yb - 1.05)}" width="${f(rt - l + 0.5)}" height="2.1" rx="1.05" fill="#454c8c"/>`,
    };
  },
  // a bowl cut: hair over the top of the head, cut straight across the forehead, and down the sides past the temples
  bowl: (c, hair, id, defs, B) => {
    const yf = Y0 + H * 0.24, ys = Y0 + H * 0.5, xl = X0 + 1.5, xr = X0 + W - 1.5, r = 1.2;
    return {
      over: cover(id, defs, B, 'bw', `M0 0H24V${f(ys)}H${f(xr + r)}Q${f(xr)} ${f(ys)} ${f(xr)} ${f(ys - r)}V${f(yf + r)}Q${f(xr)} ${f(yf)} ${f(xr - r)} ${f(yf)}H${f(xl + r)}Q${f(xl)} ${f(yf)} ${f(xl)} ${f(yf + r)}V${f(ys - r)}Q${f(xl)} ${f(ys)} ${f(xl - r)} ${f(ys)}H0Z`, hair, 0.5),
    };
  },
  // a cap fitted to the head, its peak out to one side
  cap: (c, hair, id, defs, B) => {
    const yb = Y0 + H * 0.25;
    return {
      over:
        `<rect x="${f(cx)}" y="${f(yb - 1.0)}" width="${f(W / 2 + 3.4)}" height="1.7" rx=".85" fill="#c9443a"/>` +
        cover(id, defs, B, 'cp', `M0 0H24V${f(yb)}H0Z`, '#e8574a') +
        `<circle cx="${f(cx)}" cy="${f(Y0 - 0.45)}" r=".8" fill="#c9443a"/>`,
    };
  },
  horns: () => ({
    behind: [-1, 1]
      .map((s) => `<path d="M${f(cx + s * w * 0.1)} ${f(y + w * 0.06)}Q${f(cx + s * w * 0.18)} ${f(y - w * 0.1)} ${f(cx + s * w * 0.3)} ${f(y - w * 0.18)}Q${f(cx + s * w * 0.32)} ${f(y - w * 0.04)} ${f(cx + s * w * 0.24)} ${f(y + w * 0.1)}Z" fill="#EFE4CF"/>`)
      .join(''),
  }),
};

// Ears sit behind the block, in its own colour.
const EARS: Record<Character['ears'], PartDraw> = {
  none: () => ({}),
  round: (c) => ({ behind: [-1, 1].map((s) => `<circle cx="${f(cx + s * w * 0.47)}" cy="${f(y + w * 0.3)}" r="${f(w * 0.14)}" fill="${mix(c, 0.92)}"/>`).join('') }),
  pointy: (c) => ({
    behind: `<path d="M${f(x + w * 0.06)} ${f(y + w * 0.28)}L${f(x - w * 0.06)} ${f(y - w * 0.08)}L${f(x + w * 0.32)} ${f(y + w * 0.08)}ZM${f(x + w * 0.94)} ${f(y + w * 0.28)}L${f(x + w * 1.06)} ${f(y - w * 0.08)}L${f(x + w * 0.68)} ${f(y + w * 0.08)}Z" fill="${c}" stroke="${c}" stroke-width="${f(w * 0.06)}" stroke-linejoin="round"/>`,
  }),
};

// The clay bots' state tables (clay.ts): brow ridges [inner, outer] offsets per eye, where the eyes look,
// and the lids [cover from the top, 0 open to 1 shut; slant in degrees, positive drops the inner end].
const BROW: Record<ClayState, [number, number][]> = {
  idle: [[0.45, 0.6], [0.45, 0.6]],
  think: [[0.35, 0.45], [-1.6, -1.0]],
  run: [[0.1, 0.15], [0.1, 0.15]],
  wait: [[-0.35, -0.15], [-0.35, -0.15]],
  done: [[-0.3, -0.1], [-0.3, -0.1]],
  err: [[-1.75, -0.55], [-1.75, -0.55]],
};
const LOOK: Partial<Record<ClayState, [number, number]>> = { think: [1.0, -1.05], run: [-0.3, 0.95], wait: [0, 0], err: [0, 0.75] };
const LID: Record<ClayState, [number, number][]> = {
  idle: [[1, 0], [1, 0]],
  think: [[0.55, 14], [0, 0]],
  run: [[0.48, 0], [0.48, 0]],
  wait: [[0, 0], [0, 0]],
  done: [[1, 0], [1, 0]],
  err: [[0.3, -16], [0.3, -16]],
};

// A brow ridge: a roll thick in the middle, tapering to blunt ends, slightly arched (clay.ts's snake, kept smooth).
const ridgePath = (x1: number, y1: number, x2: number, y2: number, Wd: number, seed: number, arch: number) => {
  const r = rng(seed), ph = r() * 6.3, dx = x2 - x1, dy = y2 - y1, L = Math.hypot(dx, dy), ux = dx / L, uy = dy / L, nx = -uy, ny = ux;
  const top: number[][] = [], bot: number[][] = [], N = 14;
  for (let i = 0; i <= N; i++) {
    const t = i / N, wd = Wd * (0.42 + 0.58 * Math.pow(Math.sin(Math.PI * (0.06 + 0.88 * t)), 0.7)) * (1 + 0.06 * Math.sin(t * 7 + ph));
    const bx = x1 + dx * t - nx * arch * Math.sin(Math.PI * t), by = y1 + dy * t - ny * arch * Math.sin(Math.PI * t);
    top.push([bx - (nx * wd) / 2, by - (ny * wd) / 2]);
    bot.push([bx + (nx * wd) / 2, by + (ny * wd) / 2]);
    if (i === 0) top.unshift([bx - ux * wd * 0.5, by - uy * wd * 0.5]);
    if (i === N) top.push([bx + ux * wd * 0.5, by + uy * wd * 0.5]);
  }
  return `<path d="M${top.concat(bot.reverse()).map((p) => f(p[0]) + ' ' + f(p[1])).join('L')}Z"/>`;
};
// closed eyes: a curved roll, drooping (asleep) or smiling (finished)
const crescent = (x: number, yy: number, wd: number, up: boolean) => {
  const t = 0.55, k = up ? -1 : 1;
  return `<path d="M${f(x - wd)} ${f(yy)}q${f(wd)} ${f(k * wd * 0.95)} ${f(wd * 2)} 0q-.15 ${f(-k * t)} ${f(-t * 0.6)} ${f(-k * t * 0.5)}q${f(-wd + t * 0.6)} ${f(k * wd * 0.62)} ${f(-wd * 2 + t * 1.2)} 0q-.45 ${f(k * t * 0.5)} ${f(-t * 0.6)} ${f(k * t * 0.5)}z"/>`;
};
const circleD = (x: number, yy: number, r: number) => `M${f(x - r)} ${f(yy)}a${f(r)} ${f(r)} 0 1 0 ${f(2 * r)} 0a${f(r)} ${f(r)} 0 1 0 ${f(-2 * r)} 0z`;

/** The clay bots' eyes, in flat colour: socket rims, lids, brow ridges and pupils by state. */
function eyes(st: ClayState, c: string, seed: number, id: string, defs: string[], F: Frame) {
  const u = ER / 2.95, big = st === 'wait' ? 1.1 : 1, neutral = st === 'think' && !!F.neutral;
  const open = st !== 'idle' && st !== 'done', rimC = mix(c, 0.64);
  const [lx, ly] = LOOK[st] || [0, 0], px = lx * u, py = ly * u;
  const pr = st === 'wait' ? ER * 0.9 * 1.1 * 0.58 : ER * 0.9 * 0.46;
  let out = '';
  EXS.forEach((ex, i) => {
    const k = ER * 0.9 * big * (st === 'think' && i ? 1.12 : 1), side = i ? -1 : 1, eyeD = circleD(ex, EY, k), cid = `${id}e${i}`;
    defs.push(`<clipPath id="${cid}"><path d="${eyeD}"/></clipPath>`);
    // the brow ridge over the socket, tilted by the state
    const rr = k + 0.62, hw = 0.8 * rr, sag = rr * (1 - Math.sqrt(1 - 0.64)), y0 = EY - rr * 0.6 - 0.15, [inner, outer] = BROW[st][i];
    const m = st === 'think' ? 1.15 : st === 'err' ? 1.1 : 0.8, xo = ex - side * hw, xi = ex + side * hw, yo = y0 + outer * m, yi = y0 + inner * m;
    const rw = st === 'err' ? 2.7 : 1.9, ra = st === 'err' ? -sag * 0.7 : sag;
    const [x1, y1, x2, y2] = side > 0 ? [xo, yo, xi, yi] : [xi, yi, xo, yo];
    const rs = ridgePath(x1, y1, x2, y2, rw, seed + 3 + i, ra);
    // the ridge presses the top of the socket: eye and rim are cut along the ridge's centre line
    const ddx = x2 - x1, ddy = y2 - y1, LL = Math.hypot(ddx, ddy), nx = -ddy / LL, ny = ddx / LL;
    const cl = Array.from({ length: 13 }, (_, j) => {
      const t = j / 12, sn = Math.sin(Math.PI * t);
      return [x1 + ddx * t - nx * ra * sn, y1 + ddy * t - ny * ra * sn];
    });
    const rid = `${id}r${i}`;
    defs.push(`<clipPath id="${rid}"><path d="M${f(ex - k - 4)} ${f(cl[0][1])}L${cl.map((q) => f(q[0]) + ' ' + f(q[1])).join('L')}L${f(ex + k + 4)} ${f(cl[12][1])}L${f(ex + k + 4)} 30L${f(ex - k - 4)} 30Z"/></clipPath>`);
    const ridge = `<g transform="translate(0 .7)" fill="#000000" fill-opacity=".16">${rs}</g><g fill="${st === 'err' ? mix(c, 0.55) : mix(c, 1.2)}">${rs}</g>`;
    const d0 = (BROW.run[i][0] * 0.8 + BROW.run[i][1] * 0.8 - (inner + outer) * m) * 0.5;
    const ridgeG = neutral ? `<g transform="translate(0 ${f(d0)})">${ridge}</g>` : ridge;
    let inside = `<path d="${eyeD}" fill="${WHITE}"/>`;
    if (open) {
      // the squinting eye keeps its pupil just under the lid edge, so only a sliver shows
      const qy = st === 'think' && LID.think[i][0] > 0 ? (LID.think[i][0] * 2 - 1) * k - pr * 0.6 : py;
      const pcx = ex + (neutral ? 0 : px), pcy = EY + (neutral ? 0 : qy);
      inside += `<circle cx="${f(pcx)}" cy="${f(pcy)}" r="${f(pr)}" fill="${INK}"/><circle cx="${f(pcx - pr * 0.38)}" cy="${f(pcy - pr * 0.42)}" r="${f(pr * 0.36)}" fill="#ffffff"/><circle cx="${f(pcx + pr * 0.4)}" cy="${f(pcy + pr * 0.4)}" r="${f(pr * 0.16)}" fill="#ffffff" fill-opacity=".85"/>`;
    }
    // the lid: covers the eye from the top down to a slanted edge
    const [cov, slant] = LID[st][i];
    if (cov > 0 && open && !neutral) {
      const yl = EY - k + cov * 2 * k, rot = `rotate(${f(slant * side)} ${f(ex)} ${f(yl)})`;
      inside += `<g transform="${rot}"><rect x="${f(ex - k - 2)}" y="${f(yl)}" width="${f(2 * k + 4)}" height=".4" fill="#000000" fill-opacity=".14"/><rect x="${f(ex - k - 2)}" y="${f(EY - k - 3)}" width="${f(2 * k + 4)}" height="${f(yl - (EY - k - 3))}" fill="${rimC}"/></g>`;
    }
    // a blink: the lid shut over the whole eye; closed eyes: the lid shut with a curved lash line on it
    if (open && F.blink) inside += `<rect x="${f(ex - k - 1)}" y="${f(EY - k - 0.5)}" width="${f(2 * k + 2)}" height="${f(2 * k + 1)}" fill="${rimC}"/>`;
    if (!open) inside += `<rect x="${f(ex - k - 1)}" y="${f(EY - k - 0.5)}" width="${f(2 * k + 2)}" height="${f(2 * k + 1)}" fill="${rimC}"/><g fill="${mix(rimC, 0.45)}">${crescent(ex, EY + (st === 'done' ? 0.55 : 0.15) * k, k * 0.62, st === 'done')}</g>`;
    out += `<g clip-path="url(#${rid})"><g clip-path="url(#${cid})">${inside}</g>`;
    out += `<path fill-rule="evenodd" d="${circleD(ex, EY, k + 0.62)}${eyeD}" fill="${rimC}"/></g>` + ridgeG;
  });
  return out;
}

let uid = 0;

/** One bot's body as an SVG string (24 by 24 view box). The ground shadow is drawn by pip.tsx under the moving body. */
export function drawFlat(K: Character, st: ClayState, F: Frame = {}): string {
  const c = K.color, hair = K.hair || INK, id = 'flat' + uid++, defs: string[] = [], B = blockFor(K.seed || 1);
  const top = TOP[K.top](c, hair, id, defs, B), ears = EARS[K.ears || 'none'](c, hair, id, defs, B);
  defs.push(`<linearGradient id="${id}s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff" stop-opacity=".18"/><stop offset=".55" stop-color="#ffffff" stop-opacity="0"/><stop offset="1" stop-color="#000000" stop-opacity=".12"/></linearGradient>`);
  const cheeks = st === 'done' ? [-1, 1].map((s) => `<ellipse cx="${f(CX + s * (W / 2 - 2.6))}" cy="${f(EY + ER + 1.6)}" rx="1.5" ry=".75" fill="#FF5C8A" fill-opacity=".55"/>`).join('') : '';
  const body = (ears.behind || '') + (top.behind || '') + `<path d="${B(0)}" fill="${c}"/><path d="${B(0)}" fill="url(#${id}s)"/>` + (top.over || '') + cheeks + eyes(st, c, (K.seed || 1) * 31, id, defs, F);
  const svg = `<svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><defs>${defs.join('')}</defs>${body}</svg>`;
  return st === 'idle' ? grey(svg) : svg;
}

/** A flat Z for a sleeping bot, in the same box as the clay one. */
export function drawZ(): string {
  return grey(`<svg viewBox="-.5 -.5 4 4" xmlns="http://www.w3.org/2000/svg"><path d="M.25 .3H2.75L.25 2.7H2.75" fill="none" stroke="${WHITE}" stroke-width=".75" stroke-linecap="round" stroke-linejoin="round"/></svg>`);
}

/** Where a bot's Zs start, as fractions of its box. */
export function zAnchor(_K: Character) {
  return { x: (CX + W * 0.28) / 24, y: (Y0 + 0.6) / 24 };
}

/** How wide a bot's ground shadow is, as a fraction of its box. */
export function shadowWidth(_K: Character) {
  return (W * 0.76) / 24;
}
