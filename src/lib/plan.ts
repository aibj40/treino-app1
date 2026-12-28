// The training plan from BRIEF.md, section 5. Pure data and helpers, no React.

export type Letter = 'A' | 'B' | 'C';

export type Exercise = {
  id: string;
  en: string;
  pt: string;
  /** False for bodyweight moves: no weight field. */
  load: boolean;
  /** Sets are counted in reps, or in seconds for holds such as the plank. */
  unit: 'reps' | 'seconds';
  min: number;
  max: number;
  note?: { en: string; pt: string };
};

export type Slot = {
  key: string;
  en: string;
  pt: string;
  sets: number;
  /** Rest between sets, in seconds. */
  rest: number;
  bonus?: boolean;
  /** The rotation list: workout A starts on the 1st, B on the 2nd, C on the 3rd. */
  options: Exercise[];
};

export type LoggedSet = {
  /** Exercise id. */
  ex: string;
  /** Weight in kg, 0 for bodyweight. */
  w: number;
  /** Reps, or seconds for holds. */
  r: number;
  at: number;
};

/** The part of a saved session the plan helpers need. */
export type GymRecord = { at: number; workout?: Letter; sets?: LoggedSet[] };

const reps = (id: string, en: string, pt: string, min: number, max: number, extra?: Partial<Exercise>): Exercise => ({
  id,
  en,
  pt,
  load: true,
  unit: 'reps',
  min,
  max,
  ...extra,
});

export const SLOTS: Slot[] = [
  {
    key: 'legs-push',
    en: 'Legs',
    pt: 'Pernas',
    sets: 3,
    rest: 75,
    options: [
      reps('leg-press', 'Leg press', 'Leg press 45°', 10, 12),
      reps('hack-squat', 'Hack squat', 'Agachamento no hack', 10, 12),
      reps('horizontal-leg-press', 'Horizontal leg press', 'Leg press horizontal', 10, 12),
      reps('smith-squat', 'Smith machine squat', 'Agachamento no Smith', 10, 12),
    ],
  },
  {
    key: 'legs-isolated',
    en: 'Legs',
    pt: 'Pernas',
    sets: 3,
    rest: 75,
    options: [
      reps('lying-leg-curl', 'Lying leg curl', 'Mesa flexora', 10, 12),
      reps('leg-extension', 'Leg extension', 'Cadeira extensora', 10, 12),
      reps('seated-leg-curl', 'Seated leg curl', 'Cadeira flexora', 10, 12),
    ],
  },
  {
    key: 'chest',
    en: 'Chest',
    pt: 'Peito',
    sets: 3,
    rest: 75,
    options: [
      reps('db-bench-press', 'Dumbbell bench press', 'Supino reto com halteres', 8, 12),
      reps('incline-machine-press', 'Incline machine press', 'Supino inclinado na máquina', 8, 12),
      reps('pec-deck', 'Pec deck', 'Voador', 8, 12),
      reps('machine-chest-press', 'Machine chest press', 'Supino na máquina', 8, 12),
    ],
  },
  {
    key: 'back',
    en: 'Back',
    pt: 'Costas',
    sets: 3,
    rest: 75,
    options: [
      reps('lat-pulldown', 'Lat pulldown', 'Puxada alta pela frente', 10, 12),
      reps('close-grip-pulldown', 'Close-grip lat pulldown', 'Puxada com triângulo', 10, 12),
      reps('underhand-pulldown', 'Underhand lat pulldown', 'Puxada com pegada supinada', 10, 12),
      reps('machine-pulldown', 'Machine pulldown', 'Puxada na máquina articulada', 10, 12),
    ],
  },
  {
    key: 'shoulders',
    en: 'Shoulders',
    pt: 'Ombros',
    sets: 2,
    rest: 45,
    options: [
      reps('db-shoulder-press', 'Seated dumbbell shoulder press', 'Desenvolvimento com halteres', 10, 15),
      reps('lateral-raise', 'Lateral raise', 'Elevação lateral', 10, 15),
      reps('machine-shoulder-press', 'Machine shoulder press', 'Desenvolvimento na máquina', 10, 15),
    ],
  },
  {
    key: 'biceps',
    en: 'Biceps',
    pt: 'Bíceps',
    sets: 3,
    rest: 45,
    options: [
      reps('barbell-curl', 'Barbell curl', 'Rosca direta', 10, 12),
      reps('alternating-curl', 'Alternating dumbbell curl', 'Rosca alternada', 10, 12, {
        note: { en: 'Reps per arm', pt: 'Repetições por braço' },
      }),
      reps('hammer-curl', 'Hammer curl', 'Rosca martelo', 10, 12),
      reps('preacher-curl', 'Machine preacher curl', 'Rosca scott na máquina', 10, 12),
    ],
  },
  {
    key: 'triceps',
    en: 'Triceps',
    pt: 'Tríceps',
    sets: 3,
    rest: 45,
    options: [
      reps('rope-pushdown', 'Triceps rope pushdown', 'Tríceps na corda', 10, 12),
      reps('bar-pushdown', 'Triceps pushdown', 'Tríceps na polia com barra', 10, 12),
      reps('overhead-triceps', 'Overhead dumbbell triceps extension', 'Tríceps francês', 10, 12),
      reps('machine-triceps', 'Machine triceps extension', 'Tríceps na máquina', 10, 12),
    ],
  },
  {
    key: 'abs',
    en: 'Abs',
    pt: 'Abdômen',
    sets: 2,
    rest: 45,
    options: [
      reps('front-plank', 'Front plank', 'Prancha frontal', 30, 45, { load: false, unit: 'seconds' }),
      reps('crunch', 'Crunch', 'Abdominal supra', 15, 20, { load: false }),
      reps('machine-crunch', 'Machine crunch', 'Abdominal na máquina', 12, 15),
    ],
  },
  {
    key: 'calves',
    en: 'Calves',
    pt: 'Panturrilha',
    sets: 2,
    rest: 45,
    bonus: true,
    options: [
      reps('standing-calf-raise', 'Standing calf raise', 'Panturrilha em pé', 12, 15),
      reps('calf-press', 'Calf press on the leg press', 'Panturrilha no leg press', 12, 15),
    ],
  },
];

