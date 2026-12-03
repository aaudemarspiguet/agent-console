import { useEffect, useMemo, useRef } from 'react';
import { Animated, Easing, Platform, View } from 'react-native';
import { SvgXml } from 'react-native-svg';
import { drawBot, drawZ, shadowWidth, zAnchor, type BotState as ClayState, type Character } from './bots';
import type { Session } from './demo';
import type { Tone } from './store';

/**
 * A session's bot (A-11): a clay character, drawn by clay.ts from the design source design/brand/clay.js,
 * or a flat one from flat.ts when bots.ts says so.
 * Its character says which session it is; its eyes, lids and brow ridges say the state.
 *
 * Kept cheap on purpose (the user, 2026-12-03: not a CPU-heavy accessory app). Each bot's few frames (its face,
 * a blink, and Thinking's neutral face) are drawn once per character and state, never per frame. All motion is
 * transforms and opacity on those still layers, run by the native driver on the UI thread, so nothing is redrawn
 * and no JavaScript runs while it moves. Only Needs approval moves the body much; the rest stay calm.
 */
export type Mood = 'idle' | 'thinking' | 'running' | 'waiting' | 'finished' | 'error';

export function moodOf(session: Session, pending: boolean): Mood {
  if (pending) return 'waiting';
  switch (session.state) {
    case 'running':
      return 'running';
    case 'thinking':
      return 'thinking';
    case 'finished':
      return 'finished';
    case 'error':
      return 'error';
    default:
      return 'idle';
  }
}

/** A card's tone as a mood: a session that just started is at work. */
export function moodOfTone(tone: Tone): Mood {
  return tone === 'green' ? 'finished' : tone === 'red' ? 'error' : tone === 'amber' ? 'waiting' : 'running';
}

const STATE: Record<Mood, ClayState> = { idle: 'idle', thinking: 'think', running: 'run', waiting: 'wait', finished: 'done', error: 'err' };

/** The native driver does not exist on the web. */
const NATIVE = Platform.OS !== 'web';
const Z_XML = drawZ();

const loop = (v: Animated.Value, ms: number, easing = Easing.linear) =>
  Animated.loop(Animated.timing(v, { toValue: 1, duration: ms, easing, useNativeDriver: NATIVE }));

export function Pip({ mood, size, still, character, born = 0 }: { mood: Mood; size: number; still: boolean; character: Character; born?: number }) {
  const st = STATE[mood];
  const open = st !== 'idle' && st !== 'done';
  // the frames, drawn once for this character and state
  const face = useMemo(() => drawBot(character, st), [character, st]);
  const blinkFace = useMemo(() => (open ? drawBot(character, st, { blink: true }) : null), [character, st, open]);
  const neutralFace = useMemo(() => (st === 'think' ? drawBot(character, st, { neutral: true }) : null), [character, st]);

  const t = useRef(new Animated.Value(0)).current; // the state's loop, 0 to 1
  const blink = useRef(new Animated.Value(0)).current; // 1 while the lids are shut
  const pop = useRef(new Animated.Value(Date.now() - born < 700 && !still ? 0 : 1)).current; // the pop-in

  useEffect(() => {
    if (still) return undefined;
    Animated.timing(pop, { toValue: 1, duration: 280, easing: Easing.bezier(0.3, 1.4, 0.6, 1), useNativeDriver: NATIVE }).start();
    return undefined;
  }, [pop, still]);

  useEffect(() => {
    t.setValue(0);
    if (still) return undefined;
    const ms = { idle: 6000, think: 5000, run: 0, wait: 2000, done: 0, err: 5500 }[st];
    if (!ms) return undefined;
    const a = loop(t, ms);
    a.start();
    return () => a.stop();
  }, [st, still, t]);

  // A blink every few seconds, at a period of its own so rows never blink together; a double blink when it needs you.
  useEffect(() => {
    blink.setValue(0);
    if (still || !open) return undefined;
    const shut = (v: number, ms: number) => Animated.timing(blink, { toValue: v, duration: ms, useNativeDriver: NATIVE });
    const once = [shut(1, 50), Animated.delay(80), shut(0, 60)];
    const period = 3800 + Math.random() * 2600;
    const a = Animated.loop(Animated.sequence([Animated.delay(period), ...once, ...(st === 'wait' ? [Animated.delay(110), ...once] : [])]));
    a.start();
    return () => a.stop();
  }, [st, still, open, blink]);

  const u = size / 24; // one view-box unit
  const body = bodyMotion(st, t, u);
  const popStyle = { transform: [{ scale: pop.interpolate({ inputRange: [0, 0.7, 1], outputRange: [0, 1.08, 1] }) }] };
  // Thinking: the expression plays out over the neutral face (neutral 0-14% and 88-100%, the face 30-74%)
  const exprOpacity = st === 'think' && !still ? t.interpolate({ inputRange: [0, 0.14, 0.3, 0.74, 0.88, 1], outputRange: [0, 0, 1, 1, 0, 0] }) : 1;
  const z = st === 'idle' ? zAnchor(character) : null;

  return (
    <View style={{ width: size, height: size }} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      {/* the ground shadow stays put under the moving body */}
      <View
        style={{
          position: 'absolute',
          left: (size * (1 - shadowWidth(character))) / 2,
          width: size * shadowWidth(character),
          top: 21.6 * u,
          height: 2 * u,
          borderRadius: size,
          backgroundColor: 'rgba(0,0,0,0.5)',
        }}
      />
      <Animated.View style={[{ position: 'absolute', inset: 0, transformOrigin: '50% 56%' }, popStyle]}>
        <Animated.View style={[{ position: 'absolute', inset: 0, transformOrigin: '50% 94%' }, body]}>
          {neutralFace ? <SvgXml xml={neutralFace} width={size} height={size} style={{ position: 'absolute' }} /> : null}
          <Animated.View style={{ position: 'absolute', inset: 0, opacity: exprOpacity }}>
            <SvgXml xml={face} width={size} height={size} />
          </Animated.View>
          {blinkFace ? (
            <Animated.View style={{ position: 'absolute', inset: 0, opacity: blink }}>
              <SvgXml xml={blinkFace} width={size} height={size} />
            </Animated.View>
          ) : null}
        </Animated.View>
      </Animated.View>
      {z ? <Zs size={size} x={z.x} y={z.y} t={t} still={still} /> : null}
    </View>
  );
}

