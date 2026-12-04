import { useEffect, useRef } from 'react';
import { Animated, Easing, Platform } from 'react-native';
import { T } from '../island/tokens';

/**
 * A number key's light rhythm per state (brief A-3, tokens motion.keyLight): steady, breathe, shimmer, blink or
 * flicker, as a level from 0 to 1. The deck fades the pre-rendered light by it (handoff T19).
 */
export type Rhythm = keyof typeof T.motion.keyLight;

type Spec =
  | { kind: 'steady'; level: number }
  | { kind: 'breathe' | 'shimmer'; min: number; max: number; periodS: number }
  | { kind: 'blink'; on: number; off: number; periodS: number }
  | { kind: 'flicker'; level: number; dip: number; periodS: number; dipsAtS: [number, number][] };

const SPECS = T.motion.keyLight as unknown as Record<Rhythm, Spec>;
const NATIVE = Platform.OS !== 'web';

const to = (v: Animated.Value, value: number, ms: number, easing = Easing.inOut(Easing.sin)) =>
  Animated.timing(v, { toValue: value, duration: ms, easing, useNativeDriver: NATIVE });
const jump = (v: Animated.Value, value: number) => Animated.timing(v, { toValue: value, duration: 0, useNativeDriver: NATIVE });

/** The level a rhythm rests at with Reduce Motion on, or before it starts. */
export function restLevel(r: Rhythm): number {
  const m = SPECS[r];
  return m.kind === 'steady' || m.kind === 'flicker' ? m.level : m.kind === 'blink' ? m.on : m.max;
}

function loopFor(v: Animated.Value, m: Spec): Animated.CompositeAnimation | null {
  switch (m.kind) {
    case 'steady':
      return null;
    case 'breathe':
    case 'shimmer': {
      const half = (m.periodS * 1000) / 2;
      return Animated.loop(Animated.sequence([to(v, m.max, half), to(v, m.min, half)]));
    }
    case 'blink': {
      const half = (m.periodS * 1000) / 2;
      return Animated.loop(Animated.sequence([jump(v, m.on), Animated.delay(half), jump(v, m.off), Animated.delay(half)]));
    }
    case 'flicker': {
      const steps: Animated.CompositeAnimation[] = [];
      let at = 0;
      for (const [a, b] of m.dipsAtS) {
        steps.push(jump(v, m.level), Animated.delay((a - at) * 1000), jump(v, m.dip), Animated.delay((b - a) * 1000));
        at = b;
      }
      steps.push(jump(v, m.level), Animated.delay((m.periodS - at) * 1000));
      return Animated.loop(Animated.sequence(steps));
    }
  }
}

/** A level that follows the rhythm; 0 when there is none. Still (Reduce Motion) holds the rest level. */
export function useRhythm(r: Rhythm | null, still: boolean): Animated.Value {
  const v = useRef(new Animated.Value(r ? restLevel(r) : 0)).current;
  useEffect(() => {
    if (!r) {
      to(v, 0, 220).start();
      return;
    }
    const m = SPECS[r];
    const start = m.kind === 'breathe' || m.kind === 'shimmer' ? m.min : restLevel(r);
    if (still) {
      v.setValue(restLevel(r));
      return;
    }
    v.setValue(start);
    const loop = loopFor(v, m);
    loop?.start();
    return () => loop?.stop();
  }, [r, still, v]);
  return v;
}
