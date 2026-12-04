import { useRef } from 'react';
import { Animated, Image, type ImageSourcePropType, Pressable, StyleSheet, Text, View } from 'react-native';
import type { KeyId } from '@deck/protocol';
import { Glyph } from '../Glyph';
import { PRESS_DROP, pressDown, pressUp } from '../pressFeel';
import { T } from '../island/tokens';
import { type Rhythm, useRhythm } from './rhythm';
import { CAP_LIFT, CAP_R, DOT, HINT_TOP, KEY_DOT, KEY_ICON, KEY_PAD, KEY_PX, mirrored, PLATE, type Box, type PlateKey as Def } from './geometry';

/**
 * One key on the rendered plate (handoff T19): the cap is cut from the plate render where it sits, so it can
 * travel when pressed (K-4) over the well's floor, with the legend etched on it in Allo. A number key's light
 * comes from under the cap: a mask of the light the 3D scene renders there, tinted with the session's bot
 * colour and faded by its state's rhythm (A-3, tokens material.keyGlow). It is never painted over the cap.
 */
const L = T.color.legend;
const LG = T.type.legend;
const HT = T.type.keyHint;
const NUM = T.type.keyNumber;
/** How strong the light is at full level, and how far its colour is mixed with white: matched to the lit render by eye. */
const GLOW_ALPHA = 0.75;
const GLOW_WHITE = 0.45;
/** The slab round the well is the same in both plates, so a small margin hides any seam (gen-boards). */
const SPILL_MARGIN = 4;

/** The bot's colour mixed toward white, as the light reads through the frosted cap. */
export function lightColour(hex: string): string {
  const n = parseInt(hex.slice(1), 16);
  const mix = (c: number) => Math.round(c * (1 - GLOW_WHITE) + 255 * GLOW_WHITE);
  return `rgb(${mix((n >> 16) & 255)},${mix((n >> 8) & 255)},${mix(n & 255)})`;
}

/** A part of a plate-sized image, shown at `at`; mirrored with the plate when the camera is on the right. */
function Crop({ source, from, at, flip, radius, tint, opacity }: {
  source: ImageSourcePropType;
  from: Box;
  at: { x: number; y: number };
  flip: boolean;
  radius: number;
  tint?: string;
  opacity?: Animated.AnimatedInterpolation<number> | Animated.Value;
}) {
  return (
    <Animated.View
      pointerEvents="none"
      style={{ position: 'absolute', left: at.x, top: at.y, width: from.w, height: from.h, borderRadius: radius, borderCurve: 'continuous', overflow: 'hidden', opacity }}
    >
      <View style={[StyleSheet.absoluteFill, flip && styles.flip]}>
        <Image
          source={source}
          fadeDuration={0}
          style={{ position: 'absolute', left: -from.x, top: -from.y, width: PLATE.w, height: PLATE.h, tintColor: tint }}
        />
      </View>
    </Animated.View>
  );
}

export interface PlateArt {
  plate: ImageSourcePropType;
  glowCap: ImageSourcePropType;
  glowSpill: ImageSourcePropType;
}

interface Props {
  k: Def;
  art: PlateArt;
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

export function PlateKey({ k, art, flip, colour, rhythm, still, unlit, onPress, onDown, onUp }: Props) {
  const level = useRhythm(rhythm, still);
  const travel = useRef(new Animated.Value(0)).current;
  const well = mirrored(k.well, flip);
  const cap = mirrored(k.cap, flip);
  const glass = k.kind === 'glass';
  const tint = colour ? lightColour(colour) : undefined;
  const glow = level.interpolate({ inputRange: [0, 1], outputRange: [0, GLOW_ALPHA] });
  const dot = level.interpolate({ inputRange: [0, 1], outputRange: [T.material.keyGlow.dotMin, 1] });
  // The cap darkens a little as it goes down, as the boards' pressed key.
  const shade = travel.interpolate({ inputRange: [0, PRESS_DROP], outputRange: [0, 0.22], extrapolate: 'clamp' });
  const spill = { x: k.well.x - SPILL_MARGIN, y: k.well.y - SPILL_MARGIN, w: k.well.w + 2 * SPILL_MARGIN, h: k.well.h + 2 * SPILL_MARGIN };
  const ink = unlit ? L.unlit : L[k.kind];
  const right = !!k.right;

  return (
    <>
      {glass && tint ? (
        <Crop source={art.glowSpill} from={spill} at={mirrored(spill, flip)} flip={flip} radius={T.layout.keyWell.radius + SPILL_MARGIN} tint={tint} opacity={glow} />
      ) : null}
      {/* The well's floor, seen when the cap goes down. */}
      <View pointerEvents="none" style={[styles.floor, { left: cap.x, top: cap.y, width: cap.w, height: cap.h }]} />
      <Animated.View pointerEvents="none" style={{ position: 'absolute', left: cap.x, top: cap.y, width: cap.w, height: cap.h, transform: [{ translateY: travel }] }}>
        <Crop source={art.plate} from={k.cap} at={{ x: 0, y: 0 }} flip={flip} radius={CAP_R} />
        {glass && tint ? <Crop source={art.glowCap} from={k.cap} at={{ x: 0, y: 0 }} flip={flip} radius={CAP_R} tint={tint} opacity={glow} /> : null}
        {k.kind === 'primary' && unlit ? <View style={[styles.cover, styles.primaryUnlit]} /> : null}
        <Animated.View style={[styles.cover, styles.shade, { opacity: shade }]} />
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
        style={{ position: 'absolute', left: well.x, top: well.y, width: well.w, height: well.h, borderRadius: T.layout.keyWell.radius }}
      />
    </>
  );
}

const styles = StyleSheet.create({
  flip: {
    transform: [{ scaleX: -1 }],
  },
  floor: {
    position: 'absolute',
    borderRadius: CAP_R,
    borderCurve: 'continuous',
    backgroundColor: T.color.plate.wellFloor,
  },
  cover: {
    position: 'absolute', top: 0, right: 0, bottom: 0, left: 0,
    borderRadius: CAP_R,
    borderCurve: 'continuous',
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
