import { memo, useEffect, useRef, useState } from 'react';
import { AccessibilityInfo, Animated, Easing, Platform, Pressable, StyleSheet, View } from 'react-native';
import type { Side } from '../useCameraSide';
import { island, type IslandState, type View as IslandView } from './store';
import { HEIGHT, NARROW_WIDTH, OpenView, PIP } from './views';
import { OPENING_GAP, OPENING_R, SCREEN_R } from './tokens';
import { characterFor } from './characters';
import { Pip, moodOf } from './pip';

/** The width of the iPhone 17's camera cutout in landscape (handoff T1). */
export const CUTOUT_WIDTH = 37;
/** Gap between the screen and the key area, as in the mockups. */
const KEYS_GAP = 14;
/** Where the screen starts, from the camera edge (mockups). */
const SCREEN_START = 14;
/** Where the key area starts, from the camera edge. */
export const KEYS_START_NARROW = SCREEN_START + NARROW_WIDTH + KEYS_GAP;

/**
 * The screen stays over the camera, its black margin covering the real Dynamic Island (the user, 2026-11-14).
 * It keeps one size, the narrow one, at full height (the user, 2026-12-03: "fixing one size for the screen",
 * the smaller, so the keys keep their room); nothing beside it moves. Longer content scrolls in its box.
 *
 * Changing what it shows is a drum roll (the user, 2026-12-03, "Drum roll + peek"): the old content rolls up
 * and out while the new rolls in from below, runs a hair past and clicks back into place. Only the content moves.
 */
const NATIVE = Platform.OS !== 'web';
const ROLL_OUT = { ms: 200, easing: Easing.bezier(0.4, 0, 0.6, 1) };
const ROLL_IN = { ms: 240, easing: Easing.bezier(0.3, 0, 0.4, 1), past: 0.06, at: 0.8 };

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

/** What the screen is showing, as far as a roll goes: a new view, or the same view about something new. */
function screenKey(s: IslandState, view: IslandView | null): string {
  switch (view) {
    case 'request':
      return `request:${s.queue[0]?.id ?? ''}`;
    case 'result':
      return `result:${s.card ? `${s.card.session ?? ''}|${s.card.title}|${s.card.sub}` : ''}`;
    default:
      return `${view}:${focusOf(s, view) ?? ''}`;
  }
}

/** The agent the screen is about, whose pip rests at its edge; none on the list or pairing. */
export function focusOf(s: IslandState, view: IslandView | null): number | null {
  let n: number | null | undefined = null;
  switch (view) {
    case 'request':
      n = s.queue[0]?.session;
      break;
    case 'session':
      n = s.selected;
      break;
    case 'effort':
      n = s.effort?.session;
      break;
    case 'listening':
      n = s.talk?.target.session;
      break;
    case 'transcript':
      n = s.transcript?.target.session;
      break;
    case 'result':
      n = s.card?.session;
      break;
  }
  return n != null && s.sessions[n] ? n : null;
}

/** A copy of the state whose lists a roll can keep while the store changes its own in place. */
const copy = (s: IslandState): IslandState => ({ ...s, queue: [...s.queue], sessions: { ...s.sessions } });

