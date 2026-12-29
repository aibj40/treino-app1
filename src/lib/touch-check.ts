/**
 * Temporary diagnostic. Counts what happens to every touch on the main screen,
 * so one screenshot from the iPhone shows where a tap gets lost.
 * Remove once the app is validated on the device (BRIEF.md, section 14).
 */
type Counts = { start: number; end: number; cancel: number; standard: number; net: number };

let counts: Counts = { start: 0, end: 0, cancel: 0, standard: 0, net: 0 };
const listeners = new Set<() => void>();

function add(key: keyof Counts): void {
  counts = { ...counts, [key]: counts[key] + 1 };
  listeners.forEach((listener) => listener());
}

export const countTouch = (): void => add('start');
export const countEnd = (): void => add('end');
export const countCancel = (): void => add('cancel');
/** `standard` is React Native's own press; `net` is the safety net in `Press`. */
export const countPress = (how: 'standard' | 'net'): void => add(how);

export function subscribeTouches(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function touchCounts(): Counts {
  return counts;
}
