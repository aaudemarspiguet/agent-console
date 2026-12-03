// Generates every phone board in project/ (brief version 35, design/system).
// Run: node design/mockups/gen-boards.mjs
//
// Each board is the plate rendered once from the 3D scene (project/plate/*.png, made by render-plates.sh from
// design/render/deck3d.html?plate) with HTML on top: the island, the legends, the key lights, the strip's glow,
// and the clay bots drawn by design/brand/clay.js. Values come from design/system/tokens.json.
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '../..');
const OUT = path.join(HERE, 'project');
const T = JSON.parse(fs.readFileSync(path.join(ROOT, 'design/system/tokens.json'), 'utf8'));
// Corner rule (design/system/tokens.json layout.concentric; from the user's reference, 2026-12-03). Never type a
// nested radius in. d is the distance between the edges, counting the outer shape's border (insets here are measured
// from the outer shape's outer edge, so border = 0).
//   close: concentric, inner = outer - d (share the centre)
//   then:  held at half the outer corner, never below
//   far:   eases back to the shape's own radius, from d = 1.25 x outer to d = 2 x outer (read off the reference chart)
// pads: the inset, or [a, b] for unequal insets on the two sides of the corner: the smaller sets how close it is,
// the larger how far it sits from the corner. around() is the rule outward.
const concentric = (outer, pads, { border = 0, own = null } = {}) => {
  const p = [pads].flat(), near = border + Math.min(...p), far = border + Math.max(...p);
  const nested = Math.max(outer / 2, outer - near);
  if (own === null) return nested;
  const t = Math.min(1, Math.max(0, (far - 1.25 * outer) / (0.75 * outer)));
  return nested + (own - nested) * t;
};
const around = (inner, gap, border = 0) => inner + border + gap;
const ISL = T.layout.island, CAPI = T.layout.keyCap;
// content clears the camera cutout by 7 points (the user, 2026-12-03: the camera side had dead space)
const PAD_L = T.device.cameraCutout.x + T.device.cameraCutout.w - T.layout.island.x + 7;
const SCREEN_R = concentric(T.device.displayCorner, [ISL.inset.camera, ISL.inset.topBottom]);
const WELL_R = T.layout.keyWell.radius;
const CAP_R = concentric(WELL_R, [CAPI.insetTop, CAPI.insetSide])
// Optical padding (the user's reference, 2026-12-03): text's visible edge is its cap height, not its line box, so the
// side padding is the vertical padding plus half the line box's spare height: px = py + (lh - cap) / 2. An icon gets
// a square one line-height tall, so the gap beside it equals py. Allo's cap height is 0.74 em (measured in Chrome).
// Nothing below is typed in: every size, padding, height and icon comes from a text style and a padY in tokens.json.
const CAPH = T.type.capHeight;
const optical = (py, size, lh) => +(py + (lh - CAPH * size) / 2).toFixed(2);
const TY = { ...T.type.island, legend: T.type.legend, hint: T.type.keyHint };
const font = (t) => `font-size:${t.size}px;line-height:${t.lineHeight}px;font-weight:${t.weight ?? 400}` +
  (t.tracking == null ? '' : `;letter-spacing:${typeof t.tracking === 'number' ? t.tracking + 'px' : t.tracking}`);
// a control (tokens layout.control): its text style and padYEm give the rest; a border is part of the padding
const control = (name, text) => {
  const c = T.layout.control[name], t = TY[text ?? c.text], bd = c.border ?? 0;
  // padYEm: in ems of the control's own text (half an M), so it scales with the text; a container's padY is in points
  const py = c.padYEm != null ? c.padYEm * t.size : c.padY, px = optical(py, t.size, t.lineHeight), h = t.lineHeight + 2 * py;
  return { ...c, t, py, px, h, icon: t.lineHeight, r: c.radius === 'pill' ? h / 2 : c.radius ?? c.ownRadius, bd };
};
// padding CSS; start/end: an icon on that side, so the gap there is py, not px
const pad = (c, { start = false, end = false } = {}) =>
  `padding:${c.py - c.bd}px ${+((end ? c.py : c.px) - c.bd).toFixed(2)}px ${c.py - c.bd}px ${+((start ? c.py : c.px) - c.bd).toFixed(2)}px`;
// a control in a corner of its parent: the corner rule, never rounder than a pill
const cornered = (c, parentR, pads) => Math.min(c.h / 2, concentric(parentR, pads, { own: c.r }));
const BTN = control('button'), BOX = control('box'), BOX_CODE = control('box', 'code'), BOX_BODY = control('box', 'body');
const FIELD = control('field'), OPT = control('option'), CHIP = control('chip'), SHEET = control('sheet');
// keys: the legend is the key's text, KP its padding to the legend's line box
const KP = T.layout.keyPad.y, LG = T.type.legend, HT = T.type.keyHint, DOT = T.layout.keyDot.size;
const KEY_PX = optical(KP, LG.size, LG.lineHeight);
const KEY_ICON = LG.lineHeight; // a glyph is a legend-line-height square, KP from the corner
const KEY_DOT = KP + (LG.lineHeight - DOT) / 2; // the light, centred where a glyph would be
const HINT_TOP = +(KEY_PX - (HT.lineHeight - CAPH * HT.size) / 2).toFixed(2); // the hint's cap top level with the legend's side gap
// Both marks are one size, one colour and one weight: the glyph's stroke is the ring number's stem (tokens type.stem),
// and the number is centred on its cap height, so its digits sit level with the glyph's centre.
const MK = T.layout.mark, MARK = MK.size, MN = T.type.island.mark, MARK_INK = T.color.island.mark;
const MARK_STROKE = +(T.type.stem[MN.weight] * MN.size / MK.glyph * 24).toFixed(2); // viewBox units
// the list's and a view's content boxes (top, bottom), and where a session view's box starts
// The list's corner marks sit as far from the top edge as from the right edge (the user, 2026-12-03: the old top
// padding predates the page dots and left too much space above the title), so the title row starts there.
const LIST_ROW_X = 4, LIST_PAD = { right: 12, bottom: 18 }; LIST_PAD.top = LIST_PAD.right + LIST_ROW_X;
const VIEW_PAD_TOP = 22;
const TITLE_ROW_H = Math.max(T.type.island.listTitle.lineHeight, T.layout.mark.size);
// the page dots sit as far from the screen's bottom edge as the title's ink (its cap top) is from the top edge (the user, 2026-12-03)
// (the title is centred on its row against the corner marks, so a mark taller than its line pushes it down)
const TITLE_INK_TOP = +(LIST_PAD.top + (TITLE_ROW_H - T.type.island.listTitle.lineHeight) / 2 + (T.type.island.listTitle.lineHeight - CAPH * T.type.island.listTitle.size) / 2).toFixed(2);
// opening a session: the chosen row's bot travels from its list place to the header's (row centre to header centre)
const MOTION_TITLE = LIST_PAD.top + TITLE_ROW_H + 6 + T.layout.row.h / 2 - (VIEW_PAD_TOP + T.bot.size / 2);
const OPEN_BOX_TOP = VIEW_PAD_TOP + T.bot.size + 12 + T.type.island.sub.lineHeight + 8;

