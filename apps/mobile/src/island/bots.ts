// Which look the session bots (A-11) are drawn in. Both looks take the same characters and states, so this one
// line swaps every bot in the app: the rows, the cards and the Zs.
//
//   'clay'  the clay bots (clay.ts, from design/brand/clay.js), the main look
//   'flat'  the flat bots (flat.ts, from design/brand/flat.js), from the L app-icon sketch
//
// Characters are still dealt by clay.ts's assignCharacter, so a session keeps the same colour and hair or hat
// in either look.

import * as clay from './clay';
import * as flat from './flat';

export type BotStyle = 'clay' | 'flat';
export const BOT_STYLE = 'clay' as BotStyle;

const look = BOT_STYLE === 'flat' ? { draw: flat.drawFlat, ...flat } : { draw: clay.drawClay, ...clay };

export type { Character, ClayState as BotState, Frame } from './clay';
/** One bot's body as an SVG string (24 by 24 view box), in the chosen look. */
export const drawBot = look.draw;
/** A Z for a sleeping bot, in the chosen look. */
export const drawZ = look.drawZ;
/** Where a bot's Zs start, as fractions of its box. */
export const zAnchor = look.zAnchor;
/** How wide a bot's ground shadow is, as a fraction of its box. */
export const shadowWidth = look.shadowWidth;
