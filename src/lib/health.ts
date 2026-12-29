import { Platform } from 'react-native';

import { lastNight, nightWindow, type Night } from './sleep';

/**
 * Apple Health. Oura is connected through it: Oura writes sleep and heart rate
 * there and reads the workouts this app saves. Nothing here may break the app,
 * so every call answers with a value and never throws.
 */
type HealthKit = typeof import('@kingstinct/react-native-healthkit');

const SLEEP = 'HKCategoryTypeIdentifierSleepAnalysis' as const;
const HEART = 'HKQuantityTypeIdentifierHeartRate' as const;
const TYPES = { toShare: ['HKWorkoutTypeIdentifier'] as const, toRead: [SLEEP, HEART] as const };
/** HKAuthorizationRequestStatus.unnecessary: the person has already been asked. */
const ALREADY_ASKED = 2;
const STRENGTH = 50;
const HIIT = 63;

export type Morning = { night: Night | null; lowest: number | null };

function kit(): HealthKit | null {
  if (Platform.OS !== 'ios') return null;
  try {
    const hk = require('@kingstinct/react-native-healthkit') as HealthKit;
    return hk.isHealthDataAvailable() ? hk : null;
  } catch {
    return null;
  }
}

/** Reading a type the person was never asked about crashes the app, so always check first. */
async function asked(hk: HealthKit): Promise<boolean> {
  return (await hk.getRequestStatusForAuthorization(TYPES)) === ALREADY_ASKED;
}

/** Shows the iPhone's permission sheet. False when Health is not available. */
export async function connectHealth(): Promise<boolean> {
  try {
    const hk = kit();
    return hk ? await hk.requestAuthorization(TYPES) : false;
  } catch {
    return false;
  }
}

/** Last night's sleep and the lowest heart rate during it. Null when it cannot be read. */
export async function readMorning(): Promise<Morning | null> {
  try {
    const hk = kit();
    if (!hk || !(await asked(hk))) return null;
    const { from, to } = nightWindow(new Date());
    const sleep = await hk.queryCategorySamples(SLEEP, {
      limit: 0,
      filter: { date: { startDate: from, endDate: to } },
    });
    const night = lastNight(
      sleep.map((s) => ({
        start: new Date(s.startDate).getTime(),
        end: new Date(s.endDate).getTime(),
        value: Number(s.value),
        source: s.sourceRevision.source.name,
      })),
    );
    if (!night) return { night: null, lowest: null };
    const beats = await hk.queryQuantitySamples(HEART, {
      limit: 0,
      unit: 'count/min',
      filter: { date: { startDate: new Date(night.start), endDate: new Date(night.end) } },
    });
    const lowest = beats.reduce((min, b) => Math.min(min, b.quantity), Infinity);
    return { night, lowest: Number.isFinite(lowest) ? Math.round(lowest) : null };
  } catch {
    return null;
  }
}

/** Saves a finished session as a workout. True only when Health confirmed it. */
export async function saveWorkout(kind: 'strength' | 'hiit', endedAt: number, seconds: number): Promise<boolean> {
  try {
    const hk = kit();
    if (!hk || !(await asked(hk))) return false;
    await hk.saveWorkoutSample(
      kind === 'hiit' ? HIIT : STRENGTH,
      [],
      new Date(endedAt - seconds * 1000),
      new Date(endedAt),
    );
    return true;
  } catch {
    return false;
  }
}