// ---------- the bots, from the design source ----------
let clayCss = '';
const win = {};
vm.runInNewContext(fs.readFileSync(path.join(ROOT, 'design/brand/clay.js'), 'utf8'), {
  window: win,
  document: { getElementById: () => null, head: { insertAdjacentHTML: (_p, h) => { clayCss += h; } } },
  Math, console,
});
const Clay = win.Clay;
clayCss = clayCss.replace(/<\/?style[^>]*>/g, '');
const bot = (i, state, size = 32) => Clay.draw(Clay.SIX[i], state, { className: 'bot' }).replace('<svg ', `<svg width="${size}" height="${size}" `);
const COLOR = Clay.SIX.map((K) => K.color);

// ---------- geometry (tokens.layout, the same maths as deck3d.html) ----------
const G = T.layout.grid;
function keysFor(wide) {
  const left = wide ? G.leftWide : G.leftNarrow;
  const colW = (G.right - left - G.gap * (G.cols - 1)) / G.cols;
  const rowH = (G.bottom - G.top - G.gap * (G.rows - 1)) / G.rows;
  const K = [
    { id: 'k1', c: 0, r: 0, num: 1 }, { id: 'k2', c: 1, r: 0, num: 2 }, { id: 'k3', c: 2, r: 0, num: 3 },
    { id: 'deny', c: 3, r: 0, w: 2, kind: 'action', lg: 'deny', gl: 'cross' },
    { id: 'k4', c: 0, r: 1, num: 4 }, { id: 'k5', c: 1, r: 1, num: 5 }, { id: 'k6', c: 2, r: 1, num: 6 },
    { id: 'allow', c: 3, r: 1, w: 2, h: 2, kind: 'primary', lg: 'allow', gl: 'check', right: true },
    { id: 'rep1', c: 0, r: 2, kind: 'action', lg: 'run<br>tests' }, { id: 'rep2', c: 1, r: 2, kind: 'action', lg: 'explain' },
    { id: 'always', c: 2, r: 2, kind: 'action', lg: 'always<br>allow' },
    { id: 'red', c: 0, r: 3, w: 2, kind: 'action', lg: 'redirect', gl: 'mic', hint: 'hold to talk' },
    { id: 'cancel', c: 2, r: 3, kind: 'action', lg: 'cancel' },
    { id: 'send', c: 3, r: 3, w: 2, kind: 'action', lg: 'send', gl: 'up', right: true },
  ];
  for (const k of K) {
    k.w ??= 1; k.h ??= 1; if (k.num) k.kind = 'glass';
    k.x = left + k.c * (colW + G.gap); k.y = G.top + k.r * (rowH + G.gap);
    k.cw = k.w * colW + (k.w - 1) * G.gap; k.ch = k.h * rowH + (k.h - 1) * G.gap;
    const c = T.layout.keyCap;
    k.cap = { x: k.x + c.insetSide, y: k.y + c.insetTop, w: k.cw - 2 * c.insetSide, h: k.ch - c.insetTop - c.insetBottom };
  }
  return { K, rowH, colW, left };
}
const px = (n) => `${Math.round(n * 10) / 10}px`;
const box = (x, y, w, h) => `left: ${px(x)}; top: ${px(y)}; width: ${px(w)}; height: ${px(h)}`;

// ---------- icons (inline stroke SVG) ----------
const P = {
  cross: 'M6 6l12 12M18 6L6 18', check: 'M5 12.5l4.5 4.5L19 7.5', up: 'M12 20V5M5 12l7-7 7 7',
  mic: 'M12 3a3 3 0 0 0-3 3v5a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3zM5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21',
  bang: 'M12 5v9M12 18.5h.01', plus: 'M12 5v14M5 12h14',
};
const svg = (d, size, color = 'currentColor', sw = 2.2, cls = '') =>
  `<svg${cls ? ` class="${cls}"` : ''} aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="${color}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round"><path d="${d}"/></svg>`;

// ---------- the sessions on the demo deck (A-2: thread titles, else the project folder) ----------
const S = [
  { title: 'Users API migration', state: 'run', step: 'Running tests', ask: 'Asking to run tests' },
  { title: 'Fix the login redirect', state: 'done' },
  { title: 'docs-site', state: 'idle' },
  { title: 'Handoff documents review', state: 'think', step: 'Reviewing handoff' },
  { title: 'mobile-app', state: 'err' },
  { title: 'Nightly data jobs', state: 'run', step: 'Editing nightly.ts' },
];
// A row shows what the agent is doing now (the user, 2026-12-03): one line, never wrapped, always an -ing phrase that
// starts with its verb so a cut end still reads: the to-do item in progress (activeForm), else the current tool
// (Bash's description turned to -ing, Editing <file name>, Reading <file name>); while it waits, Asking to <action>;
// thinking says so: "Thinking". At rest the line is the state itself, "Idle", "Finished" or "Errored" (the user,
// 2026-12-03: the faces alone did not make those clear, and a title cut short beside the word said little).
const rowText = (s) => (s.state === 'run' && s.step) || (s.state === 'wait' && s.ask) || WORDS[s.state];
const WORDS = { idle: 'Idle', think: 'Thinking', run: 'Running', wait: 'Needs approval', done: 'Finished', err: 'Errored' };

const LAYOUT_CAP = keysFor(true).K.find((k) => k.id === 'always').cap; // a single-cell cap, for layout mode's tiles
// ---------- CSS ----------
const L = T.color.legend, I = T.color.island, R = T.layout.row;
const rhythm = Object.entries(T.motion.keyLight).map(([st, m]) => {
  let kf;
  if (m.kind === 'steady') kf = `0%,100%{opacity:${m.level}}`;
  else if (m.kind === 'breathe' || m.kind === 'shimmer') kf = `0%,100%{opacity:${m.min}}50%{opacity:${m.max}}`;
  else if (m.kind === 'blink') kf = `0%,49.9%{opacity:${m.on}}50%,100%{opacity:${m.off}}`;
  else { // flicker: dips at the given seconds of the period
    const pc = (s) => `${((s / m.periodS) * 100).toFixed(2)}%`;
    const [[a, b], [c, d]] = m.dipsAtS;
    kf = `0%,${pc(a - 0.001)},${pc(b)},${pc(c - 0.001)},${pc(d)},100%{opacity:${m.level}}${pc(a)},${pc(b - 0.001)},${pc(c)},${pc(d - 0.001)}{opacity:${m.dip}}`;
  }
  const dur = m.periodS ? `${m.periodS}s` : '1s';
  const ease = m.kind === 'blink' || m.kind === 'flicker' ? 'steps(1,end)' : 'ease-in-out';
  return `@keyframes lt-${st}{${kf}}.lt-${st}{animation:lt-${st} ${dur} ${ease} infinite}`;
}).join('\n');