/** Holds a view as it was, so the content rolling out never shows the new state. */
const Frozen = memo(function Frozen({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}, () => true);

interface IslandProps {
  s: IslandState;
  side: Side;
  /** Distance of the screen from the camera edge. */
  inset: number;
  /** The plate's height, to centre the screen top to bottom. */
  plateHeight: number;
  still: boolean;
}

/**
 * The deck's screen (K-1, K-7): a black panel beside the camera, covering the
 * real Dynamic Island, that shows one of the views in `views.tsx`.
 */
export function Island({ s, side, inset, plateHeight, still }: IslandProps) {
  const key = screenKey(s, s.view);
  const out = useRef(new Animated.Value(0)).current; // 0 in place, 1 rolled up and away
  const into = useRef(new Animated.Value(1)).current; // 0 below the screen, 1 in place
  // What was on screen until now, copied as it was: the store changes its lists in place, and the content
  // rolling out must not show the new state.
  const shown = useRef<{ key: string; view: IslandView | null; s: IslandState }>({ key, view: s.view, s: copy(s) });
  // The content rolling out, if a roll is under way.
  const leaving = useRef<{ key: string; view: IslandView; s: IslandState } | null>(null);
  const [rolls, setRolls] = useState(0);
  if (shown.current.key !== key) {
    // Set before this render paints, so the new content never shows a frame in place before it rolls in.
    const before = shown.current;
    if (!still && before.view) {
      leaving.current = { key: before.key, view: before.view, s: before.s };
      out.setValue(0);
      into.setValue(0);
    } else {
      leaving.current = null;
      into.setValue(1);
    }
  }
  shown.current = { key, view: s.view, s: copy(s) };

  useEffect(() => {
    if (!leaving.current) return undefined;
    const roll = Animated.parallel([
      Animated.timing(out, { toValue: 1, duration: ROLL_OUT.ms, easing: ROLL_OUT.easing, useNativeDriver: NATIVE }),
      Animated.timing(into, { toValue: 1, duration: ROLL_IN.ms, easing: ROLL_IN.easing, useNativeDriver: NATIVE }),
    ]);
    roll.start(({ finished }) => {
      if (!finished) return;
      leaving.current = null;
      setRolls((k) => k + 1);
    });
    return () => roll.stop();
  }, [key, out, into]);

  // Pressing a key that does nothing jitters the screen 3 points toward the
  // camera and lets it settle back without passing its resting place, so the
  // real island stays covered (the user, 2026-11-14; the prototype moved away
  // from the camera first, which uncovered it).
  const shake = useRef(new Animated.Value(0)).current;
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
  const top = (plateHeight - HEIGHT) / 2;
  const layer = { [side]: 0, width: NARROW_WIDTH, height: HEIGHT, top: 0 };
  const gone = leaving.current;
  void rolls;
  const outY = out.interpolate({ inputRange: [0, 1], outputRange: [0, -HEIGHT] });
  const inY = into.interpolate({
    inputRange: [0, ROLL_IN.at, 1],
    outputRange: [HEIGHT, -ROLL_IN.past * HEIGHT, 0],
  });

  // The jitter happens inside the screen's opening in the slab: a fixed window the size of the opening
  // clips the screen, so it never slides out over the slab (the user, 2026-12-03). The drop shadow sits
  // on a still layer under it, so the screen at rest looks as before.
  const g = OPENING_GAP;
  return (
    <>
    <View pointerEvents="none" style={[styles.shadow, { [side]: inset, top, width: NARROW_WIDTH, height: HEIGHT, borderRadius: SCREEN_R }]} />
    <View style={[styles.opening, { [side]: inset - g, top: top - g, width: NARROW_WIDTH + 2 * g, height: HEIGHT + 2 * g, borderRadius: OPENING_R }]}>
    <Animated.View style={[styles.screen, { [side]: g, top: g, width: NARROW_WIDTH, height: HEIGHT, borderRadius: SCREEN_R, transform: [{ translateX: shake }] }]}>
      {/* A tap anywhere that no row takes moves a result on, hides a request, or leaves a session view (K-5). */}
      <Pressable style={StyleSheet.absoluteFill} onPress={island.tapIsland} accessible={false}>
        {gone ? (
          <Animated.View key={`out:${gone.key}`} pointerEvents="none" style={[styles.content, layer, { transform: [{ translateY: outY }] }]}>
            <Frozen>
              <OpenView view={gone.view} s={gone.s} side={side} still={still} />
            </Frozen>
          </Animated.View>
        ) : null}
        <Animated.View key={`in:${key}`} style={[styles.content, layer, { transform: [{ translateY: inY }] }]}>
          {s.view ? <OpenView view={s.view} s={s} side={side} still={still} /> : null}
        </Animated.View>
      </Pressable>
      <RestingPip s={s} n={focusOf(s, s.view)} side={side} still={still} />
    </Animated.View>
    </View>
    </>
  );
}

const styles = StyleSheet.create({
  pip: {
    position: 'absolute',
    bottom: 0,
    width: PIP.size,
    height: PIP.size,
  },
  shadow: {
    position: 'absolute',
    zIndex: 3,
    boxShadow: '0 18px 44px rgba(0,0,0,0.6)',
  },
  opening: {
    position: 'absolute',
    zIndex: 4,
    overflow: 'hidden',
  },
  screen: {
    position: 'absolute',
    backgroundColor: '#000000',
    overflow: 'hidden',
    // Circular arcs, the curve the 3D render draws the opening, wells and caps with, so every nested
    // corner shares its centre with the one outside it (#9). A continuous corner pokes past the opening.
    boxShadow: '0 0 0 1px rgba(255,255,255,0.07)',
  },
  content: {
    position: 'absolute',
  },
});

/**
 * The resting pip (the user, 2026-12-03, "Drum roll + peek"): the agent the screen is about sits half below the
 * screen's bottom edge on the side away from the camera, eyes showing, and names the agent (the header's own
 * small pip is gone). When another agent takes over, the old one ducks out of sight and the new one pops up,
 * runs a little high, holds and settles back to rest. The same agent stays put while the text rolls. With no
 * agent (the list, pairing) it ducks and stays down, and is removed only once it is out of sight.
 */
function RestingPip({ s, n, side, still }: { s: IslandState; n: number | null; side: Side; still: boolean }) {
  const [shown, setShown] = useState<number | null>(n);
  const y = useRef(new Animated.Value(n === null ? PIP.hidden : PIP.rest)).current;
  const current = useRef(n);
  const popping = useRef<Animated.CompositeAnimation | null>(null);

  useEffect(() => {
    if (n === current.current) return undefined;
    const from = current.current;
    current.current = n;
    popping.current?.stop();
    if (still) {
      setShown(n);
      y.setValue(n === null ? PIP.hidden : PIP.rest);
      return undefined;
    }
    const pop = () => {
      setShown(n);
      if (n === null) return;
      const t = new Animated.Value(0);
      const id = t.addListener(({ value }) => y.setValue(popAt(value)));
      popping.current = Animated.timing(t, { toValue: 1, duration: PIP.popMs, easing: Easing.bezier(0.3, 0, 0.3, 1), useNativeDriver: false });
      popping.current.start(() => t.removeListener(id));
    };
    if (from === null) {
      y.setValue(PIP.hidden);
      pop();
      return undefined;
    }
    const duck = Animated.timing(y, { toValue: PIP.hidden, duration: PIP.duckMs, easing: Easing.in(Easing.quad), useNativeDriver: false });
    duck.start(({ finished }) => finished && pop());
    return () => duck.stop();
  }, [n, still, y]);

  if (shown === null) return null;
  const session = s.sessions[shown];
  const ch = session ? characterFor(s.sessions, shown) : null;
  if (!session || !ch) return null;
  const far = side === 'left' ? 'right' : 'left';
  return (
    <Animated.View pointerEvents="none" style={[styles.pip, { [far]: PIP.inset, transform: [{ translateY: y }] }]}>
      <Pip mood={moodOf(session, island.pendingFor(shown))} size={PIP.size} still={still} character={ch.K} />
    </Animated.View>
  );
}

/** The pop's path, from out of sight to a little high, a hold, then down to rest (the mockup's keyframes). */
function popAt(t: number): number {
  const k: [number, number][] = [
    [0, PIP.hidden],
    [0.4, PIP.peak],
    [0.55, PIP.hold],
    [0.7, PIP.hold],
    [1, PIP.rest],
  ];
  for (let i = 1; i < k.length; i += 1) {
    if (t <= k[i][0]) {
      const [t0, v0] = k[i - 1];
      const [t1, v1] = k[i];
      return v0 + ((t - t0) / (t1 - t0)) * (v1 - v0);
    }
  }
  return PIP.rest;
}
