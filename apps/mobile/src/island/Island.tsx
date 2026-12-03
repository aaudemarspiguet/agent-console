import { useEffect, useRef, useState } from 'react';
import { AccessibilityInfo, Animated, Easing, Pressable, StyleSheet } from 'react-native';
import type { Side } from '../useCameraSide';
import { island, type IslandState, type View as IslandView } from './store';
import { HEIGHT, isNarrow, NARROW_WIDTH, OPEN_WIDTH, OpenView } from './views';
import { SCREEN_R } from './tokens';

/** The width of the iPhone 17's camera cutout in landscape (handoff T1). */
export const CUTOUT_WIDTH = 37;
/** Gap between the screen and the key area, as in the mockups. */
const KEYS_GAP = 14;
/** Where the screen starts, from the camera edge (mockups). */
const SCREEN_START = 14;
/** Where the key area starts, from the camera edge: beside the narrow screen, and beside the wide one. */
export const KEYS_START_NARROW = SCREEN_START + NARROW_WIDTH + KEYS_GAP;
export const KEYS_START_WIDE = SCREEN_START + OPEN_WIDTH + KEYS_GAP;

/**
 * The screen stays over the camera, its black margin covering the real Dynamic
 * Island (the user, 2026-11-14). It rests narrow (240) on the session list and
 * widens to 320 when there is something to read: a request, listening, a
 * transcript, a session, the effort view or a result. The keys slide aside and
 * narrow as it widens, and return as it narrows, so its widening is the alert
 * and the keys making room show what took over (option 1, chosen 2026-11-14).
 * It is always full height (brief 37).
 *
 * The movement is a spring, not a timed curve, so it feels like the iOS Dynamic Island expanding (the user,
 * 2026-12-03: "a native iOS transition like expanding out with that rubbery fluid motion", "responsively
 * changing and not just looking like a slideshow transition"). A spring keeps its speed when the view changes
 * again mid-move, so quick presses bend the shape from wherever it is instead of restarting it. Width, the keys
 * and the screen's opening all hang off one value (`wide`), so they move as one piece; it overshoots a little
 * and settles. The height gives as the width changes: it dips a few points when the screen widens and
 * stretches a little when it narrows, then springs back, like a soft shape keeping its volume. The springs run
 * on the JS driver, because the native driver cannot animate layout (React Native 0.88 docs, "Animations").
 */
/** Response 0.5 s (the old 0.52 s curve), damping ratio 0.62: about 8% overshoot, settled in about half a second. */
const SPRING = { stiffness: 158, damping: 15.6, mass: 1 };
/** How hard the height is kicked on a change, in points per second: a dip of about 5 points. */
const SQUASH = 130;
/** Content: what leaves shrinks and fades fast; what arrives grows from 0.94 on a slightly softer spring. */
const LEAVE_MS = 90;
const ARRIVE_FROM = 0.94;
const CONTENT_SPRING = { stiffness: 210, damping: 19, mass: 1 };
/** A finger on the screen swells it a little, as on iOS's own island. */
const PRESS_SWELL = 1.025;

/**
 * The screen is always full height (brief 37, K-7) and its corner runs parallel to the display's own:
 * concentric with the 62-point display corner across the screen's insets (design/system/tokens.json).
 */

/** Reduce Motion: movement becomes near-instant and the loops stop. */
export function useReduceMotion(): boolean {
  const [on, setOn] = useState(false);
  useEffect(() => {
    let live = true;
    AccessibilityInfo.isReduceMotionEnabled()
      .then((v) => live && setOn(v))
      .catch(() => {});
    const sub = AccessibilityInfo.addEventListener('reduceMotionChanged', setOn);
    return () => {
      live = false;
      sub.remove();
    };
  }, []);
  return on;
}

function target(view: IslandView | null) {
  return {
    height: HEIGHT,
    radius: SCREEN_R,
    wide: isNarrow(view) ? 0 : 1,
  };
}

export interface ScreenMotion {
  height: Animated.Value;
  radius: Animated.Value;
  /** 0 narrow (resting on the list), 1 wide: drives the screen's width and the key area (K-7). */
  wide: Animated.Value;
}

/** Moves the screen and the key area to match what the screen shows. */
export function useScreenMotion(s: IslandState, still: boolean): ScreenMotion {
  const first = target(s.view);
  const values = useRef({
    height: new Animated.Value(first.height),
    radius: new Animated.Value(first.radius),
    wide: new Animated.Value(first.wide),
  }).current;
  const t = target(s.view);
  const last = useRef({ view: s.view, wide: first.wide });
  useEffect(() => {
    const before = last.current;
    last.current = { view: s.view, wide: t.wide };
    if (before.view === s.view) return;
    if (still) {
      values.wide.setValue(t.wide);
      values.height.setValue(t.height);
      return;
    }
    // No stop first: a new spring on a moving value starts from its speed (Animated's SpringAnimation takes the
    // previous spring's velocity), which is what makes a quick second press feel continuous.
    Animated.spring(values.wide, { ...SPRING, toValue: t.wide, useNativeDriver: false }).start();
    // Widening squashes the height, narrowing stretches it; a change at the same width gives a small pulse.
    const kick = t.wide > before.wide ? -SQUASH : t.wide < before.wide ? SQUASH * 0.6 : -SQUASH * 0.4;
    Animated.spring(values.height, { ...SPRING, toValue: t.height, velocity: kick, useNativeDriver: false }).start();
  }, [values, s.view, t.wide, t.height, still]);
  return values;
}

