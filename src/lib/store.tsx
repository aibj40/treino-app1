import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';

import { saveWorkout } from './health';
import type { Letter, LoggedSet } from './plan';
import type { Preset } from './timer';

export type Settings = {
  /** Show the small Portuguese line under the English text. */
  portuguese: boolean;
  sound: boolean;
  haptics: boolean;
  /** Beep over other apps' music instead of pausing it. */
  mixWithMusic: boolean;
  /** Connected to Apple Health (and to Oura through it). */
  health: boolean;
};

export type Session = {
  id: string;
  /** Finish time, ms since epoch. */
  at: number;
  name: string;
  seconds: number;
  hiit: boolean;
  /** Gym sessions only: which workout it was and every set that was logged. */
  workout?: Letter;
  sets?: LoggedSet[];
  /** Apple Health confirmed that it saved this session. */
  inHealth?: boolean;
};

/** A gym workout that is under way. Saved at every change, so it survives the app being closed. */
export type ActiveWorkout = {
  letter: Letter;
  startedAt: number;
  /** Position in the list of exercises. */
  index: number;
  sets: LoggedSet[];
  /** The optional calf exercise was added. */
  bonus: boolean;
  /** When the current rest ends, ms since epoch, or null when not resting. */
  restUntil: number | null;
};

export const DEFAULT_ID = 'warmup';

/** The owner's standard warm-up: 10 s to get ready, 5 x (50 s on + 10 s rest) = 5:10. */
export const DEFAULT_PRESET: Preset = {
  id: DEFAULT_ID,
  name: 'Warm-up 5 min',
  prep: 10,
  rounds: 5,
  work: 50,
  rest: 10,
  skipLastRest: false,
  hiit: false,
};

// Example only: the real HIIT intervals are still to be confirmed with the owner.
const EXAMPLE_HIIT: Preset = {
  id: 'hiit20',
  name: 'HIIT 20 min',
  prep: 10,
  rounds: 20,
  work: 40,
  rest: 20,
  skipLastRest: false,
  hiit: true,
};

const DEFAULT_SETTINGS: Settings = { portuguese: true, sound: true, haptics: true, mixWithMusic: true, health: false };

const KEY = {
  presets: 'treino.presets.v1',
  settings: 'treino.settings.v1',
  sessions: 'treino.sessions.v1',
  active: 'treino.active.v1',
};

type Store = {
  ready: boolean;
  presets: Preset[];
  settings: Settings;
  sessions: Session[];
  savePreset: (p: Preset) => void;
  deletePreset: (id: string) => void;
  restoreDefault: () => void;
  setSetting: <K extends keyof Settings>(key: K, value: Settings[K]) => void;
  addSession: (s: Omit<Session, 'id' | 'at'>) => void;
  activeWorkout: ActiveWorkout | null;
  setActiveWorkout: (w: ActiveWorkout | null) => void;
};

const Ctx = createContext<Store | null>(null);

async function load<T>(key: string, fallback: T): Promise<T> {
  try {
    const raw = await AsyncStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function save(key: string, value: unknown) {
  AsyncStorage.setItem(key, JSON.stringify(value)).catch(() => {});
}

export function newId(): string {
  return `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`;
}

export function StoreProvider({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false);
  const [presets, setPresets] = useState<Preset[]>([DEFAULT_PRESET, EXAMPLE_HIIT]);
  const [settings, setSettings] = useState<Settings>(DEFAULT_SETTINGS);
  const [sessions, setSessions] = useState<Session[]>([]);
  const [activeWorkout, setActive] = useState<ActiveWorkout | null>(null);

  useEffect(() => {
    let alive = true;
    (async () => {
      const [p, s, h, a] = await Promise.all([
        load<Preset[] | null>(KEY.presets, null),
        load<Partial<Settings>>(KEY.settings, {}),
        load<Session[]>(KEY.sessions, []),
        load<ActiveWorkout | null>(KEY.active, null),
      ]);
      if (!alive) return;
      if (p && p.length > 0) {
        // The default preset must always exist and stay first.
        const rest = p.filter((x) => x.id !== DEFAULT_ID);
        setPresets([p.find((x) => x.id === DEFAULT_ID) ?? DEFAULT_PRESET, ...rest]);
      }
      setSettings({ ...DEFAULT_SETTINGS, ...s });
      setSessions(h);
      setActive(a);
      setReady(true);
    })();
    return () => {
      alive = false;
    };
  }, []);

  const store: Store = {
    ready,
    presets,
    settings,
    sessions,
    activeWorkout,
    setActiveWorkout: (w) => {
      setActive(w);
      if (w) save(KEY.active, w);
      else AsyncStorage.removeItem(KEY.active).catch(() => {});
    },
    savePreset: (p) =>
      setPresets((prev) => {
        const next = prev.some((x) => x.id === p.id) ? prev.map((x) => (x.id === p.id ? p : x)) : [...prev, p];
        save(KEY.presets, next);
        return next;
      }),
    deletePreset: (id) =>
      setPresets((prev) => {
        if (id === DEFAULT_ID) return prev;
        const next = prev.filter((x) => x.id !== id);
        save(KEY.presets, next);
        return next;
      }),
    restoreDefault: () =>
      setPresets((prev) => {
        const next = prev.map((x) => (x.id === DEFAULT_ID ? DEFAULT_PRESET : x));
        save(KEY.presets, next);
        return next;
      }),
    setSetting: (key, value) =>
      setSettings((prev) => {
        const next = { ...prev, [key]: value };
        save(KEY.settings, next);
        return next;
      }),
    addSession: (s) => {
      const id = newId();
      const at = Date.now();
      setSessions((prev) => {
        const next = [{ ...s, id, at }, ...prev].slice(0, 500);
        save(KEY.sessions, next);
        return next;
      });
      // Warm-ups stay out of Health on purpose.
      if (!settings.health || (!s.workout && !s.hiit)) return;
      saveWorkout(s.hiit ? 'hiit' : 'strength', at, s.seconds).then((ok) => {
        if (!ok) return;
        setSessions((prev) => {
          const next = prev.map((x) => (x.id === id ? { ...x, inHealth: true } : x));
          save(KEY.sessions, next);
          return next;
        });
      });
    },
  };

  return <Ctx.Provider value={store}>{children}</Ctx.Provider>;
}

export function useStore(): Store {
  const store = useContext(Ctx);
  if (!store) throw new Error('useStore must be used inside StoreProvider');
  return store;
}
