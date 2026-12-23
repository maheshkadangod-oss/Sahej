import { test } from 'node:test';
import assert from 'node:assert/strict';
import { detectCrisis } from '../src/services/crisisDetection';

test('phrases match with the curly apostrophes phones type', () => {
  for (const a of ["'", '\u2019', '\u2018', '\u02BC', '`']) {
    assert.equal(detectCrisis(`I don${a}t want to live`).severity, 'crisis', a);
    assert.equal(detectCrisis(`I can${a}t go on.`).severity, 'crisis', a);
    assert.equal(detectCrisis(`I can${a}t do this anymore`).severity, 'watchful', a);
  }
});

test('ordinary messages do not trigger it', () => {
  for (const s of ['The baby won\u2019t sleep', 'I\u2019m so tired today', '']) assert.equal(detectCrisis(s).severity, null, s);
});