interface IslandProps {
  s: IslandState;
  side: Side;
  /** Distance of the screen from the camera edge. */
  inset: number;
  /** The plate's height, to centre the screen top to bottom. */
  plateHeight: number;
  motion: ScreenMotion;
  still: boolean;
}

/**
 * The deck's screen (K-1, K-7): a black panel beside the camera, covering the
 * real Dynamic Island, that shows one of the views in `views.tsx`.
 */
export function Island({ s, side, inset, plateHeight, motion, still }: IslandProps) {
  // The view on screen lags the state's view, so a change can leave first (tokens motion.exit: nothing
  // disappears mid-animation). What leaves shrinks toward the camera and fades in 90 ms while the shape is
  // already moving; what arrives grows out from the camera side on a spring as the shape opens round it.
  const [shown, setShown] = useState<IslandView | null>(s.view);
  const fadeIn = useRef(new Animated.Value(1)).current;
  const grow = useRef(new Animated.Value(1)).current;
  const swell = useRef(new Animated.Value(1)).current;
  const shake = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (s.view === shown) return undefined;
    if (still) {
      setShown(s.view);
      return undefined;
    }
    Animated.parallel([
      Animated.timing(fadeIn, { toValue: 0, duration: LEAVE_MS, easing: Easing.in(Easing.quad), useNativeDriver: true }),
      Animated.timing(grow, { toValue: 0.97, duration: LEAVE_MS, easing: Easing.in(Easing.quad), useNativeDriver: true }),
    ]).start();
    const timer = setTimeout(() => {
      setShown(s.view);
      grow.setValue(ARRIVE_FROM);
      Animated.parallel([
        Animated.timing(fadeIn, { toValue: 1, duration: 200, delay: 30, easing: Easing.out(Easing.quad), useNativeDriver: true }),
        Animated.spring(grow, { ...CONTENT_SPRING, toValue: 1, useNativeDriver: true }),
      ]).start();
    }, LEAVE_MS);
    return () => clearTimeout(timer);
    // `shown` is read only to compare; listing it would rerun the change it starts.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [s.view, still]);

  const press = (on: boolean) => {
    if (still) return;
    Animated.spring(swell, { ...SPRING, toValue: on ? PRESS_SWELL : 1, useNativeDriver: false }).start();
  };

  // Pressing a key that does nothing jitters the screen 3 points toward the
  // camera and lets it settle back without passing its resting place, so the
  // real island stays covered (the user, 2026-11-14; the prototype moved away
  // from the camera first, which uncovered it).
  const nudges = useRef(s.nudges);
  useEffect(() => {
    if (s.nudges === nudges.current) return;
    nudges.current = s.nudges;
    if (still) return;
    const towardCamera = side === 'left' ? -1 : 1;
    Animated.sequence([
      Animated.timing(shake, { toValue: 3 * towardCamera, duration: 80, easing: Easing.out(Easing.quad), useNativeDriver: false }),
      Animated.timing(shake, { toValue: 0, duration: 240, easing: Easing.out(Easing.cubic), useNativeDriver: false }),
    ]).start();
  }, [s.nudges, side, still, shake]);

  // Centred top to bottom, worked out in points: iOS resolves a percentage `top`
  // against the parent's height less its padding, the web against the full
  // height, so `top: '50%'` put the island 19 points too high on the phone.
  const top = Animated.multiply(Animated.subtract(plateHeight, motion.height), 0.5);
  const width = motion.wide.interpolate({ inputRange: [0, 1], outputRange: [NARROW_WIDTH, OPEN_WIDTH] });
  const contentHeight = HEIGHT;
  const contentWidth = isNarrow(shown) ? NARROW_WIDTH : OPEN_WIDTH;
  const contentTop = Animated.multiply(Animated.subtract(motion.height, contentHeight), 0.5);

  return (
    <Animated.View
      style={[
        styles.screen,
        { [side]: inset, top, width, height: motion.height, borderRadius: motion.radius, transform: [{ translateX: shake }, { scale: swell }] },
      ]}
    >
      {/* A tap anywhere that no row takes moves a result on, hides a request, or leaves a session view (K-5). */}
      <Pressable
        style={StyleSheet.absoluteFill}
        onPress={island.tapIsland}
        onPressIn={() => press(true)}
        onPressOut={() => press(false)}
        accessible={false}
      >
        <Animated.View style={[styles.content, { [side]: 0, width: contentWidth, height: contentHeight, top: contentTop }]}>
          <Animated.View
            style={[
              styles.fill,
              { opacity: fadeIn, transform: [{ scale: grow }], transformOrigin: side === 'left' ? 'left center' : 'right center' },
            ]}
          >
            {shown ? <OpenView view={shown} s={s} side={side} still={still} /> : null}
          </Animated.View>
        </Animated.View>
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  screen: {
    position: 'absolute',
    zIndex: 4,
    backgroundColor: '#000000',
    overflow: 'hidden',
    // A circular corner, as the render draws the opening round it (48 + 3 = 51), so the two stay concentric;
    // Apple's continuous corner poked past the opening's rim (issue 9).
    boxShadow: '0 0 0 1px rgba(255,255,255,0.07), 0 18px 44px rgba(0,0,0,0.6)',
  },
  content: {
    position: 'absolute',
  },
  fill: {
    flex: 1,
  },
});
