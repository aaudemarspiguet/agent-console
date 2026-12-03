import { useRef } from 'react';
import { Animated, Image, type ImageSourcePropType, Pressable, StyleSheet, Text, View } from 'react-native';
import type { KeyId } from '@deck/protocol';
import { Glyph } from '../Glyph';
import { PRESS_DROP, pressDown, pressUp } from '../pressFeel';
import { T } from '../island/tokens';
import { type Rhythm, useRhythm } from './rhythm';
import { CAP_LIFT, CAP_R, DOT, HINT_TOP, KEY_DOT, KEY_ICON, KEY_PAD, KEY_PX, mirrored, type Box, type PlateKey as Def } from './geometry';
import { ART, type Slices, WELL_MARGIN } from './art';

/**
 * One key on the rendered plate (handoff T19), built from the render's art cut in slices (design/mockups/
 * key-slices.py) so it can change width smoothly: as the screen widens, every key slides and narrows on the
 * screen's spring, and widens back as it narrows, like the old prototype's keys making room (the user,
 * 2026-12-03: "responsively changing and not just looking like a slideshow transition"). The cap travels when
 * pressed (K-4) over the well's floor, with the legend etched on it in Allo. A number key's light comes from
 * under the cap: a mask of the light the 3D scene renders there, tinted with the session's bot colour and faded
 * by its state's rhythm (A-3, tokens material.keyGlow). It is never painted over the cap.
 */
const L = T.color.legend;
const LG = T.type.legend;
const HT = T.type.keyHint;
const NUM = T.type.keyNumber;
/** How strong the light is at full level, and how far its colour is mixed with white: matched to the lit render by eye. */
const GLOW_ALPHA = 0.75;
const GLOW_WHITE = 0.45;

/** The bot's colour mixed toward white, as the light reads through the frosted cap. */
export function lightColour(hex: string): string {
  const n = parseInt(hex.slice(1), 16);
  const mix = (c: number) => Math.round(c * (1 - GLOW_WHITE) + 255 * GLOW_WHITE);
  return `rgb(${mix((n >> 16) & 255)},${mix((n >> 8) & 255)},${mix(n & 255)})`;
}

type Num = number | Animated.AnimatedInterpolation<number>;

/** A box that moves between where it sits beside the narrow screen and beside the wide one. */
export interface Span {
  x: Num;
  w: Num;
}

/** Interpolates a box between its narrow and wide places; the spring's overshoot carries through. */
export function span(wide: Animated.Value, narrow: Box, wideBox: Box, flip: boolean, grow = 0): Span {
  const a = mirrored(narrow, flip);
  const b = mirrored(wideBox, flip);
  const lin = (from: number, to: number) => wide.interpolate({ inputRange: [0, 1], outputRange: [from, to] });
  return { x: lin(a.x - grow, b.x - grow), w: lin(a.w + 2 * grow, b.w + 2 * grow) };
}

/**
 * Art in three slices: the ends keep their corners and the middle strip stretches. With the camera on the right
 * the whole piece is mirrored, as the plate was.
 *
 * Each slice is a View placed by its edges with the picture filling it. An Image given a required file takes that
 * file's own pixel size as its width and height, which beats left, right and bottom: the middle stayed a 4-point
 * sliver and the ends hung twice too tall below the key (the grey bars on the phone, 2026-12-03).
 */
function Slice({ source, place }: { source: ImageSourcePropType; place: object }) {
  return (
    <View style={[styles.slice, place]}>
      <Image source={source} fadeDuration={0} resizeMode="stretch" style={styles.fill} />
    </View>
  );
}

export function Stretch({ art, flip }: { art: Slices; flip: boolean }) {
  return (
    <View style={[StyleSheet.absoluteFill, flip && styles.flip]} pointerEvents="none">
      <Slice source={art.l} place={{ left: 0, width: art.end }} />
      <Slice source={art.m} place={{ left: art.end - 0.5, right: art.end - 0.5 }} />
      <Slice source={art.r} place={{ right: 0, width: art.end }} />
    </View>
  );
}

