import { useEffect, useRef } from 'react';
import { Animated, Easing, Platform, View, type ViewStyle } from 'react-native';
import type { Session } from './demo';
import type { Tone } from './store';

/**
 * Pip, Deck's own agent mark (A-11): a small face on a keycap whose eyes and mouth show the
 * session's state. Round eyes and a mouth keep it apart from Grok Bot's tall mouthless eyes. It blinks now and then in every state, at random intervals so rows never
 * blink together, and each state has its own expression. Chosen by the user on 2026-12-03
 * "for now"; its look is to be redesigned later. Concepts: design/brand/agent-mark.html.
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

/** The state colours of A-3; idle is a soft grey rather than unlit, so the face still reads. */
const COLOR: Record<Mood, string> = {
  idle: '#8A8A90',
  thinking: '#64D2FF',
  running: '#FFFFFF',
  waiting: '#FF9F0A',
  finished: '#30D158',
  error: '#FF453A',
};

/** The native driver does not exist on the web. */
const NATIVE = Platform.OS !== 'web';
const ease = Easing.inOut(Easing.ease);

export function Pip({ mood, size, still }: { mood: Mood; size: number; still: boolean }) {
  const lid = useRef(new Animated.Value(1)).current; // eye height, 1 open, ~0 shut
  const x = useRef(new Animated.Value(0)).current; // where it looks, in units of size
  const y = useRef(new Animated.Value(0)).current;

  // Blinking: every 2.5 to 6.5 seconds; a double blink when it needs you. Not for closed eyes.
  useEffect(() => {
    if (still || mood === 'finished' || mood === 'error') return undefined;
    let timer: ReturnType<typeof setTimeout>;
    let anim: Animated.CompositeAnimation | null = null;
    const shut = () => Animated.timing(lid, { toValue: 0.08, duration: 70, easing: Easing.in(Easing.quad), useNativeDriver: NATIVE });
    const open = () => Animated.timing(lid, { toValue: 1, duration: 110, easing: Easing.out(Easing.quad), useNativeDriver: NATIVE });
    const next = () => {
      timer = setTimeout(() => {
        const twice = mood === 'waiting' && Math.random() < 0.6;
        anim = Animated.sequence(twice ? [shut(), open(), Animated.delay(90), shut(), open()] : [shut(), open()]);
        anim.start(next);
      }, (mood === 'idle' ? 3500 : 2500) + Math.random() * 4000);
    };
    next();
    return () => {
      clearTimeout(timer);
      anim?.stop();
      lid.setValue(1);
    };
  }, [mood, still, lid]);

  // Gaze and movement for each mood, in units of the mark's size.
  useEffect(() => {
    x.setValue(0);
    y.setValue(0);
    if (still) {
      if (mood === 'thinking') {
        x.setValue(0.06);
        y.setValue(-0.06);
      }
      return undefined;
    }
    let timer: ReturnType<typeof setTimeout>;
    let anim: Animated.CompositeAnimation | null = null;
    const to = (v: Animated.Value, value: number, duration: number, easing = ease) =>
      Animated.timing(v, { toValue: value, duration, easing, useNativeDriver: NATIVE });
    const after = (ms: number, run: () => Animated.CompositeAnimation, loop: () => void) => {
      timer = setTimeout(() => {
        anim = run();
        anim.start(({ finished }) => finished && loop());
      }, ms);
    };
    const hop = () => Animated.sequence([to(y, -0.07, 140), to(y, 0, 160), to(y, -0.035, 110), to(y, 0, 130)]);
    const step: Record<Mood, () => void> = {
      // calm, glancing to one side or the other now and then
      idle: () =>
        after(2000 + Math.random() * 3000, () => {
          const side = Math.random() < 0.5 ? -1 : 1;
          return Animated.sequence([
            Animated.parallel([to(x, 0.07 * side, 260), to(y, side > 0 ? -0.02 : 0, 260)]),
            Animated.delay(900 + Math.random() * 700),
            Animated.parallel([to(x, 0, 260), to(y, 0, 260)]),
          ]);
        }, step.idle),
      // looking up and to the side, pondering, and drifting across now and then
      thinking: () => {
        x.setValue(0.06);
        y.setValue(-0.06);
        const loop = () =>
          after(1800 + Math.random() * 2000, () => Animated.sequence([to(x, -0.04, 380), Animated.delay(1100 + Math.random() * 900), to(x, 0.06, 380)]), loop);
        loop();
      },
      // reading along a line and snapping back to the start
      running: () => {
        x.setValue(-0.06);
        const loop = () => after(0, () => Animated.sequence([to(x, 0.06, 1250, Easing.linear), to(x, -0.06, 160, Easing.out(Easing.quad))]), loop);
        loop();
      },
      // looking straight out, with a small hop every couple of seconds
      waiting: () => after(1600 + Math.random() * 800, hop, step.waiting),
      // pleased, a little bounce now and then
      finished: () => after(2600 + Math.random() * 1500, hop, step.finished),
      // a small worried shake now and then
      error: () =>
        after(2600 + Math.random() * 1200, () => Animated.sequence([to(x, -0.06, 60), to(x, 0.06, 80), to(x, -0.03, 70), to(x, 0, 60)]), step.error),
    };
    step[mood]();
    return () => {
      clearTimeout(timer);
      anim?.stop();
    };
  }, [mood, still, x, y]);

  const color = COLOR[mood];
  const u = size;
  const eye = eyeStyle(mood, u, color);
  const look = {
    transform: [
      { translateX: x.interpolate({ inputRange: [-1, 1], outputRange: [-u, u] }) },
      { translateY: y.interpolate({ inputRange: [-1, 1], outputRange: [-u, u] }) },
    ],
  };
  const lidStyle = { transform: [{ scaleY: lid }] };
  const closed = mood === 'finished' || mood === 'error';
  // A keycap: a darker lip with the lit top face set into it, so Pip reads as one of Deck's keys.
  return (
    <View style={{ width: u, height: u, borderRadius: u * 0.3, backgroundColor: '#151517', boxShadow: '0 0 0 0.5px #000' }}>
      <View
        style={{
          position: 'absolute',
          left: u * 0.06,
          right: u * 0.06,
          top: u * 0.04,
          bottom: u * 0.13,
          borderRadius: u * 0.25,
          backgroundColor: '#2C2C30',
          boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.10)',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <Animated.View style={[{ alignItems: 'center' }, look]}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: u * 0.17, height: u * 0.2 }}>
            <Animated.View style={[eye, closed ? null : lidStyle]} />
            <Animated.View style={[eye, closed ? null : lidStyle]} />
          </View>
          <View style={[{ marginTop: u * 0.05 }, mouthStyle(mood, u, color)]} />
        </Animated.View>
      </View>
    </View>
  );
}

/** Round eyes; closed happy arcs when finished, drooping halves on an error. */
function eyeStyle(mood: Mood, u: number, color: string): ViewStyle {
  const glow = mood === 'idle' ? undefined : `0 0 ${Math.round(u * 0.12)}px ${color}`;
  const line = Math.max(1.2, u * 0.05);
  switch (mood) {
    case 'finished':
      return { width: u * 0.17, height: u * 0.09, borderColor: color, borderTopWidth: line, borderLeftWidth: line, borderRightWidth: line, borderTopLeftRadius: u * 0.17, borderTopRightRadius: u * 0.17 };
    case 'error':
      return { width: u * 0.15, height: u * 0.075, backgroundColor: color, borderBottomLeftRadius: u * 0.15, borderBottomRightRadius: u * 0.15, boxShadow: glow };
    case 'waiting':
      return { width: u * 0.19, height: u * 0.19, borderRadius: u, backgroundColor: color, boxShadow: glow };
    default:
      return { width: u * 0.15, height: u * 0.15, borderRadius: u, backgroundColor: color, boxShadow: glow };
  }
}

/** The mouth carries half the expression: flat, a sideways "hmm", an "o", a smile or a frown. */
function mouthStyle(mood: Mood, u: number, color: string): ViewStyle {
  const line = Math.max(1.2, u * 0.045);
  const c = mood === 'idle' ? color : color + 'D9';
  switch (mood) {
    case 'thinking':
      return { width: u * 0.1, height: line, borderRadius: line, backgroundColor: c, transform: [{ translateX: u * 0.06 }] };
    case 'waiting':
      return { width: u * 0.11, height: u * 0.11, borderRadius: u, borderWidth: line, borderColor: c };
    case 'finished':
      return { width: u * 0.22, height: u * 0.08, borderColor: c, borderBottomWidth: line, borderLeftWidth: line, borderRightWidth: line, borderBottomLeftRadius: u * 0.22, borderBottomRightRadius: u * 0.22 };
    case 'error':
      return { width: u * 0.2, height: u * 0.07, borderColor: c, borderTopWidth: line, borderLeftWidth: line, borderRightWidth: line, borderTopLeftRadius: u * 0.2, borderTopRightRadius: u * 0.2 };
    case 'running':
      return { width: u * 0.18, height: line, borderRadius: line, backgroundColor: c };
    default:
      return { width: u * 0.14, height: line, borderRadius: line, backgroundColor: c };
  }
}
