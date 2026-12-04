import { useMemo, useRef, useState } from 'react';
import { PanResponder, StyleSheet, View } from 'react-native';
import { WHEEL_FEEL as feel } from '../wheelFeel';
import type { Box } from './geometry';

/**
 * The effort strip (brief K-9, E-1, decided in version 27): a flush crystal strip like Camera Control, drawn by
 * the plate render. Sliding a finger along it changes the selected session's effort, one level per step with a
 * haptic tick, up for more; at either end it stops with a firmer tap. It glows while it can be used and shows a
 * ring while turning (gen-boards `.strip.on`, `.strip.turn`). Replaces the drawn wheel and keeps its callbacks.
 */
interface Props {
  box: Box;
  active: boolean;
  level: number;
  levels: number;
  onTurn: (level: number) => void;
  onStop: (level: number) => void;
}

export function EffortStrip({ box, active, level, levels, onTurn, onStop }: Props) {
  const [turning, setTurning] = useState(false);
  const props = useRef({ active, level, levels, onTurn, onStop });
  props.current = { active, level, levels, onTurn, onStop };
  const live = useRef({ start: 0, at: 0, stopped: false });

  const pan = useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => props.current.active,
        onMoveShouldSetPanResponder: () => props.current.active,
        onPanResponderGrant: () => {
          live.current = { start: props.current.level, at: props.current.level, stopped: false };
          setTurning(true);
        },
        onPanResponderMove: (_, g) => {
          const s = live.current;
          const last = props.current.levels - 1;
          const raw = s.start - g.dy / feel.stepPts;
          const nearest = Math.round(Math.min(last, Math.max(0, raw)));
          if (nearest !== s.at) {
            s.at = nearest;
            s.stopped = false;
            feel.tick();
            props.current.onTurn(nearest);
          }
          const over = raw < 0 ? -raw * feel.stepPts : raw > last ? (raw - last) * feel.stepPts : 0;
          if (over >= feel.stopAt && !s.stopped) {
            s.stopped = true;
            feel.stop();
          }
        },
        onPanResponderRelease: () => {
          setTurning(false);
          if (live.current.at !== live.current.start) props.current.onStop(live.current.at);
        },
        onPanResponderTerminate: () => {
          setTurning(false);
          if (live.current.at !== live.current.start) props.current.onStop(live.current.at);
        },
      }),
    [],
  );

  return (
    <View
      {...pan.panHandlers}
      accessible
      accessibilityRole="adjustable"
      accessibilityLabel="Effort"
      accessibilityValue={{ min: 0, max: levels - 1, now: level }}
      accessibilityState={{ disabled: !active }}
      accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
      onAccessibilityAction={(e) => {
        if (!active) return;
        const next = Math.min(levels - 1, Math.max(0, level + (e.nativeEvent.actionName === 'increment' ? 1 : -1)));
        if (next === level) return;
        onTurn(next);
        onStop(next);
      }}
      // A wider touch area than the 22-point strip, for a thumb.
      hitSlop={{ left: 16, right: 16, top: 8, bottom: 8 }}
      style={[styles.strip, { left: box.x, top: box.y, width: box.w, height: box.h, borderRadius: box.w / 2 }, active && styles.on, turning && styles.turn]}
    />
  );
}

const styles = StyleSheet.create({
  strip: {
    position: 'absolute',
    borderCurve: 'continuous',
  },
  on: {
    backgroundColor: 'rgba(255,255,255,0.06)',
    boxShadow: '0 0 12px rgba(255,255,255,0.45), inset 0 0 8px rgba(255,255,255,0.35)',
  },
  turn: {
    boxShadow: '0 0 14px rgba(255,255,255,0.55), inset 0 0 8px rgba(255,255,255,0.4)',
    outlineWidth: 2,
    outlineColor: 'rgba(255,255,255,0.92)',
    outlineOffset: 3,
  },
});