interface Props {
  /** The key beside the narrow screen, and beside the wide one: the same key, in two places. */
  k: Def;
  kw: Def;
  /** 0 narrow, 1 wide: the screen's spring (Island.tsx). */
  wide: Animated.Value;
  flip: boolean;
  /** The session's bot colour, when a session holds this number key. */
  colour?: string;
  /** The light's rhythm, from the session's state; none when no session holds the key. */
  rhythm: Rhythm | null;
  /** Reduce Motion: the light holds its level. */
  still: boolean;
  unlit: boolean;
  onPress: (id: KeyId) => void;
  onDown?: (id: KeyId) => void;
  onUp?: (id: KeyId) => void;
}

export function PlateKey({ k, kw, wide, flip, colour, rhythm, still, unlit, onPress, onDown, onUp }: Props) {
  const level = useRhythm(rhythm, still);
  const travel = useRef(new Animated.Value(0)).current;
  const glass = k.kind === 'glass';
  const tall = k.well.h > 2 * T.layout.grid.gap + 100;
  const wellArt = tall ? ART.wellTwo : ART.wellOne;
  const capArt = k.kind === 'glass' ? ART.capGlass : k.kind === 'primary' ? ART.capPrimary : ART.capAction;
  const tint = colour ? lightColour(colour) : undefined;
  const glow = level.interpolate({ inputRange: [0, 1], outputRange: [0, GLOW_ALPHA] });
  const dot = level.interpolate({ inputRange: [0, 1], outputRange: [T.material.keyGlow.dotMin, 1] });
  // The cap darkens a little as it goes down, as the boards' pressed key.
  const shade = travel.interpolate({ inputRange: [0, PRESS_DROP], outputRange: [0, 0.22], extrapolate: 'clamp' });
  const outer = span(wide, k.well, kw.well, flip, WELL_MARGIN);
  const well = span(wide, k.well, kw.well, flip);
  const cap = span(wide, k.cap, kw.cap, flip);
  const ink = unlit ? L.unlit : L[k.kind];
  const right = !!k.right;
  const at = (b: Span, y: number, h: number) => ({ position: 'absolute' as const, left: b.x, width: b.w, top: y, height: h });

  return (
    <>
      <Animated.View pointerEvents="none" style={at(outer, k.well.y - WELL_MARGIN, wellArt.h)}>
        <Stretch art={wellArt} flip={flip} />
        {glass && tint ? (
          <Animated.Image source={ART.glowSpill} fadeDuration={0} resizeMode="stretch" style={[StyleSheet.absoluteFill, styles.fill, { tintColor: tint, opacity: glow }]} />
        ) : null}
      </Animated.View>
      {/* The well's floor, seen when the cap goes down. */}
      <Animated.View pointerEvents="none" style={[styles.floor, at(cap, k.cap.y, k.cap.h)]} />
      <Animated.View pointerEvents="none" style={[at(cap, k.cap.y, k.cap.h), { transform: [{ translateY: travel }] }]}>
        <View style={styles.clip}>
          <Stretch art={capArt} flip={flip} />
          {glass && tint ? (
            <Animated.Image source={ART.glowCap} fadeDuration={0} resizeMode="stretch" style={[StyleSheet.absoluteFill, styles.fill, { tintColor: tint, opacity: glow }]} />
          ) : null}
          {k.kind === 'primary' && unlit ? <View style={[styles.cover, styles.primaryUnlit]} /> : null}
          <Animated.View style={[styles.cover, styles.shade, { opacity: shade }]} />
        </View>
        {/* The face, where the legends are etched. */}
        <View style={[styles.face, { top: -CAP_LIFT }]}>
          {glass ? (
            <>
              <View style={styles.dot} />
              {tint ? <Animated.View style={[styles.dot, { backgroundColor: colour, boxShadow: `0 0 6px ${colour}`, opacity: dot }]} /> : null}
              <View style={styles.centre}>
                <Text style={[styles.number, { color: L.glass }]}>{k.num}</Text>
              </View>
            </>
          ) : (
            <>
              {k.glyph ? (
                <View style={[styles.glyph, right ? { right: KEY_PAD } : { left: KEY_PAD }]}>
                  <Glyph name={k.glyph} size={KEY_ICON} color={ink} />
                </View>
              ) : null}
              {k.hint ? <Text style={[styles.hint, { color: ink }, right ? { left: KEY_PX } : { right: KEY_PX }]}>{k.hint}</Text> : null}
              <Text
                style={[styles.legend, { color: ink }, k.kind === 'primary' ? styles.etchPrimary : styles.etchAction, right ? { right: KEY_PX, textAlign: 'right' } : { left: KEY_PX }]}
                numberOfLines={2}
              >
                {k.legend}
              </Text>
            </>
          )}
        </View>
      </Animated.View>
      <Animated.View style={at(well, k.well.y, k.well.h)}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={k.spoken}
          accessibilityState={{ disabled: unlit }}
          onPressIn={() => {
            pressDown(travel);
            onDown?.(k.id);
          }}
          onPressOut={() => {
            pressUp(travel);
            onUp?.(k.id);
          }}
          onPress={() => onPress(k.id)}
          style={[StyleSheet.absoluteFill, { borderRadius: T.layout.keyWell.radius }]}
        />
      </Animated.View>
    </>
  );
}

