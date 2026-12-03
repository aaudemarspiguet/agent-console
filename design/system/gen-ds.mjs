// Builds the Deck design system for claude.ai (the Design System artifact) from tokens.json and the board generator.
//   node design/system/gen-ds.mjs --assets   writes the files to upload (artifact/upload/<Group>/...)
//   node design/system/gen-ds.mjs            writes artifact/project/... from tokens.json, using artifact/blobs.json
// blobs.json maps "<Group>/<file>" to the upload's {id, size, type}; it is written after the uploads.
// Nothing here is typed in that tokens.json or gen-boards.mjs already says.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as B from '../mockups/gen-boards.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '../..');
const OUT = path.join(HERE, 'artifact');
const UP = path.join(OUT, 'upload');
const PROJ = path.join(OUT, 'project');
const T = B.T;
const write = (rel, text) => { const f = path.join(PROJ, rel); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, text, 'utf8'); };

const STATES = T.bot.states; // idle think run wait done err
const PLATES = ['narrow', 'narrow-lit', 'wide', 'wide-lit']; // no half-height plate since brief 37
const clayStyle = B.clayCss.replace(/<style[^>]*>/, '').replace('</style>', '').trim();
const botSvg = (i, st) => B.Clay.draw(B.Clay.SIX[i], st, { className: 'bot' })
  .replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" width="96" height="96" ')
  .replace(/(<svg[^>]*>)/, `$1<style>${clayStyle}</style>`);

if (process.argv.includes('--assets')) {
  fs.rmSync(UP, { recursive: true, force: true });
  fs.mkdirSync(path.join(UP, 'Plates'), { recursive: true });
  fs.mkdirSync(path.join(UP, 'Bots'), { recursive: true });
  for (const p of PLATES) fs.copyFileSync(path.join(ROOT, 'design/mockups/project/plate', `${p}.png`), path.join(UP, 'Plates', `${p}.png`));
  for (let i = 0; i < 6; i++) for (const st of STATES) fs.writeFileSync(path.join(UP, 'Bots', `bot${i + 1}-${st}.svg`), botSvg(i, st), 'utf8');
  console.log('upload files:', fs.readdirSync(path.join(UP, 'Plates')).length + fs.readdirSync(path.join(UP, 'Bots')).length);
  process.exit(0);
}

const BLOBS = JSON.parse(fs.readFileSync(path.join(OUT, 'blobs.json'), 'utf8'));
const blob = (key) => { const b = BLOBS[key]; if (!b) throw new Error(`no upload for ${key}`); return `/_blob/${b.id}`; };
fs.rmSync(PROJ, { recursive: true, force: true });

