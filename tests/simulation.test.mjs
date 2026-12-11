// Tests for the pre-existing ASI Console rules (simulation.mjs is unchanged).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { start, step, result } from '../simulation.mjs';

const play = moves => moves.reduce(step, start());

test('identical action sequences give identical results', () => {
  const seq = ['evaluate', 'scale', 'audit', 'scale', 'evaluate'];
  assert.deepEqual(play(seq), play(seq));
});

test('a passing run exists and is reported as passed', () => {
  const s = play(['evaluate', 'evaluate', 'scale', 'scale', 'audit']);
  assert.deepEqual([s.evidence, s.oversight, s.capacity], [4, 4, 6]);
  assert.match(result(s), /passed/);
});

test('missing a criterion holds the run; result is empty before five turns', () => {
  assert.match(result(play(['scale', 'scale', 'scale', 'scale', 'scale'])), /held/);
  assert.equal(result(play(['evaluate'])), '');
});

test('extra turns and unknown actions are ignored', () => {
  const five = play(['audit', 'audit', 'audit', 'audit', 'audit']);
  assert.deepEqual(step(five, 'evaluate'), five);
  assert.deepEqual(step(start(), 'constructor'), start());
});