const styles = StyleSheet.create({
  flip: {
    transform: [{ scaleX: -1 }],
  },
  slice: {
    position: 'absolute',
    top: 0,
    bottom: 0,
  },
  fill: {
    width: '100%',
    height: '100%',
  },
  floor: {
    borderRadius: CAP_R,
    borderCurve: 'continuous',
    backgroundColor: T.color.plate.wellFloor,
  },
  clip: {
    position: 'absolute', top: 0, right: 0, bottom: 0, left: 0,
    borderRadius: CAP_R,
    borderCurve: 'continuous',
    overflow: 'hidden',
  },
  cover: {
    position: 'absolute', top: 0, right: 0, bottom: 0, left: 0,
  },
  primaryUnlit: {
    backgroundColor: 'rgba(6,10,20,0.5)',
  },
  shade: {
    backgroundColor: '#000000',
  },
  face: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: CAP_LIFT,
  },
  dot: {
    position: 'absolute',
    top: KEY_DOT,
    left: KEY_DOT,
    width: DOT,
    height: DOT,
    borderRadius: DOT / 2,
    backgroundColor: T.color.key.dotUnlit,
  },
  centre: {
    position: 'absolute', top: 0, right: 0, bottom: 0, left: 0,
    alignItems: 'center',
    justifyContent: 'center',
  },
  number: {
    fontFamily: 'Allo-Medium',
    fontSize: NUM.size,
    letterSpacing: NUM.tracking,
    fontVariant: ['tabular-nums'],
    textShadowColor: 'rgba(0,0,0,0.45)',
    textShadowOffset: { width: 0, height: -1 },
    textShadowRadius: 1,
  },
  glyph: {
    position: 'absolute',
    top: KEY_PAD,
    opacity: T.type.keyGlyph.opacity,
  },
  legend: {
    position: 'absolute',
    bottom: KEY_PAD,
    fontFamily: 'Allo-SemiBold',
    fontSize: LG.size,
    lineHeight: LG.lineHeight,
    letterSpacing: LG.size * 0.01,
  },
  etchAction: {
    textShadowColor: L.etchDark,
    textShadowOffset: { width: 0, height: -1 },
    textShadowRadius: 1,
  },
  etchPrimary: {
    textShadowColor: 'rgba(0,30,80,0.55)',
    textShadowOffset: { width: 0, height: -1 },
    textShadowRadius: 1,
  },
  hint: {
    position: 'absolute',
    top: HINT_TOP,
    fontFamily: 'Allo-Regular',
    fontSize: HT.size,
    lineHeight: HT.lineHeight,
    opacity: HT.opacity,
  },
});
