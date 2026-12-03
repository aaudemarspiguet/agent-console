import { Animated, Image, Pressable, StyleSheet, useWindowDimensions, View } from 'react-native';
import type { KeyId } from '@deck/protocol';
import { useCameraSide } from './useCameraSide';
import { EFFORT_LEVELS } from './island/demo';
import { Island, useReduceMotion, useScreenMotion } from './island/Island';
import { NARROW_WIDTH, OPEN_WIDTH } from './island/views';
import { island, useIsland } from './island/store';
import { characterFor } from './island/characters';
import { SCENE_VIEW } from './island/scenes';
import { T } from './island/tokens';
import type { SessionLight } from './lights';
import { mirrored, PLATE, plateKeys, stripBox } from './deck/geometry';
import { PlateKey, span, Stretch } from './deck/PlateKey';
import { ART, OPENING, SLAB, STRIP_ART } from './deck/art';
import { EffortStrip } from './deck/EffortStrip';
import type { Rhythm } from './deck/rhythm';

/**
 * The deck in the 3D render's look (handoff T19, brief versions 35 to 37): the satin slab (one flat colour in the
 * render) with the screen's opening, the wells and the keys laid on it from the render's art, cut in slices so
 * they can change size (design/mockups/key-slices.py). The keys travel when pressed, carry etched Allo legends,
 * and each number key is lit from under its cap in its bot's colour with its state's rhythm. The Link and
 * Request lights are gone (A-8).
 *
 * When the screen widens, the opening grows with it and every key slides and narrows on the same spring, all in
 * one movement, and they give the room back as it narrows (K-7; the old prototype's "keys make room", which the
 * user asked for back on 2026-12-03 in place of crossfading two plate pictures).
 *
 * Everything is laid out in plate points (874 x 402, the iPhone 17 in landscape) and scaled to the window, so
 * the keys sit exactly where the render put them. The render has the camera on the left; with the camera on the
 * right the art is mirrored and the island moves to that side.
 */
const KEYS = { narrow: plateKeys(false), wide: plateKeys(true) };
const STRIP = stripBox();

/** A session's light (A-3) as a rhythm from the design system (tokens motion.keyLight). */
const RHYTHM: Record<SessionLight, Rhythm> = { thinking: 'think', running: 'run', approval: 'wait', finished: 'done', error: 'err' };

function press(id: KeyId) {
  island.pressKey(id);
}

export function Deck() {
  const window = useWindowDimensions();
  const phoneSide = useCameraSide();
  const side = SCENE_VIEW?.side ?? phoneSide;
  const flip = side === 'right';
  const s = useIsland();
  const reduceMotion = useReduceMotion();
  const still = reduceMotion || !!SCENE_VIEW;
  const motion = useScreenMotion(s, still);
  const lights = island.lights();
  const scale = Math.min(window.width / PLATE.w, window.height / PLATE.h);

  const opening = span(
    motion.wide,
    { x: OPENING.x, y: OPENING.y, w: OPENING.w, h: OPENING.h },
    { x: OPENING.x, y: OPENING.y, w: OPENING.w + OPEN_WIDTH - NARROW_WIDTH, h: OPENING.h },
    flip,
  );
  const strip = mirrored(STRIP_ART, flip);

  return (
    <View style={styles.page}>
      <Pressable
        // A tap on the plate outside the keys leaves a session view (K-5).
        onPress={island.tapOutside}
        accessible={false}
        style={[styles.plate, { left: (window.width - PLATE.w) / 2, top: (window.height - PLATE.h) / 2, transform: [{ scale }] }]}
      >
        <Animated.View pointerEvents="none" style={{ position: 'absolute', left: opening.x, width: opening.w, top: OPENING.y, height: OPENING.h }}>
          <Stretch art={ART.opening} flip={flip} />
        </Animated.View>
        <Image
          source={ART.strip}
          fadeDuration={0}
          style={[styles.art, { left: strip.x, top: strip.y, width: strip.w, height: strip.h }, flip && styles.flip]}
        />
        {KEYS.narrow.map((k, i) => {
          const session = k.num ? s.sessions[k.num] : null;
          const light = lights.sessions[k.id];
          const rhythm: Rhythm | null = session ? (light ? RHYTHM[light] : 'idle') : null;
          return (
            <PlateKey
              key={k.id}
              k={k}
              kw={KEYS.wide[i]}
              wide={motion.wide}
              flip={flip}
              colour={session ? characterFor(s.sessions, k.num!)?.K.color : undefined}
              rhythm={rhythm}
              still={still}
              unlit={lights.unlit.includes(k.id)}
              onPress={press}
              onDown={k.id === 'redirect' ? island.redirectDown : undefined}
              onUp={k.id === 'redirect' ? island.redirectUp : undefined}
            />
          );
        })}
        <EffortStrip
          box={mirrored(STRIP, flip)}
          active={island.wheelActive()}
          level={island.wheelLevel()}
          levels={EFFORT_LEVELS.length}
          onTurn={island.wheelTurn}
          onStop={island.wheelStop}
        />
        <Island s={s} side={side} inset={T.layout.island.x} plateHeight={PLATE.h} motion={motion} still={still} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  page: {
    flex: 1,
    backgroundColor: SLAB,
  },
  plate: {
    position: 'absolute',
    width: PLATE.w,
    height: PLATE.h,
    backgroundColor: SLAB,
  },
  art: {
    position: 'absolute',
  },
  flip: {
    transform: [{ scaleX: -1 }],
  },
});
