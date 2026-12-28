/**
 * Temporary diagnostic. Counts every touch that reaches the app's main screen,
 * so one screenshot from the iPhone shows whether touches arrive at all.
 * Remove once the app is validated on the device (BRIEF.md, section 14).
 */
let count = 0;
const listeners = new Set<() => void>();

export function countTouch(): void {
  count += 1;
  listeners.forEach((listener) => listener());
}

export function subscribeTouches(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function touchCount(): number {
  return count;
}
