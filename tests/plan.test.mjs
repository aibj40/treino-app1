import assert from 'node:assert/strict';
import { test } from 'node:test';

import { SLOTS, hoursSinceGym, lastSets, nextLetter, setsText, target, workoutItems } from '../src/lib/plan.ts';

const names = (letter) => workoutItems(letter).map((i) => i.exercise.en);
const HAMSTRING = ['lying-leg-curl', 'seated-leg-curl'];
const BANNED = /row|deadlift|stiff|good morning|back extension|kettlebell|face pull|side plank/i;

test('each workout has 8 positions plus the calf bonus', () => {
  for (const letter of ['A', 'B', 'C']) {
    const items = workoutItems(letter);
    assert.equal(items.length, 9);
    assert.equal(items.filter((i) => !i.slot.bonus).length, 8);
    assert.equal(items.at(-1).slot.bonus, true);
  }
});

test('A, B and C start on the 1st, 2nd and 3rd option of each position', () => {
  assert.deepEqual(names('A').slice(0, 8), [
    'Leg press', 'Lying leg curl', 'Dumbbell bench press', 'Lat pulldown',
    'Seated dumbbell shoulder press', 'Barbell curl', 'Triceps rope pushdown', 'Front plank',
  ]);
  assert.deepEqual(names('B').slice(0, 8), [
    'Hack squat', 'Leg extension', 'Incline machine press', 'Close-grip lat pulldown',
    'Lateral raise', 'Alternating dumbbell curl', 'Triceps pushdown', 'Crunch',
  ]);
  assert.deepEqual(names('C').slice(0, 8), [
    'Horizontal leg press', 'Seated leg curl', 'Pec deck', 'Underhand lat pulldown',
    'Machine shoulder press', 'Hammer curl', 'Overhead dumbbell triceps extension', 'Machine crunch',
  ]);
});

test('at least two of the three workouts train the hamstrings', () => {
  const count = ['A', 'B', 'C'].filter((l) => workoutItems(l).some((i) => HAMSTRING.includes(i.exercise.id))).length;
  assert.ok(count >= 2);
});

test('nothing from the excluded list, and ids are unique', () => {
  const all = SLOTS.flatMap((s) => s.options);
  assert.ok(all.every((e) => !BANNED.test(e.en)));
  assert.equal(new Set(all.map((e) => e.id)).size, all.length);
});

test('rest is 75 s on the first four positions and 45 s on the others', () => {
  assert.deepEqual(SLOTS.map((s) => s.rest), [75, 75, 75, 75, 45, 45, 45, 45, 45]);
  assert.deepEqual(SLOTS.map((s) => s.sets), [3, 3, 3, 3, 2, 3, 3, 2, 2]);
});

test('the next workout follows the last gym session, not the weekday', () => {
  assert.equal(nextLetter([]), 'A');
  assert.equal(nextLetter([{ at: 5 }]), 'A'); // timer sessions do not count
  assert.equal(nextLetter([{ at: 1, workout: 'A' }]), 'B');
  assert.equal(nextLetter([{ at: 1, workout: 'A' }, { at: 9, workout: 'B' }, { at: 12 }]), 'C');
  assert.equal(nextLetter([{ at: 9, workout: 'C' }, { at: 1, workout: 'B' }]), 'A');
});

test('hours since the last gym session', () => {
  assert.equal(hoursSinceGym([{ at: 1 }], 10), null);
  assert.equal(hoursSinceGym([{ at: 0, workout: 'A' }, { at: 3_600_000, workout: 'B' }], 3 * 3_600_000), 2);
});

test('last time comes from the most recent session with that exercise', () => {
  const sessions = [
    { at: 1, workout: 'A', sets: [{ ex: 'leg-press', w: 80, r: 12, at: 1 }] },
    { at: 2, workout: 'B', sets: [{ ex: 'hack-squat', w: 40, r: 10, at: 2 }] },
    { at: 3, workout: 'A', sets: [{ ex: 'leg-press', w: 90, r: 12, at: 3 }, { ex: 'leg-press', w: 90, r: 11, at: 3 }] },
  ];
  assert.deepEqual(lastSets(sessions, 'leg-press').map((s) => s.w), [90, 90]);
  assert.deepEqual(lastSets(sessions, 'hack-squat').map((s) => s.w), [40]);
  assert.deepEqual(lastSets(sessions, 'pec-deck'), []);
});

test('texts for targets and logged sets', () => {
  const a = workoutItems('A');
  assert.equal(target(a[0]), '3 × 10-12');
  assert.equal(target(a[7]), '2 × 30-45 s');
  const press = a[0].exercise;
  assert.equal(setsText([{ ex: 'leg-press', w: 90, r: 12, at: 0 }, { ex: 'leg-press', w: 90, r: 12, at: 0 }], press), '2 × 12 · 90 kg');
  assert.equal(setsText([{ ex: 'leg-press', w: 90, r: 12, at: 0 }, { ex: 'leg-press', w: 90, r: 10, at: 0 }], press), '90 kg × 12, 90 kg × 10');
  assert.equal(setsText([{ ex: 'front-plank', w: 0, r: 40, at: 0 }, { ex: 'front-plank', w: 0, r: 40, at: 0 }], a[7].exercise), '2 × 40 s');
});

test('every exercise has a drawing and a tip in both languages', async () => {
  const { readFileSync } = await import('node:fs');
  const { CUES } = await import('../src/lib/cues.ts');
  const figures = JSON.parse(readFileSync(new URL('../src/lib/figures.json', import.meta.url), 'utf8'));
  for (const ex of SLOTS.flatMap((s) => s.options)) {
    assert.ok(figures[ex.id]?.e.length > 0, `drawing: ${ex.id}`);
    assert.ok(CUES[ex.id]?.en && CUES[ex.id]?.pt, `tip: ${ex.id}`);
  }
});