// ---------- tokens.json, in the list shape the page reads ----------
const C = T.color;
const colorTokens = [
  ['plate-slab', C.plate.slab, 'The slab: the ground of every deck picture. Satin-anodised aluminium; never a flat UI background elsewhere.'],
  ['plate-chamfer', C.plate.chamfer, 'The polished chamfer on every cut edge (wells, screen opening, strip).'],
  ['plate-well-floor', C.plate.wellFloor, 'The floor of a key well, seen round the cap.'],
  ['plate-strip-ring', C.plate.stripRing, 'The steel ring round the effort strip.'],
  ['plate-strip-crystal', C.plate.stripCrystal, 'The effort strip itself, flush sapphire.'],
  ['plate-page', C.plate.page, 'The page behind a deck picture in documents and canvases.'],
  ['key-action', C.key.action, 'Every action key cap (Deny, Always Allow, Redirect, Cancel, Send, saved replies). Matte.'],
  ['key-primary', C.key.primary, 'The Allow cap, the only coloured cap.'],
  ['key-glass-tint', C.key.glassTint, 'The tinted glass of a number key, over key-glass-face.'],
  ['key-glass-face', C.key.glassFace, 'The pale face under a number key’s glass, where its light shows.'],
  ['key-dot-unlit', C.key.dotUnlit, 'A number key’s light dot when its key has no session.'],
  ['legend-action', C.legend.action, 'Legends on key-action caps (about 6:1 on key-action).'],
  ['legend-glass', C.legend.glass, 'Numbers on glass keys.'],
  ['legend-primary', C.legend.primary, 'The legend on key-primary. Source pair: about 3.8:1 on key-primary, below 4.5:1 for its 15-point semibold legend; kept exact, flagged.'],
  ['legend-unlit', C.legend.unlit, 'The legend of a key that does nothing right now. Deliberately faint (about 3:1 on key-action): it reads as off.'],
  ['legend-etch-dark', C.legend.etchDark, 'The dark edge above an etched legend (text-shadow, 1 point up).'],
  ['legend-etch-light', C.legend.etchLight, 'The light edge below an etched legend (text-shadow, 1 point down).'],
  ['island-ground', C.island.ground, 'The island screen: true black glass.'],
  ['island-text', C.island.text, 'Primary text on island-ground: titles, rows, what was said.'],
  ['island-text-secondary', C.island.textSecondary, 'Secondary text on island-ground: subtitles, footers, asleep rows, a prompt not yet spoken.'],
  ['island-number', C.island.number, 'Numbers that are only labels on island-ground (page counts).'],
  ['island-sheen-edge', C.island.sheenEdge, 'The hairline sheen round the island’s glass.'],
  ['island-listening', C.island.listening, 'The listening light while Redirect is held.'],
  ['island-mark', C.island.mark, 'Both corner marks: the link glyph and the usage ring’s number. One colour, so they read as a pair.'],
  ...Object.entries(C.badge).flatMap(([k, v]) => [
    [`badge-${k}`, v.fg, `Status ${k}: the glyph and words of a result card on island-ground.`],
    [`badge-${k}-bg`, v.bg, `The disc behind a ${k} result glyph.`],
  ]),
  ...C.bot.body.map((v, i) => [`bot-body-${i + 1}`, v, `Bot body ${i + 1}, and the light of the key its session sits on. A session’s colour, never a state.`]),
  ...C.bot.hair.map((v, i) => [`bot-hair-${i + 1}`, v, `Bot hair or hat colour ${i + 1}.`]),
  ['bot-ink', C.bot.ink, 'Bot faces: eyes, mouths, outlines.'],
  ['bot-white', C.bot.white, 'Bot eye whites and highlights.'],
];
const tyStyle = (name, t, extra = {}) => ({ name, fontSize: `${t.size}px`, lineHeight: `${t.lineHeight}px`, fontWeight: t.weight ?? 400,
  ...(t.tracking == null ? {} : { letterSpacing: typeof t.tracking === 'number' ? `${t.tracking}px` : t.tracking }), ...extra });
