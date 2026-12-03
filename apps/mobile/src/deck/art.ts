// Made by design/mockups/key-slices.py from the narrow plate render. Do not edit by hand.
import type { ImageSourcePropType } from 'react-native';

export interface Slices {
  l: ImageSourcePropType;
  m: ImageSourcePropType;
  r: ImageSourcePropType;
  /** Width of each end slice, in points. */
  end: number;
  h: number;
}

/** The slab's colour in the render (flat, apart from a grain too faint to see). */
export const SLAB = '#46474A';
/** Round a well, the art reaches this far past the well's edge. */
export const WELL_MARGIN = 4;
/** The opening's art, in plate points: x and y of its top left, and its width beside the narrow screen. */
export const OPENING = { x: 4, y: 8, w: 258, h: 386 };
/** The effort strip's slot, in plate points. */
export const STRIP_ART = { x: 826, y: 104, w: 34, h: 194 };

export const ART = {
  wellOne: { l: require('../../assets/deck/well-one-l.png'), m: require('../../assets/deck/well-one-m.png'), r: require('../../assets/deck/well-one-r.png'), end: 22, h: 92 },
  wellTwo: { l: require('../../assets/deck/well-two-l.png'), m: require('../../assets/deck/well-two-m.png'), r: require('../../assets/deck/well-two-r.png'), end: 22, h: 186 },
  capGlass: { l: require('../../assets/deck/cap-glass-l.png'), m: require('../../assets/deck/cap-glass-m.png'), r: require('../../assets/deck/cap-glass-r.png'), end: 16, h: 75 },
  capAction: { l: require('../../assets/deck/cap-action-l.png'), m: require('../../assets/deck/cap-action-m.png'), r: require('../../assets/deck/cap-action-r.png'), end: 16, h: 75 },
  capPrimary: { l: require('../../assets/deck/cap-primary-l.png'), m: require('../../assets/deck/cap-primary-m.png'), r: require('../../assets/deck/cap-primary-r.png'), end: 16, h: 169 },
  glowCap: require('../../assets/deck/glow-cap.png'),
  glowSpill: require('../../assets/deck/glow-spill.png'),
  opening: { l: require('../../assets/deck/opening-l.png'), m: require('../../assets/deck/opening-m.png'), r: require('../../assets/deck/opening-r.png'), end: 70, h: 386 },
  strip: require('../../assets/deck/strip.png'),
};