const css = `
@font-face{font-family:"Allo";src:url(fonts/AlloVariable.woff2) format("woff2");font-weight:100 900}
body{margin:0}
button{font-family:inherit;cursor:pointer;-webkit-tap-highlight-color:transparent}
.dev{position:relative;width:874px;height:402px;overflow:hidden;color:#fff;font-family:"Allo",-apple-system,"SF Pro Text",Inter,system-ui,sans-serif;background-color:#18191d;background-size:874px 402px}
.pl-narrow{background-image:url(plate/narrow.png)}.pl-wide{background-image:url(plate/wide.png)}.pl-layout{background-image:url(plate/layout.png)}.pl-pair{background-image:url(plate/pair.png)}
.over{position:absolute;z-index:2;padding:0;border:0;background:transparent;color:${L.action};text-shadow:0 -1px 0 ${L.etchDark},0 -1px 2px rgba(0,0,0,.5),0 1px 0 ${L.etchLight};border-radius:${CAP_R}px}
.over.glass{color:${L.glass};text-shadow:0 -1px 0 rgba(0,0,0,.45),0 1px 1px rgba(255,255,255,.18)}
.over.primary{color:${L.primary};text-shadow:0 -1px 0 rgba(0,30,80,.55),0 1px 0 rgba(255,255,255,.22)}
.over.off{color:${L.unlit}}
.over.primary.off{background:rgba(6,10,20,.5)}
.over.down{background:rgba(0,0,0,.28)}
.over .num{position:absolute;inset:0;display:grid;place-items:center;font-size:${T.type.keyNumber.size}px;font-weight:${T.type.keyNumber.weight};letter-spacing:.2px}
.over .dot{position:absolute;top:${KEY_DOT}px;left:${KEY_DOT}px;width:${DOT}px;height:${DOT}px;border-radius:${DOT / 2}px;background:${T.color.key.dotUnlit};text-shadow:none}
.over .lg{position:absolute;bottom:${KP}px;left:${KEY_PX}px;${font(LG)};text-align:left}
.over .lg.r{left:auto;right:${KEY_PX}px;text-align:right}
.over .gl{position:absolute;top:${KP}px;left:${KP}px;opacity:${T.type.keyGlyph.opacity}}.over .gl.r{left:auto;right:${KP}px}
.over .hint{position:absolute;top:${HINT_TOP}px;right:${KEY_PX}px;${font(HT)};opacity:${HT.opacity}}
.lit{position:absolute;z-index:1;pointer-events:none;background-size:874px 402px;background-repeat:no-repeat}.pl-narrow .lit{background-image:url(plate/narrow-lit.png)}.pl-wide .lit,.pl-layout .lit{background-image:url(plate/wide-lit.png)}

.ring{position:absolute;z-index:3;border-radius:${WELL_R}px;outline:2px solid rgba(255,255,255,.92);outline-offset:1px;pointer-events:none}
.strip{position:absolute;z-index:2;border-radius:11px;pointer-events:none}
.strip.on{box-shadow:0 0 12px rgba(255,255,255,.45),inset 0 0 8px rgba(255,255,255,.35);background:rgba(255,255,255,.06)}
.strip.turn{box-shadow:0 0 14px rgba(255,255,255,.55),inset 0 0 8px rgba(255,255,255,.4);outline:2px solid rgba(255,255,255,.92);outline-offset:3px}
.isl{position:absolute;z-index:4;left:14px;background:#000;overflow:hidden;box-sizing:border-box;color:${I.text}}
.isl::after{content:"";position:absolute;inset:0;border-radius:inherit;pointer-events:none;background:linear-gradient(118deg,rgba(255,255,255,.075) 0%,rgba(255,255,255,.02) 26%,transparent 42%);box-shadow:inset 0 0 0 1px ${I.sheenEdge},inset 0 1.5px 0 rgba(255,255,255,.06),inset 0 10px 22px rgba(0,0,0,.55)}
.cam{position:absolute;z-index:6;width:26px;height:26px;border-radius:50%;background:radial-gradient(circle at 40% 35%,#1b2030,#050507 70%)}
.xv{position:relative;z-index:1;box-sizing:border-box;height:100%;padding:22px 20px 18px ${PAD_L}px;display:flex;flex-direction:column}
.xv.list{padding:${LIST_PAD.top}px ${LIST_PAD.right}px ${LIST_PAD.bottom}px ${PAD_L - LIST_ROW_X}px}.xv.list .row{padding:0 ${LIST_ROW_X}px}
.xs{position:relative;z-index:1;box-sizing:border-box;height:100%;padding:0 20px 0 ${PAD_L}px;display:flex;align-items:center;gap:12px}
.row{display:flex;align-items:center;gap:${R.gap}px;height:${R.h}px;padding:0 ${R.padX}px;border-radius:${R.radius}px;flex:none}
.row .n,.xh .n{width:${R.numberW}px;flex:none;font-size:13px;line-height:18px;color:${I.number}}
.row .t{flex:1 1 0;min-width:0;${font(TY.row)};white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.row.empty .t{color:rgba(235,235,245,.3);font-weight:500}.row.asleep .t{color:${I.textSecondary};font-weight:500}
.bot{flex:none;display:block}
.xh{display:flex;align-items:center;gap:10px;flex:none}
.xt{flex:1 1 0;min-width:0;display:flex;flex-direction:column}
.big{${font(TY.title)}}.big.lt{${font(TY.listTitle)}}
.xh .big{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.sub{${font(TY.sub)};color:${I.textSecondary}}
.xsub{padding:12px 4px 8px;${font(TY.sub)};color:${I.textSecondary};display:flex;align-items:center;gap:6px}
.bx{flex-grow:1;min-height:0;box-sizing:border-box;${pad(BOX)};border-radius:${BOX.r}px;background:#1C1C1E;overflow:hidden}.bx.code{${pad(BOX_CODE)}}.bx.body{${pad(BOX_BODY)};font-family:${T.type.mono};${font(TY.body)};overflow-wrap:anywhere;display:flex;flex-direction:column}
.bx.body .said{flex:1 1 0;min-height:0;overflow:hidden}
.bx.body .calls{flex:none;display:flex;flex-direction:column;margin-top:${BOX_BODY.py}px;padding-top:${BOX_BODY.py}px;border-top:1px solid rgba(84,84,88,.65);color:${I.textSecondary}}.bx.body .now{color:#FFFFFF}
.field{display:flex;align-items:center;gap:${FIELD.gap}px;${pad(FIELD, { start: true, end: true })};border-radius:${FIELD.r}px;background:#1C1C1E;flex:none}.field>span{flex-grow:1;${font(FIELD.t)}}
.code{font-family:${T.type.mono};${font(TY.code)};overflow-wrap:anywhere}
.say{${font(TY.say)}}
.foot{display:flex;align-items:center;gap:6px;${font(TY.foot)};color:${I.textSecondary};flex:none}
.pd{width:6px;height:6px;border-radius:50%;background:rgba(235,235,245,.3)}
.dots{position:absolute;left:50%;transform:translateX(-50%);bottom:${TITLE_INK_TOP}px;display:flex;gap:5px}
.lvl{display:flex;align-items:center;${pad(OPT)};border-radius:${OPT.r}px;${font(TY.row)};flex:none}.lvl.on{background:rgba(255,255,255,.14)}.lvl.dim{color:${I.textSecondary}}.lvl .tag{margin-left:auto;${font(TY.status)};color:${I.textSecondary}}
.opt.ic{${pad(OPT, { start: true, end: true })}}
.bdg{width:42px;height:42px;border-radius:50%;flex:none;display:flex;align-items:center;justify-content:center}
.lay p{margin:0;padding:0 4px 9px;${font(TY.sub)}}
.cap{box-sizing:border-box;height:${BTN.h}px;${pad(BTN)};border-radius:${BTN.r}px;border:${BTN.bd}px solid rgba(255,255,255,.22);background:rgba(255,255,255,.14);color:#fff;font-family:inherit;${font(BTN.t)};flex:none}
.cap.blue{background:#0A84FF;border-color:rgba(255,255,255,.28);font-weight:600}
.bd{position:absolute;z-index:5;width:22px;height:22px;padding:0;border-radius:50%;background:#8E8E93;border:1px solid rgba(255,255,255,.3);box-shadow:0 2px 5px rgba(0,0,0,.5)}
.bd::after{content:"";position:absolute;left:5px;right:5px;top:9px;height:2px;border-radius:1px;background:#fff}
.grp{position:absolute;z-index:4;box-sizing:border-box;border-radius:17px;border:1.5px solid rgba(255,255,255,.42);pointer-events:none}
.slot{position:absolute;z-index:2;box-sizing:border-box;border-radius:13px;border:1.5px dashed rgba(255,255,255,.3)}
.slot.hot{border:1.5px solid ${T.color.badge.blue.fg};background:${T.color.badge.blue.bg}}
.tile{position:relative;flex:none;box-sizing:border-box;width:${LAYOUT_CAP.w}px;height:${LAYOUT_CAP.h}px;border-radius:${CAP_R}px;background:${T.color.key.action};color:${L.action};text-shadow:0 -1px 0 ${L.etchDark},0 1px 0 ${L.etchLight};box-shadow:inset 0 1px 0 rgba(255,255,255,.07),0 2px 0 rgba(0,0,0,.6)}
.tile .lg{position:absolute;bottom:${KP}px;left:${KEY_PX}px;${font(LG)};text-align:left}
.tile.hole{background:none;box-shadow:none;border:1.5px dashed rgba(255,255,255,.22)}
.tile.real{background:url(plate/wide.png) no-repeat;background-size:874px 402px}
.tile.lift{position:absolute;z-index:6;box-shadow:inset 0 1px 0 rgba(255,255,255,.07),0 12px 26px rgba(0,0,0,.6)}
.sheet{position:absolute;z-index:6;box-sizing:border-box;${pad(SHEET)};background:rgba(44,44,46,.92);border:${SHEET.bd}px solid rgba(255,255,255,.22);box-shadow:inset 0 1px 0 rgba(255,255,255,.28),0 14px 34px rgba(0,0,0,.55);display:flex;flex-direction:column;overflow-y:auto}
.sheet>*{flex:none}
.opt{display:flex;align-items:center;gap:${OPT.gap}px;${pad(OPT)};border-radius:${OPT.r}px;background:rgba(255,255,255,.08);flex:none}
.opt .nm{${font(TY.row)}}
.opt .st{${font(TY.status)};color:${I.textSecondary}}
.chip{box-sizing:border-box;height:${CHIP.h}px;${pad(CHIP)};border-radius:${CHIP.r}px;background:rgba(255,255,255,.08);color:rgba(235,235,245,.7);${font(CHIP.t)}}
.use{position:relative;flex:none;display:inline-block}.use svg{display:block;transform:rotate(-90deg)}.use b{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font-size:${MN.size}px;font-weight:${MN.weight};line-height:1;text-box:trim-both cap alphabetic;color:${MARK_INK};font-variant-numeric:tabular-nums}.ebar{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:4px;padding:12px 2px 5px}
.ebar span{height:6px;border-radius:3px;background:rgba(255,255,255,.16)}.ebar span.f{background:#fff}
.elab{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:4px;padding:0 2px;font-size:11px;line-height:14px;text-align:center;color:${I.textSecondary}}.elab .c{color:#fff;font-weight:600}
.tap{position:absolute;z-index:7;width:34px;height:34px;border-radius:50%;border:2px solid rgba(255,255,255,.92);background:rgba(255,255,255,.2)}
${rhythm}
@media (prefers-reduced-motion: reduce){[class*="lt-"]{animation:none!important}}
${clayCss}
`.trim();