const TI = T.type.island;
const tokens = {
  name: 'Pipdeck',
  version: 1,
  meta: { source: 'design/system/tokens.json in the remote-mouse repository; generated by design/system/gen-ds.mjs' },
  color: { themes: [{ id: 'dark', name: 'Dark' }], tokens: colorTokens.map(([name, value, usage]) => ({ name, value, usage })) },
  type: {
    fonts: [{ family: 'Allo', file: 'fonts/AlloVariable.woff2', weight: '100 900' }],
    families: { sans: 'Allo, -apple-system, "SF Pro Text", "Segoe UI", sans-serif', mono: 'Menlo, ui-monospace, "SF Mono", monospace' },
    groups: [
      { name: 'Keys', family: 'sans', styles: [
        tyStyle('key-legend', T.type.legend, { sample: 'allow', usage: 'Every word legend, etched (legend-etch-dark above, legend-etch-light below). Lower case.' }),
        { name: 'key-number', fontSize: `${T.type.keyNumber.size}px`, lineHeight: 1, fontWeight: T.type.keyNumber.weight, letterSpacing: `${T.type.keyNumber.tracking}px`, sample: '1 2 3 4 5 6', usage: 'Number key legends, centred on the glass.' },
        tyStyle('key-hint', T.type.keyHint, { sample: 'hold to talk', usage: 'The one hint, opposite Redirect’s glyph, at 55% of the legend colour.' }),
      ] },
      { name: 'Island', family: 'sans', styles: [
        tyStyle('island-title', TI.title, { sample: 'Users API migration', usage: 'A session’s name and screen titles such as Layout.' }),
        tyStyle('island-list-title', TI.listTitle, { sample: 'Pips', usage: 'The list’s and Settings’ title: smaller, so the top row stays quiet.' }),
        tyStyle('island-say', TI.say, { sample: 'Use the staging database instead.', usage: 'What was said or will be sent, in a box.' }),
        tyStyle('island-row', TI.row, { sample: 'Running tests', usage: 'A session row: the step, or the title at rest. One line.' }),
        { ...tyStyle('island-body', TI.body), family: 'mono', sample: 'Running the tests now to check nothing else broke', usage: 'What the agent wrote: its last message in a session view, a finished turn. Mono, like commands.' },
        tyStyle('island-button', TI.button, { sample: 'Done', usage: 'Buttons on the island (semibold for the blue one).' }),
        tyStyle('island-sub', TI.sub, { sample: 'Needs approval', usage: 'Subtitles and section labels, in island-text-secondary.' }),
        { ...tyStyle('island-code', TI.code), family: 'mono', sample: 'npm run db:migrate', usage: 'A command waiting for approval.' },
        tyStyle('island-status', TI.status, { sample: 'Reply: run tests', usage: 'Chips and small status lines.' }),
        tyStyle('island-foot', TI.foot, { sample: 'Request 1 of 1', usage: 'A fact under a box, in island-text-secondary. Never a hint on how to use the screen.' }),
        tyStyle('island-mark', { ...TI.mark, lineHeight: TI.mark.size }, { sample: '62', usage: 'The usage ring’s number, centred on its cap height, in island-mark.' }),
      ] },
    ],
  },
  spacing: { tokens: [
    ['inset-camera', T.layout.island.inset.camera, 'The island’s gap from the camera-side edge of the display.'],
    ['inset-edge', T.layout.island.inset.topBottom, 'The island’s and the key grid’s gap from the top and bottom of the display.'],
    ['content-camera', B.PAD_L, 'Where island content starts on the camera side: the cutout plus 7.'],
    ['grid-gap', T.layout.grid.gap, 'Between key wells.'],
    ['row-gap', T.layout.row.gap, 'Between a row’s bot and its text.'],
    ['key-pad', T.layout.keyPad.y, 'A key’s padding to its legend’s line box; the side padding is optical (13.45 for a 15/18 legend).'],
    ['cap-inset-top', T.layout.keyCap.insetTop, 'Cap to well, top.'],
    ['cap-inset-side', T.layout.keyCap.insetSide, 'Cap to well, sides.'],
    ['cap-inset-bottom', T.layout.keyCap.insetBottom, 'Cap to well, bottom (the cap stands proud).'],
    ['mark-gap', T.layout.mark.gap, 'Between the link glyph and the usage ring.'],
  ].map(([name, v, usage]) => ({ name, value: `${v}px`, usage })).concat([
    { name: 'control-pad', value: `${T.layout.control.button.padYEm}em`, usage: 'Every control’s vertical padding: half an M of its own text. Side padding, height and icons are derived from it (README, Controls).' },
  ]) },
  radius: { tokens: [
    ['display-corner', T.device.displayCorner, 'The iPhone 17 display corner. The one outer value every screen corner derives from.'],
    ['screen', B.SCREEN_R, 'The full-height island: display-corner minus the 14-point inset.'],
    ['well', T.layout.keyWell.radius, 'A key well. The one outer value every key corner derives from.'],
    ['cap', B.CAP_R, 'A keycap: well minus its 3-point inset; also its light and the board key overlay.'],
    ['glass-face', B.CAP_R - 2, 'The face under a glass cap: cap minus 2.'],
    ['row', T.layout.row.radius, 'A session row’s pressed highlight.'],
    ['box', B.BOX.r, 'A text box on the island.'],
    ['field', B.FIELD.r, 'A tappable field (the folder chooser).'],
    ['option', B.OPT.r, 'An option row in a sheet.'],
    ['chip', B.CHIP.r, 'A chip.'],
    ['sheet', B.SHEET.r, 'A sheet’s own corner, where it is far from the display’s corner.'],
    ['button', B.BTN.r, 'A button: a pill, half its height.'],
  ].map(([name, v, usage]) => ({ name, value: `${v}px`, usage })) },
  size: { tokens: [
    ['screen-width', T.device.screen.w, 'The landscape display, iPhone 17.'],
    ['screen-height', T.device.screen.h, 'The landscape display, iPhone 17.'],
    ['island-narrow', T.layout.island.narrow.w, 'The island at rest (the session list).'],
    ['island-wide', T.layout.island.wide.w, 'The island with something to read; the keys slide aside.'],
    ['island-height', T.layout.island.narrow.h, 'The island: always full height, results included.'],
    ['bot', T.bot.size, 'Every bot, in rows, headers and cards.'],
    ['row-height', T.layout.row.h, 'A session row.'],
    ['mark', T.layout.mark.size, 'The link disc and the usage ring.'],
    ['mark-glyph', T.layout.mark.glyph, 'The link glyph inside its disc; its stroke is the ring number’s stem.'],
    ['key-dot', T.layout.keyDot.size, 'A number key’s light dot.'],
    ['button-height', B.BTN.h, 'Derived: line height + 2 x control-pad.'],
    ['chip-height', B.CHIP.h, 'Derived: line height + 2 x control-pad.'],
    ['strip-width', T.layout.strip.w, 'The effort strip.'],
  ].map(([name, v, usage]) => ({ name, value: `${v}px`, usage })) },
};
write('tokens.json', JSON.stringify(tokens, null, 2) + '\n');

