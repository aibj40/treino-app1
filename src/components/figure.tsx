import { useEffect, useState } from 'react';
import { AccessibilityInfo, View } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';

import data from '@/lib/figures.json';
import { useTheme } from '@/theme';

/** [kind, class, keyframes]: a line is x, y pairs, a circle is x, y, radius. */
type Element = [string, string, number[][]];
type Drawing = { k: number; e: Element[] };

const FIGURES = data as unknown as Record<string, Drawing>;
/** One way of the movement, then a short hold at each end. */
const MOVE_MS = 1100;
const HOLD_MS = 250;
const FRAME_MS = 40;

const WIDTH: Record<string, number> = { eq: 5.5, eqt: 3.5, eqf: 3, mv: 3, plat: 6, still: 7.5, active: 7.5, bar: 9 };

/** 0 at the start of the movement, 1 at the end, and back. */
function progress(ms: number): number {
  const leg = MOVE_MS + HOLD_MS;
  const inLeg = ms % leg;
  const forth = Math.floor(ms / leg) % 2 === 0;
  const x = Math.min(1, inLeg / MOVE_MS);
  const eased = x * x * (3 - 2 * x);
  return forth ? eased : 1 - eased;
}

/** The point between two keyframes. */
function at(frames: number[][], t: number): number[] {
  if (frames.length === 1) return frames[0];
  const pos = t * (frames.length - 1);
  const i = Math.min(frames.length - 2, Math.floor(pos));
  return frames[i].map((v, j) => v + (frames[i + 1][j] - v) * (pos - i));
}

function path(p: number[]): string {
  let d = '';
  for (let i = 0; i < p.length; i += 2) d += `${i ? 'L' : 'M'}${p[i].toFixed(1)} ${p[i + 1].toFixed(1)}`;
  return d;
}

/**
 * The little person doing the exercise. What moves is in the accent colour.
 * Still when `animated` is off or when the iPhone has Reduce Motion on.
 */
export function Figure({ id, width, animated }: { id: string; width: number | `${number}%`; animated?: boolean }) {
  const t = useTheme();
  const [time, setTime] = useState(0);
  const figure = FIGURES[id];
  const moves = figure?.e.some((e) => e[2].length > 1);

  useEffect(() => {
    if (!animated || !moves) return;
    let timer: ReturnType<typeof setInterval> | null = null;
    let alive = true;
    AccessibilityInfo.isReduceMotionEnabled()
      .catch(() => false)
      .then((reduce) => {
        if (!alive || reduce) return;
        const start = Date.now();
        timer = setInterval(() => setTime(Date.now() - start), FRAME_MS);
      });
    return () => {
      alive = false;
      if (timer) clearInterval(timer);
    };
  }, [animated, moves, id]);

  if (!figure) return null;
  const pose = animated ? progress(time) : 0.5;
  const gear = t.figGear;
  const color: Record<string, string> = {
    eq: gear, eqt: gear, eqf: gear, mv: t.figBody, plat: t.figBody, still: t.figBody, head: t.figBody,
    active: t.figActive, dark: t.text, bar: t.text,
  };

  return (
    <View style={{ width, aspectRatio: 240 / 160 }} accessible={false} pointerEvents="none">
      <Svg width="100%" height="100%" viewBox="0 0 240 160">
        <Path d="M14 149H226" stroke={t.line} strokeWidth={3} strokeLinecap="round" />
        {figure.e.map(([kind, cls, frames], i) => {
          const p = at(frames, pose);
          return kind === 'C' ? (
            <Circle key={i} cx={p[0]} cy={p[1]} r={p[2]} fill={color[cls]} />
          ) : (
            <Path
              key={i}
              d={path(p)}
              fill="none"
              stroke={color[cls]}
              strokeWidth={WIDTH[cls] * figure.k}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          );
        })}
      </Svg>
    </View>
  );
}
