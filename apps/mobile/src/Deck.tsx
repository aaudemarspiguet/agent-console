import { Animated, Image, Pressable, StyleSheet, useWindowDimensions, View } from 'react-native';
import type { KeyId } from '@deck/protocol';
import { useCameraSide } from './useCameraSide';
import { EFFORT_LEVELS } from './island/demo';
import { Island, useReduceMotion, useScreenMotion } from './island/Island';
import { isNarrow } from './island/views';
import { island, useIsland } from './island/store';
import { characterFor } from './island/characters';
import { SCENE_VIEW } from './island/scenes';
import { T } from './island/tokens';
import type { SessionLight } from './lights';
import { mirrored, PLATE, plateKeys, stripBox } from './deck/geometry';
import { PlateKey, type PlateArt } from './deck/PlateKey';
import { EffortStrip } from './deck/EffortStrip';
import type { Rhythm } from './deck/rhythm';

/**
 * The deck in the 3D render's look (handoff T19, brief versions 35 to 37): the plate is the satin slab rendered
 * once from design/render/deck3d.html (assets/plate), with the island in its opening, the keys cut from the
 * render so they travel when pressed, etched Allo legends, each number key lit from under its cap in its bot's
 * colour with its state's rhythm, and the effort strip. The Link and Request lights are gone (A-8).
 *
 * Everything is laid out in plate points (874 x 402, the iPhone 17 in landscape) and scaled to the window, so
 * the keys sit exactly on the render's wells. The render has the camera on the left; with the camera on the
 * right the plate is mirrored and the island moves to that side.
 */
const ART: Record<'narrow' | 'wide', PlateArt> = {
  narrow: {
    plate: require('../assets/plate/narrow.png'),
    glowCap: require('../assets/plate/narrow-glow-cap.png'),
    glowSpill: require('../assets/plate/narrow-glow-spill.png'),
  },
  wide: {
    plate: require('../assets/plate/wide.png'),
    glowCap: require('../assets/plate/wide-glow-cap.png'),
    glowSpill: require('../assets/plate/wide-glow-spill.png'),
  },
};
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
  const narrowNow = isNarrow(s.view);

  // The keys beside the narrow screen and beside the wide one, crossfading as the screen widens (K-7).
  const keySet = (which: 'narrow' | 'wide') => {
    const active = (which === 'narrow') === narrowNow;
    const opacity = which === 'wide' ? motion.wide : motion.wide.interpolate({ inputRange: [0, 1], outputRange: [1, 0] });
    return (
      <Animated.View key={which} style={[StyleSheet.absoluteFill, { opacity }]} pointerEvents={active ? 'box-none' : 'none'}>
        {KEYS[which].map((k) => {
          const session = k.num ? s.sessions[k.num] : null;
          const light = lights.sessions[k.id];
          const rhythm: Rhythm | null = session ? (light ? RHYTHM[light] : 'idle') : null;
          return (
            <PlateKey
              key={k.id}
              k={k}
              art={ART[which]}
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
      </Animated.View>
    );
  };

  return (
    <View style={styles.page}>
      <Pressable
        // A tap on the plate outside the keys leaves a session view (K-5).
        onPress={island.tapOutside}
        accessible={false}
        style={[styles.plate, { left: (window.width - PLATE.w) / 2, top: (window.height - PLATE.h) / 2, transform: [{ scale }] }]}
      >
        <View style={[StyleSheet.absoluteFill, flip && styles.flip]} pointerEvents="none">
          <Image source={ART.narrow.plate} style={styles.art} fadeDuration={0} />
          <Animated.Image source={ART.wide.plate} style={[styles.art, { opacity: motion.wide }]} fadeDuration={0} />
        </View>
        {keySet('narrow')}
        {keySet('wide')}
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
    backgroundColor: T.color.plate.slab,
  },
  plate: {
    position: 'absolute',
    width: PLATE.w,
    height: PLATE.h,
  },
  art: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: PLATE.w,
    height: PLATE.h,
  },
  flip: {
    transform: [{ scaleX: -1 }],
  },
});