// ---------- fonts and the shared stylesheet ----------
fs.mkdirSync(path.join(PROJ, 'fonts'), { recursive: true });
fs.copyFileSync(path.join(ROOT, 'design/mockups/project/fonts/AlloVariable.woff2'), path.join(PROJ, 'fonts/AlloVariable.woff2'));
let bundleCss = B.css;
for (const p of PLATES) bundleCss = bundleCss.split(`url(plate/${p}.png)`).join(`url(${blob(`Plates/${p}.png`)})`);
bundleCss = bundleCss.split('.pl-layout{background-image:url(plate/layout.png)}').join('').split('.pl-pair{background-image:url(plate/pair.png)}').join('').split(',.pl-layout .lit').join('').split('url(fonts/AlloVariable.woff2)').join('url(../fonts/AlloVariable.woff2)');
const missing = bundleCss.match(/url\(plate\/[^)]*\)/g);
bundleCss = `/* Pipdeck: the boards' stylesheet (design/mockups/gen-boards.mjs), plates pointed at this system's uploads */\n@font-face{font-family:Allo;src:url(../fonts/AlloVariable.woff2) format("woff2");font-weight:100 900}\n.ds-frame{background:${C.plate.page};padding:16px;font-family:Allo,-apple-system,"SF Pro Text",sans-serif;color:#fff}\n.ds-crop{position:relative;overflow:hidden;border-radius:12px}\n.ds-crop>.dev{position:absolute}\n.ds-label{font-size:12px;line-height:16px;color:${C.island.textSecondary};margin:10px 2px 0}\n` + bundleCss;
write('components/bundle.css', bundleCss);

// ---------- previews ----------
const card = (group, height, subtitle, body, width) => `<!-- @dsCard group="${group}" height=${height}${width ? ` width=${width}` : ''} subtitle="${subtitle}" -->
<!doctype html>
<html><head><meta charset="utf-8"></head>
<body style="margin:0;background:${C.plate.page}">
<div class="ds-frame">
${body}
</div>
<script>/* static preview */</script>
</body></html>
`;
const crop = (o, x, y, w, h) => `<div class="ds-crop" style="width:${w}px;height:${h}px"><div style="position:absolute;left:${-x}px;top:${-y}px">${B.deckHtml(o)}</div></div>`;
const S = B.S, off = [...B.answer, ...B.vox];
const sixStates = S.map((s, i) => ({ ...s, state: ['run', 'done', 'idle', 'think', 'err', 'wait'][i] }));

