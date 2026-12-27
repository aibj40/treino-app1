import assert from 'node:assert/strict';
import { test } from 'node:test';

import { buildSegments, clock, locate, short, totalSeconds } from '../src/lib/timer.ts';

const warmup = { id: 'warmup', name: 'Warm-up 5 min', prep: 10, rounds: 5, work: 50, rest: 10, skipLastRest: false, hiit: false };

test('the default warm-up lasts 5:10', () => {
  assert.equal(totalSeconds(warmup), 310);
  assert.equal(clock(totalSeconds(warmup)), '5:10');
});

test('segments follow get ready, then 5 x (exercise, rest)', () => {
  const s = buildSegments(warmup);
  assert.equal(s.length, 11);
  assert.deepEqual(s.map((x) => x.kind), ['ready', 'work', 'rest', 'work', 'rest', 'work', 'rest', 'work', 'rest', 'work', 'rest']);
  assert.deepEqual(s.map((x) => x.start), [0, 10, 60, 70, 120, 130, 180, 190, 240, 250, 300]);
  assert.equal(s.at(-1).start + s.at(-1).seconds, totalSeconds(warmup));
});

test('position at known moments', () => {
  const s = buildSegments(warmup);
  let p = locate(s, 0);
  assert.equal(p.segment.kind, 'ready');
  assert.equal(p.remaining, 10);
  p = locate(s, 10);
  assert.equal(p.segment.kind, 'work');
  assert.equal(p.segment.round, 1);
  assert.equal(p.remaining, 50);
  // 83 s in: round 2, 13 s into the exercise, 37 s left, 3:47 to go (same moment as the mockup)
  p = locate(s, 83);
  assert.equal(p.segment.kind, 'work');
  assert.equal(p.segment.round, 2);
  assert.equal(p.remaining, 37);
  assert.equal(p.next.kind, 'rest');
  assert.equal(clock(totalSeconds(warmup) - 83), '3:47');
  p = locate(s, 309.9);
  assert.equal(p.segment.kind, 'rest');
  assert.equal(p.segment.round, 5);
  assert.equal(p.next, null);
  assert.equal(locate(s, 310).done, true);
});

test('skip last rest and zero-length parts', () => {
  const p = { ...warmup, skipLastRest: true };
  assert.equal(totalSeconds(p), 300);
  assert.equal(buildSegments(p).at(-1).kind, 'work');
  const noPrepNoRest = { ...warmup, prep: 0, rest: 0 };
  const s = buildSegments(noPrepNoRest);
  assert.equal(s.length, 5);
  assert.ok(s.every((x) => x.kind === 'work'));
  assert.equal(totalSeconds(noPrepNoRest), 250);
  const one = { ...warmup, rounds: 1, skipLastRest: true };
  assert.equal(totalSeconds(one), 60);
});

test('time formats', () => {
  assert.equal(clock(0), '0:00');
  assert.equal(clock(59), '0:59');
  assert.equal(clock(1210), '20:10');
  assert.equal(short(50), '50 s');
  assert.equal(short(90), '1:30');
});
