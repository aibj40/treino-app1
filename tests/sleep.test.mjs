import assert from 'node:assert/strict';
import { test } from 'node:test';

import { hours, lastNight, nightWindow } from '../src/lib/sleep.ts';

const H = 3_600_000;
const s = (a, b, value, source) => ({ start: a * H, end: b * H, value, source });

test('sums sleep stages, leaving out awake and in bed', () => {
  const n = lastNight([s(0, 8, 0, 'Oura'), s(0, 3, 3, 'Oura'), s(3, 4, 2, 'Oura'), s(4, 7, 5, 'Oura')]);
  assert.equal(n.minutes, 360);
});
test('overlapping samples count once', () => {
  assert.equal(lastNight([s(0, 4, 3, 'Oura'), s(2, 6, 4, 'Oura')]).minutes, 360);
});
test('Oura wins over another source, and sources are never added', () => {
  const n = lastNight([s(0, 8, 1, 'Clock'), s(0, 7, 3, 'Oura')]);
  assert.deepEqual([n.source, n.minutes], ['Oura', 420]);
});
test('no sleep gives null; window opens at 6 pm yesterday', () => {
  assert.equal(lastNight([s(0, 8, 0, 'Clock')]), null);
  const { from } = nightWindow(new Date(2026, 11, 29, 7, 30));
  assert.deepEqual([from.getDate(), from.getHours()], [28, 18]);
});
test('hours as text', () => assert.equal(hours(432), '7 h 12 min'));