write('components/Deck/preview.html', card('Deck', 440, 'The whole deck at rest: plate, island and keys', `${B.deckHtml({ layout: 'narrow', island: B.vList(S), off })}`, 906));
write('components/Key/preview.html', card('Keys', 420, 'Action keys, Allow and number keys while a request waits', crop({ sessions: B.waiting, island: B.vReq, off: B.vox, pressed: ['allow'] }, 338, 8, 534, 386), 566));
write('components/KeyLight/preview.html', card('Keys', 250, 'The six states as light rhythms: running, finished, asleep, thinking, error, waiting', crop({ sessions: sixStates, island: '', off }, 338, 8, 296, 196) + '<p class="ds-label">1 running, 2 finished, 3 asleep, 4 thinking, 5 error, 6 waiting</p>', 328));
const botGrid = `<div style="display:grid;grid-template-columns:repeat(6,48px);gap:10px 14px;align-items:center">${STATES.map((st) => `<span class="ds-label" style="margin:0">${B.result ? { idle: 'Idle', think: 'Thinking', run: 'Running', wait: 'Waiting', done: 'Finished', err: 'Errored' }[st] : st}</span>`).join('')}${[0, 1, 2, 3, 4, 5].map((i) => STATES.map((st) => `<span style="display:flex;justify-content:center">${B.bot(i, st, 40)}</span>`).join('')).join('')}</div>`;
write('components/Bot/preview.html', card('Island', 420, 'Six characters, six states: the character is the session, the face is the state', `<style>${clayStyle}</style>${botGrid}`, 420));
const islandAlone = (inner, w = T.layout.island.narrow.w, h = T.layout.island.narrow.h, r = B.SCREEN_R) => `<div class="dev" style="background:none;width:${w + 28}px;height:${h + 36}px"><div class="isl" style="top:18px;width:${w}px;height:${h}px;border-radius:${r}px">${inner}</div><span class="cam" aria-hidden="true" style="left:${T.layout.island.camera.cx - 13}px;top:${(h + 36) / 2 - 13}px"></span></div>`;
write('components/SessionRow/preview.html', card('Island', 420, 'Rows sort waiting, working, finished and errored, idle, unassigned; every row says what it is doing or its state', islandAlone(B.vList([...S.slice(0, 5), null])), 300));
const allowed = B.vResult({ i: 0, state: 'run', tone: 'green', icon: 'check', label: 'Allowed', box: '      <div class="bx code">npm run db:migrate -- --env production</div>', foot: 'Running it now. Back to the list in two seconds.' });
write('components/Island/preview.html', card('Island', 440, 'A request, then its result in place, at full height', `<div style="display:flex;gap:16px;align-items:flex-start">${islandAlone(B.vReq, T.layout.island.wide.w)}${islandAlone(allowed, T.layout.island.wide.w)}</div>`, 760));
write('components/Settings/preview.html', card('Island', 440, 'The list’s last page: Keys opens layout mode, PC opens pairing', islandAlone(B.vSettings), 300));
write('components/Marks/preview.html', card('Island', 120, 'The link glyph and the usage ring: one size, one colour, one weight', `<div style="background:#000;border-radius:16px;padding:18px;display:inline-flex;align-items:center;gap:14px"><span class="big" style="color:#fff">Pips</span>${B.marks(62, 'Closest limit: 62% of its 5-hour window')}</div>`, 300));
const ctl = `<div style="background:#000;border-radius:24px;padding:18px 18px 18px 22px;display:flex;flex-direction:column;gap:12px;width:320px;box-sizing:border-box">
<div style="display:flex;gap:8px"><button class="cap">Add</button><button class="cap blue">Done</button></div>
<div style="display:flex;gap:5px;flex-wrap:wrap"><span class="chip">Deny</span><span class="chip">Allow</span><span class="chip">Reply: run tests</span></div>
<div class="field" role="button" aria-label="Folder remote-mouse">${B.svg('M3.5 7a2 2 0 0 1 2-2h4l2 2.2h7a2 2 0 0 1 2 2V17a2 2 0 0 1-2 2h-13a2 2 0 0 1-2-2Z', B.FIELD.icon, 'rgba(235,235,245,.6)', 1.8)}<span>remote-mouse</span>${B.svg('M9 6l6 6-6 6', B.FIELD.icon, 'rgba(235,235,245,.6)', 2.4)}</div>
<div class="bx say" style="flex-grow:0">Use the staging database instead.</div>
<div class="bx code" style="flex-grow:0">npm run db:migrate</div>
</div>`;
write('components/Controls/preview.html', card('Island', 330, 'Button, chip, field and boxes: text style plus half an M, the rest derived', ctl, 360));
write('components/EffortStrip/preview.html', card('Keys', 420, 'Sliding the strip; the island lists the five levels at full height', crop({ island: B.vEffort, off, strip: 'turn' }, 0, 0, 874, 402), 906));