// ---------- pieces ----------
function keyHtml(k, o) {
  const off = o.off.includes(k.id), down = o.pressed.includes(k.id);
  const cls = `over ${k.kind}${off ? ' off' : ''}${down ? ' down' : ''}`;
  const pos = box(k.cap.x, k.cap.y - 2.5, k.cap.w, k.cap.h);
  let inner, label;
  if (k.num) {
    const s = o.sessions[k.num - 1];
    const lit = s && !o.dark.includes(k.id);
    const c = COLOR[k.num - 1];
    inner = `<span class="dot${lit ? ` lt-${s.state}` : ''}" style="${lit ? `background: ${c}; box-shadow: 0 0 6px ${c}` : ''}"></span><span class="num">${k.num}</span>`;
    label = `Session ${k.num}`;
  } else {
    inner = (k.gl ? svg(P[k.gl], KEY_ICON, 'currentColor', 2.2, `gl${k.right ? ' r' : ''}`) : '') + (k.hint ? `<span class="hint">${k.hint}</span>` : '') + `<span class="lg${k.right ? ' r' : ''}">${k.lg}</span>`;
    label = k.lg.replace('<br>', ' ') + (k.hint ? `, ${k.hint}` : '') + (k.id === 'always' ? ' for this session' : '') + (k.id.startsWith('rep') ? ' (saved reply)' : '');
  }
  return `  <button class="${cls}" aria-label="${label}" style="${pos}">${inner}</button>`;
}
// The key light comes from the 3D scene, under the glass cap (the user, 2026-12-03: not painted over it).
// Each lit well is a crop of the lit plate (plate/<layout>-lit.png, every key at full level) laid exactly over
// the unlit plate; the state rhythm fades its opacity, as the app would fade a pre-rendered lit frame.
function glowHtml(k, o) {
  const s = k.num && o.sessions[k.num - 1];
  if (!s || o.dark.includes(k.id)) return '';
  const m = 4; // the slab round the well is the same in both plates, so a small margin hides any seam
  return `  <span class="lit lt-${s.state}" aria-hidden="true" style="${box(k.x - m, k.y - m, k.cw + 2 * m, k.ch + 2 * m)}; background-position: ${px(m - k.x)} ${px(m - k.y)}; border-radius: ${around(WELL_R, m)}px"></span>`;
}
// no row numbers (the user, 2026-12-03): the bot's colour is its key's light.
// Rows sort by what needs you or is moving: a waiting request first, then working sessions, then resting ones
// (asleep, finished, error), each group in key order; an empty key's row last (the user, 2026-12-03).
// Within the resting rows, the ones with something new for you (error, finished) come before asleep ones.
const RANK = { wait: 0, run: 1, think: 1, err: 2, done: 2, idle: 3 };
const ordered = (sessions) => sessions.map((s, i) => ({ s, i })).sort((a, b) => (a.s ? RANK[a.s.state] : 4) - (b.s ? RANK[b.s.state] : 4) || a.i - b.i);
function rowHtml(n, s, i) {
  // unassigned: no session holds the key; a dashed ring where a bot would be (A-2)
  if (!s) return `      <div class="row empty"><span aria-hidden="true" style="width: 32px; height: 32px; box-sizing: border-box; border-radius: 50%; border: 1.5px dashed rgba(255,255,255,.28); flex: none"></span><span class="t">Press ${n} to start one</span></div>`;
  // asleep rows recede: the title in the secondary colour (finished and error stay bright: something new to see)
  return `      <div class="row${s.state === 'idle' ? ' asleep' : ''}">${bot(i, s.state)}<span class="t">${rowText(s)}</span></div>`;
}
// The link glyph and the usage ring sit together in the top right-hand corner, at the end of the first line and
// inside the content margins, each in the same 26-point footprint (the user, 2026-12-03). The glyph says where
// the deck's sessions come from, after Claude Code's own marks: a monitor for this PC, a cloud for the cloud.
const LINK = {
  pc: { label: 'Linked to sessions on this PC', d: 'M4.5 4.5h15a2 2 0 0 1 2 2v8.5a2 2 0 0 1-2 2h-15a2 2 0 0 1-2-2V6.5a2 2 0 0 1 2-2ZM12 17v3.5M8 20.5h8' },
  cloud: { label: 'Linked to sessions in the cloud', d: 'M7.2 19h10.3a4.5 4.5 0 0 0 .6-8.96 6.5 6.5 0 0 0-12.4 1.2A3.9 3.9 0 0 0 7.2 19Z' },
};
const linkMark = (kind = 'pc') => `<span role="img" aria-label="${LINK[kind].label}" style="width: ${MARK}px; height: ${MARK}px; border-radius: 50%; background: rgba(255,255,255,.12); display: flex; align-items: center; justify-content: center; flex: none">${svg(LINK[kind].d, MK.glyph, MARK_INK, MARK_STROKE)}</span>`;
const marks = (pct, label) => `<span style="display: flex; align-items: center; gap: ${MK.gap}px; flex: none">${linkMark('pc')}${use(pct, label, MARK, MK.ringStroke)}</span>`;
// Page dots: the list's last page is Settings (the user, 2026-12-03), so the list always has them. They are centred
// on the screen (not the content box, which is offset by the camera side), level with the footer line's centre.
const listFoot = (page = 1) => `      <div style="flex-grow: 1"></div>\n      <span class="dots" role="img" aria-label="Page ${page} of 2, swipe to change">${[1, 2].map((p) => `<span class="pd"${p === page ? ' style="background: #FFFFFF"' : ''}></span>`).join('')}</span>`;
// usage (K-13, proposed): a ring with the percentage in the middle, in the island's top corner;
// the closest limit across the agents on the list, the session's own agent in its view
const use = (pct, label, d = 30, sw = 3.5) => {
  const r = (d - sw) / 2, C = 2 * Math.PI * r, m = d / 2;
  return `<span class="use" role="img" aria-label="${label}" style="width: ${d}px; height: ${d}px"><svg width="${d}" height="${d}" viewBox="0 0 ${d} ${d}"><circle cx="${m}" cy="${m}" r="${r}" fill="none" stroke="rgba(255,255,255,.16)" stroke-width="${sw}"/><circle cx="${m}" cy="${m}" r="${r}" fill="none" stroke="${T.color.badge.amber.fg}" stroke-width="${sw}" stroke-linecap="round" stroke-dasharray="${(C * pct / 100).toFixed(2)} ${C.toFixed(2)}"/></svg><b>${pct}</b></span>`;
};
// The list's marks sit under the centre of the screen's top-right corner (the user, 2026-12-03: move them left for
// neater space): a mark centred on the corner's centre line keeps the same gap to the curve as to the top edge, so it
// is never tucked into the curve. Right inset of the last mark = corner radius - half a mark.
const MARKS_RIGHT = SCREEN_R - MARK / 2;
const titleRow = (title) => `      <div style="display: flex; align-items: center; padding: 0 ${MARKS_RIGHT - LIST_PAD.right}px 6px ${LIST_ROW_X}px; flex: none"><span class="big lt" style="flex-grow: 1">${title}</span>${marks(62, 'Closest limit: Claude Code, 62% of its 5-hour window')}</div>`;
// open: a frame part-way through opening a session (the user, 2026-12-03): while the screen widens like a window
// being resized, the other rows fade, the chosen row slides up to the top row, and its action box slides up from
// under the screen's bottom edge. t is how far along (0 to 1); box is the box's html.
// What leaves fades out in the first half of the movement, so nothing is left for the rising row or box to cross.
const fade = (t) => Math.max(0, 1 - 2 * t).toFixed(2);
const vList = (sessions, open) => {
  const rows = ordered(sessions).map(({ s, i }, rank) => {
    let h = rowHtml(i + 1, s, i);
    if (open) {
      const rise = (MOTION_TITLE + rank * T.layout.row.h) * open.t; // to the title row's place
      h = h.replace('<div class="row', `<div style="${i === open.focus ? `transform: translateY(${-rise}px); position: relative; z-index: 2` : `opacity: ${fade(open.t)}`}" class="row`);
    }
    return h;
  }).join('\n');
  const title = open ? titleRow('Pips').replace('<div style="', `<div style="opacity: ${fade(open.t)}; `) : titleRow('Pips');
  const box = open ? `      <div style="position: absolute; left: ${PAD_L}px; right: 20px; top: ${OPEN_BOX_TOP + (ISL.narrow.h - OPEN_BOX_TOP) * (1 - open.t)}px; height: ${ISL.narrow.h - OPEN_BOX_TOP - LIST_PAD.bottom}px; display: flex">${open.box}</div>` : '';
  const foot = open ? listFoot(1).replace('class="dots"', `class="dots" style="opacity: ${fade(open.t)}"`) : listFoot(1);
  return `    <div class="xv list">\n${title}\n${rows}\n${box}\n${foot}\n    </div>`;
};
const head = (i, state, sub, title) => `      <div class="xh">${bot(i, state)}<span class="xt"><span class="big">${title ?? S[i].title}</span><span class="sub">${sub ?? WORDS[state]}</span></span></div>`;
// a result replaces the request's box in place, at full height (the user, 2026-12-03: no half-height card)
const resultLine = (tone, icon, label) => { const b = T.color.badge[tone]; return `      <span class="xsub" style="color: ${b.fg}">${svg(P[icon], TY.sub.lineHeight, b.fg, 2.6)}${label}</span>`; };
// No hint lines (the user, 2026-12-03): nothing tells the user how to use the screen or a key, or that the list comes
// back; a footer appears only to state a fact the screen does not otherwise show.
const footLine = (text) => text ? `\n      <div class="foot" style="padding: 10px 4px 0"><span>${text}</span></div>` : '';
const vResult = ({ i, state, title, sub, tone, icon, label, box, foot }) => `    <div class="xv">\n${head(i, state, sub, title)}\n${resultLine(tone, icon, label)}\n${box}${footLine(foot)}\n    </div>`;
const result = (tone, icon, title, sub, lead) => {
  const b = T.color.badge[tone];
  const badge = lead ?? `<span class="bdg" style="background: ${b.bg}">${svg(P[icon], 20, b.fg, 2.6)}</span>`;
  return `    <div class="xs">${badge}<span class="xt"><span class="big">${title}</span><span class="sub">${sub}</span></span></div>`;
};