const ORDER: Letter[] = ['A', 'B', 'C'];

export type Item = { slot: Slot; exercise: Exercise };

/** The exercises of one workout: 8 main positions, then the optional calf bonus last. */
export function workoutItems(letter: Letter): Item[] {
  const start = ORDER.indexOf(letter);
  return SLOTS.map((slot) => ({ slot, exercise: slot.options[start % slot.options.length] }));
}

/** A, B, C in sequence, whatever the weekday: the one after the last gym session. */
export function nextLetter(sessions: GymRecord[]): Letter {
  const last = [...sessions].sort((a, b) => b.at - a.at).find((s) => s.workout);
  return last?.workout ? ORDER[(ORDER.indexOf(last.workout) + 1) % ORDER.length] : 'A';
}

/** Hours since the last gym session, or null when there is none. */
export function hoursSinceGym(sessions: GymRecord[], now: number): number | null {
  const last = sessions.filter((s) => s.workout).reduce((max, s) => Math.max(max, s.at), 0);
  return last ? (now - last) / 3_600_000 : null;
}

/** The sets logged for an exercise the last time it was done. */
export function lastSets(sessions: GymRecord[], exerciseId: string): LoggedSet[] {
  const sorted = [...sessions].sort((a, b) => b.at - a.at);
  for (const s of sorted) {
    const sets = (s.sets ?? []).filter((x) => x.ex === exerciseId);
    if (sets.length > 0) return sets;
  }
  return [];
}

/** "3 × 10-12", "2 × 30-45 s" */
export function target(item: Item): string {
  const { slot, exercise } = item;
  return `${slot.sets} × ${exercise.min}-${exercise.max}${exercise.unit === 'seconds' ? ' s' : ''}`;
}

/** One set as text: "40 kg × 12", "15 reps", "40 s" */
export function setText(set: LoggedSet, exercise: Exercise): string {
  if (exercise.unit === 'seconds') return `${set.r} s`;
  return exercise.load ? `${set.w} kg × ${set.r}` : `${set.r} reps`;
}

/** A group of sets as one line: "3 × 12 · 40 kg", or each set when they differ. */
export function setsText(sets: LoggedSet[], exercise: Exercise): string {
  if (sets.length === 0) return '';
  const same = sets.every((s) => s.w === sets[0].w && s.r === sets[0].r);
  if (!same) return sets.map((s) => setText(s, exercise)).join(', ');
  const count = `${sets.length} × ${sets[0].r}${exercise.unit === 'seconds' ? ' s' : ''}`;
  return exercise.load ? `${count} · ${sets[0].w} kg` : count;
}