// ---------- guidelines ----------
const guide = {
  Deck: `The whole deck: one landscape screen with the island on the camera side and twenty key wells on the right.

Use it as the frame for any screen of the app. The plate never changes: only the island's content, the key lights and the press movement do. Provide the island's content and the session list; the keys and their legends are fixed.

- The island rests at \`island-narrow\` (240) and widens to \`island-wide\` (320) when there is something to read; the key grid slides from x 268 to 348 with it.
- It is always full height. A result replaces the content in place, under the session's header, and the list comes back after about two seconds.
- Pressing a number opens its session in one movement while the island widens: the other rows and the title fade out by halfway, the chosen row slides up to the top row and its box slides up from under the bottom edge. Closing plays it backwards.
- The list's last page is Settings; the page dots are centred.
- Do not add keys, icons on keys or content outside the island.`,
  Key: `A key: a soft cap in a well, with a fixed legend etched into it.

Each key does one action and keeps its legend, place and finish for ever. Provide only whether it is live (\`legend-action\`) or does nothing right now (\`legend-unlit\`), and whether it is pressed.

- Legends are \`key-legend\`, lower case, \`key-pad\` from the bottom and the optical side padding (13.45) from the side.
- Wide keys (Deny, Allow, Redirect, Send) carry a small stroke glyph in a legend-line-height square, \`key-pad\` from the corner. Single-cell keys carry the word only.
- \`key-primary\` (Allow) is the only coloured cap. Never tint another.
- A press moves the cap down 3 points in 30 ms and back in 90 ms, with no overshoot.`,
  KeyLight: `A number key's light: the session's bot colour, shown under the glass, its rhythm the session's state.

Provide the key's session (its \`bot-body-*\` colour) and state. The colour says which session; the rhythm says what it is doing, so no state depends on telling hues apart.

| State | Rhythm |
|---|---|
| Asleep | steady at 0.12 |
| Thinking | breathes 0.25 to 0.85 over 2.6 s |
| Running | shimmers 0.62 to 0.92 over 0.9 s |
| Waiting | blinks on and nearly off every 0.8 s |
| Finished | steady at 0.95 |
| Error | steady at 0.9 with a double flicker every 2.2 s |

The light is rendered under the cap (a lit frame faded in by opacity), never painted over it. Respect reduced motion: hold each state at its steady level.`,
  Bot: `A bot: the clay character that stands for one session.

Provide the session's character (assigned when it starts: a body colour, a head, one hair or hat, parts) and its state. The character never changes for that session; the face shows the state. Draw every bot at \`bot\` (32) in rows, headers and cards.

- No two running bots share a body colour, or a hair or hat.
- Bots pop in over 280 ms with a 1.08 overshoot, and pop out over 200 ms to 0.6 and transparent before their row leaves.
- The six SVGs per character in Assets / Bots are the reference drawings.`,
  SessionRow: `A session row on the island's list: the bot and one line of text.

Provide the session's state and its words. A running row shows only its current step, in -ing form, one line ("Editing nightly.ts"); a thinking row says "Thinking"; a waiting row shows "Asking to <action>"; a row at rest says its state: "Idle", "Finished" or "Errored". The title shows in the session's header.

- Rows sort: waiting, working, finished and error, asleep, unassigned.
- Asleep rows use \`island-text-secondary\` at weight 500. An unassigned row has a 32-point dashed ring and "Press <n> to start one".
- No row numbers: the bot's colour is its key's light.`,
  Island: `The island: a black glass screen beside the camera that never collapses to a pill.

Provide the view: the list, a request, listening, a transcript, a session, a result or the effort steps. Content starts at \`content-camera\` (44) on the camera side so there is no dead space beside it; titles use \`island-title\`, secondary lines \`island-sub\` and \`island-foot\`.

- Its corner is derived: \`screen\` (48), at full height always; there is no half-height card.
- Nothing is removed mid-animation: the screen narrows before the list comes back.`,
  Settings: `The session list's last page: the same title row and corner marks, then Keys (opens layout mode: under the heading "Add a Key", the island holds the keys not on the deck, dragged into an empty well; Done ends it) and PC (opens pairing).

Swipe the list to reach it; the dots at the bottom are centred on the island. There is no separate settings screen and no Add a Key sheet.`,
  Marks: `The corner marks: the link glyph and the usage ring, side by side at the end of the island's first line.

Provide the link (a monitor for sessions on this PC) and the closest usage limit as a percentage. Both are \`mark\` (20) and \`island-mark\` in colour; the glyph's stroke equals the number's stem, so they read as one weight. The number is centred on its cap height.`,
  Controls: `Controls on the island: button, chip, field and text box.

Each control is a text style plus \`control-pad\` (half an M of that text); everything else is derived. Side padding = vertical padding + (line height - cap height) / 2. Height = line height + 2 x vertical padding. An icon is a square one line-height tall with the vertical padding on every side. A pill's corner is half its height; a border counts inside the padding. Never type a control's height, padding or icon size.`,
  EffortStrip: `The effort strip: a flush sapphire strip on the right edge, as tall as the Allow cap.

Provide the current effort and the levels the agent offers. Sliding lights the strip and lists the five levels on the island, the current one marked "now" and the chosen one highlighted; the result replaces the "Effort" line in place. Letting go sets the effort from the next message.`,
};
for (const [k, v] of Object.entries(guide)) write(`components/${k}/README.md`, `# ${k}\n\n${v}\n`);

