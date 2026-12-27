// Pure interval-timer logic. No React, no device APIs, so it can be tested alone.

export type Preset = {
  id: string;
  name: string;
  /** Seconds of "get ready" before the first round. */
  prep: number;
  rounds: number;
  /** Seconds of exercise per round. */
  work: number;
  /** Seconds of rest per round. */
  rest: number;
  /** Leave out the rest after the last round. */
  skipLastRest: boolean;
  /** A finished run is logged as HIIT. */
  hiit: boolean;
};

export type SegmentKind = 'ready' | 'work' | 'rest';

export type Segment = {
  kind: SegmentKind;
  /** 0 for the get-ready segment, then 1..rounds. */
  round: number;
  seconds: number;
  /** Seconds from the start of the run to the start of this segment. */
  start: number;
};

export const LIMITS = {
  prep: { min: 0, max: 60, step: 5 },
  rounds: { min: 1, max: 30, step: 1 },
  work: { min: 5, max: 600, step: 5 },
  rest: { min: 0, max: 300, step: 5 },
} as const;

export function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

export function buildSegments(p: Preset): Segment[] {
  const out: Segment[] = [];
  let start = 0;
  const push = (kind: SegmentKind, round: number, seconds: number) => {
    if (seconds <= 0) return;
    out.push({ kind, round, seconds, start });
    start += seconds;
  };
  push('ready', 0, p.prep);
  for (let r = 1; r <= p.rounds; r++) {
    push('work', r, p.work);
    if (!(p.skipLastRest && r === p.rounds)) push('rest', r, p.rest);
  }
  return out;
}

export function totalSeconds(p: Preset): number {
  const rests = p.skipLastRest ? p.rounds - 1 : p.rounds;
  return p.prep + p.rounds * p.work + Math.max(0, rests) * p.rest;
}

export type Position = {
  done: boolean;
  index: number;
  segment: Segment | null;
  next: Segment | null;
  /** Seconds left in the current segment. */
  remaining: number;
  /** 0..1 progress inside the current segment. */
  progress: number;
};

export function locate(segments: Segment[], elapsed: number): Position {
  for (let i = 0; i < segments.length; i++) {
    const s = segments[i];
    if (elapsed < s.start + s.seconds) {
      const into = Math.max(0, elapsed - s.start);
      return {
        done: false,
        index: i,
        segment: s,
        next: segments[i + 1] ?? null,
        remaining: s.seconds - into,
        progress: into / s.seconds,
      };
    }
  }
  return { done: true, index: segments.length, segment: null, next: null, remaining: 0, progress: 1 };
}

/** 310 -> "5:10" */
export function clock(seconds: number): string {
  const s = Math.max(0, Math.round(seconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

/** 50 -> "50 s", 90 -> "1:30" */
export function short(seconds: number): string {
  return seconds < 60 ? `${seconds} s` : clock(seconds);
}
