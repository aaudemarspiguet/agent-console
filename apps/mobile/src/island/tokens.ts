import { Platform, type TextStyle } from 'react-native';
import T from '../../../../design/system/tokens.json';

/**
 * The island's sizes, read from the design system (design/system/tokens.json) and
 * derived the way design/mockups/gen-boards.mjs derives them, so the app and the
 * boards cannot drift apart. Nothing here is typed in that the tokens give.
 */
export { T };

/**
 * The corner rule (tokens layout.concentric, the user's reference chart, 2026-12-03). d is the distance
 * between the edges. Close: concentric, inner = outer - d. Then held at half the outer corner, never
 * below. Far: eases back to the shape's own radius, linearly from d = 1.25 x outer to d = 2 x outer.
 * With unequal insets on a corner's two sides, the smaller sets the concentric part and the larger the
 * ease. Without `own` it is the close part alone. The same as design/mockups/gen-boards.mjs.
 */
export function concentric(outer: number, insets: number[], { border = 0, own }: { border?: number; own?: number } = {}) {
  const near = border + Math.min(...insets);
  const far = border + Math.max(...insets);
  const nested = Math.max(outer / 2, outer - near);
  if (own === undefined) return nested;
  const t = Math.min(1, Math.max(0, (far - 1.25 * outer) / (0.75 * outer)));
  return nested + (own - nested) * t;
}

/** The rule outward: the shape around a corner keeps the centre, inner + border + gap. */
export const around = (inner: number, gap: number, border = 0) => inner + border + gap;

const ISL = T.layout.island;
/** Always full height since brief 37: 366, 18 from the top and bottom (K-7). */
export const HEIGHT = ISL.narrow.h;
export const NARROW_WIDTH = ISL.narrow.w;
/** The screen's corner runs parallel to the display's: 62 - 14 = 48. */
export const SCREEN_R = concentric(T.device.displayCorner, [ISL.inset.camera, ISL.inset.topBottom]);
/** The screen's opening in the slab: 3 points round it, corner 48 + 3 = 51. */
export const OPENING_GAP = T.layout.slab.islandOpeningGap;
export const OPENING_R = around(SCREEN_R, OPENING_GAP);
/** Content clears the camera cutout by 7 points (the user, 2026-12-03). */
export const PAD_CAMERA = T.device.cameraCutout.x + T.device.cameraCutout.w - ISL.x + 7;

/** A view's content box: 22 from the top, 20 on the far side, 18 from the bottom. */
export const VIEW_PAD = { top: 22, far: 20, bottom: 18 };
/**
 * The list's content box: its corner marks sit as far from the top edge as from the
 * right one, so the title row starts there; rows are inset 4 in it.
 */
export const LIST_ROW_X = 4;
export const LIST_PAD = { far: 12, bottom: 18, top: 12 + LIST_ROW_X };
/** The marks sit under the centre of the screen's corner: right inset = corner - half a mark. */
export const MARK = T.layout.mark;
export const MARKS_RIGHT = SCREEN_R - MARK.size / 2;
/** The page dots, centred in the list's bottom padding. */
export const DOTS = T.layout.dots;
export const DOTS_BOTTOM = (LIST_PAD.bottom - DOTS.size) / 2;
export const ROW = T.layout.row;
export const BOT = T.bot.size;

export const COLOR = T.color.island;
export const BADGE = T.color.badge as Record<string, { bg: string; fg: string }>;

/** Allo, as three static instances (assets/fonts, made from the design's AlloVariable). */
export const FONTS = {
  'Allo-Regular': require('../../assets/fonts/Allo-Regular.ttf'),
  'Allo-Medium': require('../../assets/fonts/Allo-Medium.ttf'),
  'Allo-SemiBold': require('../../assets/fonts/Allo-SemiBold.ttf'),
};
const MONO = Platform.select({ ios: 'Menlo', android: 'monospace', default: "ui-monospace, 'SF Mono', Menlo, monospace" });
const family = (weight = 400) => (weight >= 600 ? 'Allo-SemiBold' : weight >= 500 ? 'Allo-Medium' : 'Allo-Regular');

interface TypeToken {
  size: number;
  lineHeight?: number;
  weight?: number;
  tracking?: number | string;
  family?: string;
  numeric?: string;
}
/** A text style from a type token: Allo for everything, mono for commands and what the agent wrote. */
export function text(t: TypeToken, color: string = COLOR.text): TextStyle {
  return {
    color,
    fontFamily: t.family === 'mono' ? MONO : family(t.weight),
    fontSize: t.size,
    lineHeight: t.lineHeight,
    letterSpacing: typeof t.tracking === 'number' ? t.tracking : undefined,
    fontVariant: t.numeric === 'tabular' ? ['tabular-nums'] : undefined,
  };
}
export const TY = T.type.island;

/**
 * A control (tokens layout.control): its text and padYEm give the rest. The side
 * padding is optical, so the gap round the text's cap height is even:
 * px = py + (lineHeight - capHeight x size) / 2.
 */
type ControlName = keyof typeof T.layout.control;
export function control(name: Exclude<ControlName, 'rule' | 'sheet'>, textName?: keyof typeof TY) {
  const c = T.layout.control[name] as { text: string; radius: number | string; padYEm: number; gap?: number };
  const t = TY[(textName ?? c.text) as keyof typeof TY] as TypeToken & { lineHeight: number };
  const py = c.padYEm * t.size;
  const px = py + (t.lineHeight - T.type.capHeight * t.size) / 2;
  const h = t.lineHeight + 2 * py;
  return { py, px, h, r: c.radius === 'pill' ? h / 2 : (c.radius as number), gap: c.gap ?? 0, t };
}