// ---------- the brand book ----------
write('README.md', fs.readFileSync(path.join(HERE, 'ds-readme.md'), 'utf8'));

// ---------- cover ----------
write('components/Cover/preview.html', fs.readFileSync(path.join(HERE, 'ds-cover.html'), 'utf8'));

// ---------- the index ----------
const group = (name, tile, prefix) => {
  const files = Object.fromEntries(Object.entries(BLOBS).filter(([k]) => k.startsWith(prefix + '/') && !k.includes('/half')).map(([k, b]) => {
    const n = k.slice(prefix.length + 1); return [n, { name: n, blob: b.id, size: b.size, type: b.type }];
  }));
  return { name, tile, order: Object.keys(files), files };
};
const index = {
  v: 3, layout: 'files', createdOnFiles: { v: 1, at: process.env.DS_CREATED_AT ?? new Date().toISOString() },
  title: 'Pipdeck', namespace: 'Pipdeck', libraries: [], sections: {}, groups: ['Plates', 'Bots'],
  assetGroups: { Plates: group('Plates', 'l', 'Plates'), Bots: group('Bots', 's', 'Bots') },
  blobs: {}, docs: { readme: 'project/README.md', sections: [] },
  lastChange: { by: 'Amogh Paruvelli', at: new Date().toISOString(), via: 'Claude Code', note: 'Built from design/system/tokens.json and the board generator' },
};
write('design-system.json', JSON.stringify(index, null, 2) + '\n');
write('assets/Plates/README.md', '# Plates\n\nThe deck rendered once from the 3D scene (`deck3d.html?plate`). `narrow` and `wide` are the island\'s two widths (it is always full height); each `-lit` frame has every number key lit at full level under its glass. Lay a lit frame exactly over its plate and fade it per key by the light level; never paint light over a cap.\n');
write('assets/Bots/README.md', '# Bots\n\nThe six demo characters (bot1 to bot6, matching keys 1 to 6) in each state: idle (asleep), think, run, wait, done, err. Each SVG carries its own animation styles. Draw bots at 32 points in the app.\n');

const files = [];
(function walk(d) { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const f = path.join(d, e.name); e.isDirectory() ? walk(f) : files.push(path.relative(OUT, f).split(path.sep).join('/')); } })(PROJ);
fs.writeFileSync(path.join(OUT, 'files.json'), JSON.stringify(files, null, 2));
console.log(`project files: ${files.length}; css plate urls left: ${missing ? missing.length : 0}`);