/** Two clay Zs drifting up from a sleeping bot, half a loop apart. */
function Zs({ size, x, y, t, still }: { size: number; x: number; y: number; t: Animated.Value; still: boolean }) {
  const u = size / 24, box = 4 * u;
  const one = (phase: Animated.AnimatedInterpolation<number>, key: string) => {
    const style = still
      ? { opacity: 0.9, transform: [{ translateX: 1.3 * u }, { translateY: -2.7 * u }, { scale: 0.8 }] }
      : {
          opacity: phase.interpolate({ inputRange: [0, 0.15, 0.75, 1], outputRange: [0, 1, 0.9, 0] }),
          transform: [
            { translateX: phase.interpolate({ inputRange: [0, 1], outputRange: [0, 2.6 * u] }) },
            { translateY: phase.interpolate({ inputRange: [0, 1], outputRange: [0, -5.5 * u] }) },
            { scale: phase.interpolate({ inputRange: [0, 1], outputRange: [0.5, 1.05] }) },
            { rotate: phase.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '10deg'] }) },
          ],
        };
    return (
      <Animated.View key={key} style={[{ position: 'absolute', left: x * size - 0.5 * u, top: y * size - 0.5 * u, width: box, height: box }, style]}>
        <SvgXml xml={Z_XML} width={box} height={box} />
      </Animated.View>
    );
  };
  const second = t.interpolate({ inputRange: [0, 0.5, 0.5001, 1], outputRange: [0.5, 1, 0, 0.5] });
  const first = t.interpolate({ inputRange: [0, 1], outputRange: [0, 1] });
  return <>{still ? one(first, 'z1') : [one(first, 'z1'), one(second, 'z2')]}</>;
}

/** The body's motion for a state, as keyframes on the state's loop. Origin: where the bot sits on the ground. */
function bodyMotion(st: ClayState, t: Animated.Value, u: number) {
  const k = (input: number[], output: number[]) => t.interpolate({ inputRange: input, outputRange: output });
  switch (st) {
    case 'wait': {
      // a jump: squash, up, land, settle (clay-jump)
      const i = [0, 0.5, 0.6, 0.72, 0.84, 0.92, 1];
      return { transform: [{ translateY: k(i, [0, 0, 0, -3.6 * u, 0, 0, 0]) }, { scaleX: k(i, [1, 1, 1.14, 0.92, 1.14, 0.97, 1]) }, { scaleY: k(i, [1, 1, 0.84, 1.1, 0.84, 1.04, 1]) }] };
    }
    case 'err': {
      // a sigh: a breath in, then it sinks a little into the ground, holds and recovers (clay-sigh)
      const i = [0, 0.1, 0.3, 0.5, 0.6, 0.74, 0.94, 1];
      return {
        transform: [
          { translateY: k(i, [0, 0, -0.4 * u, 0, 0, 0, 0, 0]) },
          { rotate: t.interpolate({ inputRange: i, outputRange: ['0deg', '0deg', '0deg', '-1.2deg', '0.8deg', '0deg', '0deg', '0deg'] }) },
          { scaleX: k(i, [1, 1, 0.985, 1.07, 1.06, 1.05, 1, 1]) },
          { scaleY: k(i, [1, 1, 1.025, 0.91, 0.92, 0.93, 1, 1]) },
        ],
      };
    }
    case 'idle':
      // asleep: tipped over a little, breathing slowly (clay-sleep)
      return { transform: [{ rotate: '-7deg' }, { scaleX: k([0, 0.5, 1], [1.015, 1, 1.015]) }, { scaleY: k([0, 0.5, 1], [0.985, 1, 0.985]) }] };
    case 'done':
      // finished: sitting up a little, held
      return { transform: [{ translateY: -0.4 * u }, { scaleX: 0.98 }, { scaleY: 1.02 }] };
    default:
      return null;
  }
}