// ---------- a board ----------
// the deck itself (plate, island, keys, lights): used by the boards and by the design system's previews
export function deckHtml(o) {
  o = { sessions: S, off: [], pressed: [], dark: [], island: '', layout: 'wide', strip: '', extra: '', ...o };
  const wide = o.layout !== 'narrow';
  const { K, rowH } = keysFor(wide);
  const isl = T.layout.island;
  const keys = K.filter((k) => !(o.layout === 'layout' && k.id === 'always') && o.layout !== 'pair');
  const glows = keys.map((k) => glowHtml(k, o)).filter(Boolean).join('\n');
  const legends = keys.map((k) => keyHtml(k, o)).join('\n');
  const rings = keys.filter((k) => o.pressed.includes(k.id)).map((k) => `  <span class="ring" aria-hidden="true" style="${box(k.x, k.y, k.cw, k.ch)}"></span>`).join('\n');
  // the effort strip: as tall as the Allow cap, centred on the right edge
  const st = T.layout.strip, allow = K.find((k) => k.id === 'allow');
  const stripBox = box(st.cx - st.w / 2, allow.cap.y, st.w, allow.cap.h);
  const strip = o.strip ? `  <span class="strip ${o.strip}" role="img" aria-label="Effort strip, lit" style="${stripBox}"></span>` : '';
  const geom = `top: ${isl.y}px; height: ${isl.narrow.h}px; width: ${o.layout === 'narrow' ? isl.narrow.w : isl.wide.w}px; border-radius: ${SCREEN_R}px`;
  const cam = isl.camera;
  let extra = o.extra;
  if (o.layout === 'layout') {
    const always = K.find((k) => k.id === 'always');
    const bd = (x, y, label) => `  <button class="bd" aria-label="${label}" style="left: ${px(x - 7)}; top: ${px(y - 7)}"></button>`;
    const bottom = K.filter((k) => k.r === 3);
    const gx = bottom[0].x - 5, gy = bottom[0].y - 5, gw = bottom.at(-1).x + bottom.at(-1).cw - bottom[0].x + 10, gh = rowH + 10;
    extra = [
      `  <span class="slot${o.drop ? ' hot' : ''}" role="img" aria-label="Empty space" style="${box(always.x, always.y, always.cw, always.ch)}"></span>`,
      ...K.filter((k) => k.num || k.id.startsWith('rep')).map((k) => bd(k.x, k.y, k.num ? `Remove key ${k.num}` : 'Remove saved reply')),
      `  <div class="grp" role="group" aria-label="Voice keys: redirect, cancel and send" style="${box(gx, gy, gw, gh)}"></div>`,
      bd(gx, gy, 'Remove the voice keys'),
      bd(st.cx - st.w / 2, allow.cap.y, 'Remove the effort strip'),
      extra,
    ].join('\n');
  }
  return `<div class="dev pl-${o.layout}">
  <div class="isl" style="${geom}">
${o.island}
  </div>
  <span class="cam" aria-hidden="true" style="left: ${cam.cx - cam.d / 2}px; top: ${cam.cy - cam.d / 2}px"></span>
${glows}
${legends}
${rings}
${strip}
${extra}
</div>`.replace(/\n{2,}/g, '\n');
}
function board(file, title, o) {
  const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>${title}</title>
<script src="./support.js"></script>
</head>
<body>
<x-dc>
<helmet>
<style>
${css}
</style>
</helmet>
${deckHtml(o)}
</x-dc>
<script type="text/x-dc" data-dc-script data-props='{"$preview":{"width":874,"height":402}}'>
class Component extends DCLogic {
renderVals() {
return {};
}
}
</script>
</body>
</html>
`.replace(/\n{2,}/g, '\n');
  fs.writeFileSync(path.join(OUT, file), html, 'utf8');
  return html;
}

// ---------- the boards ----------
const answer = ['deny', 'always', 'allow'], vox = ['cancel', 'send'];
const waiting = S.map((s, i) => (i === 0 ? { ...s, state: 'wait' } : s));

const vReq = `    <div class="xv">
${head(0, 'wait')}
      <span class="xsub">Wants to run a command with Bash</span>
      <div class="bx code">npm run db:migrate -- --env production</div>
      <div class="foot" style="padding: 10px 4px 0"><span>Request 1 of 1</span></div>
    </div>`;
const vListen = `    <div class="xv">
${head(0, 'wait')}
      <span class="xsub" style="color: ${I.listening}"><span aria-hidden="true" style="width: 8px; height: 8px; border-radius: 50%; background: ${I.listening}"></span>Listening</span>
      <div class="bx say" style="color: ${I.textSecondary}">Use the staging data</div>
    </div>`;
const vTranscript = `    <div class="xv">
${head(0, 'wait')}
      <span class="xsub">Your reply</span>
      <div class="bx say">Use the staging database instead.</div>
    </div>`;
// Starting a session from the deck (the user, 2026-12-03: spawning from the pad matters). An empty number key
// opens New session; the folder is the last one used (tap to choose another); hold Redirect to say the prompt;
// Send starts Claude Code there on the PC with that prompt, and the session takes this key.
const NEW_KEY = 6, NEW_FOLDER = 'remote-mouse', NEW_PROMPT = 'Add a dark mode switch to the settings page.';
const newHead = `      <div class="xh"><span aria-hidden="true" style="width: 32px; height: 32px; box-sizing: border-box; border-radius: 50%; border: 1.5px dashed rgba(255,255,255,.35); flex: none"></span><span class="xt"><span class="big">New session</span><span class="sub">Claude Code, on key ${NEW_KEY}</span></span></div>`;
const folderRow = `      <div class="field" role="button" aria-label="Folder ${NEW_FOLDER}, tap to choose another">${svg('M3.5 7a2 2 0 0 1 2-2h4l2 2.2h7a2 2 0 0 1 2 2V17a2 2 0 0 1-2 2h-13a2 2 0 0 1-2-2Z', FIELD.icon, 'rgba(235,235,245,.6)', 1.8)}<span>${NEW_FOLDER}</span>${svg('M9 6l6 6-6 6', FIELD.icon, 'rgba(235,235,245,.6)', 2.4)}</div>`;
const vNew = (stage) => `    <div class="xv">
${newHead}
      <span class="xsub">Folder</span>
${folderRow}
${stage === 'empty' ? `      <span class="xsub">Prompt</span>
      <div class="bx say" style="color: ${I.textSecondary}">Hold Redirect and say what to do.</div>`
  : stage === 'listen' ? `      <span class="xsub" style="color: ${I.listening}"><span aria-hidden="true" style="width: 8px; height: 8px; border-radius: 50%; background: ${I.listening}"></span>Listening</span>
      <div class="bx say" style="color: ${I.textSecondary}">Add a dark mode switch</div>`
  : `      <span class="xsub">Prompt</span>
      <div class="bx say">${NEW_PROMPT}</div>`}
    </div>`;
// A-14: what the agent last wrote, the turn's tool calls by name, and the call it is on
const withMarks = (h) => h.replace(/<\/div>$/, `${marks(62, 'Claude Code: 62% of its 5-hour window used')}</div>`);
// The box holds everything the agent produced this turn (the user, 2026-12-03: tool call summaries go in the dialog):
// its last reply, then under a hairline the turn's tool-call count and the call it is on.
const sessionBox = (reply, calls, now) => `      <div class="bx body"><span class="said">${reply}</span>${calls ? `<span class="calls"><span>${calls}</span>${now ? `<span class="now">${now}</span>` : ''}</span>` : ''}</div>`;
const vSessionOf = (i, state, sub, reply, calls, now) => `    <div class="xv">
${withMarks(head(i, state, sub))}
      <span class="xsub">Last reply</span>
${sessionBox(reply, calls, now)}
    </div>`;
const REPLY1 = 'I added the users route and a migration for the new table. Running the tests now to check nothing else broke…';
const vSession = vSessionOf(0, 'run', undefined, REPLY1, '7 tool calls this turn: Read 3, Edit 2, Bash 1, Write 1', 'Bash: npm test');
const REPLY6 = 'I moved the nightly export into its own job. Updating the schedule in nightly.ts now so it runs after the backup…';
const vSession6 = vSessionOf(5, 'run', 'Editing nightly.ts', REPLY6, '4 tool calls this turn: Read 2, Edit 2', 'Edit: nightly.ts');
const vReply = `    <div class="xv">
${head(0, 'run')}
      <span class="xsub">Saved reply</span>
      <div class="bx say">Run the tests and fix any failures.</div>
    </div>`;
// Effort (E-2): the five levels as a list at full height, the chosen one highlighted and the current one tagged;
// a result replaces the "Effort" line in place (the user, 2026-12-03: no half-height card)
const LEVELS = ['low', 'medium', 'high', 'xhigh', 'max'];
const vEffortAt = ({ chosen, now, line, foot }) => `    <div class="xv">
${head(0, 'run')}
${line ?? '      <span class="xsub">Effort</span>'}
      <div role="listbox" aria-label="Effort" style="display: flex; flex-direction: column; gap: 3px">${LEVELS.map((l) => `<div class="lvl${l === chosen ? ' on' : ''}" role="option" aria-selected="${l === chosen}">${l}${l === now ? '<span class="tag">now</span>' : ''}</div>`).join('')}</div>
      <div style="flex-grow: 1"></div>${footLine(foot)}
    </div>`;
const vEffort = vEffortAt({ chosen: 'xhigh', now: 'high' });
// Layout mode (K-6): the island lists what is not on the deck, each with Add, in place of a separate sheet
// (the user, 2026-12-03: the pop-up added nothing). Keys jiggle and can be dragged or removed meanwhile.
// Layout mode (K-6): the keys not on the deck wait in the island as real keycaps, and one is put on the deck by
// dragging it into an empty well (the user, 2026-12-03: drag and drop, not Add buttons; the pop-up sheet added nothing).
// A key dragged off the deck goes back to the island. The board shows Always Allow mid-drag over its old well.
const OFF_DECK = [{ id: 'always', lg: 'always<br>allow' }, { id: 'compact', lg: 'compact' }, { id: 'clear', lg: 'clear' }];
const tile = (t, cls = ' real') => `<span class="tile${cls}" style="background-position: ${-LAYOUT_CAP.x}px ${-(LAYOUT_CAP.y - 2.5)}px" role="button" aria-label="${t.lg.replace('<br>', ' ')}, drag onto the deck"><span class="lg">${t.lg}</span></span>`;
const vLayoutDrag = (dragging) => `    <div class="xv lay">
      <span class="big" style="padding: 0 4px 6px">Layout</span>
      <span class="xsub" style="padding: 4px 4px 8px">Add a Key</span>
      <div style="display: flex; flex-wrap: wrap; gap: ${G.gap}px; padding: 0 4px">
${OFF_DECK.map((t) => '        ' + (t.id === dragging ? `<span class="tile hole" aria-hidden="true"></span>` : tile(t))).join('\n')}
      </div>
      <div style="flex-grow: 1"></div>
      <div style="display: flex; padding: 0 4px"><span style="flex-grow: 1"></span><button class="cap blue">Done</button></div>
    </div>`;
// Under the title, "Add a Key" heads the keys to drag, like the iPhone's Control Center editor (the user, 2026-12-03).
const vLayout = vLayoutDrag('always');
// the lifted cap, over the well it is about to drop into (drawn on the deck, above the island)
// Dragged out over the deck, the flat key becomes the real one (the user, 2026-12-03: like dropping something digital
// into the real world): the rendered cap, cut from the plate render where that key sits, with the same etched legend
// in the same place. In the island it is the same rendered cap, flat on the screen, so what is picked up is what lands.
const liftedTile = (id, dx = -6, dy = -8) => { const c = keysFor(true).K.find((k) => k.id === 'always').cap, t = OFF_DECK.find((x) => x.id === id);
  const y = c.y - 2.5; // the cap stands proud of the plate, as the deck's own legends assume
  return `  <span class="tile lift real" aria-hidden="true" style="${box(c.x, y, c.w, c.h)}; transform: translate(${dx}px, ${dy}px) scale(1.05); background-position: ${-c.x}px ${-y}px"><span class="lg">${t.lg}</span></span>`; };
// Settings: the list's last page (the user, 2026-12-03), so settings need no screen of their own
const GLYPH = { keys: 'M5 5h5v5H5ZM14 5h5v5h-5ZM5 14h5v5H5ZM14 14h5v5h-5Z', chev: 'M9 6l6 6-6 6' };
const setRow = (glyph, name, sub) => `        <div class="opt ic" role="button">${svg(glyph, OPT.icon, 'rgba(235,235,245,.6)', 1.9)}<span class="xt"><span class="nm">${name}</span><span class="st">${sub}</span></span>${svg(GLYPH.chev, OPT.icon, 'rgba(235,235,245,.6)', 2.4)}</div>`;
const vSettings = `    <div class="xv list">
${titleRow('Settings')}
      <div style="display: flex; flex-direction: column; gap: 6px; padding: 0 4px">
${setRow(GLYPH.keys, 'Keys', 'Move or add')}
${setRow(LINK.pc.d, 'PC', 'Paired')}
      </div>
      <div style="flex-grow: 1"></div>
${listFoot(2).replace('      <div style="flex-grow: 1"></div>\n', '')}
    </div>`;
const vPair = `    <div class="xv lay">
      <span class="big" style="padding: 0 4px 10px">Pair with your PC</span>
      <p>Open Pipdeck on your PC and choose Pair a Phone.</p>
      <p>Point this phone at the code on the PC's screen.</p>
      <div style="flex-grow: 1"></div>
      <div class="foot" style="padding: 0 4px"><span>Looking for a code</span></div>
    </div>`;
const pairView = (() => {
  const { left } = keysFor(true);
  return `  <div role="img" aria-label="Camera view" style="position: absolute; z-index: 2; ${box(left + CAPI.insetSide, G.top + CAPI.insetTop, G.right - left - 2 * CAPI.insetSide, G.bottom - G.top - CAPI.insetTop - CAPI.insetBottom)}; border-radius: ${CAP_R}px; background: linear-gradient(160deg, #1B1D22, #0B0C0E)">
    <span style="position: absolute; left: 50%; top: 50%; width: 150px; height: 150px; margin: -75px 0 0 -75px; border-radius: 18px; border: 2px solid rgba(255,255,255,.85)"></span>
  </div>`;
})();

const MAIN = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
const built = [];
if (MAIN) {
const b = (...a) => built.push([a[0], board(...a)]);
const quiet = [...answer, ...vox];
b('Island1.dc.html', 'At rest', { layout: 'narrow', island: vList(S), off: quiet });
b('Island2.dc.html', 'Session list', { sessions: [...S.slice(0, 5), null], layout: 'narrow', island: vList([...S.slice(0, 5), null]), off: quiet });
b('Island3.dc.html', 'Request arrives', { sessions: waiting, island: vReq, off: vox });
b('Island4.dc.html', 'Allowed', { island: vResult({ i: 0, state: 'run', tone: 'green', icon: 'check', label: 'Allowed', box: '      <div class="bx code">npm run db:migrate -- --env production</div>' }), off: quiet, pressed: ['allow'] });
b('Island5.dc.html', 'Hold redirect', { sessions: waiting, island: vListen, off: quiet, pressed: ['red'] });
b('Island6.dc.html', 'Press send', { sessions: waiting, island: vTranscript, off: answer, pressed: ['send'] });
b('Island7.dc.html', 'Agent finishes', { sessions: S.map((s, i) => (i === 0 ? { ...s, state: 'done' } : s)), island: vResult({ i: 0, state: 'done', tone: 'green', icon: 'check', label: 'Finished', box: '      <div class="bx body">The migration ran and all 214 tests pass. The users route is ready for review.</div>' }), off: quiet });
b('Island8.dc.html', 'Session view', { island: vSession, off: quiet, pressed: ['k1'], strip: 'on' });
b('Island9.dc.html', 'Hidden request', { sessions: waiting, layout: 'narrow', island: vList(waiting), off: quiet });
// opening a session (the user, 2026-12-03): one movement, as the screen widens
b('Open1.dc.html', 'Opening a session', { island: vList(S, { focus: 5, t: 0.5, box: sessionBox(REPLY6, '4 tool calls this turn: Read 2, Edit 2', 'Edit: nightly.ts') }), off: quiet, pressed: ['k6'] });
b('Open2.dc.html', 'Session open', { island: vSession6, off: quiet, strip: 'on' });
b('IslandSettings.dc.html', 'Settings', { layout: 'narrow', island: vSettings, off: quiet });
{
  const free = [...S.slice(0, 5), null];
  const reps = ['rep1', 'rep2'];
  b('Spawn1.dc.html', 'Press an empty key', { sessions: free, island: vNew('empty'), off: [...answer, 'send', ...reps], pressed: ['k6'] });
  b('Spawn2.dc.html', 'Hold redirect', { sessions: free, island: vNew('listen'), off: [...quiet, ...reps], pressed: ['red'] });
  b('Spawn3.dc.html', 'Press send', { sessions: free, island: vNew('ready'), off: [...answer, ...reps], pressed: ['send'] });
  const started = [...S.slice(0, 5), { title: 'remote-mouse', state: 'think', step: 'Reading settings page' }];
  b('Island10.dc.html', 'A session starts', { sessions: started, island: vResult({ i: 5, state: 'think', title: 'remote-mouse', sub: 'Reading settings page', tone: 'neutral', icon: 'plus', label: 'Started on key 6', box: `      <div class="bx say">${NEW_PROMPT}</div>` }), off: quiet });
}
b('IslandLayout1.dc.html', 'Layout mode', { layout: 'layout', island: vLayout, off: [], dark: [], drop: true, extra: liftedTile('always') });
b('IslandPair.dc.html', 'Pairing', { layout: 'pair', island: vPair, sessions: [], extra: pairView });
b('Effort1.dc.html', 'Slide the strip', { island: vEffort, off: quiet, strip: 'turn' });
b('Effort2.dc.html', 'Effort set', { island: vEffortAt({ chosen: 'xhigh', now: 'xhigh', line: resultLine('green', 'check', 'Effort set to xhigh'), foot: 'From its next message.' }), off: quiet, strip: 'on' });
b('Effort3.dc.html', 'Effort not changed', { island: vEffortAt({ chosen: null, now: 'high', line: resultLine('amber', 'bang', 'Not changed'), foot: 'The PC could not confirm it. Still on high.' }), off: quiet, strip: 'on' });
b('Reply1.dc.html', 'Press a saved reply', { island: vReply, off: answer, pressed: ['rep1'], strip: 'on' });
b('Reply2.dc.html', 'Saved reply queued', { island: vResult({ i: 0, state: 'run', tone: 'green', icon: 'check', label: 'Follow-up queued', box: '      <div class="bx say">Run the tests and fix any failures.</div>', foot: 'It gets this when its turn ends.' }), off: quiet, pressed: ['send'], strip: 'on' });

const left = built.filter(([, h]) => /@@|undefined|NaN/.test(h)).map(([f]) => f);
const ascii = built.filter(([, h]) => /[^\x00-\x7f]/.test(h.replace('…', ''))).map(([f]) => f);
console.log(`boards: ${built.length}; with leftovers: ${left.join(', ') || 'none'}; non-ASCII: ${ascii.join(', ') || 'none'}; largest: ${Math.max(...built.map(([, h]) => h.length))} chars`);
}

export { T, css, clayCss, Clay, bot, COLOR, S, waiting, answer, vox, vList, vReq, vSession, vSession6, vEffort, vEffortAt, vResult, vSettings, vLayout, sessionBox, REPLY6, result, rowHtml, ordered, marks, linkMark, use, svg, P, BTN, BOX, FIELD, OPT, CHIP, SHEET, SCREEN_R, CAP_R, WELL_R, concentric, optical, control, pad, font, TY, PAD_L };
