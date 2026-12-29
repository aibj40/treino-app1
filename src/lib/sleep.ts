// Turns Apple Health sleep samples into one night. Pure helpers, no React.

export type SleepSample = { start: number; end: number; value: number; source: string };
export type Night = { minutes: number; start: number; end: number; source: string };

/** Unspecified, core, deep and REM. In bed (0) and awake (2) do not count. */
const ASLEEP = [1, 3, 4, 5];

/** The window that holds last night: from 6 pm yesterday until now. */
export function nightWindow(now: Date): { from: Date; to: Date } {
  const from = new Date(now);
  from.setDate(from.getDate() - 1);
  from.setHours(18, 0, 0, 0);
  return { from, to: now };
}

/**
 * Several apps can write the same night, so nights are never added together:
 * Oura's record wins, otherwise the source with the most sleep.
 */
export function lastNight(samples: SleepSample[]): Night | null {
  const bySource = new Map<string, SleepSample[]>();
  for (const s of samples) {
    if (!ASLEEP.includes(s.value) || s.end <= s.start) continue;
    bySource.set(s.source, [...(bySource.get(s.source) ?? []), s]);
  }
  const nights = [...bySource].map(([source, list]): Night => {
    const sorted = [...list].sort((a, b) => a.start - b.start);
    let ms = 0;
    let until = 0;
    for (const s of sorted) {
      ms += Math.max(0, s.end - Math.max(s.start, until));
      until = Math.max(until, s.end);
    }
    return { minutes: Math.round(ms / 60000), start: sorted[0].start, end: until, source };
  });
  const isOura = (n: Night) => (/oura/i.test(n.source) ? 1 : 0);
  return nights.sort((a, b) => isOura(b) - isOura(a) || b.minutes - a.minutes)[0] ?? null;
}

/** 432 -> "7 h 12 min" */
export function hours(minutes: number): string {
  return `${Math.floor(minutes / 60)} h ${String(minutes % 60).padStart(2, '0')} min`;
}
