import type { KeyId } from '@deck/protocol';
import { concentric, T } from '../island/tokens';
import type { Glyph } from '../layout';

/**
 * The deck's geometry in plate points (handoff T19, brief K-2, K-11, N-5). The same maths as
 * design/render/deck3d.html and design/mockups/gen-boards.mjs, from design/system/tokens.json, so the keys
 * sit exactly on the wells of the rendered plate (assets/plate, 874 x 402 at 2x).
 */
export const PLATE = T.device.screen as { w: number; h: number };
const G = T.layout.grid;
const CAP = T.layout.keyCap;
const LG = T.type.legend;
const CAPH = T.type.capHeight;

export const WELL_R = T.layout.keyWell.radius;
export const CAP_R = concentric(WELL_R, [CAP.insetTop, CAP.insetSide]);
/** The cap's face stands proud of the plate, so legends sit this far above the cap's footprint (gen-boards). */
export const CAP_LIFT = 2.5;

/** The key's padding to a legend's line box, and the optical side padding (tokens layout.keyPad, layout.optical). */
export const KEY_PAD = T.layout.keyPad.y;
export const KEY_PX = KEY_PAD + (LG.lineHeight - CAPH * LG.size) / 2;
/** A key glyph is a legend-line-height square at KEY_PAD from the corner. */
export const KEY_ICON = LG.lineHeight;
export const DOT = T.layout.keyDot.size;
/** The number key's light, centred where a glyph would be. */
export const KEY_DOT = KEY_PAD + (LG.lineHeight - DOT) / 2;
const HT = T.type.keyHint;
/** The hint's cap top level with the legend's side gap. */
export const HINT_TOP = KEY_PX - (HT.lineHeight - CAPH * HT.size) / 2;

export type KeyKind = 'glass' | 'action' | 'primary';

export interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface PlateKey {
  id: KeyId;
  kind: KeyKind;
  /** The session number on a number key. */
  num?: number;
  legend?: string;
  spoken: string;
  glyph?: Glyph;
  hint?: string;
  right?: boolean;
  /** The well, cut into the slab. */
  well: Box;
  /** The cap's footprint in the well. */
  cap: Box;
}

const DEFS: (Omit<PlateKey, 'well' | 'cap' | 'kind' | 'spoken'> & { c: number; r: number; w?: number; h?: number; kind?: KeyKind; spoken?: string })[] = [
  { id: 'session1', c: 0, r: 0, num: 1 },
  { id: 'session2', c: 1, r: 0, num: 2 },
  { id: 'session3', c: 2, r: 0, num: 3 },
  { id: 'deny', c: 3, r: 0, w: 2, kind: 'action', legend: 'deny', glyph: 'cross' },
  { id: 'session4', c: 0, r: 1, num: 4 },
  { id: 'session5', c: 1, r: 1, num: 5 },
  { id: 'session6', c: 2, r: 1, num: 6 },
  { id: 'allow', c: 3, r: 1, w: 2, h: 2, kind: 'primary', legend: 'allow', glyph: 'check', right: true },
  // The two saved replies are examples. The real ones are written on the PC (R-1).
  { id: 'reply1', c: 0, r: 2, kind: 'action', legend: 'run\ntests', spoken: 'Saved reply: run tests' },
  { id: 'reply2', c: 1, r: 2, kind: 'action', legend: 'explain', spoken: 'Saved reply: explain' },
  { id: 'alwaysAllow', c: 2, r: 2, kind: 'action', legend: 'always\nallow', spoken: 'Always allow for this session' },
  { id: 'redirect', c: 0, r: 3, w: 2, kind: 'action', legend: 'redirect', glyph: 'mic', hint: 'hold to talk', spoken: 'Redirect, hold to talk' },
  { id: 'cancel', c: 2, r: 3, kind: 'action', legend: 'cancel' },
  { id: 'send', c: 3, r: 3, w: 2, kind: 'action', legend: 'send', glyph: 'arrowUp', right: true },
];

/**
 * The keys beside the screen, which keeps one size (K-7, the user 2026-12-03).
 *
 * With the camera on the right the plate is mirrored (see `mirrored`), which would turn every row round: 3 2 1. So for
 * that side the one-wide keys of the top three rows swap columns first, and the mirror puts them back in reading
 * order: 1 2 3 / 4 5 6 and run tests, explain, always allow (the user, 2026-12-03: "Yes, fix the order"). The wide keys
 * and the bottom row stay mirrored, so Deny, Allow and Send keep the outside edge.
 */
export function plateKeys(cameraRight = false): PlateKey[] {
  const left = G.leftNarrow;
  const colW = (G.right - left - G.gap * (G.cols - 1)) / G.cols;
  const rowH = (G.bottom - G.top - G.gap * (G.rows - 1)) / G.rows;
  return DEFS.map(({ c: col, r, w = 1, h = 1, kind, spoken, ...k }) => {
    const c = cameraRight && w === 1 && h === 1 && r <= 2 && col <= 2 ? 2 - col : col;
    const well = { x: left + c * (colW + G.gap), y: G.top + r * (rowH + G.gap), w: w * colW + (w - 1) * G.gap, h: h * rowH + (h - 1) * G.gap };
    const cap = { x: well.x + CAP.insetSide, y: well.y + CAP.insetTop, w: well.w - 2 * CAP.insetSide, h: well.h - CAP.insetTop - CAP.insetBottom };
    return {
      ...k,
      kind: kind ?? 'glass',
      spoken: spoken ?? (k.num ? `Session ${k.num}` : k.legend!),
      well,
      cap,
    };
  });
}

/** The effort strip: beside the grid, spanning the Allow cap (tokens layout.strip). */
export function stripBox(): Box {
  const S = T.layout.strip;
  const rowH = (G.bottom - G.top - G.gap * (G.rows - 1)) / G.rows;
  return { x: S.cx - S.w / 2, y: G.top + rowH + G.gap + 3, w: S.w, h: 2 * rowH + G.gap - 9 };
}

/** A box seen from the other side, for a phone held with the camera on the right (the render has it on the left). */
export function mirrored(b: Box, flip: boolean): Box {
  return flip ? { ...b, x: PLATE.w - b.x - b.w } : b;
}
