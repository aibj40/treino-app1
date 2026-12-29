import { useEffect, useRef } from 'react';
import { Pressable, type GestureResponderEvent, type PressableProps } from 'react-native';

import { countPress } from '@/lib/touch-check';

/** A finger that travels further than this is dragging, not tapping. */
const MAX_TRAVEL = 10;
/** A finger that stays longer than this is resting or holding, not tapping. */
const MAX_TAP_MS = 600;
/** Time given to the standard press to act before the safety net does. */
const GRACE_MS = 60;

type Props = Omit<PressableProps, 'onPress'> & { onPress: () => void };

/**
 * Use this instead of `Pressable` everywhere in the app.
 *
 * On the owner's iPhone, touches arrive but `Pressable` never calls `onPress`
 * (BRIEF.md, section 14). This keeps the standard press and adds a safety net:
 * when a short tap ends, or is cancelled by the system, without the standard
 * press having acted, it acts by itself. One tap never acts twice.
 */
export function Press({ onPress, onTouchStart, onTouchMove, onTouchEnd, onTouchCancel, ...rest }: Props) {
  const tap = useRef({ x: 0, y: 0, at: 0, open: false });
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const clear = () => {
    if (timer.current) clearTimeout(timer.current);
    timer.current = null;
  };
  useEffect(() => clear, []);

  const travelled = (e: GestureResponderEvent) =>
    Math.hypot(e.nativeEvent.pageX - tap.current.x, e.nativeEvent.pageY - tap.current.y) > MAX_TRAVEL;

  const finish = (e: GestureResponderEvent) => {
    const limit = rest.onLongPress ? (rest.delayLongPress ?? 500) : MAX_TAP_MS;
    if (!tap.current.open || rest.disabled) return;
    if (travelled(e) || Date.now() - tap.current.at > limit) {
      tap.current.open = false;
      return;
    }
    clear();
    timer.current = setTimeout(() => {
      timer.current = null;
      if (!tap.current.open) return;
      tap.current.open = false;
      countPress('net');
      onPress();
    }, GRACE_MS);
  };

  return (
    <Pressable
      {...rest}
      onPress={() => {
        clear();
        tap.current.open = false;
        countPress('standard');
        onPress();
      }}
      onTouchStart={(e) => {
        clear();
        // A second finger is never a tap.
        const single = e.nativeEvent.touches.length <= 1;
        tap.current = { x: e.nativeEvent.pageX, y: e.nativeEvent.pageY, at: Date.now(), open: single };
        onTouchStart?.(e);
      }}
      onTouchMove={(e) => {
        if (travelled(e)) tap.current.open = false;
        onTouchMove?.(e);
      }}
      onTouchEnd={(e) => {
        finish(e);
        onTouchEnd?.(e);
      }}
      onTouchCancel={(e) => {
        finish(e);
        onTouchCancel?.(e);
      }}
    />
  );
}
