// Deck's session bots (A-11) in the flat style: the same characters as clay.js, drawn as flat shapes.
// The design source for apps/mobile/src/island/flat.ts. Board: design/brand/flat-bots.html.
//
// The style comes from the flat pips of the L app-icon sketch (the user, 2026-12-03: "redesign pips to look
// like the first one", as a swap for later while clay stays the main look). Each bot is one rounded block in
// its body colour with a soft top-to-bottom shade, a ground shadow, ink pill eyes, light cheeks, and its hair
// or hat as a plain shape. Noses and extras are left out: a bot is told apart by its colour, its hair or hat,
// and its ears. It takes the same characters (from Clay.assign) and states as clay.js.
//
// It draws stills only: the app moves them (pip.tsx), as it does the clay bots.
(() => {
  const INK = '#1b1a1d', WHITE = '#f6f3ec';
  const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const mix = (h, k) => '#' + hex(h).map((v) => Math.min(255, Math.round(v * k)).toString(16).padStart(2, '0')).join('');
  const f = (n) => n.toFixed(2);
  // Asleep is greyed out, the same as the clay bots: saturate(.3) brightness(.87), baked into every colour.
  const grey = (svg) => svg.replace(/#([0-9a-fA-F]{6})\b/g, (_, h) => {
      const [r, g, b] = hex('#' + h), l = 0.2126 * r + 0.7152 * g + 0.0722 * b;
      return '#' + [r, g, b].map((v) => Math.max(0, Math.min(255, Math.round((l + 0.3 * (v - l)) * 0.87))).toString(16).padStart(2, '0')).join('');
  });
  // The block, in the 24 by 24 view box: sitting on the ground at 21.8, centred.
  const W = 17.6, H = W * 0.92, X0 = 12 - W / 2, Y0 = 21.8 - H, RX = W * 0.42, CX = 12;
  // Eyes: two ink pills.
  const EX = W * 0.17, EY = Y0 + H * 0.48, EW = W * 0.13, EH = W * 0.17;
  // Hair and hats, as plain shapes. "behind" sits behind the block, "over" on top of it.
  const w = W, x = X0, y = Y0, cx = CX;
  const TOP = {
      mohawk: (c, hair) => ({
          behind: `<path d="M${f(cx - w * 0.24)} ${f(y + w * 0.06)}L${f(cx - w * 0.16)} ${f(y - w * 0.2)}L${f(cx - w * 0.06)} ${f(y - w * 0.04)}L${f(cx + w * 0.03)} ${f(y - w * 0.26)}L${f(cx + w * 0.11)} ${f(y - w * 0.04)}L${f(cx + w * 0.2)} ${f(y - w * 0.18)}L${f(cx + w * 0.26)} ${f(y + w * 0.06)}Z" fill="${hair}"/>`,
      }),
      sprout: () => ({
          behind: `<path d="M${f(cx)} ${f(y + w * 0.04)}L${f(cx)} ${f(y - w * 0.12)}" stroke="#3FBF5A" stroke-width="${f(w * 0.05)}" stroke-linecap="round"/>` +
              `<ellipse cx="${f(cx - w * 0.1)}" cy="${f(y - w * 0.14)}" rx="${f(w * 0.11)}" ry="${f(w * 0.05)}" transform="rotate(-20 ${f(cx - w * 0.1)} ${f(y - w * 0.14)})" fill="#3FBF5A"/>` +
              `<ellipse cx="${f(cx + w * 0.12)}" cy="${f(y - w * 0.17)}" rx="${f(w * 0.13)}" ry="${f(w * 0.055)}" transform="rotate(-25 ${f(cx + w * 0.12)} ${f(y - w * 0.17)})" fill="#3FBF5A"/>`,
      }),
      antenna: () => ({
          behind: `<path d="M${f(cx)} ${f(y + w * 0.04)}L${f(cx)} ${f(y - w * 0.14)}" stroke="#8E9096" stroke-width="${f(w * 0.035)}" stroke-linecap="round"/>` +
              `<circle cx="${f(cx)}" cy="${f(y - w * 0.17)}" r="${f(w * 0.07)}" fill="#FF3D9A"/>`,
      }),
      tuft: (c, hair) => ({
          behind: `<path d="M${f(cx - w * 0.07)} ${f(y + w * 0.04)}Q${f(cx - w * 0.09)} ${f(y - w * 0.14)} ${f(cx + w * 0.06)} ${f(y - w * 0.21)}Q${f(cx + w * 0.01)} ${f(y - w * 0.08)} ${f(cx + w * 0.09)} ${f(y + w * 0.04)}Z" fill="${hair}"/>`,
      }),
      bun: (c, hair) => ({ behind: `<circle cx="${f(cx)}" cy="${f(y - w * 0.1)}" r="${f(w * 0.14)}" fill="${hair}"/>` }),
      beanie: () => ({
          over: `<path d="M${f(x + w * 0.08)} ${f(y + w * 0.3)}Q${f(x + w * 0.1)} ${f(y - w * 0.06)} ${f(cx)} ${f(y - w * 0.06)}Q${f(x + w * 0.9)} ${f(y - w * 0.06)} ${f(x + w * 0.92)} ${f(y + w * 0.3)}Z" fill="#4E4AA8"/>` +
              `<circle cx="${f(cx)}" cy="${f(y - w * 0.07)}" r="${f(w * 0.08)}" fill="${WHITE}"/>`,
      }),
      bowl: (c, hair) => ({
          over: `<path d="M${f(x + w * 0.06)} ${f(y + w * 0.34)}Q${f(x + w * 0.1)} ${f(y - w * 0.02)} ${f(cx)} ${f(y)}Q${f(x + w * 0.92)} ${f(y)} ${f(x + w * 0.96)} ${f(y + w * 0.3)}Q${f(cx)} ${f(y + w * 0.1)} ${f(x + w * 0.06)} ${f(y + w * 0.34)}Z" fill="${hair}"/>`,
      }),
      cap: () => ({
          over: `<path d="M${f(x + w * 0.1)} ${f(y + w * 0.28)}Q${f(x + w * 0.12)} ${f(y - w * 0.05)} ${f(cx)} ${f(y - w * 0.05)}Q${f(x + w * 0.88)} ${f(y - w * 0.05)} ${f(x + w * 0.9)} ${f(y + w * 0.28)}Z" fill="#E8574A"/>` +
              `<rect x="${f(cx)}" y="${f(y + w * 0.24)}" width="${f(w * 0.6)}" height="${f(w * 0.075)}" rx="${f(w * 0.0375)}" fill="#C9443A"/>` +
              `<circle cx="${f(cx)}" cy="${f(y - w * 0.05)}" r="${f(w * 0.04)}" fill="#C9443A"/>`,
      }),
      horns: () => ({
          behind: [-1, 1]
              .map((s) => `<path d="M${f(cx + s * w * 0.1)} ${f(y + w * 0.06)}Q${f(cx + s * w * 0.18)} ${f(y - w * 0.1)} ${f(cx + s * w * 0.3)} ${f(y - w * 0.18)}Q${f(cx + s * w * 0.32)} ${f(y - w * 0.04)} ${f(cx + s * w * 0.24)} ${f(y + w * 0.1)}Z" fill="#EFE4CF"/>`)
              .join(''),
      }),
  };
  // Ears sit behind the block, in its own colour.
  const EARS = {
      none: () => ({}),
      round: (c) => ({ behind: [-1, 1].map((s) => `<circle cx="${f(cx + s * w * 0.47)}" cy="${f(y + w * 0.3)}" r="${f(w * 0.14)}" fill="${mix(c, 0.92)}"/>`).join('') }),
      pointy: (c) => ({
          behind: `<path d="M${f(x + w * 0.06)} ${f(y + w * 0.28)}L${f(x - w * 0.06)} ${f(y - w * 0.08)}L${f(x + w * 0.32)} ${f(y + w * 0.08)}ZM${f(x + w * 0.94)} ${f(y + w * 0.28)}L${f(x + w * 1.06)} ${f(y - w * 0.08)}L${f(x + w * 0.68)} ${f(y + w * 0.08)}Z" fill="${c}" stroke="${c}" stroke-width="${f(w * 0.06)}" stroke-linejoin="round"/>`,
      }),
  };
  // The eyes say the state, as on the clay bots, with plain shapes only.
  // LOOK: where both eyes look, in view-box units. LID: per eye [how far the lid covers it from the top, 0 open to 1 shut;
  // its slant in degrees, positive drops the inner end]. Over the eye the lid is simply the eye cut off, with no line.
  const LOOK = { think: [0.6, -0.6], run: [-0.15, 0.5], err: [0, 0.45] };
  const LID = {
      think: [[0.55, 14], [0, 0]],
      run: [[0.45, 0], [0.45, 0]],
      err: [[0.3, -16], [0.3, -16]],
  };
  let uid = 0;
  /** One bot's body as an SVG string (24 by 24 view box). The ground shadow is drawn by pip.tsx under the moving body. */
  function drawFlat(K, st, F = {}) {
      const c = K.color, hair = K.hair || INK, id = 'flat' + uid++, defs = [];
      const top = TOP[K.top](c, hair), ears = EARS[K.ears || 'none'](c, hair);
      const block = `x="${f(X0)}" y="${f(Y0)}" width="${f(W)}" height="${f(H)}" rx="${f(RX)}"`;
      defs.push(`<linearGradient id="${id}s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff" stop-opacity=".18"/><stop offset=".55" stop-color="#ffffff" stop-opacity="0"/><stop offset="1" stop-color="#000000" stop-opacity=".12"/></linearGradient>`);
      const neutral = st === 'think' && !!F.neutral, open = st !== 'idle' && st !== 'done';
      const [lx, ly] = neutral ? [0, 0] : LOOK[st] || [0, 0];
      const browC = mix(c, 0.55);
      let eyes = '';
      [-1, 1].forEach((s, i) => {
          const ex = CX + s * EX + lx, ey = EY + ly, inner = -s; // the inner side of each eye points at the middle
          if (!open) {
              // closed: drooping when asleep, smiling when finished
              const d = st === 'done' ? `M${f(ex - 1.15)} ${f(ey + 0.45)}Q${f(ex)} ${f(ey - 1.35)} ${f(ex + 1.15)} ${f(ey + 0.45)}` : `M${f(ex - 1.15)} ${f(ey)}Q${f(ex)} ${f(ey + 1.15)} ${f(ex + 1.15)} ${f(ey)}`;
              eyes += `<path d="${d}" fill="none" stroke="${INK}" stroke-width=".8" stroke-linecap="round"/>`;
              return;
          }
          if (F.blink) {
              // a blink: the pill closes to a short bar
              eyes += `<rect x="${f(ex - 1.2)}" y="${f(ey + 0.1)}" width="2.4" height=".7" rx=".35" fill="${INK}"/>`;
              return;
          }
          const big = st === 'wait' ? 1.15 : st === 'think' && i === 1 && !neutral ? 1.08 : 1;
          const ew = EW * (st === 'wait' ? 1.1 : 1), eh = EH * big, t0 = ey - eh / 2;
          const pill = `<rect x="${f(ex - ew / 2)}" y="${f(t0)}" width="${f(ew)}" height="${f(eh)}" rx="${f(ew / 2)}" fill="${INK}"/>`;
          const [cov, slant] = (!neutral && LID[st]?.[i]) || [0, 0];
          if (cov > 0) {
              // the lid: cut the eye off along a line, slanted toward the middle
              const yl = t0 + cov * eh, k = Math.tan((slant * Math.PI) / 180) * inner, a = ex - ew * 2, b = ex + ew * 2;
              defs.push(`<clipPath id="${id}l${i}"><path d="M${f(a)} ${f(yl + k * (a - ex))}L${f(b)} ${f(yl + k * (b - ex))}L${f(b)} ${f(t0 + eh + 1)}L${f(a)} ${f(t0 + eh + 1)}Z"/></clipPath>`);
              eyes += `<g clip-path="url(#${id}l${i})">${pill}</g>`;
          }
          else
              eyes += pill;
          // alert: a glint in each wide eye
          if (st === 'wait')
              eyes += `<circle cx="${f(ex - ew * 0.18)}" cy="${f(t0 + eh * 0.3)}" r="${f(ew * 0.2)}" fill="#ffffff"/>`;
          // brows only where the face needs them: Thinking lifts one, Error raises both inner ends in a worried slant
          if (st === 'think' && i === 1 && !neutral)
              eyes += `<path d="M${f(ex - 1.25)} ${f(t0 - 0.9)}Q${f(ex)} ${f(t0 - 1.75)} ${f(ex + 1.25)} ${f(t0 - 1.2)}" fill="none" stroke="${browC}" stroke-width=".8" stroke-linecap="round"/>`;
          if (st === 'err')
              eyes += `<path d="M${f(ex - inner * 1.3)} ${f(t0 - 0.2)}L${f(ex + inner * 1.2)} ${f(t0 - 1.35)}" fill="none" stroke="${browC}" stroke-width=".9" stroke-linecap="round"/>`;
      });
      const cheekO = st === 'done' ? 0.65 : 0.45;
      const cheeks = [-1, 1].map((s) => `<ellipse cx="${f(CX + s * W * 0.3)}" cy="${f(EY + W * 0.13)}" rx="${f(W * 0.07)}" ry="${f(W * 0.04)}" fill="#FF5C8A" fill-opacity="${cheekO}"/>`).join('');
      const body = (ears.behind || '') + (top.behind || '') + `<rect ${block} fill="${c}"/><rect ${block} fill="url(#${id}s)"/>` + (top.over || '') + cheeks + eyes;
      const svg = `<svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><defs>${defs.join('')}</defs>${body}</svg>`;
      return st === 'idle' ? grey(svg) : svg;
  }
  /** A flat Z for a sleeping bot, in the same box as the clay one. */
  function drawZ() {
      return grey(`<svg viewBox="-.5 -.5 4 4" xmlns="http://www.w3.org/2000/svg"><path d="M.25 .3H2.75L.25 2.7H2.75" fill="none" stroke="${WHITE}" stroke-width=".75" stroke-linecap="round" stroke-linejoin="round"/></svg>`);
  }
  /** Where a bot's Zs start, as fractions of its box. */
  function zAnchor(_K) {
      return { x: (CX + W * 0.28) / 24, y: (Y0 + 0.6) / 24 };
  }
  /** How wide a bot's ground shadow is, as a fraction of its box. */
  function shadowWidth(_K) {
      return (W * 0.76) / 24;
  }
  window.Flat = { draw: drawFlat, drawZ, zAnchor, shadowWidth };
})();
